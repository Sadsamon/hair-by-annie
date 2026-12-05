import Link from "next/link";
import { signOut } from "../actions";
import { requireAdmin } from "@/lib/admin/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const db = createAdminClient();
  const [bk, od] = await Promise.all([
    db.from("bookings").select("id", { count: "exact", head: true }).eq("status", "pending"),
    db.from("orders").select("id", { count: "exact", head: true }).eq("status", "pending"),
  ]);
  const link = (href: string, text: string, n: number | null) => (
    <Link href={href} className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-medium text-ivory hover:bg-chocolate">
      {text}
      {n ? <span className="rounded-full bg-champagne px-2 text-xs font-bold text-espresso">{n}</span> : null}
    </Link>
  );
  return (
    <>
      <header className="bg-espresso text-ivory">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4">
          <Link href="/admin" className="whitespace-nowrap font-serif text-lg sm:text-xl">Hair by Annie <span className="text-champagne">· Admin</span></Link>
          <form action={signOut} className="flex items-center gap-3">
            <span className="hidden text-sm text-ivory/70 sm:inline">{admin.email}</span>
            <button type="submit" className="h-10 whitespace-nowrap rounded-full border border-champagne/60 px-3 text-xs font-semibold hover:bg-champagne hover:text-espresso sm:px-4 sm:text-sm">
              Se déconnecter
            </button>
          </form>
        </div>
      </header>
      <nav aria-label="Administration" className="border-t border-champagne/20 bg-espresso/95 text-ivory">
        <div className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-3 py-1">
          {link("/admin", "Rendez-vous", bk.count)}
          {link("/admin/orders", "Commandes", od.count)}
          {link("/admin/products", "Produits", null)}
        </div>
      </nav>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </>
  );
}
