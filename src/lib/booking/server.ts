import "server-only";
import { randomInt } from "node:crypto";
import type { BookingInput } from "./schema";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no I, O, 0 or 1: easy to read aloud

export function generateReference(prefix = "HBA"): string {
  let out = `${prefix}-`;
  for (let i = 0; i < 6; i++) out += ALPHABET[randomInt(ALPHABET.length)];
  return out;
}

/** Recognises JPEG, PNG and WebP by their first bytes, whatever the file name says. */
export function sniffImage(bytes: Uint8Array): { mime: string; ext: string } | null {
  if (bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { mime: "image/jpeg", ext: "jpg" };
  if (bytes.length > 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return { mime: "image/png", ext: "png" };
  if (
    bytes.length > 12 &&
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) return { mime: "image/webp", ext: "webp" };
  return null;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const serviceLabels: Record<string, string> = {
  braids: "Braids",
  knotless: "Knotless braids",
  cornrows: "Cornrows",
  twists: "Twists",
  natural: "Cheveux naturels",
  other: "Autre / pas encore décidé",
};
const timeLabels: Record<string, string> = {
  morning: "Matin",
  afternoon: "Après-midi",
  evening: "Soirée",
  flexible: "Flexible",
};

/**
 * Emails Annie about a new request. Never throws: a failed email must not lose a booking.
 * Needs RESEND_API_KEY and NOTIFY_EMAIL (the address the Resend account was created with).
 */
export async function notifyAnnie(reference: string, data: BookingInput, hasPhoto: boolean): Promise<"sent" | "skipped" | "failed"> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL;
  if (!apiKey || !to) return "skipped";

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const lines: [string, string][] = [
    ["Référence", reference],
    ["Nom", data.fullName],
    ["Téléphone", data.phone],
    ["E-mail", data.email || "—"],
    ["Langue", data.language === "fr" ? "Français" : "English"],
    ["Service", serviceLabels[data.service] ?? data.service],
    ["Style choisi dans la galerie", data.hairstyle || "—"],
    ["Préférences", data.preferences || "—"],
    ["Date souhaitée", data.preferredDate],
    ["Moment", timeLabels[data.preferredTime] ?? data.preferredTime],
    ["Description de la coiffure", data.notes || "—"],
    ["Photo de référence", hasPhoto ? "Oui (visible dans le tableau de bord)" : "Non"],
  ];
  const text = ["Nouvelle demande de rendez-vous (en attente d'approbation)", "", ...lines.map(([k, v]) => `${k} : ${v}`)].join("\n");
  const html =
    `<h2 style="font-family:Georgia,serif">Nouvelle demande de rendez-vous</h2>` +
    `<p>Statut : <strong>en attente d'approbation</strong></p>` +
    `<table cellpadding="6" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:15px">` +
    lines.map(([k, v]) => `<tr><td style="color:#795a45;vertical-align:top">${escapeHtml(k)}</td><td>${escapeHtml(v)}</td></tr>`).join("") +
    `</table>` +
    (siteUrl ? `<p><a href="${escapeHtml(siteUrl)}/admin">Ouvrir le tableau de bord</a></p>` : "");

  try {
    const res = await fetch(process.env.RESEND_API_URL ?? "https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.RESEND_FROM ?? "Hair by Annie <onboarding@resend.dev>",
        to: [to],
        subject: `Nouvelle demande ${reference} : ${data.fullName}`,
        text,
        html,
      }),
    });
    return res.ok ? "sent" : "failed";
  } catch {
    return "failed";
  }
}


/** Sends a plain alert email to Annie. Never throws. */
async function sendAlert(subject: string, text: string, html: string): Promise<"sent" | "skipped" | "failed"> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL;
  if (!apiKey || !to) return "skipped";
  try {
    const res = await fetch(process.env.RESEND_API_URL ?? "https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.RESEND_FROM ?? "Hair by Annie <onboarding@resend.dev>", to: [to], subject, text, html }),
    });
    return res.ok ? "sent" : "failed";
  } catch {
    return "failed";
  }
}

export async function notifyAnnieOrder(
  reference: string,
  customer: { fullName: string; phone: string; email: string; note: string },
  lines: { name: string; quantity: number; unitPrice: number | null }[],
  total: number | null,
) {
  const money = (n: number) => `${new Intl.NumberFormat("fr-FR").format(n)} FCFA`;
  const rows = lines.map((l) => `${l.quantity} x ${l.name} (${l.unitPrice === null ? "prix à confirmer" : money(l.unitPrice)})`);
  const text = [
    "Nouvelle demande de commande (retrait au salon)",
    "",
    `Référence : ${reference}`,
    `Nom : ${customer.fullName}`,
    `Téléphone : ${customer.phone}`,
    `E-mail : ${customer.email || "—"}`,
    `Précisions : ${customer.note || "—"}`,
    "",
    ...rows,
    "",
    `Total : ${total === null ? "à confirmer" : money(total)}`,
  ].join("\n");
  const html =
    `<h2 style="font-family:Georgia,serif">Nouvelle demande de commande</h2><p>Retrait au salon, paiement avec Annie.</p>` +
    `<p><strong>${escapeHtml(reference)}</strong><br>${escapeHtml(customer.fullName)}<br>${escapeHtml(customer.phone)}<br>${escapeHtml(customer.email || "—")}<br>${escapeHtml(customer.note || "")}</p>` +
    `<ul>${rows.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}</ul>` +
    `<p>Total : <strong>${total === null ? "à confirmer" : escapeHtml(money(total))}</strong></p>` +
    (process.env.NEXT_PUBLIC_SITE_URL ? `<p><a href="${escapeHtml(process.env.NEXT_PUBLIC_SITE_URL)}/admin/orders">Ouvrir les commandes</a></p>` : "");
  return sendAlert(`Nouvelle commande ${reference} : ${customer.fullName}`, text, html);
}
