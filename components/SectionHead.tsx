import type { ReactNode } from "react";
import { Reveal } from "./Reveal";
import { Text } from "./page/Text";

/* Every chapter opens the same way: a mono eyebrow that names the node in the
   care sequence, a two-tone headline, then one paragraph of plain copy. */
export function SectionHead({
  eyebrow,
  dot = "idle",
  title,
  drop,
  children,
  align = "left",
  invert = false,
}: {
  eyebrow: string;
  dot?: "idle" | "live" | "vital" | "alert";
  title: string;
  drop?: string;
  children?: ReactNode;
  align?: "left" | "center";
  invert?: boolean;
}) {
  return (
    <div className={align === "center" ? "text-center" : ""}>
      <Reveal>
        <p
          className={`eyebrow label mb-6 ${align === "center" ? "justify-center" : ""}`}
          style={invert ? { color: "#68788c" } : undefined}
        >
          <span className={`dot dot-${dot}`} aria-hidden="true" />
          {eyebrow}
        </p>
      </Reveal>
      <Reveal delay={60}>
        <h2 className="t-h1" style={invert ? { color: "#fff" } : undefined}>
          {title}
          {drop && (
            <>
              <br />
              <span className="t-drop" style={invert ? { color: "#68788c" } : undefined}>
                {drop}
              </span>
            </>
          )}
        </h2>
      </Reveal>
      {children && (
        <Reveal delay={120}>
          <div
            className={`t-lead mt-6 max-w-[54ch] ${align === "center" ? "mx-auto" : ""}`}
            style={invert ? { color: "#9aa8b8" } : undefined}
          >
            {typeof children === "string" ? <Text s={children} /> : children}
          </div>
        </Reveal>
      )}
    </div>
  );
}

/* Small labelled fact used under section heads. Never a company metric —
   always a description of how the system behaves. */
export function FactRow({
  items,
  invert = false,
}: {
  items: { k: string; v: string }[];
  invert?: boolean;
}) {
  return (
    <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-3">
      {items.map((it, i) => (
        <Reveal key={it.k} delay={140 + i * 60}>
          <div
            className="border-t pt-4"
            style={{
              borderColor: invert ? "rgba(255,255,255,0.12)" : "var(--color-rule)",
            }}
          >
            <dt className="label-sm mb-2" style={invert ? { color: "#5d6d80" } : undefined}>
              {it.k}
            </dt>
            <dd
              className="text-[15px] leading-snug tracking-[-0.015em]"
              style={{ color: invert ? "#c3ced9" : "var(--color-ink)" }}
            >
              {it.v}
            </dd>
          </div>
        </Reveal>
      ))}
    </dl>
  );
}
