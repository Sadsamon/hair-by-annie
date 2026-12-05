import Link from "next/link";
import { notFound } from "next/navigation";
import { updateOrder } from "../../../shop-actions";
import { requireAdmin } from "@/lib/admin/auth";
import { money, orderBadge, orderStatusLabel, sentOn, type OrderStatus } from "@/lib/admin/format";
import { orderWhatsappLink } from "@/lib/admin/whatsapp";
import { createAdminClient } from "@/lib/supabase/admin";

type Order = { id: string; reference: string; status: OrderStatus; created_at: string; full_name: string; phone: string; email: string | null; language: string; note: string | null; total_xaf: number | null; admin_note: string | null };
type Item = { id: string; product_name: string; unit_price_xaf: number | null; quantity: number };

const banners: Record<string, string> = { confirm: "Commande confirmée.", ready: "Commande marquée comme prête au retrait.", collected: "Commande marquée comme retirée.", cancel: "Commande annulée.", reopen: "Commande remise à l'état « Nouvelle ».", save: "Note enregistrée." };
const card = "rounded-sm border border-champagne/60 bg-white px-5 py-6";
const label = "text-xs font-medium uppercase tracking-[0.2em] text-mocha";

export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const { saved, error } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = createAdminClient();
  const { data } = await db.from("orders").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const o = data as Order;
  const { data: items } = await db.from("order_items").select("id, product_name, unit_price_xaf, quantity").eq("order_id", id).order("product_name");
  const lines = (items ?? []) as Item[];
  const btn = "inline-flex h-12 items-center justify-center rounded-full px-6 font-semibold";

  return (
    <>
      <Link href="/admin/orders" className="inline-flex min-h-11 items-center text-sm font-semibold text-chocolate underline underline-offset-4">← Toutes les commandes</Link>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="font-serif text-3xl text-espresso">{o.full_name}</h1>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${orderBadge[o.status]}`}>{orderStatusLabel[o.status]}</span>
      </div>
      <p className="mt-1 text-mocha">{o.reference} · reçue le {sentOn(o.created_at)} · retrait au salon</p>
      {saved && banners[saved] && <p role="status" className="mt-5 rounded-sm border border-green-700 bg-green-50 px-4 py-3 text-sm font-medium text-green-900">{banners[saved]}</p>}
      {error && <p role="alert" className="mt-5 rounded-sm border border-red-700 bg-red-50 px-4 py-3 text-sm font-medium text-red-900">L&apos;enregistrement a échoué. Réessayez.</p>}

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <section className={card}>
          <h2 className="font-serif text-2xl text-espresso">Client</h2>
          <p className="mt-4 text-lg text-espresso">{o.phone}</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <a href={`tel:${o.phone.replace(/[^\d+]/g, "")}`} className={`${btn} border border-espresso text-espresso hover:bg-espresso hover:text-ivory`}>Appeler</a>
            <a href={orderWhatsappLink(o, o.phone)} target="_blank" rel="noopener noreferrer" className={`${btn} bg-espresso text-ivory hover:bg-chocolate`}>WhatsApp</a>
          </div>
          {o.email && <p className="mt-4"><span className={label}>E-mail</span><br /><a href={`mailto:${o.email}`} className="break-all underline underline-offset-4">{o.email}</a></p>}
          {o.note && <p className="mt-4"><span className={label}>Précisions du client</span><br /><span className="whitespace-pre-line">{o.note}</span></p>}
        </section>

        <section className={card}>
          <h2 className="font-serif text-2xl text-espresso">Articles</h2>
          <ul className="mt-4 divide-y divide-champagne/40">
            {lines.map((l) => (
              <li key={l.id} className="flex items-start justify-between gap-3 py-3">
                <span className="text-espresso">{l.quantity} × {l.product_name}</span>
                <span className="shrink-0 text-mocha">{l.unit_price_xaf === null ? "Prix à confirmer" : money(l.unit_price_xaf * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex justify-between border-t border-champagne/60 pt-4 text-lg font-semibold text-espresso">
            <span>Total</span><span>{o.total_xaf === null ? "À confirmer" : money(o.total_xaf)}</span>
          </p>
          <p className="mt-2 text-xs text-mocha">Les prix sont ceux du jour de la commande. Convenez du prix final avec le client avant le règlement au salon.</p>
        </section>
      </div>

      <section className={`${card} mt-5`}>
        <h2 className="font-serif text-2xl text-espresso">Suivi</h2>
        <form action={updateOrder} className="mt-5 space-y-5">
          <input type="hidden" name="id" value={o.id} />
          <div>
            <label htmlFor="admin_note" className="block text-sm font-semibold text-espresso">Note interne</label>
            <textarea id="admin_note" name="admin_note" rows={3} maxLength={1000} defaultValue={o.admin_note ?? ""} className="mt-2 w-full rounded-sm border border-espresso/30 bg-white px-4 py-3 text-base focus:border-espresso focus:outline-none focus:ring-2 focus:ring-champagne" />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <button type="submit" name="intent" value="confirm" className={`${btn} bg-espresso text-ivory hover:bg-chocolate`}>Confirmer la commande</button>
            <button type="submit" name="intent" value="ready" className={`${btn} border border-espresso text-espresso hover:bg-espresso hover:text-ivory`}>Prête au retrait</button>
            <button type="submit" name="intent" value="collected" className={`${btn} border border-espresso text-espresso hover:bg-espresso hover:text-ivory`}>Retirée</button>
            <button type="submit" name="intent" value="save" className={`${btn} border border-espresso text-espresso hover:bg-espresso hover:text-ivory`}>Enregistrer la note</button>
            {o.status !== "pending" && <button type="submit" name="intent" value="reopen" className={`${btn} text-chocolate underline underline-offset-4`}>Remettre en « Nouvelle »</button>}
            {o.status !== "cancelled" && <button type="submit" name="intent" value="cancel" className={`${btn} border border-red-800 text-red-900 hover:bg-red-800 hover:text-white`}>Annuler</button>}
          </div>
        </form>
      </section>
    </>
  );
}
