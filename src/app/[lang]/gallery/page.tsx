import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Arcs from "@/components/home/Arcs";
import GalleryBrowser from "@/components/GalleryBrowser";
import { gallery } from "@/content/gallery";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/locales";

type PageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = getDictionary(lang);
  return {
    title: `${dict.nav.gallery} | Hair by Annie`,
    description: dict.gallery.text,
    alternates: {
      canonical: `/${lang}/gallery`,
      languages: { fr: "/fr/gallery", en: "/en/gallery", "x-default": "/fr/gallery" },
    },
  };
}

export default async function GalleryPage({ params }: PageProps) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);

  return (
    <>
      <section className="grain relative isolate overflow-hidden bg-gradient-to-br from-espresso to-chocolate px-4 py-16 text-ivory sm:px-6 lg:px-8 lg:py-24">
        <Arcs className="-right-10 -top-10 hidden h-[480px] w-[480px] lg:block" />
        <div className="relative z-[2] mx-auto max-w-7xl">
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-champagne">
            {dict.gallery.eyebrow}
          </p>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl">
            {dict.gallery.title}
          </h1>
          <p className="mt-5 max-w-xl text-lg text-ivory/80">{dict.gallery.text}</p>
        </div>
      </section>

      <section className="bg-sand px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="mx-auto max-w-7xl">
          <GalleryBrowser lang={lang} dict={dict} items={gallery} />
        </div>
      </section>
    </>
  );
}
