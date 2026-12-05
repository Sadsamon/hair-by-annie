import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

export type Availability = "available" | "on_order" | "sold_out";

export type PublicProduct = {
  id: string;
  slug: string;
  name: { fr: string; en: string };
  description: { fr: string; en: string };
  category: string | null;
  priceXaf: number | null;
  availability: Availability;
  imageUrl: string | null;
};

type Row = {
  id: string; slug: string; name_fr: string; name_en: string | null; description_fr: string | null; description_en: string | null;
  category: string | null; price_xaf: number | null; availability: Availability; image_path: string | null;
};

export function productImageUrl(path: string | null): string | null {
  if (!path || !process.env.SUPABASE_URL) return null;
  return `${process.env.SUPABASE_URL}/storage/v1/object/public/product-images/${path}`;
}

export function toPublic(r: Row): PublicProduct {
  return {
    id: r.id,
    slug: r.slug,
    name: { fr: r.name_fr, en: r.name_en?.trim() ? r.name_en : r.name_fr },
    description: { fr: r.description_fr ?? "", en: r.description_en?.trim() ? r.description_en : (r.description_fr ?? "") },
    category: r.category,
    priceXaf: r.price_xaf,
    availability: r.availability,
    imageUrl: productImageUrl(r.image_path),
  };
}

const columns = "id, slug, name_fr, name_en, description_fr, description_en, category, price_xaf, availability, image_path";

export async function listPublicProducts(): Promise<PublicProduct[]> {
  const db = createAdminClient();
  const { data, error } = await db
    .from("products")
    .select(columns)
    .eq("active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) return [];
  return (data as Row[]).map(toPublic);
}

export async function getPublicProductBySlug(slug: string): Promise<PublicProduct | null> {
  const db = createAdminClient();
  const { data } = await db.from("products").select(columns).eq("active", true).eq("slug", slug).maybeSingle();
  return data ? toPublic(data as Row) : null;
}

export async function getPublicProductsByIds(ids: string[]): Promise<PublicProduct[]> {
  if (ids.length === 0) return [];
  const db = createAdminClient();
  const { data, error } = await db.from("products").select(columns).eq("active", true).in("id", ids);
  return error ? [] : (data as Row[]).map(toPublic);
}
