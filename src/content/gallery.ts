import type { Locale } from "@/lib/locales";

export type GalleryCategory =
  | "braids"
  | "knotless"
  | "cornrows"
  | "twists"
  | "natural"
  | "wigs"
  | "men";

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

// Order of the filter buttons on the gallery page.
export const categoryOrder: GalleryCategory[] = ["braids", "knotless", "cornrows", "twists", "natural", "wigs", "men"];

// Round category pictures on the homepage.
export const tileCategories = ["braids", "knotless", "cornrows", "twists", "natural", "wigs"] as const;

export const categoryTiles: Record<(typeof tileCategories)[number], string> = {
  braids: "/photos/tile-braids.webp",
  knotless: "/photos/tile-knotless.webp",
  cornrows: "/photos/tile-cornrows.webp",
  twists: "/photos/tile-twists.webp",
  natural: "/photos/tile-natural.webp",
  wigs: "/photos/tile-wigs.webp",
};

export const gallery: GalleryItem[] = [
  {
    id: "french-curls-cornrows",
    src: "/photos/french-curls-cornrows.webp",
    width: 1612,
    height: 2000,
    category: "cornrows",
    alt: { fr: "Cornrows en motif sur le dessus, prolongés par de longues boucles ombrées brun et miel", en: "Patterned cornrows on top flowing into long ombré brown and honey curls" },
    caption: { fr: "Cornrows et French curls ombrés", en: "Cornrows with ombré French curls" },
    placeholder: false,
  },
  {
    id: "stitch-braids-ponytail",
    src: "/photos/stitch-braids-ponytail.webp",
    width: 1553,
    height: 2000,
    category: "cornrows",
    alt: { fr: "Stitch braids dessinées en éventail, relevées en queue haute avec mèches bouclées", en: "Fan-shaped stitch braids swept into a high ponytail with curled strands" },
    caption: { fr: "Stitch braids en queue haute", en: "Stitch braids in a high ponytail" },
    placeholder: false,
  },
  {
    id: "stitch-cornrows",
    src: "/photos/stitch-cornrows.webp",
    width: 1467,
    height: 2000,
    category: "cornrows",
    alt: { fr: "Cornrows épais et fins alternés, lignes nettes et contours dessinés", en: "Alternating thick and fine cornrows with clean lines and a sculpted hairline" },
    caption: { fr: "Stitch cornrows, lignes nettes", en: "Stitch cornrows with clean lines" },
    placeholder: false,
  },
  {
    id: "cornrows-kids-swirl",
    src: "/photos/cornrows-kids-swirl.webp",
    width: 1000,
    height: 1000,
    category: "cornrows",
    alt: { fr: "Cornrows dessinant des spirales, coiffure pour enfant", en: "Cornrows forming swirls, a children's hairstyle" },
    caption: { fr: "Cornrows en spirales", en: "Swirl cornrows" },
    placeholder: false,
  },
  {
    id: "halo-braids-curls",
    src: "/photos/halo-braids-curls.webp",
    width: 1590,
    height: 2000,
    category: "braids",
    alt: { fr: "Grosses tresses collées relevées en chignon bas, avec boucles libres devant", en: "Thick braids pinned into a low bun with loose curls at the front" },
    caption: { fr: "Tresses en couronne, boucles libres", en: "Halo braids with loose curls" },
    placeholder: false,
  },
  {
    id: "jumbo-box-braids",
    src: "/photos/jumbo-box-braids.webp",
    width: 1571,
    height: 2000,
    category: "braids",
    alt: { fr: "Grosses box braids noires et miel, raie centrale", en: "Jumbo box braids in black and honey blonde with a centre parting" },
    caption: { fr: "Jumbo box braids bicolores", en: "Two-tone jumbo box braids" },
    placeholder: false,
  },
  {
    id: "braids-curly-ends",
    src: "/photos/braids-curly-ends.webp",
    width: 1100,
    height: 1467,
    category: "braids",
    alt: { fr: "Cornrows se prolongeant en longues tresses aux pointes bouclées, vue de profil", en: "Cornrows flowing into long braids with curly ends, side view" },
    caption: { fr: "Cornrows et tresses, pointes bouclées", en: "Cornrows and braids with curly ends" },
    placeholder: false,
  },
  {
    id: "boho-knotless",
    src: "/photos/boho-knotless.webp",
    width: 1600,
    height: 2000,
    category: "knotless",
    alt: { fr: "Knotless braids fines avec longues boucles libres, style bohème", en: "Fine knotless braids with long loose curls, a boho look" },
    caption: { fr: "Knotless boho aux boucles longues", en: "Boho knotless braids with long curls" },
    placeholder: false,
  },
  {
    id: "knotless-protective",
    src: "/photos/knotless-protective.webp",
    width: 1425,
    height: 2000,
    category: "knotless",
    alt: { fr: "Knotless braids régulières avec raies carrées bien dessinées", en: "Even knotless braids with neat square partings" },
    caption: { fr: "Knotless braids, raies nettes", en: "Knotless braids with neat parting" },
    placeholder: false,
  },
  {
    id: "passion-twists",
    src: "/photos/passion-twists.webp",
    width: 1483,
    height: 2000,
    category: "twists",
    alt: { fr: "Passion twists bouclées aux pointes en spirale", en: "Curly passion twists with spiral ends" },
    caption: { fr: "Passion twists", en: "Passion twists" },
    placeholder: false,
  },
  {
    id: "senegalese-twists",
    src: "/photos/senegalese-twists.webp",
    width: 1459,
    height: 2000,
    category: "twists",
    alt: { fr: "Senegalese twists régulières, vue de dessus", en: "Even Senegalese twists, top view" },
    caption: { fr: "Senegalese twists", en: "Senegalese twists" },
    placeholder: false,
  },
  {
    id: "twists-updo",
    src: "/photos/twists-updo.webp",
    width: 1100,
    height: 1467,
    category: "twists",
    alt: { fr: "Twists épais relevés en chignon sculpté", en: "Thick twists swept into a sculpted updo" },
    caption: { fr: "Twists en chignon sculpté", en: "Sculpted twist updo" },
    placeholder: false,
  },
  {
    id: "locs-ombre",
    src: "/photos/locs-ombre.webp",
    width: 1553,
    height: 2000,
    category: "natural",
    alt: { fr: "Locs avec reflets miel vers les pointes", en: "Locs with honey highlights towards the ends" },
    caption: { fr: "Locs aux reflets chauds", en: "Locs with warm highlights" },
    placeholder: false,
  },
  {
    id: "natural-puffs",
    src: "/photos/natural-puffs.webp",
    width: 1100,
    height: 1415,
    category: "natural",
    alt: { fr: "Cheveux naturels coiffés en deux afro puffs", en: "Natural hair styled in two afro puffs" },
    caption: { fr: "Deux afro puffs", en: "Twin afro puffs" },
    placeholder: true,
  },
  {
    id: "sleek-bun",
    src: "/photos/sleek-bun.webp",
    width: 1552,
    height: 2000,
    category: "wigs",
    alt: { fr: "Chignon lissé avec raie triangulaire et contours soignés", en: "Sleek bun with a triangle parting and neat edges" },
    caption: { fr: "Chignon lissé, contours soignés", en: "Sleek bun with neat edges" },
    placeholder: false,
  },
  {
    id: "body-wave-wig",
    src: "/photos/body-wave-wig.webp",
    width: 1574,
    height: 2000,
    category: "wigs",
    alt: { fr: "Longues ondulations brillantes avec raie centrale", en: "Long glossy waves with a centre parting" },
    caption: { fr: "Body wave, raie centrale", en: "Body wave with centre parting" },
    placeholder: false,
  },
  {
    id: "curly-wig-profile",
    src: "/photos/curly-wig-profile.webp",
    width: 1600,
    height: 2000,
    category: "wigs",
    alt: { fr: "Boucles profondes et volumineuses, vue de profil", en: "Voluminous deep curls, side view" },
    caption: { fr: "Boucles profondes, contours soignés", en: "Deep curls with neat edges" },
    placeholder: false,
  },
  {
    id: "pixie-waves",
    src: "/photos/pixie-waves.webp",
    width: 1789,
    height: 2000,
    category: "wigs",
    alt: { fr: "Coupe courte avec ondulations souples", en: "Short pixie cut with soft waves" },
    caption: { fr: "Coupe courte ondulée", en: "Short waved pixie cut" },
    placeholder: false,
  },
  {
    id: "updo-bun-curls",
    src: "/photos/updo-bun-curls.webp",
    width: 1100,
    height: 1467,
    category: "wigs",
    alt: { fr: "Chignon haut avec mèches bouclées encadrant le visage", en: "High bun with curled strands framing the face" },
    caption: { fr: "Chignon haut et mèches bouclées", en: "High bun with curled strands" },
    placeholder: false,
  },
  {
    id: "men-braids",
    src: "/photos/men-braids.webp",
    width: 1600,
    height: 1640,
    category: "men",
    alt: { fr: "Tresses plaquées dessinant une étoile sur le dessus, côtés rasés", en: "Flat braids forming a star pattern on top with shaved sides" },
    caption: { fr: "Tresses graphiques pour homme", en: "Graphic braids for men" },
    placeholder: false,
  },
];

export const featuredIds = [
  "french-curls-cornrows",
  "passion-twists",
  "jumbo-box-braids",
  "stitch-braids-ponytail",
  "body-wave-wig",
  "locs-ombre",
];

export function featuredItems(): GalleryItem[] {
  return featuredIds
    .map((id) => gallery.find((g) => g.id === id))
    .filter((g): g is GalleryItem => Boolean(g));
}
