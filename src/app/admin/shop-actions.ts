"use server";

import { randomBytes, randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { photoMaxBytes } from "@/lib/booking/schema";
import { sniffImage } from "@/lib/booking/server";
import { createAdminClient } from "@/lib/supabase/admin";

const BUCKET = "product-images";

function slugify(name: string): string {
  const base = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
  return base || "produit";
}

const productSchema = z.object({
  id: z.union([z.uuid(), z.literal("")]),
  name_fr: z.string().trim().min(2).max(120),
  name_en: z.string().trim().max(120),
  description_fr: z.string().trim().max(2000),
  description_en: z.string().trim().max(2000),
  category: z.string().trim().max(60),
  price: z.string().trim().regex(/^\d{0,9}$/),
  availability: z.enum(["available", "on_order", "sold_out"]),
  sort_order: z.string().trim().regex(/^-?\d{1,4}$/).or(z.literal("")),
});

export async function saveProduct(formData: FormData) {
  await requireAdmin();
  const parsed = productSchema.safeParse({
    id: String(formData.get("id") ?? ""),
    name_fr: String(formData.get("name_fr") ?? ""),
    name_en: String(formData.get("name_en") ?? ""),
    description_fr: String(formData.get("description_fr") ?? ""),
    description_en: String(formData.get("description_en") ?? ""),
    category: String(formData.get("category") ?? ""),
    price: String(formData.get("price") ?? "").replace(/[\s.]/g, ""),
    availability: String(formData.get("availability") ?? ""),
    sort_order: String(formData.get("sort_order") ?? ""),
  });
  const existingId = String(formData.get("id") ?? "");
  const errBase = existingId ? `/admin/products/${existingId}` : "/admin/products/new";
  if (!parsed.success) redirect(`${errBase}?error=invalid`);
  const d = parsed.data;

  // Optional photo: checked by its real content.
  let image: { bytes: Uint8Array; mime: string; ext: string } | null = null;
  const file = formData.get("image");
  if (file instanceof File && file.size > 0) {
    if (file.size > photoMaxBytes) redirect(`${errBase}?error=image_large`);
    const bytes = new Uint8Array(await file.arrayBuffer());
    const kind = sniffImage(bytes);
    if (!kind) redirect(`${errBase}?error=image_type`);
    image = { bytes, ...kind };
  }

  const values = {
    name_fr: d.name_fr,
    name_en: d.name_en || null,
    description_fr: d.description_fr || null,
    description_en: d.description_en || null,
    category: d.category || null,
    price_xaf: d.price === "" ? null : Number(d.price),
    availability: d.availability,
    active: formData.get("active") === "on",
    sort_order: d.sort_order === "" ? 0 : Number(d.sort_order),
  };

  const db = createAdminClient();
  let id = d.id;
  let oldImage: string | null = null;

  if (id) {
    const { data: current } = await db.from("products").select("image_path").eq("id", id).maybeSingle();
    if (!current) redirect("/admin/products?error=missing");
    oldImage = (current.image_path as string | null) ?? null;
    const { error } = await db.from("products").update(values).eq("id", id);
    if (error) redirect(`${errBase}?error=save`);
  } else {
    const slug = `${slugify(d.name_fr)}-${randomBytes(2).toString("hex")}`;
    const { data, error } = await db.from("products").insert({ ...values, slug }).select("id").single();
    if (error || !data) redirect(`${errBase}?error=save`);
    id = data.id as string;
  }

  if (image) {
    const path = `${id}/${randomUUID()}.${image.ext}`;
    const up = await db.storage.from(BUCKET).upload(path, image.bytes, { contentType: image.mime, upsert: false });
    if (up.error) redirect(`/admin/products/${id}?error=image_upload`);
    await db.from("products").update({ image_path: path }).eq("id", id);
    if (oldImage) await db.storage.from(BUCKET).remove([oldImage]);
  }

  revalidatePath("/admin/products");
  redirect(`/admin/products/${id}?saved=1`);
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) redirect("/admin/products?error=invalid");
  const db = createAdminClient();
  const { data: current } = await db.from("products").select("image_path").eq("id", id.data).maybeSingle();
  const { error } = await db.from("products").delete().eq("id", id.data);
  if (error) redirect(`/admin/products/${id.data}?error=save`);
  if (current?.image_path) await db.storage.from(BUCKET).remove([current.image_path as string]);
  redirect("/admin/products?deleted=1");
}

const orderSchema = z.object({
  id: z.uuid(),
  intent: z.enum(["confirm", "ready", "collected", "cancel", "reopen", "save"]),
  admin_note: z.string().trim().max(1000),
});

export async function updateOrder(formData: FormData) {
  await requireAdmin();
  const parsed = orderSchema.safeParse({
    id: formData.get("id"),
    intent: formData.get("intent"),
    admin_note: String(formData.get("admin_note") ?? ""),
  });
  if (!parsed.success) redirect("/admin/orders?error=invalid");
  const d = parsed.data;
  const changes: Record<string, string | null> = { admin_note: d.admin_note || null };
  if (d.intent === "confirm") changes.status = "confirmed";
  if (d.intent === "ready") changes.status = "ready";
  if (d.intent === "collected") changes.status = "collected";
  if (d.intent === "cancel") changes.status = "cancelled";
  if (d.intent === "reopen") changes.status = "pending";
  const db = createAdminClient();
  const { error } = await db.from("orders").update(changes).eq("id", d.id);
  if (error) redirect(`/admin/orders/${d.id}?error=save`);
  revalidatePath("/admin/orders");
  redirect(`/admin/orders/${d.id}?saved=${d.intent}`);
}
