"use client";

/* The gate. Every module renders behind this hook resolving to "ready", and
   "ready" means three things at once: a session exists, it was raised to aal2
   by a TOTP challenge in this browser, and the user has a row in `admins`.

   The RLS policies in supabase/migrations/0001_init.sql are the real
   enforcement — this hook only decides what to render. public.is_admin() and
   public.is_owner(), which every admin policy calls, require
   coalesce(auth.jwt()->>'aal','aal1') = 'aal2', so a session that skipped the
   second factor is refused by the database whether or not it ever reaches this
   hook; the difference is that here it is refused legibly. */

import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase/browser";

export type SessionState =
  | "loading"
  | "signed-out"
  | "needs-enrol"
  | "needs-challenge"
  | "no-access"
  | "ready";

export type AdminRow = { role: "owner" | "editor" };

export function useSession(): {
  state: SessionState;
  user: User | null;
  admin: AdminRow | null;
  refresh(): Promise<void>;
  signOut(): Promise<void>;
} {
  /* Non-null: AdminApp renders <NotConfigured/> before this hook is ever
     mounted, so there is always a client by the time we get here. */
  const sb = getSupabase()!;
  const [state, setState] = useState<SessionState>("loading");
  const [user, setUser] = useState<User | null>(null);
  const [admin, setAdmin] = useState<AdminRow | null>(null);

  const refresh = useCallback(async () => {
    const {
      data: { session },
    } = await sb.auth.getSession();
    if (!session) {
      setUser(null);
      setAdmin(null);
      setState("signed-out");
      return;
    }
    setUser(session.user);

    const { data: aal } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
    const { data: factors } = await sb.auth.mfa.listFactors();
    const verified = factors?.totp.filter((f) => f.status === "verified") ?? [];

    /* Order matters. No verified factor at all means enrol; a verified factor
       that has not been satisfied this session means challenge. Checking aal2
       first would send a brand-new admin to a challenge screen with nothing
       to challenge. */
    if (verified.length === 0) {
      setAdmin(null);
      setState("needs-enrol");
      return;
    }
    if (aal?.currentLevel !== "aal2") {
      setAdmin(null);
      setState("needs-challenge");
      return;
    }

    /* Only asked at aal2: the admins policies require it, so a request made
       one step earlier would come back empty and look like "not an admin". */
    const { data } = await sb
      .from("admins")
      .select("role")
      .eq("user_id", session.user.id)
      .maybeSingle();
    if (!data) {
      setAdmin(null);
      setState("no-access");
      return;
    }
    setAdmin({ role: data.role as AdminRow["role"] });
    setState("ready");
  }, [sb]);

  useEffect(() => {
    void refresh();
    /* Covers sign-in, sign-out, token refresh and — the one that matters here
       — MFA_CHALLENGE_VERIFIED, which is what raises the session to aal2
       after MfaChallenge succeeds. */
    const { data: sub } = sb.auth.onAuthStateChange(() => {
      void refresh();
    });
    return () => sub.subscription.unsubscribe();
  }, [sb, refresh]);

  const signOut = useCallback(async () => {
    await sb.auth.signOut();
  }, [sb]);

  return { state, user, admin, refresh, signOut };
}
