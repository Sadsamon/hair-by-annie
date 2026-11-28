import { fr, type Dictionary } from "@/content/dictionaries/fr";
import { en } from "@/content/dictionaries/en";
import type { Locale } from "./locales";

const dictionaries: Record<Locale, Dictionary> = { fr, en };

export function getDictionary(lang: Locale): Dictionary {
  return dictionaries[lang];
}

export type { Dictionary };
