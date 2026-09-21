import { Link } from "@/components/Link";
import type { ReactNode } from "react";
import { Reveal } from "@/components/Reveal";
import { SectionHead } from "@/components/SectionHead";
import { Text } from "@/components/page/Text";

/* The vocabulary every sub-page is written in. Each block answers one of the
   questions the brief insists on: what it does, who uses it, what comes before
   it, what comes after. */

export function Band({
  children,
  tone = "wash",
  id,
  tight = false,
}: {
  children: ReactNode;
  tone?: "wash" | "warm" | "deep";
  id?: string;
  tight?: boolean;
}) {
  const bg =
    tone === "warm"
      ? "var(--color-warm)"
      : tone === "deep"
        ? "var(--color-deep)"
        : undefined;
  return (
    <section
      id={id}
      className={tight ? "section-tight" : "section"}
      style={bg ? { background: bg } : undefined}
    >
      <div className="container-ad">{children}</div>
    </section>
  );
}

/* A real sequence — numbered only because the order carries meaning. */
export function Steps({
  items,
  invert = false,
}: {
  items: { k: string; v: string }[];
  invert?: boolean;
}) {
  return (
    <ol
      className="border-t"
      style={{
        borderColor: invert ? "rgba(255,255,255,0.1)" : "var(--color-rule)",
      }}
    >
      {items.map((it, i) => (
        <Reveal as="li" key={it.k} delay={i * 55}>
          <div
            className="grid grid-cols-[42px_1fr] gap-4 border-b py-6 sm:grid-cols-[64px_1fr] sm:gap-8"
            style={{
              borderColor: invert ? "rgba(255,255,255,0.1)" : "var(--color-rule)",
            }}
          >
            <span className="label-sm pt-1.5">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span>
              <span
                className="block text-[17px] tracking-[-0.025em]"
                style={{ color: invert ? "#e6ebf0" : "var(--color-ink)" }}
              >
                {it.k}
              </span>
              <span
                className="mt-2 block max-w-[62ch] text-[15px] leading-relaxed"
                style={{ color: invert ? "#8494a6" : "var(--color-muted)" }}
              >
                <Text s={it.v} />
              </span>
            </span>
          </div>
        </Reveal>
      ))}
    </ol>
  );
}

/* Label / value rows — the spec sheet voice used across the product. */
export function SpecList({
  items,
  invert = false,
}: {
  items: { k: string; v: string }[];
  invert?: boolean;
}) {
  return (
    <dl>
      {items.map((it, i) => (
        <Reveal key={it.k} delay={i * 50}>
          <div
            className="grid grid-cols-1 gap-2 border-t py-5 sm:grid-cols-[210px_1fr] sm:gap-8"
            style={{
              borderColor: invert ? "rgba(255,255,255,0.1)" : "var(--color-rule)",
            }}
          >
            <dt className="label-sm pt-1">{it.k}</dt>
            <dd
              className="max-w-[62ch] text-[15.5px] leading-relaxed"
              style={{ color: invert ? "#c3ced9" : "var(--color-ink)" }}
            >
              <Text s={it.v} />
            </dd>
          </div>
        </Reveal>
      ))}
    </dl>
  );
}

export function FeatureGrid({
  items,
  columns = 3,
}: {
  items: { k: string; v: string; code?: string }[];
  columns?: 2 | 3;
}) {
  return (
    <ul
      className={`grid gap-x-8 gap-y-0 ${
        columns === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"
      }`}
    >
      {items.map((it, i) => (
        <Reveal as="li" key={it.k} delay={i * 55}>
          <div
            className="h-full border-t py-6"
            style={{ borderColor: "var(--color-rule)" }}
          >
            {it.code && <p className="label-sm mb-3">{it.code}</p>}
            <p className="text-[16.5px] tracking-[-0.025em]">{it.k}</p>
            {/* A <div>, not a <p>: the body is a rich field and <Rich> emits
                block children, which the HTML parser would split a <p> around. */}
            <div className="t-small mt-2.5 max-w-[40ch]"><Text s={it.v} /></div>
          </div>
        </Reveal>
      ))}
    </ul>
  );
}

/* Where this sits in the care sequence. Every product page carries one, so a
   visitor is never looking at a feature in isolation. */
export function InFlow({
  before,
  here,
  after,
}: {
  before: { label: string; href: string };
  here: string;
  after: { label: string; href: string };
}) {
  return (
    <Reveal>
      <div
        className="flex flex-col gap-4 rounded-[var(--radius-card)] px-6 py-5 sm:flex-row sm:items-center sm:justify-between"
        style={{
          background: "var(--color-paper)",
          border: "1px solid var(--color-rule)",
        }}
      >
        <p className="label-sm">WHERE THIS SITS</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link href={before.href} className="mono text-[12.5px] footer-link" style={{ color: "var(--color-slate)" }}>
            {before.label}
          </Link>
          <span aria-hidden="true" style={{ color: "var(--color-faint)" }}>→</span>
          <span className="mono text-[12.5px]" style={{ color: "var(--color-ink)" }}>
            {here}
          </span>
          <span aria-hidden="true" style={{ color: "var(--color-faint)" }}>→</span>
          <Link href={after.href} className="mono text-[12.5px] footer-link" style={{ color: "var(--color-slate)" }}>
            {after.label}
          </Link>
        </div>
      </div>
    </Reveal>
  );
}

export function CTABand({
  eyebrow,
  title,
  drop,
  lead,
  actions,
}: {
  eyebrow: string;
  title: string;
  drop?: string;
  lead?: string;
  actions: { label: string; href: string; primary?: boolean }[];
}) {
  return (
    <section className="section">
      <div className="container-ad">
        <Reveal>
          <div
            className="relative overflow-hidden rounded-[var(--radius-slab)] px-6 py-16 text-center sm:px-12 lg:py-20"
            style={{
              background: "var(--color-paper)",
              border: "1px solid var(--color-rule)",
              boxShadow: "var(--shadow-lift)",
            }}
          >
            <div
              className="grid-field fade-edges pointer-events-none absolute inset-0 opacity-60"
              aria-hidden="true"
            />
            <div className="relative mx-auto max-w-2xl">
              <p className="eyebrow label mb-7 justify-center">
                <span className="dot dot-vital" aria-hidden="true" />
                {eyebrow}
              </p>
              <h2 className="t-h1">
                {title}
                {drop && (
                  <>
                    <br />
                    <span className="t-drop">{drop}</span>
                  </>
                )}
              </h2>
              {lead && <div className="t-lead mx-auto mt-6 max-w-[48ch]"><Text s={lead} /></div>}
              <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                {actions.map((a) => (
                  <Link
                    key={a.href + a.label}
                    href={a.href}
                    className={`btn ${a.primary ? "btn-primary" : "btn-ghost"}`}
                  >
                    {a.label}
                    {!a.primary && (
                      <span aria-hidden="true" className="text-[var(--color-slate)]">
                        →
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <Reveal>
      <div
        className="flex items-start gap-3 rounded-[var(--radius-inner)] px-5 py-4"
        style={{
          background: "var(--color-paper)",
          border: "1px solid var(--color-rule)",
        }}
      >
        <span className="dot dot-idle mt-2.5" aria-hidden="true" />
        <div className="t-small">{typeof children === "string" ? <Text s={children} /> : children}</div>
      </div>
    </Reveal>
  );
}

export { SectionHead };
