import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { money, orderBadge, orderStatusLabel, orderStatusOrder, sentOn, type OrderStatus } from "@/lib/admin/format";
import { createAdminClient } from "@/lib/supabase/admin";

type Row = { id: string; reference: string; status: OrderStatus; full_name: string; total_xaf: number | null; created_at: string };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin();
  const { status: param } = await searchParams;
  const db = createAdminClient();
  const { data } = await db.from("orders").select("id, reference, status, full_name, total_xaf, created_at").order("created_at", { ascending: false }).limit(300);
  const rows = (data ?? []) as Row[];
  const counts: Record<string, number> = { all: rows.length };
  for (const s of orderStatusOrder) counts[s] = rows.filter((r) => r.status === s).length;
  const active = param === "all" || orderStatusOrder.includes(param as OrderStatus) ? (param as string) : "pending";
  const shown = active === "all" ? rows : rows.filter((r) => r.status === active);

  const tab = (key: string, label: string) => (
    <Link key={key} href={`/admin/orders?status=${key}`} aria-current={active === key ? "page" : undefined}
      className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium ${active === key ? "border-espresso bg-espresso text-ivory" : "border-espresso/30 text-espresso"}`}>
      {label}
      <span className={`rounded-full px-2 text-xs ${active === key ? "bg-champagne text-espresso" : "bg-sand"}`}>{counts[key] ?? 0}</span>
    </Link>
  );

  return (
    <>
      <h1 className="font-serif text-3xl text-espresso">Commandes (retrait au salon)</h1>
      <nav aria-label="Filtrer par statut" className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-2">
        {tab("pending", "Nouvelles")}{tab("confirmed", "Confirmées")}{tab("ready", "Prêtes")}{tab("collected", "Retirées")}{tab("cancelled", "Annulées")}{tab("all", "Toutes")}
      </nav>
      {shown.length === 0 ? <p className="mt-10 text-mocha">Aucune commande dans cette catégorie.</p> : (
        <ul className="mt-4 space-y-3">
          {shown.map((r) => (
            <li key={r.id}>
              <Link href={`/admin/orders/${r.id}`} className="block rounded-sm border border-champagne/60 bg-white px-5 py-4 transition hover:border-espresso">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-serif text-xl text-espresso">{r.full_name}</p>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${orderBadge[r.status]}`}>{orderStatusLabel[r.status]}</span>
                </div>
                <p className="mt-1 text-sm text-mocha">{r.reference} · {r.total_xaf === null ? "Total à confirmer" : money(r.total_xaf)} · reçue le {sentOn(r.created_at)}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
