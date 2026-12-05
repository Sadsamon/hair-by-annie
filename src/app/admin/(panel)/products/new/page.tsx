import Link from "next/link";
import ProductForm from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/admin/auth";
import { createAdminClient } from "@/lib/supabase/admin";

const errors: Record<string, string> = {
  invalid: "Vérifiez les champs : le nom est obligatoire et le prix doit être un nombre.",
  image_large: "Cette photo est trop lourde (4 Mo maximum).",
  image_type: "Format de photo non pris en charge. Utilisez JPEG, PNG ou WebP.",
  save: "L'enregistrement a échoué. Réessayez dans un instant.",
};

export default async function NewProduct({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireAdmin();
  const { error } = await searchParams;
  const db = createAdminClient();
  const { data } = await db.from("products").select("category");
  const categories = [...new Set((data ?? []).map((r) => r.category as string | null).filter((c): c is string => !!c))];
  return (
    <>
      <Link href="/admin/products" className="inline-flex min-h-11 items-center text-sm font-semibold text-chocolate underline underline-offset-4">← Produits</Link>
      <h1 className="mt-2 font-serif text-3xl text-espresso">Ajouter un produit</h1>
      {error && errors[error] && <p role="alert" className="mt-5 rounded-sm border border-red-700 bg-red-50 px-4 py-3 text-sm font-medium text-red-900">{errors[error]}</p>}
      <div className="mt-8 max-w-2xl"><ProductForm product={null} categories={categories} /></div>
    </>
  );
}
