import Image from "next/image";
import Link from "next/link";
import Arcs from "./Arcs";
import type { Dictionary } from "@/content/dictionaries/fr";
import type { Locale } from "@/lib/locales";

type Props = { lang: Locale; dict: Dictionary };

export default function AboutTeaser({ lang, dict }: Props) {
  return (
    <section className="grain relative isolate overflow-hidden bg-chocolate px-4 py-20 text-ivory sm:px-6 lg:px-8 lg:py-28">
      <Arcs className="-left-10 -top-10 hidden h-[480px] w-[480px] -scale-x-100 lg:block" />
      <div className="relative z-[2] mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div className="reveal relative mx-auto w-full max-w-md">
          <div aria-hidden="true" className="absolute -bottom-4 -right-4 inset-0 border border-champagne/60" />
          <Image
            src="/photos/about-annie.webp"
            alt={dict.hero.portraitAlt}
            width={1280}
            height={1600}
            sizes="(min-width: 1024px) 28rem, 90vw"
            className="relative h-auto w-full"
          />
        </div>
        <div className="reveal">
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-champagne">
            {dict.home.about.eyebrow}
          </p>
          <h2 className="mt-4 font-serif text-3xl leading-tight sm:text-4xl lg:text-5xl">
            {dict.home.about.title}
          </h2>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-ivory/80">{dict.home.about.text}</p>
          <Link
            href={`/${lang}/about`}
            className="mt-9 inline-flex h-12 items-center rounded-full border border-champagne/70 px-7 font-semibold text-champagne transition hover:bg-champagne hover:text-espresso"
          >
            {dict.home.about.cta}
          </Link>
        </div>
      </div>
    </section>
  );
}
