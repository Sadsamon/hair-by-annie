// Builds a WhatsApp link with a ready-to-send message, so Annie can answer a customer in one tap.
export function whatsappNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (phone.trim().startsWith("+")) return digits;
  if (digits.startsWith("00")) return digits.slice(2);
  if (digits.length === 8) return `235${digits}`; // a local Chad number
  return digits;
}

type Booking = {
  reference: string;
  full_name: string;
  language: string;
  status: string;
  preferred_date: string;
  proposed_date: string | null;
  proposed_time: string | null;
};

const timeWords = {
  fr: { morning: "le matin", afternoon: "l'après-midi", evening: "en soirée", flexible: "" },
  en: { morning: "in the morning", afternoon: "in the afternoon", evening: "in the evening", flexible: "" },
} as const;

function longDate(iso: string, lang: "fr" | "en") {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", {
    timeZone: "UTC", weekday: "long", day: "numeric", month: "long",
  });
}

export function whatsappLink(b: Booking, phone: string): string {
  const lang = b.language === "en" ? "en" : "fr";
  const first = b.full_name.split(" ")[0];
  const when = (iso: string, t: string | null) =>
    `${longDate(iso, lang)}${t && timeWords[lang][t as keyof (typeof timeWords)["fr"]] ? " " + timeWords[lang][t as keyof (typeof timeWords)["fr"]] : ""}`;
  let text: string;
  if (lang === "fr") {
    const hi = `Bonjour ${first}, c'est Annie de Hair by Annie.`;
    if (b.status === "approved") text = `${hi} Votre demande ${b.reference} est approuvée pour le ${when(b.preferred_date, null)}. Je vous attends.`;
    else if (b.status === "declined") text = `${hi} Je ne peux malheureusement pas accepter votre demande ${b.reference}. Vous pouvez m'envoyer une nouvelle demande quand vous voulez.`;
    else if (b.status === "alternative_proposed" && b.proposed_date) text = `${hi} Pour votre demande ${b.reference}, je vous propose plutôt le ${when(b.proposed_date, b.proposed_time)}. Ce créneau vous convient-il ?`;
    else text = `${hi} Je vous écris au sujet de votre demande ${b.reference}.`;
  } else {
    const hi = `Hello ${first}, this is Annie from Hair by Annie.`;
    if (b.status === "approved") text = `${hi} Your request ${b.reference} is approved for ${when(b.preferred_date, null)}. See you then.`;
    else if (b.status === "declined") text = `${hi} Unfortunately I cannot accept your request ${b.reference}. You are welcome to send a new request any time.`;
    else if (b.status === "alternative_proposed" && b.proposed_date) text = `${hi} For your request ${b.reference}, I suggest ${when(b.proposed_date, b.proposed_time)} instead. Does that work for you?`;
    else text = `${hi} I am writing about your request ${b.reference}.`;
  }
  return `https://wa.me/${whatsappNumber(phone)}?text=${encodeURIComponent(text)}`;
}
