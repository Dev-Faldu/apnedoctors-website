"use client";

/* Reached only by following a reset link. Supabase turns the recovery token in
   the URL into a live session and fires PASSWORD_RECOVERY, which is the one
   moment updateUser({ password }) is allowed without the old password — so
   this screen exists for exactly that window and nothing else. */

import { useState } from "react";
import { getSupabase } from "@/lib/supabase/browser";
import { Button, Field, INK, Input, Spinner } from "../ui";
import { AuthFrame } from "./AuthFrame";

const MIN = 12;

export function SetPassword({
  email,
  onDone,
  signOut,
}: {
  email?: string;
  onDone: () => void;
  signOut: () => Promise<void>;
}) {
  const sb = getSupabase()!;
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (password.length < MIN) {
      setError(`At least ${MIN} characters.`);
      return;
    }
    if (password !== again) {
      setError("The two entries do not match.");
      return;
    }
    setBusy(true);
    setError(null);
    const { error: err } = await sb.auth.updateUser({ password });
    setBusy(false);
    if (err) {
      setError(err.message);
      return;
    }
    /* The second factor is untouched by a password reset, so the gate takes it
       from here: this session is still aal1 and goes straight to a challenge. */
    onDone();
  }

  return (
    <AuthFrame
      eyebrow="CONTROL ROOM · NEW PASSWORD"
      title="Set a new password."
      lead={
        email
          ? `For ${email}. Your authenticator is unchanged — you will still need a code.`
          : "Your authenticator is unchanged — you will still need a code."
      }
      footer={
        <button
          type="button"
          onClick={() => void signOut()}
          className="mono text-[11px] uppercase tracking-[0.08em]"
          style={{ color: INK.faint }}
        >
          Cancel and sign out
        </button>
      }
    >
      <form onSubmit={submit} className="space-y-5">
        <Field label="NEW PASSWORD" hint={`${MIN} characters or more.`}>
          <Input
            type="password"
            value={password}
            autoComplete="new-password"
            required
            autoFocus
            onChange={(e) => setPassword(e.currentTarget.value)}
          />
        </Field>

        <Field label="AGAIN" error={error ?? undefined}>
          <Input
            type="password"
            value={again}
            autoComplete="new-password"
            required
            onChange={(e) => setAgain(e.currentTarget.value)}
          />
        </Field>

        <Button type="submit" disabled={busy}>
          {busy ? <Spinner /> : null}
          {busy ? "Saving" : "Save password"}
        </Button>
      </form>
    </AuthFrame>
  );
}
