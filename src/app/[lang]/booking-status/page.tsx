import type { Metadata } from "next";
import { notFound } from "next/navigation";
import StatusLookup from "@/components/booking/StatusLookup";
import Arcs from "@/components/home/Arcs";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/locales";
import { pageMeta } from "@/lib/meta";

type PageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = getDictionary(lang);
  return { ...pageMeta(lang, "/booking-status", dict.status.title, dict.status.intro), robots: { index: false, follow: false } };
}

export default async function BookingStatusPage({ params }: PageProps) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);

  return (
    <>
      <section className="grain relative isolate overflow-hidden bg-gradient-to-br from-espresso to-chocolate px-4 py-14 text-ivory sm:px-6 lg:px-8 lg:py-20">
        <Arcs className="-right-10 -top-10 hidden h-[480px] w-[480px] lg:block" />
        <div className="relative z-[2] mx-auto max-w-3xl">
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-champagne">{dict.status.eyebrow}</p>
          <h1 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">{dict.status.title}</h1>
          <p className="mt-5 text-lg text-ivory/80">{dict.status.intro}</p>
        </div>
      </section>
      <section className="bg-ivory px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="mx-auto max-w-3xl">
          <StatusLookup lang={lang} dict={dict} />
        </div>
      </section>
    </>
  );
}
