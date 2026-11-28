import Link from "next/link";
import Arcs from "./Arcs";
import type { Dictionary } from "@/content/dictionaries/fr";
import type { Locale } from "@/lib/locales";

type Props = { lang: Locale; dict: Dictionary };

export default function FinalCta({ lang, dict }: Props) {
  return (
    <section className="grain relative isolate overflow-hidden bg-gradient-to-br from-espresso to-chocolate px-4 py-24 text-center text-ivory sm:px-6 lg:py-32">
      <Arcs className="-right-10 -top-10 hidden h-[520px] w-[520px] lg:block" />
      <Arcs className="-bottom-10 -left-10 hidden h-[520px] w-[520px] rotate-180 lg:block" />
      <div className="reveal relative z-[2] mx-auto max-w-2xl">
        <h2 className="font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl">
          {dict.home.final.title}
        </h2>
        <p className="mx-auto mt-5 max-w-md text-lg text-ivory/80">{dict.home.final.text}</p>
        <Link
          href={`/${lang}/book`}
          className="mt-10 inline-flex h-14 items-center rounded-full bg-champagne px-10 text-lg font-semibold text-espresso shadow-[0_10px_30px_-10px_rgba(198,167,125,0.8)] transition hover:bg-sand"
        >
          {dict.cta.book}
        </Link>
      </div>
    </section>
  );
}
