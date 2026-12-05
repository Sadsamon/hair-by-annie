import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AddToCartButton from "@/components/shop/AddToCartButton";
import { ProductImage } from "@/components/shop/ProductCard";
import { formatPrice } from "@/lib/shop/format";
import { getPublicProductBySlug } from "@/lib/shop/products";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/locales";
import { pageMeta } from "@/lib/meta";

type PageProps = { params: Promise<{ lang: string; slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const product = await getPublicProductBySlug(slug);
  if (!product) return {};
  return pageMeta(lang, `/shop/${slug}`, product.name[lang], product.description[lang].slice(0, 160) || getDictionary(lang).shop.text);
}

export default async function ProductPage({ params }: PageProps) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const product = await getPublicProductBySlug(slug);
  if (!product) notFound();
  const soldOut = product.availability === "sold_out";

  return (
    <section className="bg-ivory px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <div className="mx-auto max-w-6xl">
        <Link href={`/${lang}/shop`} className="inline-flex min-h-11 items-center text-sm font-semibold text-chocolate underline underline-offset-4">
          ← {dict.shop.back}
        </Link>
        <div className="mt-4 grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div aria-hidden="true" className="absolute inset-0 -bottom-3 -right-3 border border-champagne" />
            <ProductImage product={product} lang={lang} dict={dict} className="relative" />
          </div>
          <div>
            {product.category && <p className="text-xs font-medium uppercase tracking-[0.25em] text-mocha">{product.category}</p>}
            <h1 className="mt-2 font-serif text-4xl text-espresso sm:text-5xl">{product.name[lang]}</h1>
            <p className="mt-4 text-2xl text-espresso">{product.priceXaf === null ? dict.shop.priceOnRequest : formatPrice(product.priceXaf, lang)}</p>
            <p className="mt-3 inline-flex rounded-full bg-sand px-3 py-1 text-sm font-semibold text-chocolate">{dict.shop.availability[product.availability]}</p>
            {product.description[lang] && <p className="mt-6 max-w-lg whitespace-pre-line text-lg leading-relaxed text-mocha">{product.description[lang]}</p>}
            <div className="mt-8">
              <AddToCartButton id={product.id} lang={lang} disabled={soldOut} withQuantity labels={dict.shop} />
            </div>
            {product.availability === "on_order" && <p className="mt-6 max-w-md text-sm text-mocha">{dict.shop.onOrderNote}</p>}
            <p className="mt-3 max-w-md text-sm text-mocha">{dict.shop.pickup}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
