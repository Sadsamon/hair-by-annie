"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { todayInChad } from "@/lib/booking/schema";
import { createAdminClient } from "@/lib/supabase/admin";
import { createSessionClient } from "@/lib/supabase/session";

export type LoginState = { error: string | null };

export async function signIn(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const generic = { error: "E-mail ou mot de passe incorrect." };
  if (!email || !password) return generic;

  let ok = false;
  try {
    const session = await createSessionClient();
    const { data, error } = await session.auth.signInWithPassword({ email, password });
    if (!error && data.user) {
      const db = createAdminClient();
      const { data: row } = await db.from("admins").select("user_id").eq("user_id", data.user.id).maybeSingle();
      if (row) ok = true;
      else await session.auth.signOut(); // a valid account that is not an admin gets no access
    }
  } catch {
    return { error: "Connexion impossible pour le moment. Réessayez dans un instant." };
  }
  if (!ok) return generic;
  redirect("/admin");
}

export async function signOut() {
  try {
    const session = await createSessionClient();
    await session.auth.signOut();
  } catch {}
  redirect("/admin/login");
}

const timeEnum = z.enum(["", "morning", "afternoon", "evening", "flexible"]);
const updateSchema = z.object({
  id: z.uuid(),
  intent: z.enum(["approve", "decline", "propose", "cancel", "reopen", "save"]),
  admin_note: z.string().trim().max(1000),
  quote_note: z.string().trim().max(1000),
  proposed_date: z.string().trim(),
  proposed_time: timeEnum,
});

export async function updateBooking(formData: FormData) {
  await requireAdmin(); // server-side check on every change

  const parsed = updateSchema.safeParse({
    id: formData.get("id"),
    intent: formData.get("intent"),
    admin_note: String(formData.get("admin_note") ?? ""),
    quote_note: String(formData.get("quote_note") ?? ""),
    proposed_date: String(formData.get("proposed_date") ?? ""),
    proposed_time: String(formData.get("proposed_time") ?? ""),
  });
  if (!parsed.success) redirect("/admin?error=invalid");
  const d = parsed.data;
  const back = `/admin/bookings/${d.id}`;

  const changes: Record<string, string | null> = {
    admin_note: d.admin_note || null,
    quote_note: d.quote_note || null,
  };
  if (d.intent === "approve") Object.assign(changes, { status: "approved", proposed_date: null, proposed_time: null });
  if (d.intent === "decline") Object.assign(changes, { status: "declined", proposed_date: null, proposed_time: null });
  if (d.intent === "cancel") Object.assign(changes, { status: "cancelled" });
  if (d.intent === "reopen") Object.assign(changes, { status: "pending" });
  if (d.intent === "propose") {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.proposed_date) || d.proposed_date < todayInChad()) redirect(`${back}?error=date`);
    Object.assign(changes, {
      status: "alternative_proposed",
      proposed_date: d.proposed_date,
      proposed_time: d.proposed_time || null,
    });
  }

  const db = createAdminClient();
  const { error } = await db.from("bookings").update(changes).eq("id", d.id);
  if (error) redirect(`${back}?error=save`);

  revalidatePath("/admin");
  redirect(`${back}?saved=${d.intent}`);
}
