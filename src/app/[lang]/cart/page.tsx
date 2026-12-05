import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CartView from "@/components/shop/CartView";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/locales";
import { pageMeta } from "@/lib/meta";

type PageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = getDictionary(lang);
  return { ...pageMeta(lang, "/cart", dict.cart.title, dict.cart.pickupInfo), robots: { index: false, follow: false } };
}

export default async function CartPage({ params }: PageProps) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  return (
    <section className="bg-ivory px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-8 font-serif text-4xl text-espresso sm:text-5xl">{dict.cart.title}</h1>
        <CartView lang={lang} dict={dict} />
      </div>
    </section>
  );
}
