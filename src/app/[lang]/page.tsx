import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/locales";

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);

  return (
    <section className="bg-espresso text-ivory">
      <div className="mx-auto flex min-h-[70vh] max-w-7xl flex-col justify-center px-4 py-20 sm:px-6 lg:px-8">
        <p className="text-sm uppercase tracking-[0.25em] text-champagne">
          {dict.hero.eyebrow}
        </p>
        <h1 className="mt-5 max-w-3xl font-serif text-4xl leading-tight sm:text-5xl lg:text-7xl">
          {dict.hero.title}
        </h1>
        <p className="mt-6 max-w-xl text-lg text-ivory/80">{dict.hero.text}</p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link
            href={`/${lang}/book`}
            className="inline-flex h-12 items-center justify-center rounded-full bg-champagne px-7 font-semibold text-espresso transition-colors hover:bg-sand"
          >
            {dict.cta.book}
          </Link>
          <Link
            href={`/${lang}/gallery`}
            className="inline-flex h-12 items-center justify-center rounded-full border border-champagne/60 px-7 font-semibold text-ivory transition-colors hover:border-champagne hover:text-champagne"
          >
            {dict.cta.discover}
          </Link>
        </div>
      </div>
    </section>
  );
}
