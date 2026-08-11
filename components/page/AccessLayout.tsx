"use client";

import { Link } from "@/components/Link";
import { useState, type ReactNode } from "react";
import { Mark } from "@/components/Logo";

/* The sign-in surfaces, built to match the product screens: a warm panel
   carrying the product identity on one side, the credential form on the other.

   No authentication endpoint exists yet, so the form says so plainly instead of
   swallowing what someone types. */

export type Field = {
  label: string;
  name: string;
  placeholder: string;
  type?: "text" | "email" | "tel" | "password";
  badge?: { text: string; tone: "vital" | "live" | "alert" | "neutral" };
  hint?: string;
  autoComplete?: string;
};

export function AccessLayout({
  product,
  productAccent,
  context,
  title,
  drop,
  lead,
  fields,
  submitLabel,
  alternate,
  panel,
  footNote,
}: {
  product: string;
  productAccent: string;
  context: string;
  title: string;
  drop: string;
  lead: string;
  fields: Field[];
  submitLabel: string;
  alternate?: { label: string; href: string };
  panel: ReactNode;
  footNote: string;
}) {
  const [status, setStatus] = useState<null | string>(null);

  return (
    <section className="section-tight pt-28 lg:pt-32">
      <div className="container-ad">
        <div
          className="grid overflow-hidden rounded-[var(--radius-slab)] lg:grid-cols-2"
          style={{
            border: "1px solid var(--color-rule)",
            boxShadow: "var(--shadow-lift)",
          }}
        >
          {/* ---- identity ---- */}
          <div
            className="panel-warm px-7 py-10 lg:px-10 lg:py-12"
            style={{ borderRight: "1px solid var(--color-rule)" }}
          >
            {/* block-level, because .eyebrow below is inline-flex and would
                otherwise sit alongside the wordmark */}
            <div className="flex items-center gap-3">
              <Mark size={34} />
              <span className="text-[1.0625rem] tracking-[-0.03em]">
                <span className="font-normal">{product}</span>
                <span className="font-medium">{productAccent}</span>
              </span>
            </div>

            <p className="eyebrow label mt-8">
              <span className="dot dot-vital" aria-hidden="true" />
              {context}
            </p>

            <h1 className="t-h1 mt-6">
              {title}
              <br />
              <span className="t-drop">{drop}</span>
            </h1>

            <p className="t-lead mt-6 max-w-[38ch]">{lead}</p>

            <div className="mt-10">{panel}</div>
          </div>

          {/* ---- credentials ---- */}
          <div className="px-7 py-10 lg:px-10 lg:py-12" style={{ background: "var(--color-paper)" }}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setStatus(
                  "Sign-in is not connected yet. Nothing was sent — this site has no authentication endpoint.",
                );
              }}
            >
              <div className="space-y-6">
                {fields.map((f) => (
                  <div key={f.name}>
                    <label className="label-sm mb-3 block" htmlFor={f.name}>
                      {f.label}
                    </label>
                    <div
                      className="flex items-center gap-3 rounded-[var(--radius-inner)] px-4 transition-colors duration-200 focus-within:border-[var(--color-ink)]"
                      style={{ border: "1px solid var(--color-rule)" }}
                    >
                      <input
                        id={f.name}
                        name={f.name}
                        type={f.type ?? "text"}
                        placeholder={f.placeholder}
                        autoComplete={f.autoComplete}
                        className="h-12 flex-1 bg-transparent text-[15.5px] tracking-[-0.015em] outline-none placeholder:text-[var(--color-faint)]"
                      />
                      {f.badge && (
                        <span className={`badge badge-${f.badge.tone} shrink-0`}>
                          {f.badge.text}
                        </span>
                      )}
                    </div>
                    {f.hint && (
                      <p className="mono mt-2 text-[11px]" style={{ color: "var(--color-faint)" }}>
                        {f.hint}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <button type="submit" className="btn btn-primary mt-9 w-full justify-center">
                {submitLabel}
                <span aria-hidden="true">→</span>
              </button>

              {status && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-3 rounded-[var(--radius-inner)] px-4 py-3.5"
                  style={{ background: "var(--color-alert-soft)" }}
                >
                  <span className="dot dot-alert mt-2" aria-hidden="true" />
                  <p className="text-[14px] leading-snug" style={{ color: "var(--color-alert)" }}>
                    {status}
                  </p>
                </div>
              )}

              {alternate && (
                <p className="t-small mt-6 text-center">
                  {alternate.label}{" "}
                  <Link href={alternate.href} className="underline underline-offset-4" style={{ color: "var(--color-ink)" }}>
                    Get in touch
                  </Link>
                </p>
              )}

              <p
                className="mono mt-8 border-t pt-5 text-[11px] leading-relaxed"
                style={{ color: "var(--color-faint)", borderColor: "var(--color-rule)" }}
              >
                {footNote}
              </p>
            </form>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <Link href="/access" className="mono text-[12.5px] footer-link" style={{ color: "var(--color-slate)" }}>
            ← All access routes
          </Link>
          <p className="mono text-[11px]" style={{ color: "var(--color-faint)" }}>
            VALUES SHOWN ARE PLACEHOLDERS
          </p>
        </div>
      </div>
    </section>
  );
}
