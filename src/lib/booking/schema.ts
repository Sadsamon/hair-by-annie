import { z } from "zod";

export const serviceValues = ["braids", "knotless", "cornrows", "twists", "natural", "other"] as const;
export const timeValues = ["morning", "afternoon", "evening", "flexible"] as const;
export const referencePattern = /^HBA-[A-HJ-NP-Z2-9]{6}$/;

export type ServiceValue = (typeof serviceValues)[number];
export type TimeValue = (typeof timeValues)[number];

/** Today's date in N'Djamena (YYYY-MM-DD), whatever the visitor's own time zone. */
export function todayInChad(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Ndjamena",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function isRealDate(v: string) {
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

function addDays(isoDate: string, days: number) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

const emailPattern = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// Error messages are codes. The page turns each code into text in the visitor's language.
export const bookingSchema = z.object({
  fullName: z.string().trim().min(2, "name_short").max(100, "name_long"),
  phone: z
    .string()
    .trim()
    .regex(/^[+()\d\s.-]{6,30}$/, "phone_invalid")
    .refine((v) => {
      const n = v.replace(/\D/g, "").length;
      return n >= 6 && n <= 15;
    }, "phone_invalid"),
  email: z
    .string()
    .trim()
    .max(200, "email_invalid")
    .refine((v) => v === "" || emailPattern.test(v), "email_invalid"),
  language: z.enum(["fr", "en"], "language_invalid"),
  service: z
    .enum(["", ...serviceValues], "service_required")
    .transform((v) => (v === "" ? ("other" as const) : v)),
  hairstyle: z.string().trim().max(200, "too_long"),
  preferences: z.string().trim().max(500, "too_long"),
  preferredDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "date_required")
    .refine(isRealDate, "date_required")
    .refine((v) => v >= todayInChad(), "date_past")
    .refine((v) => v <= addDays(todayInChad(), 366), "date_far"),
  preferredTime: z
    .enum(["", ...timeValues], "time_required")
    .transform((v) => (v === "" ? ("flexible" as const) : v)),
  notes: z.string().trim().max(1000, "too_long"),
});

export type BookingInput = z.infer<typeof bookingSchema>;
export type BookingFormValues = z.input<typeof bookingSchema>;

/** A request needs a photo, a description or a style picked from the gallery. */
export function hasReference(data: { notes: string; hairstyle: string }, hasPhoto: boolean): boolean {
  return hasPhoto || data.notes.trim() !== "" || data.hairstyle.trim() !== "";
}

/** Turns a failed validation into { fieldName: errorCode } (first error per field). */
export function collectErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!(key in out)) out[key] = issue.message;
  }
  return out;
}

export const statusLookupSchema = z.object({
  reference: z
    .string()
    .trim()
    .transform((v) => v.toUpperCase())
    .refine((v) => referencePattern.test(v), "reference_invalid"),
  phone: z
    .string()
    .trim()
    .refine((v) => v.replace(/\D/g, "").length >= 6, "phone_invalid"),
});

export const photoMaxBytes = 4 * 1024 * 1024;
