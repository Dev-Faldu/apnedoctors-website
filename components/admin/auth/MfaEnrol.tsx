"use client";

/* Step two, first time only. There is no "skip" and no "remind me later":
   useSession returns "needs-enrol" for any admin without a verified TOTP
   factor, and every module sits behind "ready". */

import { useCallback, useEffect, useRef, useState } from "react";
import { getSupabase } from "@/lib/supabase/browser";
import { Button, Field, HAIRLINE, INK, Input, Spinner } from "../ui";
import { AuthFrame } from "./AuthFrame";

type Enrolment = { factorId: string; qr: string; secret: string };

export function MfaEnrol({
  refresh,
  signOut,
}: {
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}) {
  const sb = getSupabase()!;
  const [enrolment, setEnrolment] = useState<Enrolment | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  const begin = useCallback(async () => {
    setError(null);

    /* A half-finished enrolment leaves an unverified factor behind, and the
       next enroll() is then rejected for a duplicate friendly name. Clearing
       them first is what makes a page reload recoverable instead of a dead
       end — nothing of value is discarded, since an unverified factor has
       never protected anything. */
    const { data: existing } = await sb.auth.mfa.listFactors();
    for (const f of existing?.all ?? []) {
      if (f.factor_type === "totp" && f.status === "unverified") {
        await sb.auth.mfa.unenroll({ factorId: f.id });
      }
    }

    const { data, error: err } = await sb.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: "ApneDoctors admin",
    });
    if (err || !data) {
      setError(err?.message ?? "Could not start enrolment.");
      return;
    }
    setEnrolment({ factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
  }, [sb]);

  useEffect(() => {
    /* Guarded because React strict mode mounts effects twice in development,
       and two enrolments would race over the same friendly name. */
    if (started.current) return;
    started.current = true;
    void begin();
  }, [begin]);

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (!enrolment || busy) return;
    const digits = code.replace(/\D/g, "");
    if (digits.length !== 6) {
      setError("Six digits.");
      return;
    }
    setBusy(true);
    setError(null);

    const { data: ch, error: chErr } = await sb.auth.mfa.challenge({
      factorId: enrolment.factorId,
    });
    if (chErr || !ch) {
      setBusy(false);
      setError(chErr?.message ?? "Could not reach the authenticator service.");
      return;
    }
    const { error: vErr } = await sb.auth.mfa.verify({
      factorId: enrolment.factorId,
      challengeId: ch.id,
      code: digits,
    });
    setBusy(false);
    if (vErr) {
      setCode("");
      setError("That code did not match. Codes expire every 30 seconds.");
      return;
    }
    /* Verifying an enrolment promotes this session straight to aal2, so the
       gate re-resolves to "ready" without a second challenge. */
    await refresh();
  }

  return (
    <AuthFrame
      eyebrow="CONTROL ROOM · SECOND LOCK"
      title="This door has two locks."
      lead="Scan with Google Authenticator, 1Password or Authy, then enter the six digits."
      width={480}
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
      {!enrolment ? (
        <div className="flex items-center gap-3 py-6">
          <Spinner />
          <span className="mono text-[11.5px]" style={{ color: INK.faint }}>
            {error ? "ENROLMENT FAILED" : "PREPARING A NEW FACTOR"}
          </span>
        </div>
      ) : (
        <form onSubmit={verify} className="space-y-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            {/* White plate, deliberately: the QR is a black-on-transparent SVG
                and vanishes on --color-deep-2. */}
            <span
              className="shrink-0 self-start rounded-[var(--radius-chip)] bg-white p-3"
              style={{ lineHeight: 0 }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={enrolment.qr}
                alt="TOTP enrolment QR code"
                width={148}
                height={148}
                style={{ display: "block", width: 148, height: 148 }}
              />
            </span>

            <div className="min-w-0 flex-1">
              <p className="label-sm" style={{ color: INK.fainter }}>
                OR ENTER THIS SECRET BY HAND
              </p>
              <p
                className="mono mt-2.5 break-all rounded-[var(--radius-chip)] px-3 py-2.5 text-[12.5px]"
                style={{
                  background: "var(--color-deep-3)",
                  border: `1px solid ${HAIRLINE}`,
                  color: INK.soft,
                }}
              >
                {enrolment.secret}
              </p>
            </div>
          </div>

          <Field label="SIX-DIGIT CODE" error={error ?? undefined}>
            <Input
              value={code}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              autoFocus
              onChange={(e) => setCode(e.currentTarget.value.replace(/\D/g, "").slice(0, 6))}
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "20px",
                letterSpacing: "0.38em",
              }}
            />
          </Field>

          <Button type="submit" disabled={busy || code.length !== 6}>
            {busy ? <Spinner /> : null}
            {busy ? "Verifying" : "Lock it in"}
          </Button>
        </form>
      )}
    </AuthFrame>
  );
}
