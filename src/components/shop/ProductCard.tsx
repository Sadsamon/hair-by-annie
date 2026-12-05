import Link from "next/link";
import AddToCartButton from "./AddToCartButton";
import { formatPrice } from "@/lib/shop/format";
import type { PublicProduct } from "@/lib/shop/products";
import type { Dictionary } from "@/content/dictionaries/fr";
import type { Locale } from "@/lib/locales";

const badge: Record<PublicProduct["availability"], string> = {
  available: "bg-green-100 text-green-900",
  on_order: "bg-champagne/40 text-espresso",
  sold_out: "bg-neutral-200 text-neutral-700",
};

export function ProductImage({ product, lang, dict, className = "" }: { product: PublicProduct; lang: Locale; dict: Dictionary; className?: string }) {
  return (
    <div className={`relative aspect-[4/5] overflow-hidden bg-sand ${className}`}>
      {product.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={product.imageUrl} alt={product.name[lang]} loading="lazy" decoding="async" className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full items-center justify-center px-4 text-center text-sm text-mocha">{dict.shop.noImage}</div>
      )}
    </div>
  );
}

export default function ProductCard({ product, lang, dict }: { product: PublicProduct; lang: Locale; dict: Dictionary }) {
  const soldOut = product.availability === "sold_out";
  return (
    <li className="flex flex-col">
      <Link href={`/${lang}/shop/${product.slug}`} className="group block">
        <ProductImage product={product} lang={lang} dict={dict} className={`rounded-sm ring-1 ring-champagne/40 transition group-hover:ring-champagne ${soldOut ? "opacity-70" : ""}`} />
        <div className="mt-4">
          {product.category && <p className="text-xs font-medium uppercase tracking-[0.2em] text-mocha">{product.category}</p>}
          <h2 className="mt-1 font-serif text-xl text-espresso">{product.name[lang]}</h2>
          <p className="mt-1 text-espresso">{product.priceXaf === null ? dict.shop.priceOnRequest : formatPrice(product.priceXaf, lang)}</p>
          <p className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${badge[product.availability]}`}>{dict.shop.availability[product.availability]}</p>
        </div>
      </Link>
      <div className="mt-4">
        <AddToCartButton id={product.id} lang={lang} disabled={soldOut} labels={dict.shop} />
      </div>
    </li>
  );
}
