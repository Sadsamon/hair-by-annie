import Image from "next/image";
import Link from "next/link";
import { featuredItems } from "@/content/gallery";
import type { Dictionary } from "@/content/dictionaries/fr";
import type { Locale } from "@/lib/locales";

type Props = { lang: Locale; dict: Dictionary };

export default function FeaturedGallery({ lang, dict }: Props) {
  const items = featuredItems();
  return (
    <section className="bg-sand px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="reveal flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-mocha">
              {dict.home.featured.eyebrow}
            </p>
            <h2 className="mt-4 max-w-xl font-serif text-3xl text-espresso sm:text-4xl lg:text-5xl">
              {dict.home.featured.title}
            </h2>
            <p className="mt-4 max-w-md text-mocha">{dict.home.featured.text}</p>
          </div>
          <Link
            href={`/${lang}/gallery`}
            className="inline-flex h-12 shrink-0 items-center rounded-full border border-espresso px-7 font-semibold text-espresso transition hover:bg-espresso hover:text-ivory"
          >
            {dict.home.featured.viewAll}
          </Link>
        </div>

        <ul className="mt-12 columns-2 gap-3 sm:gap-4 lg:columns-3 lg:gap-5">
          {items.map((item) => (
            <li key={item.id} className="reveal mb-3 break-inside-avoid sm:mb-4 lg:mb-5">
              <Link
                href={`/${lang}/gallery?category=${item.category}`}
                className="group relative block overflow-hidden rounded-sm bg-chocolate"
              >
                <Image
                  src={item.src}
                  alt={item.alt[lang]}
                  width={item.width}
                  height={item.height}
                  sizes="(min-width: 1024px) 30vw, 48vw"
                  className="h-auto w-full transition duration-700 group-hover:scale-105"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-espresso/85 to-transparent px-3 pb-3 pt-12 text-sm text-ivory sm:px-4 sm:text-base">
                  {item.caption[lang]}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
