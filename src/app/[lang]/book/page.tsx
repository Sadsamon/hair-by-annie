import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BookingForm from "@/components/booking/BookingForm";
import Arcs from "@/components/home/Arcs";
import { gallery, type GalleryCategory } from "@/content/gallery";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/locales";
import { pageMeta } from "@/lib/meta";
import type { ServiceValue } from "@/lib/booking/schema";

type PageProps = { params: Promise<{ lang: string }> };

const serviceFor = (c: GalleryCategory): ServiceValue => (c === "wigs" || c === "men" ? "other" : c);

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = getDictionary(lang);
  return pageMeta(lang, "/book", dict.booking.title, dict.booking.intro);
}

export default async function BookPage({ params }: PageProps) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const styles = gallery.map((g) => ({ id: g.id, caption: g.caption, service: serviceFor(g.category) }));

  return (
    <>
      <section className="grain relative isolate overflow-hidden bg-gradient-to-br from-espresso to-chocolate px-4 py-14 text-ivory sm:px-6 lg:px-8 lg:py-20">
        <Arcs className="-right-10 -top-10 hidden h-[480px] w-[480px] lg:block" />
        <div className="relative z-[2] mx-auto max-w-3xl">
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-champagne">{dict.booking.eyebrow}</p>
          <h1 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">{dict.booking.title}</h1>
          <p className="mt-5 text-lg text-ivory/80">{dict.booking.intro}</p>
          <Link href={`/${lang}/booking-status`} className="mt-6 inline-flex min-h-11 items-center text-champagne underline underline-offset-4 hover:text-sand">
            {dict.booking.trackLink}
          </Link>
        </div>
      </section>
      <section className="bg-ivory px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="mx-auto max-w-3xl">
          <BookingForm lang={lang} dict={dict} styles={styles} />
        </div>
      </section>
    </>
  );
}
