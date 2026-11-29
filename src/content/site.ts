import type { Locale } from "@/lib/locales";

// Editable business details. A value of null means "not confirmed yet":
// the website then shows a clearly labelled placeholder instead of inventing one.
export const business = {
  name: "Hair by Annie",
  tagline: "Where Beauty Meets Talent.",
  contact: {
    phone: "+235 61 47 64 07" as string | null,
    email: "annienodjitoloum4@gmail.com" as string | null,
    address: {
      fr: "Non loin de l'école Pantalon, alignement de café Noura, troisième porte à gauche",
      en: "Near École Pantalon, in line with Café Noura, third door on the left",
    } as Record<Locale, string> | null,
    hours: null as string | null,
    whatsappUrl: null as string | null,
  },
  social: {
    instagram: {
      handle: "hairbyanniiie",
      url: "https://www.instagram.com/hairbyanniiie",
    } as { handle: string; url: string } | null,
    tiktok: {
      handle: "@im.annie99",
      url: "https://www.tiktok.com/@im.annie99",
    } as { handle: string; url: string } | null,
    facebook: {
      handle: "Hair by Annie",
      url: "https://www.facebook.com/share/1ghQSHjFPh/",
    } as { handle: string; url: string } | null,
  },
};
