import "server-only";
import { createClient } from "@supabase/supabase-js";

// Uses the SECRET key, so it must only ever run on the server.
export function createAdminClient() {
  const url = process.env.SUPABASE_URL;
  // Supabase now calls this the "secret key" (sb_secret_...). The older service_role key also works.
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("missing_supabase_env");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
