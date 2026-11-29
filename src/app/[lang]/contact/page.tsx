import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SocialIcons from "@/components/SocialIcons";
import Arcs from "@/components/home/Arcs";
import { business } from "@/content/site";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/locales";
import { pageMeta } from "@/lib/meta";

type PageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = getDictionary(lang);
  return pageMeta(lang, "/contact", dict.nav.contact, dict.contact.text);
}

export default async function ContactPage({ params }: PageProps) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const { contact } = business;
  const toConfirm = dict.footer.toConfirm;

  const label = "text-xs font-medium uppercase tracking-[0.25em] text-mocha";
  const row = "border-b border-champagne/40 py-5 last:border-b-0";

  return (
    <>
      <section className="grain relative isolate overflow-hidden bg-gradient-to-br from-espresso to-chocolate px-4 py-16 text-ivory sm:px-6 lg:px-8 lg:py-24">
        <Arcs className="-right-10 -top-10 hidden h-[480px] w-[480px] lg:block" />
        <div className="relative z-[2] mx-auto max-w-7xl">
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-champagne">{dict.contact.eyebrow}</p>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl">
            {dict.contact.title}
          </h1>
          <p className="mt-5 max-w-xl text-lg text-ivory/80">{dict.contact.text}</p>
        </div>
      </section>

      <section className="bg-ivory px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="font-serif text-3xl text-espresso">{dict.contact.details}</h2>
            <dl className="mt-6 rounded-sm border border-champagne/60 bg-white/60 px-6">
              <div className={row}>
                <dt className={label}>{dict.footer.phone}</dt>
                <dd className="mt-2 flex flex-wrap items-center gap-3 text-xl text-espresso">
                  {contact.phone ? (
                    <>
                      <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="hover:text-mocha">
                        {contact.phone}
                      </a>
                      <a
                        href={`tel:${contact.phone.replace(/\s/g, "")}`}
                        className="inline-flex h-10 items-center rounded-full border border-espresso px-5 text-sm font-semibold transition hover:bg-espresso hover:text-ivory"
                      >
                        {dict.contact.call}
                      </a>
                    </>
                  ) : (
                    toConfirm
                  )}
                </dd>
              </div>
              <div className={row}>
                <dt className={label}>{dict.footer.email}</dt>
                <dd className="mt-2 flex flex-wrap items-center gap-3 text-xl text-espresso">
                  {contact.email ? (
                    <>
                      <a href={`mailto:${contact.email}`} className="break-all hover:text-mocha">
                        {contact.email}
                      </a>
                      <a
                        href={`mailto:${contact.email}`}
                        className="inline-flex h-10 items-center rounded-full border border-espresso px-5 text-sm font-semibold transition hover:bg-espresso hover:text-ivory"
                      >
                        {dict.contact.write}
                      </a>
                    </>
                  ) : (
                    toConfirm
                  )}
                </dd>
              </div>
              <div className={row}>
                <dt className={label}>{dict.footer.address}</dt>
                <dd className="mt-2 text-lg text-espresso">{contact.address ? contact.address[lang] : toConfirm}</dd>
              </div>
              <div className={row}>
                <dt className={label}>{dict.footer.hours}</dt>
                <dd className="mt-2 text-lg text-espresso">{contact.hours ?? toConfirm}</dd>
              </div>
            </dl>

            <div className="mt-8 rounded-sm bg-espresso px-6 py-7 text-ivory">
              <p className="text-xs font-medium uppercase tracking-[0.25em] text-champagne">{dict.contact.social}</p>
              <SocialIcons className="mt-4" />
            </div>
          </div>

          <div>
            <h2 className="font-serif text-3xl text-espresso">{dict.contact.mapTitle}</h2>
            <div className="mt-6 flex min-h-64 items-center justify-center rounded-sm border border-dashed border-champagne bg-sand px-6 py-12 text-center text-mocha lg:min-h-[22rem]">
              <p className="max-w-xs">{dict.contact.mapPlaceholder}</p>
            </div>
            <Link
              href={`/${lang}/book`}
              className="mt-8 inline-flex h-13 items-center rounded-full bg-espresso px-8 font-semibold text-ivory transition hover:bg-chocolate"
            >
              {dict.contact.book}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
