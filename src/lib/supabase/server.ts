import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { env } from "../env";

/** Client acting as the signed-in visitor (RLS applies). */
export async function supabaseUser() {
  const store = await cookies();
  return createServerClient(env.supabaseUrl, env.supabaseAnon, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => { try { list.forEach(({ name, value, options }) => store.set(name, value, options)); } catch { /* called from a server component */ } },
    },
  });
}

/** Public read client (no cookies) for cached public pages. */
export function supabasePublic() {
  return createClient(env.supabaseUrl, env.supabaseAnon, { auth: { persistSession: false } });
}

/** Service-role client. Server routes only: bypasses RLS, so validate everything first. */
export function supabaseAdmin() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");
  return createClient(env.supabaseUrl, key, { auth: { persistSession: false } });
}
