import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { bookingSchema, collectErrors, hasReference, photoMaxBytes } from "@/lib/booking/schema";
import { generateReference, notifyAnnie, sniffImage } from "@/lib/booking/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const text = (form: FormData, key: string) => {
  const v = form.get(key);
  return typeof v === "string" ? v : "";
};

function fail(status: number, body: Record<string, unknown>) {
  return NextResponse.json({ ok: false, ...body }, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail(400, { error: "server" });
  }

  // Hidden trap field: people never fill it, bots do. Pretend it worked and save nothing.
  if (text(form, "website") !== "") {
    return NextResponse.json({ ok: true, reference: generateReference() });
  }

  const parsed = bookingSchema.safeParse({
    fullName: text(form, "fullName"),
    phone: text(form, "phone"),
    email: text(form, "email"),
    language: text(form, "language"),
    service: text(form, "service"),
    hairstyle: text(form, "hairstyle"),
    preferences: text(form, "preferences"),
    preferredDate: text(form, "preferredDate"),
    preferredTime: text(form, "preferredTime"),
    notes: text(form, "notes"),
  });
  const errors: Record<string, string> = parsed.success ? {} : collectErrors(parsed.error);

  // Optional reference photo: checked by its real content, not its name.
  let photo: { bytes: Uint8Array; mime: string; ext: string } | null = null;
  const file = form.get("photo");
  if (file instanceof File && file.size > 0) {
    if (file.size > photoMaxBytes) {
      errors.photo = "photo_large";
    } else {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const kind = sniffImage(bytes);
      if (kind) photo = { bytes, ...kind };
      else errors.photo = "photo_type";
    }
  }

  if (parsed.success && !errors.photo && !hasReference(parsed.data, photo !== null)) errors.notes = "need_reference";

  if (!parsed.success || Object.keys(errors).length > 0) {
    return fail(422, { errors });
  }
  const data = parsed.data;

  let supabase;
  try {
    supabase = createAdminClient();
  } catch {
    return fail(500, { error: "server" });
  }

  let id: string | null = null;
  let reference = "";
  for (let attempt = 0; attempt < 4 && !id; attempt++) {
    reference = generateReference();
    const { data: newId, error } = await supabase.rpc("create_booking", {
      p_reference: reference,
      p_full_name: data.fullName,
      p_phone: data.phone,
      p_email: data.email || null,
      p_language: data.language,
      p_service: data.service,
      p_hairstyle: data.hairstyle || null,
      p_preferences: data.preferences || null,
      p_preferred_date: data.preferredDate,
      p_preferred_time: data.preferredTime,
      p_notes: data.notes || null,
    });
    if (!error && typeof newId === "string") {
      id = newId;
      break;
    }
    if (error?.message.includes("rate_limited")) return fail(429, { error: "rate_limited" });
    if (error?.message.includes("invalid_date")) return fail(422, { errors: { preferredDate: "date_past" } });
    if (error?.code !== "23505") return fail(500, { error: "server" }); // 23505 = reference already used: try another
  }
  if (!id) return fail(500, { error: "server" });

  let photoResult: "none" | "saved" | "failed" = "none";
  if (photo) {
    const path = `${id}/${randomUUID()}.${photo.ext}`;
    const up = await supabase.storage.from("booking-photos").upload(path, photo.bytes, { contentType: photo.mime, upsert: false });
    if (up.error) {
      photoResult = "failed";
    } else {
      const upd = await supabase.from("bookings").update({ reference_photo_path: path }).eq("id", id);
      photoResult = upd.error ? "failed" : "saved";
    }
  }

  await notifyAnnie(reference, data, photoResult === "saved");

  return NextResponse.json({ ok: true, reference, photo: photoResult }, { headers: { "Cache-Control": "no-store" } });
}
