import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { stubClient } from "./stub.ts";

// SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY are injected by
// the Edge Functions runtime (hosted and `supabase functions serve`).
function env(name: string): string {
  const v = Deno.env.get(name);
  if (!v) throw new Error(`missing env ${name}`);
  return v;
}

const noSession = { persistSession: false, autoRefreshToken: false } as const;

/** Service-role client: bypasses RLS. Under TEST_STUB=1 returns the in-memory stub. */
export function service(): SupabaseClient {
  if (Deno.env.get("TEST_STUB") === "1") return stubClient() as unknown as SupabaseClient;
  return createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: noSession });
}

/** Anon-key client acting as the caller; used only to validate their JWT. */
export function asUser(jwt: string): SupabaseClient {
  return createClient(env("SUPABASE_URL"), env("SUPABASE_ANON_KEY"), {
    global: { headers: { Authorization: `Bearer ${jwt}` } },
    auth: noSession,
  });
}
