"use client";

/* Step one of two. Password only gets you a session at aal1 — useSession will
   immediately send that session on to enrolment or a TOTP challenge, so
   nothing in the control room is reachable from this screen alone. */

import { useState } from "react";
import { getSupabase } from "@/lib/supabase/browser";
import { Button, Field, INK, Input, Spinner } from "../ui";
import { AuthFrame } from "./AuthFrame";

/* One message for every failure mode. "No such user" and "wrong password" are
   different facts, and telling them apart turns this form into an admin-email
   oracle for anyone who finds the page. */
const GENERIC = "Wrong email or password.";

export function SignIn() {
  const sb = getSupabase()!;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    setNote(null);
    const { error: err } = await sb.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (err) {
      setError(GENERIC);
      return;
    }
    /* No navigation on success: useSession's onAuthStateChange listener sees
       SIGNED_IN and re-resolves the gate, which swaps this screen out. */
  }

  async function forgot() {
    if (busy) return;
    const addr = email.trim();
    if (!addr) {
      setError("Enter the email address first.");
      return;
    }
    setBusy(true);
    setError(null);
    /* The result is ignored on purpose — same neutral line whether or not the
       address exists, for the same reason as GENERIC above. */
    await sb.auth.resetPasswordForEmail(addr, {
      redirectTo: `${location.origin}/admin/`,
    });
    setBusy(false);
    setNote("If that address is an admin, a reset link is on its way.");
  }

  return (
    <AuthFrame
      eyebrow="CONTROL ROOM · SIGN IN"
      title="ApneDoctors."
      lead="Two factors, every time. Password first."
      footer={
        <p className="mono text-[11px]" style={{ color: INK.ghost }}>
          ADMIN SURFACE · NOT INDEXED · ALL ACTIONS AUDITED
        </p>
      }
    >
      <form onSubmit={submit} className="space-y-5">
        <Field label="EMAIL" error={error ?? undefined}>
          <Input
            type="email"
            name="email"
            value={email}
            autoComplete="username"
            autoCapitalize="off"
            spellCheck={false}
            required
            onChange={(e) => setEmail(e.currentTarget.value)}
          />
        </Field>

        <Field label="PASSWORD">
          <Input
            type="password"
            name="password"
            value={password}
            autoComplete="current-password"
            required
            onChange={(e) => setPassword(e.currentTarget.value)}
          />
        </Field>

        <div className="flex items-center justify-between gap-4 pt-1">
          <Button type="submit" disabled={busy}>
            {busy ? <Spinner /> : null}
            {busy ? "Checking" : "Continue"}
          </Button>
          <button
            type="button"
            onClick={forgot}
            disabled={busy}
            className="mono text-[11px] tracking-[0.08em] uppercase"
            style={{ color: INK.faint }}
          >
            Forgot password
          </button>
        </div>

        {note ? (
          <p className="text-[13px] leading-snug" style={{ color: "#4fc9dd" }}>
            {note}
          </p>
        ) : null}
      </form>
    </AuthFrame>
  );
}
