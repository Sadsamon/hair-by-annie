import { NextResponse } from "next/server";
import { collectErrors } from "@/lib/booking/schema";
import { generateReference, notifyAnnieOrder } from "@/lib/booking/server";
import { orderSchema } from "@/lib/shop/schema";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "no-store" };
const fail = (status: number, body: Record<string, unknown>) => NextResponse.json({ ok: false, ...body }, { status, headers });

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return fail(400, { error: "server" });
  }

  // Hidden trap field for bots: pretend it worked and save nothing.
  if (typeof body.website === "string" && body.website !== "") {
    return NextResponse.json({ ok: true, reference: generateReference("HBO") }, { headers });
  }

  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) return fail(422, { errors: collectErrors(parsed.error) });
  const d = parsed.data;

  let db;
  try {
    db = createAdminClient();
  } catch {
    return fail(500, { error: "server" });
  }

  let result: { id: string; total_xaf: number | null } | null = null;
  let reference = "";
  for (let attempt = 0; attempt < 4 && !result; attempt++) {
    reference = generateReference("HBO");
    const { data, error } = await db.rpc("create_order", {
      p_reference: reference,
      p_full_name: d.fullName,
      p_phone: d.phone,
      p_email: d.email || null,
      p_language: d.language,
      p_note: d.note || null,
      p_items: d.items,
    });
    if (!error && data) {
      result = data as { id: string; total_xaf: number | null };
      break;
    }
    const msg = error?.message ?? "";
    if (msg.includes("rate_limited")) return fail(429, { error: "rate_limited" });
    if (msg.includes("unavailable_product")) return fail(409, { error: "unavailable" });
    if (msg.includes("invalid_items")) return fail(422, { errors: { items: "empty_cart" } });
    if (error?.code !== "23505") return fail(500, { error: "server" }); // 23505 = reference already used: try another
  }
  if (!result) return fail(500, { error: "server" });

  // Email Annie with the lines as stored (names and prices read from the database, not the browser).
  const { data: lines } = await db.from("order_items").select("product_name, quantity, unit_price_xaf").eq("order_id", result.id);
  await notifyAnnieOrder(
    reference,
    { fullName: d.fullName, phone: d.phone, email: d.email, note: d.note },
    (lines ?? []).map((l) => ({ name: l.product_name as string, quantity: l.quantity as number, unitPrice: l.unit_price_xaf as number | null })),
    result.total_xaf,
  );

  return NextResponse.json({ ok: true, reference, total: result.total_xaf }, { headers });
}
