import type { Locale } from "@/lib/locales";

export function formatPrice(xaf: number, lang: Locale): string {
  return `${new Intl.NumberFormat(lang === "fr" ? "fr-FR" : "en-GB").format(xaf)} FCFA`;
}
