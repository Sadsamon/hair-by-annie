import Link from "next/link";
import { signOut } from "../actions";
import { requireAdmin } from "@/lib/admin/auth";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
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
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </>
  );
}
