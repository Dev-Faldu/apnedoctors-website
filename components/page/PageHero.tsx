import { Link } from "@/components/Link";
import { Text } from "@/components/page/Text";
import type { ReactNode } from "react";

/* The opening of every page below the homepage. Light by default so the dark
   full-bleed hero stays the exception; `tone="deep"` is reserved for surfaces
   the public never sees (HQ). */

export function PageHero({
  eyebrow,
  dot = "vital",
  title,
  drop,
  lead,
  actions,
  aside,
  tone = "light",
}: {
  eyebrow: string;
  dot?: "idle" | "live" | "vital" | "alert";
  title: string;
  drop?: string;
  lead?: ReactNode;
  actions?: { label: string; href: string; primary?: boolean }[];
  aside?: ReactNode;
  tone?: "light" | "deep";
}) {
  const deep = tone === "deep";

  return (
    <section
      data-nav-dark={deep ? "" : undefined}
      className="relative overflow-hidden pb-16 pt-32 lg:pb-24 lg:pt-40"
      style={deep ? { background: "#05080e" } : undefined}
    >
      <div
        className={`pointer-events-none absolute inset-0 ${
          deep ? "grid-field-deep" : "grid-field"
        } fade-edges`}
        aria-hidden="true"
      />
      {deep && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(100% 70% at 50% 0%, rgba(30,52,76,0.5) 0%, rgba(5,8,14,0) 65%)",
          }}
          aria-hidden="true"
        />
      )}

      <div className="container-ad relative">
        <div className={aside ? "grid gap-14 lg:grid-cols-12 lg:gap-16" : ""}>
          <div className={aside ? "lg:col-span-6" : "max-w-4xl"}>
            <p
              className="eyebrow label mb-7"
              style={deep ? { color: "#67788c" } : undefined}
            >
              <span className={`dot dot-${dot}`} aria-hidden="true" />
              {eyebrow}
            </p>
            <h1 className="t-display" style={deep ? { color: "#fff" } : undefined}>
              {title}
              {drop && (
                <>
                  <br />
                  <span
                    className="t-drop"
                    style={deep ? { color: "#5f6f83" } : undefined}
                  >
                    {drop}
                  </span>
                </>
              )}
            </h1>
            {lead && (
              <div
                className="t-lead mt-7 max-w-[54ch]"
                style={deep ? { color: "#93a2b4" } : undefined}
              >
                {typeof lead === "string" ? <Text s={lead} /> : lead}
              </div>
            )}
            {actions && actions.length > 0 && (
              <div className="mt-9 flex flex-wrap items-center gap-3">
                {actions.map((a) => (
                  <Link
                    key={a.href + a.label}
                    href={a.href}
                    className={`btn ${
                      a.primary
                        ? deep
                          ? "btn-invert"
                          : "btn-primary"
                        : deep
                          ? "btn-invert-ghost"
                          : "btn-ghost"
                    }`}
                  >
                    {a.label}
                    {!a.primary && (
                      <span
                        aria-hidden="true"
                        style={{ color: deep ? "#5f6f83" : "var(--color-slate)" }}
                      >
                        →
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {aside && <div className="lg:col-span-6">{aside}</div>}
        </div>
      </div>
    </section>
  );
}
