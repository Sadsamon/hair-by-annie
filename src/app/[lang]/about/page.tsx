import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import Arcs from "@/components/home/Arcs";
import FinalCta from "@/components/home/FinalCta";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/locales";
import { pageMeta } from "@/lib/meta";

type PageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = getDictionary(lang);
  return pageMeta(lang, "/about", dict.nav.about, dict.about.intro);
}

export default async function AboutPage({ params }: PageProps) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);

  return (
    <>
      <section className="grain relative isolate overflow-hidden bg-gradient-to-br from-espresso to-chocolate px-4 py-16 text-ivory sm:px-6 lg:px-8 lg:py-24">
        <Arcs className="-right-10 -top-10 hidden h-[480px] w-[480px] lg:block" />
        <div className="relative z-[2] mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-champagne">{dict.about.eyebrow}</p>
            <h1 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl">{dict.about.title}</h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-ivory/80">{dict.about.intro}</p>
          </div>
          <div className="relative mx-auto w-full max-w-sm">
            <div aria-hidden="true" className="absolute inset-0 -bottom-4 -right-4 border border-champagne/60" />
            <Image
              src="/photos/about-annie.webp"
              alt={dict.hero.portraitAlt}
              width={1280}
              height={1600}
              priority
              sizes="(min-width: 1024px) 24rem, 80vw"
              className="relative h-auto w-full"
            />
          </div>
        </div>
      </section>

      <section className="bg-ivory px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="reveal mx-auto max-w-6xl text-center">
          <h2 className="font-serif text-3xl text-espresso sm:text-4xl lg:text-5xl">{dict.about.valuesTitle}</h2>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {dict.about.values.map((v, i) => (
              <li key={v.title} className="rounded-sm border border-champagne/60 bg-white/60 px-6 py-9 text-left">
                <p className="font-serif text-4xl text-champagne">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-3 font-serif text-xl text-espresso">{v.title}</h3>
                <p className="mt-2 text-mocha">{v.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-sand px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="reveal mx-auto max-w-3xl text-center">
          <h2 className="font-serif text-3xl text-espresso sm:text-4xl">{dict.about.annieTitle}</h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-mocha">{dict.about.annieText}</p>
          <p className="mx-auto mt-6 w-fit rounded-sm border border-dashed border-champagne px-5 py-3 text-sm text-mocha">
            {dict.about.annieNote}
          </p>
        </div>
      </section>

      <FinalCta lang={lang} dict={dict} />
    </>
  );
}
