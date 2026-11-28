import { notFound } from "next/navigation";
import Hero from "@/components/home/Hero";
import CategoryTiles from "@/components/home/CategoryTiles";
import FeaturedGallery from "@/components/home/FeaturedGallery";
import AboutTeaser from "@/components/home/AboutTeaser";
import Testimonials from "@/components/home/Testimonials";
import FinalCta from "@/components/home/FinalCta";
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
    <>
      <Hero lang={lang} dict={dict} />
      <CategoryTiles lang={lang} dict={dict} />
      <FeaturedGallery lang={lang} dict={dict} />
      <AboutTeaser lang={lang} dict={dict} />
      <Testimonials dict={dict} />
      <FinalCta lang={lang} dict={dict} />
    </>
  );
}
