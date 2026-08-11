"use client";

import { useState } from "react";

/* No form endpoint exists yet, so rather than pretending to submit, the form
   composes the enquiry into a mail draft. It genuinely reaches us, and nothing
   is silently swallowed. */

export type InquiryField = {
  name: string;
  label: string;
  placeholder?: string;
  type?: "text" | "email" | "tel" | "textarea" | "select";
  options?: string[];
  required?: boolean;
  half?: boolean;
};

export function InquiryForm({
  fields,
  subject,
  to,
  submitLabel,
  note,
}: {
  fields: InquiryField[];
  subject: string;
  to: string;
  submitLabel: string;
  note: string;
}) {
  const [sent, setSent] = useState(false);
  const [missing, setMissing] = useState<string[]>([]);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);

    const empty = fields
      .filter((f) => f.required && !String(data.get(f.name) ?? "").trim())
      .map((f) => f.label);

    setMissing(empty);
    if (empty.length) return;

    const body = fields
      .map((f) => `${f.label}: ${String(data.get(f.name) ?? "").trim() || "—"}`)
      .join("\n");

    window.location.href = `mailto:${to}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <form onSubmit={onSubmit} noValidate>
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

      {sent && (
        <div
          role="status"
          className="mt-6 flex items-start gap-3 rounded-[var(--radius-inner)] px-4 py-3.5"
          style={{ background: "var(--color-vital-soft)" }}
        >
          <span className="dot dot-vital mt-2" aria-hidden="true" />
          <p className="text-[14px] leading-snug" style={{ color: "var(--color-vital)" }}>
            Your mail app should have opened with this enquiry ready to send. If
            it did not, write to {to} directly.
          </p>
        </div>
      )}

      <button type="submit" className="btn btn-primary mt-8">
        {submitLabel}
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
