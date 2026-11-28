import type { Locale } from "@/lib/locales";

export type GalleryCategory = "braids" | "cornrows" | "twists" | "natural" | "wigs";

export type GalleryItem = {
  id: string;
  src: string;
  width: number;
  height: number;
  category: GalleryCategory;
  alt: Record<Locale, string>;
  caption: Record<Locale, string>;
  // true = temporary stand-in photo, to be replaced by a real client photo
  placeholder: boolean;
};

export const categoryOrder: GalleryCategory[] = ["braids", "cornrows", "twists", "natural", "wigs"];

export const categoryTiles: Record<GalleryCategory, string> = {
  braids: "/photos/tile-braids.webp",
  cornrows: "/photos/tile-cornrows.webp",
  twists: "/photos/tile-twists.webp",
  natural: "/photos/tile-natural.webp",
  wigs: "/photos/tile-wigs.webp",
};

export const gallery: GalleryItem[] = [
  {
    id: "braids-curly-ends",
    src: "/photos/braids-curly-ends.webp",
    width: 1100,
    height: 1467,
    category: "braids",
    alt: {
      fr: "Cornrows se prolongeant en longues tresses aux pointes bouclées, vue de profil",
      en: "Cornrows flowing into long braids with curly ends, side view",
    },
    caption: { fr: "Cornrows et tresses, pointes bouclées", en: "Cornrows and braids with curly ends" },
    placeholder: false,
  },
  {
    id: "twists-updo",
    src: "/photos/twists-updo.webp",
    width: 1100,
    height: 1467,
    category: "twists",
    alt: {
      fr: "Twists épais relevés en chignon sculpté",
      en: "Thick twists swept into a sculpted updo",
    },
    caption: { fr: "Twists en chignon sculpté", en: "Sculpted twist updo" },
    placeholder: false,
  },
  {
    id: "updo-bun-curls",
    src: "/photos/updo-bun-curls.webp",
    width: 1100,
    height: 1467,
    category: "wigs",
    alt: {
      fr: "Chignon haut avec mèches bouclées encadrant le visage",
      en: "High bun with curled strands framing the face",
    },
    caption: { fr: "Chignon haut et mèches bouclées", en: "High bun with curled strands" },
    placeholder: false,
  },
  {
    id: "cornrows-kids-swirl",
    src: "/photos/cornrows-kids-swirl.webp",
    width: 1000,
    height: 1000,
    category: "cornrows",
    alt: {
      fr: "Cornrows dessinant des spirales, coiffure pour enfant",
      en: "Cornrows forming swirls, a children's hairstyle",
    },
    caption: { fr: "Cornrows en spirales", en: "Swirl cornrows" },
    placeholder: false,
  },
  {
    id: "natural-puffs",
    src: "/photos/natural-puffs.webp",
    width: 1100,
    height: 1415,
    category: "natural",
    alt: {
      fr: "Cheveux naturels coiffés en deux afro puffs",
      en: "Natural hair styled in two afro puffs",
    },
    caption: { fr: "Deux afro puffs", en: "Twin afro puffs" },
    placeholder: true,
  },
  {
    id: "wig-long-highlights",
    src: "/photos/wig-long-highlights.webp",
    width: 1040,
    height: 1300,
    category: "wigs",
    alt: {
      fr: "Longueurs lisses aux reflets miel, raie au milieu",
      en: "Long straight hair with honey highlights and a centre parting",
    },
    caption: { fr: "Longueurs lisses, reflets miel", en: "Long straight hair, honey highlights" },
    placeholder: true,
  },
  {
    id: "wig-curly-bob",
    src: "/photos/wig-curly-bob.webp",
    width: 720,
    height: 960,
    category: "wigs",
    alt: {
      fr: "Carré bouclé aux reflets chauds",
      en: "Curled bob with warm highlights",
    },
    caption: { fr: "Carré bouclé, reflets chauds", en: "Curled bob, warm highlights" },
    placeholder: true,
  },
  {
    id: "wig-bob-curls",
    src: "/photos/wig-bob-curls.webp",
    width: 800,
    height: 1000,
    category: "wigs",
    alt: {
      fr: "Carré aux boucles souples et brillantes",
      en: "Bob with soft, glossy curls",
    },
    caption: { fr: "Carré aux boucles souples", en: "Bob with soft curls" },
    placeholder: true,
  },
  {
    id: "wig-deep-curls",
    src: "/photos/wig-deep-curls.webp",
    width: 700,
    height: 940,
    category: "wigs",
    alt: {
      fr: "Boucles profondes et volumineuses, raie au milieu",
      en: "Voluminous deep curls with a centre parting",
    },
    caption: { fr: "Boucles profondes", en: "Deep curls" },
    placeholder: true,
  },
];

export const featuredIds = [
  "braids-curly-ends",
  "twists-updo",
  "wig-long-highlights",
  "updo-bun-curls",
  "cornrows-kids-swirl",
  "natural-puffs",
];

export function featuredItems(): GalleryItem[] {
  return featuredIds
    .map((id) => gallery.find((g) => g.id === id))
    .filter((g): g is GalleryItem => Boolean(g));
}
