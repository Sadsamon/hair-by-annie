import type { Metadata, Viewport } from "next";
import "../globals.css";

export const metadata: Metadata = {
  title: "Administration | Hair by Annie",
  robots: { index: false, follow: false },
};
// Admin pages depend on who is signed in, so they are never pre-built.
export const dynamic = "force-dynamic";
export const viewport: Viewport = { themeColor: "#241a17" };

// The admin area has its own page shell, separate from the public website.
export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="min-h-screen bg-ivory text-charcoal">{children}</body>
    </html>
  );
}
