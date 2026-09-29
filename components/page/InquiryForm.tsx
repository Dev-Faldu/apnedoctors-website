"use client";

import { useState } from "react";
import { FUNCTIONS_URL } from "@/lib/supabase/browser";

/* Enquiries post to the `enquiry` Edge Function, which stores them in the
   control-room inbox.

   The `action`/`method` pair is real markup, so with JavaScript switched off
   the browser posts the form itself and the function redirects to /thanks/
   (or /thanks/rate/, /thanks/invalid/). With JavaScript the same endpoint is
   called as JSON and the confirmation stays inline, so nobody loses the page
   they were reading.

   This is a client component: it must never import `@/lib/content`, which is
   server-only. Every string a page owns arrives as a prop. */

export type InquiryField = {
  name: string;
  label: string;
  placeholder?: string;
  type?: "text" | "email" | "tel" | "textarea" | "select";
  options?: string[];
  required?: boolean;
  half?: boolean;
};

export type InquirySource = "contact" | "hospital-onboarding" | "doctor-join" | "careers";

/* One of four outcomes is shown after a submit. `off` is the build with no
   Supabase environment: saying so is the honest answer, and it is never a
   silent no-op or a mailto: fallback. */
type Outcome = "sent" | "rate" | "failed" | "off";

const MESSAGES: Record<Outcome, string> = {
  sent: "Received. We usually reply within one working day.",
  rate: "Too many enquiries from this connection — try again in an hour.",
  failed: "Could not send. Email hello@apnedoctors.in.",
  off: "Enquiries are not switched on for this build.",
};

export function InquiryForm({
  fields,
  source,
  submitLabel,
  note,
}: {
  fields: InquiryField[];
  source: InquirySource;
  submitLabel: string;
  note: string;
}) {
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [missing, setMissing] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const action = `${FUNCTIONS_URL}/enquiry`;

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!FUNCTIONS_URL) {
      setMissing([]);
      setOutcome("off");
      return;
    }

    const form = e.currentTarget;
    const data = new FormData(form);

    const empty = fields
      .filter((f) => f.required && !String(data.get(f.name) ?? "").trim())
      .map((f) => f.label);

    setMissing(empty);
    if (empty.length) {
      setOutcome(null);
      return;
    }

    setBusy(true);
    setOutcome(null);
    try {
      const res = await fetch(action, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(Object.fromEntries(data)),
      });
      if (res.ok) {
        setOutcome("sent");
        form.reset();
      } else {
        setOutcome(res.status === 429 ? "rate" : "failed");
      }
    } catch {
      setOutcome("failed");
    } finally {
      setBusy(false);
    }
  };

  const good = outcome === "sent";

  return (
    <form action={action} method="post" onSubmit={onSubmit} noValidate>
      <input type="hidden" name="source" value={source} />

      {/* Honeypot. Off-screen rather than display:none — bots skip inputs a
          browser would never render, and fill the ones they can see. */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ position: "absolute", left: "-9999px" }}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        {fields.map((f) => (
          <div key={f.name} className={f.half ? "" : "sm:col-span-2"}>
            <label className="label-sm mb-3 block" htmlFor={f.name}>
              {f.label}
              {!f.required && (
                <span style={{ color: "var(--color-faint)" }}> · OPTIONAL</span>
              )}
            </label>

            {f.type === "textarea" ? (
              <textarea
                id={f.name}
                name={f.name}
                rows={5}
                placeholder={f.placeholder}
                className="w-full resize-y rounded-[var(--radius-inner)] bg-[var(--color-paper)] px-4 py-3.5 text-[15.5px] tracking-[-0.015em] outline-none transition-colors duration-200 placeholder:text-[var(--color-faint)] focus:border-[var(--color-ink)]"
                style={{ border: "1px solid var(--color-rule)" }}
              />
            ) : f.type === "select" ? (
              <select
                id={f.name}
                name={f.name}
                defaultValue=""
                className="h-12 w-full rounded-[var(--radius-inner)] bg-[var(--color-paper)] px-4 text-[15.5px] tracking-[-0.015em] outline-none transition-colors duration-200 focus:border-[var(--color-ink)]"
                style={{ border: "1px solid var(--color-rule)" }}
              >
                <option value="" disabled>
                  {f.placeholder ?? "Select"}
                </option>
                {f.options?.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id={f.name}
                name={f.name}
                type={f.type ?? "text"}
                placeholder={f.placeholder}
                className="h-12 w-full rounded-[var(--radius-inner)] bg-[var(--color-paper)] px-4 text-[15.5px] tracking-[-0.015em] outline-none transition-colors duration-200 placeholder:text-[var(--color-faint)] focus:border-[var(--color-ink)]"
                style={{ border: "1px solid var(--color-rule)" }}
              />
            )}
          </div>
        ))}
      </div>

      {missing.length > 0 && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-[var(--radius-inner)] px-4 py-3.5"
          style={{ background: "var(--color-alert-soft)" }}
        >
          <span className="dot dot-alert mt-2" aria-hidden="true" />
          <p className="text-[14px] leading-snug" style={{ color: "var(--color-alert)" }}>
            Add {missing.join(", ")} so we can route this to the right person.
          </p>
        </div>
      )}

      {outcome && (
        <div
          role="status"
          className="mt-6 flex items-start gap-3 rounded-[var(--radius-inner)] px-4 py-3.5"
          style={{
            background: good ? "var(--color-vital-soft)" : "var(--color-alert-soft)",
          }}
        >
          <span
            className={`dot ${good ? "dot-vital" : "dot-alert"} mt-2`}
            aria-hidden="true"
          />
          <p
            className="text-[14px] leading-snug"
            style={{ color: good ? "var(--color-vital)" : "var(--color-alert)" }}
          >
            {MESSAGES[outcome]}
          </p>
        </div>
      )}

      <button type="submit" className="btn btn-primary mt-8" disabled={busy}>
        {busy ? "Sending…" : submitLabel}
        <span aria-hidden="true">→</span>
      </button>

      <p
        className="mono mt-8 border-t pt-5 text-[11px] leading-relaxed"
        style={{ color: "var(--color-faint)", borderColor: "var(--color-rule)" }}
      >
        {note}
      </p>
    </form>
  );
}
