"use client";

/* Step two, every subsequent sign-in. The session already exists at aal1;
   this is what raises it to aal2, which is what the RLS policies actually
   check. Until it succeeds the control room holds nothing. */

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase/browser";
import { Button, Field, INK, Input, Spinner } from "../ui";
import { AuthFrame } from "./AuthFrame";

export function MfaChallenge({
  email,
  refresh,
  signOut,
}: {
  email?: string;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}) {
  const sb = getSupabase()!;
  const [factorId, setFactorId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    void (async () => {
      const { data, error: err } = await sb.auth.mfa.listFactors();
      if (!live) return;
      /* The first verified factor. One authenticator per admin is the whole
         design; if a second ever exists it is an equivalent key, so there is
         nothing to choose between. */
      const first = data?.totp.find((f) => f.status === "verified");
      if (!first) {
        setError(err?.message ?? "No authenticator is registered on this account.");
        return;
      }
      setFactorId(first.id);
    })();
    return () => {
      live = false;
    };
  }, [sb]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!factorId || busy) return;
    const digits = code.replace(/\D/g, "");
    if (digits.length !== 6) {
      setError("Six digits.");
      return;
    }
    setBusy(true);
    setError(null);

    const { data: ch, error: chErr } = await sb.auth.mfa.challenge({ factorId });
    if (chErr || !ch) {
      setBusy(false);
      setError(chErr?.message ?? "Could not reach the authenticator service.");
      return;
    }
    const { error: vErr } = await sb.auth.mfa.verify({
      factorId,
      challengeId: ch.id,
      code: digits,
    });
    setBusy(false);
    if (vErr) {
      setCode("");
      setError("That code did not match. Codes expire every 30 seconds.");
      return;
    }
    await refresh();
  }

  return (
    <AuthFrame
      eyebrow="CONTROL ROOM · SECOND LOCK"
      title="Second factor."
      lead={
        email
          ? `Open your authenticator and enter the current code for ${email}.`
          : "Open your authenticator and enter the current code."
      }
      footer={
        <button
          type="button"
          onClick={() => void signOut()}
          className="mono text-[11px] uppercase tracking-[0.08em]"
          style={{ color: INK.faint }}
        >
          Use a different account
        </button>
      }
    >
      <form onSubmit={submit} className="space-y-6">
        <Field label="SIX-DIGIT CODE" error={error ?? undefined}>
          <Input
            value={code}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            autoFocus
            disabled={!factorId}
            onChange={(e) => setCode(e.currentTarget.value.replace(/\D/g, "").slice(0, 6))}
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "20px",
              letterSpacing: "0.38em",
            }}
          />
        </Field>

        <div className="flex items-center gap-4">
          <Button type="submit" disabled={busy || !factorId || code.length !== 6}>
            {busy ? <Spinner /> : null}
            {busy ? "Verifying" : "Unlock"}
          </Button>
          {!factorId && !error ? (
            <span className="mono text-[11px]" style={{ color: INK.ghost }}>
              READING FACTORS
            </span>
          ) : null}
        </div>
      </form>
    </AuthFrame>
  );
}
