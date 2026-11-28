import Image from "next/image";
import Link from "next/link";
import Arcs from "./Arcs";
import Polaroid from "./Polaroid";
import { gallery } from "@/content/gallery";
import type { Dictionary } from "@/content/dictionaries/fr";
import type { Locale } from "@/lib/locales";

type Props = { lang: Locale; dict: Dictionary };

function pick(id: string) {
  const item = gallery.find((g) => g.id === id);
  if (!item) throw new Error(`Missing gallery item: ${id}`);
  return item;
}

export default function Hero({ lang, dict }: Props) {
  // Keep the last word together so "savoir-faire." never splits at its hyphen.
  const accentWords = dict.hero.titleAccent.split(" ");
  const accentEnd = accentWords.pop() ?? "";
  const accentStart = accentWords.join(" ");
  const p1 = pick("braids-curly-ends");
  const p2 = pick("twists-updo");
  const p3 = pick("updo-bun-curls");

  return (
    <section className="grain relative isolate overflow-hidden bg-gradient-to-br from-espresso via-espresso to-chocolate text-ivory">
      <Arcs className="-right-10 -top-10 hidden h-[560px] w-[560px] lg:block" />

      <div className="mx-auto grid max-w-[1600px] lg:grid-cols-12">
        {/* Photograph side */}
        <div className="relative lg:col-span-7">
          <div className="relative h-[66svh] min-h-[420px] w-full overflow-hidden lg:h-[calc(100svh-7rem)] lg:min-h-[640px]">
            <Image
              src="/photos/hero-annie-1.webp"
              alt={dict.hero.portraitAlt}
              fill
              priority
              sizes="(min-width: 1024px) 58vw, 100vw"
              className="object-cover object-[50%_6%]"
            />
            <Image
              src="/photos/hero-annie-2.webp"
              alt=""
              aria-hidden="true"
              fill
              sizes="(min-width: 1024px) 58vw, 100vw"
              className="hero-alt object-cover object-[50%_10%]"
            />
            <div className="absolute inset-0 z-[2] bg-gradient-to-t from-espresso via-espresso/10 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-espresso" />
          </div>

          {/* Polaroids: a row on phones, a scattered stack on large screens */}
          <div className="relative z-10 -mt-14 flex items-start justify-center gap-3 px-4 lg:absolute lg:inset-0 lg:mt-0 lg:block lg:px-0 lg:pointer-events-none">
            <Polaroid
              src={p1.src}
              alt={p1.alt[lang]}
              caption={dict.categories.braids.short}
              tilt={-6}
              position="40% 35%"
              className="w-[30%] max-w-[150px] lg:pointer-events-auto lg:absolute lg:right-[-3.5rem] lg:top-[7%] lg:w-44 lg:max-w-none"
            />
            <Polaroid
              src={p2.src}
              alt={p2.alt[lang]}
              caption={dict.categories.twists.short}
              tilt={4}
              position="50% 25%"
              className="mt-4 w-[30%] max-w-[150px] lg:pointer-events-auto lg:absolute lg:right-[-6rem] lg:top-[33%] lg:mt-0 lg:w-52 lg:max-w-none"
            />
            <Polaroid
              src={p3.src}
              alt={p3.alt[lang]}
              caption={dict.categories.wigs.short}
              tilt={-3}
              position="50% 30%"
              className="w-[30%] max-w-[150px] lg:pointer-events-auto lg:absolute lg:right-[-3rem] lg:top-[62%] lg:w-44 lg:max-w-none"
            />
          </div>
        </div>

        {/* Text side */}
        <div className="relative z-[3] flex flex-col justify-center px-6 pb-20 pt-14 sm:px-10 lg:col-span-5 lg:py-20 lg:pl-28 lg:pr-12">
          <p className="rise text-xs font-medium uppercase tracking-[0.3em] text-champagne" style={{ animationDelay: "0.1s" }}>
            {dict.hero.eyebrow}
          </p>
          <h1 className="rise mt-5 font-serif text-[2.7rem] leading-[1.04] sm:text-6xl xl:text-6xl" style={{ animationDelay: "0.2s" }}>
            {dict.hero.title}
            <span className="block italic text-champagne">
              {accentStart}{" "}
              <span className="whitespace-nowrap">{accentEnd}</span>
            </span>
          </h1>
          <p className="rise mt-6 max-w-md text-lg leading-relaxed text-ivory/80" style={{ animationDelay: "0.35s" }}>
            {dict.hero.text}
          </p>
          <div className="rise mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap" style={{ animationDelay: "0.5s" }}>
            <Link
              href={`/${lang}/book`}
              className="inline-flex h-13 items-center justify-center whitespace-nowrap rounded-full bg-champagne px-7 font-semibold text-espresso shadow-[0_10px_30px_-10px_rgba(198,167,125,0.8)] transition hover:bg-sand"
            >
              {dict.cta.book}
            </Link>
            <Link
              href={`/${lang}/gallery`}
              className="inline-flex h-13 items-center justify-center whitespace-nowrap rounded-full border border-champagne/60 px-7 font-semibold text-ivory transition hover:border-champagne hover:text-champagne"
            >
              {dict.cta.discover}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
