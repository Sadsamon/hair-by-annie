import Image from "next/image";
import Link from "next/link";
import { categoryOrder, categoryTiles } from "@/content/gallery";
import type { Dictionary } from "@/content/dictionaries/fr";
import type { Locale } from "@/lib/locales";

type Props = { lang: Locale; dict: Dictionary };

export default function CategoryTiles({ lang, dict }: Props) {
  return (
    <section className="bg-ivory px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <div className="reveal mx-auto max-w-7xl text-center">
        <p className="text-xs font-medium uppercase tracking-[0.3em] text-mocha">
          {dict.home.categories.eyebrow}
        </p>
        <h2 className="mt-4 font-serif text-3xl text-espresso sm:text-4xl lg:text-5xl">
          {dict.home.categories.title}
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-mocha">{dict.home.categories.text}</p>

        <ul className="mt-14 grid grid-cols-2 gap-x-4 gap-y-12 sm:grid-cols-3 lg:grid-cols-5">
          {categoryOrder.map((key) => {
            const label = dict.categories[key];
            return (
              <li key={key} className="last:col-span-2 sm:last:col-span-1">
                <Link href={`/${lang}/gallery?category=${key}`} className="group flex flex-col items-center">
                  <span className="relative block h-36 w-36 overflow-hidden rounded-full ring-1 ring-champagne ring-offset-[6px] ring-offset-ivory transition duration-500 group-hover:scale-105 group-hover:ring-2 sm:h-44 sm:w-44">
                    <Image
                      src={categoryTiles[key]}
                      alt=""
                      fill
                      sizes="(min-width: 640px) 11rem, 9rem"
                      className="object-cover transition duration-700 group-hover:scale-110"
                    />
                  </span>
                  <span className="mt-6 font-serif text-xl text-espresso">{label.name}</span>
                  <span className="mt-1 text-sm text-mocha">{label.tagline}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
