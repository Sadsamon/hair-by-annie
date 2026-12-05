import Link from "next/link";
import { notFound } from "next/navigation";
import ProductForm, { type ProductRow } from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/admin/auth";
import { productImageUrl } from "@/lib/shop/products";
import { createAdminClient } from "@/lib/supabase/admin";

const errors: Record<string, string> = {
  invalid: "Vérifiez les champs : le nom est obligatoire et le prix doit être un nombre.",
  image_large: "Cette photo est trop lourde (4 Mo maximum).",
  image_type: "Format de photo non pris en charge. Utilisez JPEG, PNG ou WebP.",
  image_upload: "Le produit est enregistré, mais la photo n'a pas pu être envoyée. Réessayez.",
  save: "L'enregistrement a échoué. Réessayez dans un instant.",
};

export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const { saved, error } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = createAdminClient();
  const { data } = await db.from("products").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const { data: cats } = await db.from("products").select("category");
  const categories = [...new Set((cats ?? []).map((r) => r.category as string | null).filter((c): c is string => !!c))];
  const product: ProductRow = { ...(data as Omit<ProductRow, "image_url">), image_url: productImageUrl(data.image_path as string | null) };

  return (
    <>
      <Link href="/admin/products" className="inline-flex min-h-11 items-center text-sm font-semibold text-chocolate underline underline-offset-4">← Produits</Link>
      <h1 className="mt-2 font-serif text-3xl text-espresso">{product.name_fr}</h1>
      {saved && <p role="status" className="mt-5 rounded-sm border border-green-700 bg-green-50 px-4 py-3 text-sm font-medium text-green-900">Produit enregistré.</p>}
      {error && errors[error] && <p role="alert" className="mt-5 rounded-sm border border-red-700 bg-red-50 px-4 py-3 text-sm font-medium text-red-900">{errors[error]}</p>}
      <div className="mt-8 max-w-2xl"><ProductForm product={product} categories={categories} /></div>
    </>
  );
}
