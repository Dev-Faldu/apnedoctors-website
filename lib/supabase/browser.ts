/* The only Supabase client the control room uses.

   The site is a static export, so these two variables are inlined at build
   time. When they are absent the whole admin degrades to a single honest
   "Not configured." screen rather than throwing on import — every caller
   therefore has to cope with `null`.

   Nothing here is server-only: this module is safe to import from
   `app/admin/**` and `components/admin/**`. `lib/content/*` is not. */

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export function isConfigured(): boolean {
  return Boolean(url && anon);
}

/* Edge Functions live under the same project host. Empty string when
   unconfigured so a caller that forgets to check fails loudly on fetch
   instead of silently posting to the current origin. */
export const FUNCTIONS_URL: string = url ? `${url}/functions/v1` : "";

let client: SupabaseClient | null = null;

/* One client per tab. Two instances would each hold their own auth listener
   and fight over the same storage key, which shows up as a session that
   randomly forgets its aal2 challenge. */
export function getSupabase(): SupabaseClient | null {
  if (!isConfigured()) return null;
  client ??= createClient(url!, anon!, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });
  return client;
}
