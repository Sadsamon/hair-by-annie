import { fr } from "@/content/dictionaries/fr";

export type Status = keyof typeof fr.status.labels;
export const statusOrder: Status[] = ["pending", "alternative_proposed", "approved", "declined", "cancelled"];
export const statusLabel = (s: string) => fr.status.labels[s as Status] ?? s;

export const badgeClass: Record<Status, string> = {
  pending: "bg-sand text-chocolate",
  approved: "bg-green-100 text-green-900",
  declined: "bg-red-100 text-red-900",
  alternative_proposed: "bg-champagne/40 text-espresso",
  cancelled: "bg-neutral-200 text-neutral-800",
};

export const serviceLabel = (s: string) =>
  s === "other" ? "Autre / pas encore décidé" : (fr.services.items[s as keyof typeof fr.services.items]?.name ?? s);
export const timeLabel = (t: string | null) => (t ? (fr.booking.times[t as keyof typeof fr.booking.times] ?? t) : "");

export const dayLong = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("fr-FR", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" });
export const dayShort = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("fr-FR", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" });
export const sentOn = (ts: string) =>
  new Date(ts).toLocaleString("fr-FR", { timeZone: "Africa/Ndjamena", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

export type OrderStatus = "pending" | "confirmed" | "ready" | "collected" | "cancelled";
export const orderStatusOrder: OrderStatus[] = ["pending", "confirmed", "ready", "collected", "cancelled"];
export const orderStatusLabel: Record<OrderStatus, string> = {
  pending: "Nouvelle",
  confirmed: "Confirmée",
  ready: "Prête au retrait",
  collected: "Retirée",
  cancelled: "Annulée",
};
export const orderBadge: Record<OrderStatus, string> = {
  pending: "bg-sand text-chocolate",
  confirmed: "bg-champagne/40 text-espresso",
  ready: "bg-green-100 text-green-900",
  collected: "bg-neutral-200 text-neutral-800",
  cancelled: "bg-red-100 text-red-900",
};
export const availabilityLabel: Record<string, string> = { available: "Disponible", on_order: "Sur commande", sold_out: "Épuisé" };
export const money = (n: number) => `${new Intl.NumberFormat("fr-FR").format(n)} FCFA`;
