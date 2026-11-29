import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Arcs from "@/components/home/Arcs";
import { gallery } from "@/content/gallery";
import { services } from "@/content/services";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/locales";
import { pageMeta } from "@/lib/meta";

type PageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = getDictionary(lang);
  return pageMeta(lang, "/services", dict.nav.services, dict.services.text);
}

export default async function ServicesPage({ params }: PageProps) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);

  return (
    <>
      <section className="grain relative isolate overflow-hidden bg-gradient-to-br from-espresso to-chocolate px-4 py-16 text-ivory sm:px-6 lg:px-8 lg:py-24">
        <Arcs className="-right-10 -top-10 hidden h-[480px] w-[480px] lg:block" />
        <div className="relative z-[2] mx-auto max-w-7xl">
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-champagne">{dict.services.eyebrow}</p>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl">
            {dict.services.title}
          </h1>
          <p className="mt-5 max-w-xl text-lg text-ivory/80">{dict.services.text}</p>
        </div>
      </section>

      {services.map((svc, idx) => {
        const cover = gallery.find((g) => g.id === svc.coverId);
        if (!cover) return null;
        const examples = gallery.filter((g) => g.category === svc.category && g.id !== svc.coverId).slice(0, 3);
        const item = dict.services.items[svc.key];
        const flip = idx % 2 === 1;
        return (
          <section
            key={svc.key}
            id={svc.key}
            className={`scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8 lg:py-24 ${idx % 2 === 0 ? "bg-ivory" : "bg-sand"}`}
          >
            <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2 lg:gap-20">
              <div className={`reveal relative mx-auto w-full max-w-md lg:max-w-none ${flip ? "lg:order-2" : ""}`}>
                <div
                  aria-hidden="true"
                  className={`absolute inset-0 border border-champagne ${flip ? "-bottom-3 -left-3" : "-bottom-3 -right-3"}`}
                />
                <Image
                  src={cover.src}
                  alt={cover.alt[lang]}
                  width={cover.width}
                  height={cover.height}
                  sizes="(min-width: 1024px) 36rem, 90vw"
                  className="relative h-auto w-full"
                />
              </div>

              <div className="reveal">
                <p className="font-serif text-5xl text-champagne">{String(idx + 1).padStart(2, "0")}</p>
                <h2 className="mt-2 font-serif text-3xl text-espresso sm:text-4xl">{item.name}</h2>
                <p className="mt-5 max-w-lg text-lg leading-relaxed text-mocha">{item.desc}</p>

                <p className="mt-6 inline-flex w-fit rounded-full border border-champagne px-4 py-1 text-sm font-medium text-chocolate">
                  {dict.services.quote}
                </p>
                <p className="mt-2 max-w-md text-sm text-mocha">{dict.services.quoteNote}</p>

                {examples.length > 0 && (
                  <div className="mt-8">
                    <p className="text-xs font-medium uppercase tracking-[0.25em] text-mocha">{dict.services.examples}</p>
                    <ul className="mt-3 flex gap-3">
                      {examples.map((ex) => (
                        <li key={ex.id}>
                          <Link
                            href={`/${lang}/gallery?category=${ex.category}`}
                            aria-label={ex.caption[lang]}
                            className="relative block h-20 w-20 overflow-hidden rounded-sm ring-1 ring-champagne/60 transition hover:ring-2 sm:h-24 sm:w-24"
                          >
                            <Image src={ex.src} alt="" fill sizes="6rem" className="object-cover" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <Link
                  href={`/${lang}/book?service=${svc.key}`}
                  className="mt-9 inline-flex h-13 items-center rounded-full bg-espresso px-8 font-semibold text-ivory transition hover:bg-chocolate"
                >
                  {dict.services.request}
                </Link>
              </div>
            </div>
          </section>
        );
      })}

      <section className="grain relative isolate overflow-hidden bg-gradient-to-br from-espresso to-chocolate px-4 py-20 text-center text-ivory sm:px-6 lg:py-28">
        <div className="relative z-[2] mx-auto max-w-2xl">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl">{dict.services.bottomTitle}</h2>
          <p className="mx-auto mt-5 max-w-md text-lg text-ivory/80">{dict.services.bottomText}</p>
          <Link
            href={`/${lang}/book`}
            className="mt-9 inline-flex h-14 items-center rounded-full bg-champagne px-9 text-lg font-semibold text-espresso transition hover:bg-sand"
          >
            {dict.cta.book}
          </Link>
        </div>
      </section>
    </>
  );
}
