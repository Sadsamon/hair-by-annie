import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { availabilityLabel, money } from "@/lib/admin/format";
import { productImageUrl } from "@/lib/shop/products";
import { createAdminClient } from "@/lib/supabase/admin";

type Row = { id: string; name_fr: string; category: string | null; price_xaf: number | null; availability: string; active: boolean; image_path: string | null };

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ deleted?: string; error?: string }> }) {
  await requireAdmin();
  const { deleted, error } = await searchParams;
  const db = createAdminClient();
  const { data } = await db.from("products").select("id, name_fr, category, price_xaf, availability, active, image_path").order("sort_order").order("created_at", { ascending: false });
  const rows = (data ?? []) as Row[];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-3xl text-espresso">Boutique : produits</h1>
        <Link href="/admin/products/new" className="inline-flex h-12 items-center rounded-full bg-espresso px-6 font-semibold text-ivory hover:bg-chocolate">Ajouter un produit</Link>
      </div>
      {deleted && <p role="status" className="mt-5 rounded-sm border border-green-700 bg-green-50 px-4 py-3 text-sm font-medium text-green-900">Produit supprimé.</p>}
      {error && <p role="alert" className="mt-5 rounded-sm border border-red-700 bg-red-50 px-4 py-3 text-sm text-red-900">Une erreur est survenue. Réessayez.</p>}

      {rows.length === 0 ? (
        <p className="mt-10 text-mocha">Aucun produit pour l&apos;instant. Ajoutez le premier : la boutique s&apos;affichera sur le site dès qu&apos;un produit est visible.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {rows.map((r) => {
            const img = productImageUrl(r.image_path);
            return (
              <li key={r.id}>
                <Link href={`/admin/products/${r.id}`} className="flex gap-4 rounded-sm border border-champagne/60 bg-white p-3 transition hover:border-espresso">
                  <div className="h-20 w-16 shrink-0 overflow-hidden rounded-sm bg-sand">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {img && <img src={img} alt="" className="h-full w-full object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-serif text-lg text-espresso">{r.name_fr}</p>
                    <p className="text-sm text-mocha">{r.category ?? "Sans catégorie"} · {r.price_xaf === null ? "Prix sur demande" : money(r.price_xaf)}</p>
                    <p className="mt-1 flex flex-wrap gap-2 text-xs font-semibold">
                      <span className="rounded-full bg-sand px-3 py-1 text-chocolate">{availabilityLabel[r.availability]}</span>
                      {!r.active && <span className="rounded-full bg-neutral-200 px-3 py-1 text-neutral-700">Masqué</span>}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
