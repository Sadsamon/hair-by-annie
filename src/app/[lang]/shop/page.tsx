import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Arcs from "@/components/home/Arcs";
import ProductCard from "@/components/shop/ProductCard";
import { listPublicProducts } from "@/lib/shop/products";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/locales";
import { pageMeta } from "@/lib/meta";

type PageProps = { params: Promise<{ lang: string }>; searchParams: Promise<{ category?: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = getDictionary(lang);
  return pageMeta(lang, "/shop", dict.nav.shop, dict.shop.text);
}

export default async function ShopPage({ params, searchParams }: PageProps) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { category } = await searchParams;
  const dict = getDictionary(lang);

  const all = await listPublicProducts();
  const categories = [...new Set(all.map((p) => p.category).filter((c): c is string => Boolean(c)))];
  const active = category && categories.includes(category) ? category : null;
  const products = active ? all.filter((p) => p.category === active) : all;

  const chip = (on: boolean) =>
    "inline-flex h-11 shrink-0 items-center rounded-full border px-5 text-sm font-medium transition-colors " +
    (on ? "border-espresso bg-espresso text-ivory" : "border-espresso/30 text-espresso hover:border-espresso");

  return (
    <>
      <section className="grain relative isolate overflow-hidden bg-gradient-to-br from-espresso to-chocolate px-4 py-16 text-ivory sm:px-6 lg:px-8 lg:py-24">
        <Arcs className="-right-10 -top-10 hidden h-[480px] w-[480px] lg:block" />
        <div className="relative z-[2] mx-auto max-w-7xl">
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-champagne">{dict.shop.eyebrow}</p>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl">{dict.shop.title}</h1>
          <p className="mt-5 max-w-xl text-lg text-ivory/80">{dict.shop.text}</p>
        </div>
      </section>

      <section className="bg-ivory px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="mx-auto max-w-7xl">
          {categories.length > 0 && (
            <nav aria-label={dict.shop.filterLabel} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-3 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
              <Link href={`/${lang}/shop`} aria-current={!active ? "page" : undefined} className={chip(!active)}>{dict.shop.all}</Link>
              {categories.map((c) => (
                <Link key={c} href={`/${lang}/shop?category=${encodeURIComponent(c)}`} aria-current={active === c ? "page" : undefined} className={chip(active === c)}>
                  {c}
                </Link>
              ))}
            </nav>
          )}

          {products.length === 0 ? (
            <p className="mx-auto mt-10 max-w-md text-center text-mocha">{dict.shop.empty}</p>
          ) : (
            <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} lang={lang} dict={dict} />
              ))}
            </ul>
          )}
          <p className="mt-12 text-center text-sm text-mocha">{dict.shop.pickup}</p>
        </div>
      </section>
    </>
  );
}
