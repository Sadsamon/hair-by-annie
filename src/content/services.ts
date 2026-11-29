import type { GalleryCategory } from "./gallery";

export type ServiceKey = "braids" | "knotless" | "cornrows" | "twists" | "natural";

// Confirmed service categories. Names and descriptions live in the language files;
// photos come from the gallery. Prices are by quotation, so none are listed.
export const services: { key: ServiceKey; category: GalleryCategory; coverId: string }[] = [
  { key: "braids", category: "braids", coverId: "jumbo-box-braids" },
  { key: "knotless", category: "knotless", coverId: "knotless-protective" },
  { key: "cornrows", category: "cornrows", coverId: "stitch-cornrows" },
  { key: "twists", category: "twists", coverId: "passion-twists" },
  { key: "natural", category: "natural", coverId: "locs-ombre" },
];
