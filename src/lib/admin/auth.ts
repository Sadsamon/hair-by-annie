import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createSessionClient } from "@/lib/supabase/session";
import { createAdminClient } from "@/lib/supabase/admin";

/** The signed-in admin, or null. The identity is confirmed with Supabase, not just read from the cookie. */
export async function getAdmin() {
  // Always evaluated per visitor, never prepared in advance at build time.
  await connection();
  try {
    const session = await createSessionClient();
    const { data, error } = await session.auth.getUser();
    if (error || !data.user) return null;
    const db = createAdminClient();
    const { data: row } = await db.from("admins").select("user_id").eq("user_id", data.user.id).maybeSingle();
    return row ? { id: data.user.id, email: data.user.email ?? "" } : null;
  } catch {
    return null;
  }
}

/** Every admin page and action starts here. Anyone who is not a listed admin is sent to the login page. */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
