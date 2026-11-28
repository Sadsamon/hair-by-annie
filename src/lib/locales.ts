// To add Arabic later: add "ar" here, create src/content/dictionaries/ar.ts,
// and register it in src/lib/i18n.ts. Nothing else needs to change.
export const locales = ["fr", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fr";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}
