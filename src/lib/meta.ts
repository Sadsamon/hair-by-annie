import type { Metadata } from "next";
import type { Locale } from "./locales";

export function pageMeta(lang: Locale, path: string, title: string, description: string): Metadata {
  return {
    title: `${title} | Hair by Annie`,
    description,
    alternates: {
      canonical: `/${lang}${path}`,
      languages: { fr: `/fr${path}`, en: `/en${path}`, "x-default": `/fr${path}` },
    },
  };
}
