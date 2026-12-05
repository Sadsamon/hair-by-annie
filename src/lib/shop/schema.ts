import { z } from "zod";

const emailPattern = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// Error messages are codes; the page shows them in the visitor's language.
export const orderSchema = z.object({
  fullName: z.string().trim().min(2, "name_short").max(100, "name_long"),
  phone: z
    .string()
    .trim()
    .regex(/^[+()\d\s.-]{6,30}$/, "phone_invalid")
    .refine((v) => {
      const n = v.replace(/\D/g, "").length;
      return n >= 6 && n <= 15;
    }, "phone_invalid"),
  email: z.string().trim().max(200, "email_invalid").refine((v) => v === "" || emailPattern.test(v), "email_invalid"),
  note: z.string().trim().max(500, "note_long"),
  language: z.enum(["fr", "en"]),
  items: z
    .array(z.object({ id: z.uuid(), quantity: z.number().int().min(1).max(20) }))
    .min(1, "empty_cart")
    .max(20, "empty_cart"),
});

export type OrderInput = z.infer<typeof orderSchema>;
