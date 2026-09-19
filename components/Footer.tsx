import { Link } from "@/components/Link";
import { c, collection } from "@/lib/content";
import { COLLECTIONS } from "@/lib/content/schemas";
import { Mark } from "./Logo";

/* The closing plate. Three bands, each doing one job: the sequence as a
   bookend, the directory set small and dense, then the legal fine print —
   anchored by a wordmark sign-off so the bottom of the page has weight
   instead of a hole. */

export function Footer() {
  const careSequence = collection(
    "careSequence",
    COLLECTIONS.careSequence.schema,
    COLLECTIONS.careSequence.defaults,
  );
  const footerColumns = collection(
    "footerColumns",
    COLLECTIONS.footerColumns.schema,
    COLLECTIONS.footerColumns.defaults,
  );
  const legalLinks = [
    { label: c("global.footer.legal_privacy", "Privacy"), href: "/legal/privacy" },
    { label: c("global.footer.legal_terms", "Terms"), href: "/legal/terms" },
    { label: c("global.footer.legal_security", "Security"), href: "/company/security" },
  ];
  return (
    <footer
      className="relative overflow-hidden"
      style={{ background: "var(--color-deep)", color: "#e6ebf0" }}
    >
      {/* same lit-black treatment as the hero, so the page closes how it opened */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div
          className="absolute inset-x-0 top-0 h-[420px]"
          style={{
            background:
              "radial-gradient(80% 100% at 50% 0%, rgba(30,52,76,0.45) 0%, rgba(5,8,14,0) 70%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.16] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E\")",
            backgroundSize: "140px 140px",
          }}
        />
      </div>

      {/* ---- band 1 · the sequence, as a bookend ---- */}
      <div
        className="relative border-b"
        style={{ borderColor: "rgba(255,255,255,0.07)" }}
      >
        <div className="container-wide">
          <ol className="rail rail-fade flex items-center gap-0 overflow-x-auto py-7">
            {careSequence.map((s, i) => (
              <li key={s.id} className="flex shrink-0 items-center">
                <span className="flex items-center gap-2.5">
                  <span
                    className="h-[3px] w-[3px] rounded-full"
                    style={{ background: "rgba(255,255,255,0.28)" }}
                    aria-hidden="true"
                  />
                  <span className="label-sm" style={{ color: "#58687b" }}>
                    {s.node}
                  </span>
                </span>
                {i < careSequence.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="mx-4 h-px w-7"
                    style={{ background: "rgba(255,255,255,0.10)" }}
                  />
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* ---- band 2 · the directory ---- */}
      <div className="container-wide relative py-16 lg:py-20">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <Mark size={34} tone="invert" />
            <p
              className="mt-7 text-[1.375rem] leading-[1.2] tracking-[-0.032em]"
              style={{ color: "#fff" }}
            >
              {c("global.footer.tagline", "Healthcare infrastructure,")}
              <br />
              <span style={{ color: "#5f6f83" }}>
                {c("global.footer.tagline_drop", "connected.")}
              </span>
            </p>
            <p
              className="mt-5 max-w-[32ch] text-[14px] leading-relaxed"
              style={{ color: "#77879a" }}
            >
              {c(
                "global.footer.blurb",
                "One platform beneath every point of care — patients, doctors, hospitals and pharmacies, operating as one system.",
              )}
            </p>
            <Link
              href="/company/contact"
              className="mono group mt-7 inline-flex items-center gap-2 text-[12.5px] tracking-[0.02em] transition-colors duration-200"
              style={{ color: "#e6ebf0" }}
            >
              {c("global.footer.cta", "Talk to ApneDoctors")}
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-1"
              >
                →
              </span>
            </Link>
          </div>

          <div className="lg:col-span-8 lg:col-start-5">
            <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
              {footerColumns.map((col) => (
                <nav key={col.title} aria-label={col.title}>
                  <p
                    className="label-sm mb-5"
                    style={{ color: "#4a5768", fontSize: "0.5625rem" }}
                  >
                    {col.title}
                  </p>
                  <ul className="space-y-2.5">
                    {col.links.map((l) => (
                      <li key={l.href + l.label}>
                        <Link
                          href={l.href}
                          className="footer-link text-[13.5px] leading-snug tracking-[-0.012em]"
                        >
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ---- band 3 · fine print ---- */}
      <div
        className="container-wide relative border-t py-7"
        style={{ borderColor: "rgba(255,255,255,0.07)" }}
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span className="label-sm" style={{ color: "#465264" }}>
              © {new Date().getFullYear()} {c("global.footer.copyright_name", "APNEDOCTORS")}
            </span>
            {legalLinks.map(({ label, href }) => (
              <Link key={href} href={href} className="footer-link label-sm">
                {label}
              </Link>
            ))}
          </div>
          <p
            className="max-w-[64ch] text-[11.5px] leading-relaxed lg:text-right"
            style={{ color: "#465264" }}
          >
            {c(
              "global.footer.disclaimer",
              "Interface values shown across this site are illustrative demo data, not company metrics. ApneDoctors AI prepares clinical context; it does not diagnose or treat.",
              { type: "rich" },
            )}
          </p>
        </div>
      </div>

      {/* ---- the sign-off: cropped so it reads as a mark on the plate, not a
             headline. Clipped to its own band so it cannot touch the fine print. ---- */}
      <div
        className="relative select-none overflow-hidden"
        style={{ height: "clamp(44px, 6.4vw, 94px)" }}
        aria-hidden="true"
      >
        <span
          className="absolute inset-x-0 whitespace-nowrap text-center leading-none"
          style={{
            bottom: "-0.2em",
            fontSize: "clamp(2.75rem, 8.6vw, 8.25rem)",
            letterSpacing: "-0.055em",
            fontWeight: 500,
            color: "rgba(255,255,255,0.05)",
          }}
        >
          {c("global.footer.signoff", "ApneDoctors")}
        </span>
      </div>
    </footer>
  );
}
