import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { badgeClass, dayShort, serviceLabel, sentOn, statusLabel, statusOrder, timeLabel, type Status } from "@/lib/admin/format";
import { createAdminClient } from "@/lib/supabase/admin";

type Row = {
  id: string; reference: string; status: Status; full_name: string; service: string;
  preferred_date: string; preferred_time: string; created_at: string;
};

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ status?: string; error?: string }> }) {
  await requireAdmin();
  const { status: statusParam, error } = await searchParams;
  const db = createAdminClient();
  const { data, error: dbError } = await db
    .from("bookings")
    .select("id, reference, status, full_name, service, preferred_date, preferred_time, created_at")
    .order("created_at", { ascending: false })
    .limit(300);
  const rows = (data ?? []) as Row[];

  const counts: Record<string, number> = { all: rows.length };
  for (const s of statusOrder) counts[s] = rows.filter((r) => r.status === s).length;

  const active = statusParam === "all" || statusOrder.includes(statusParam as Status) ? (statusParam as string) : "pending";
  const shown = active === "all" ? rows : rows.filter((r) => r.status === active);

  const tab = (key: string, label: string) => (
    <Link
      key={key}
      href={`/admin?status=${key}`}
      aria-current={active === key ? "page" : undefined}
      className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium ${active === key ? "border-espresso bg-espresso text-ivory" : "border-espresso/30 text-espresso"}`}
    >
      {label}
      <span className={`rounded-full px-2 text-xs ${active === key ? "bg-champagne text-espresso" : "bg-sand"}`}>{counts[key] ?? 0}</span>
    </Link>
  );

  return (
    <>
      <h1 className="font-serif text-3xl text-espresso">Demandes de rendez-vous</h1>
      {(error || dbError) && (
        <p role="alert" className="mt-4 rounded-sm border border-red-700 bg-red-50 px-4 py-3 text-sm text-red-900">
          Une erreur est survenue. Réessayez dans un instant.
        </p>
      )}
      <nav aria-label="Filtrer par statut" className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-2">
        {tab("pending", "En attente")}
        {tab("alternative_proposed", "Autre créneau")}
        {tab("approved", "Approuvées")}
        {tab("declined", "Refusées")}
        {tab("cancelled", "Annulées")}
        {tab("all", "Toutes")}
      </nav>

      {shown.length === 0 ? (
        <p className="mt-10 text-mocha">Aucune demande dans cette catégorie.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {shown.map((r) => (
            <li key={r.id}>
              <Link href={`/admin/bookings/${r.id}`} className="block rounded-sm border border-champagne/60 bg-white px-5 py-4 transition hover:border-espresso">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-serif text-xl text-espresso">{r.full_name}</p>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${badgeClass[r.status]}`}>{statusLabel(r.status)}</span>
                </div>
                <p className="mt-1 text-espresso">
                  Pour le {dayShort(r.preferred_date)}{r.preferred_time && r.preferred_time !== "flexible" ? `, ${timeLabel(r.preferred_time).toLowerCase()}` : ""}
                </p>
                <p className="mt-1 text-sm text-mocha">{serviceLabel(r.service)} · {r.reference} · reçue le {sentOn(r.created_at)}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
