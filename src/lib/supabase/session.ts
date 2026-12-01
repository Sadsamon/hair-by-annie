import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// The signed-in user's session, kept in cookies. Uses the PUBLISHABLE key.
export async function createSessionClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("missing_supabase_auth_env");
  const store = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Pages cannot set cookies; the proxy refreshes the session instead.
        }
      },
    },
  });
}
