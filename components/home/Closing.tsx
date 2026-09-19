import { Link } from "@/components/Link";
import { Reveal } from "@/components/Reveal";
import { SectionHead } from "@/components/SectionHead";
import { c, collection } from "@/lib/content";
import { COLLECTIONS } from "@/lib/content/schemas";

export function Closing() {
  const accessRoutes = collection("accessRoutes", COLLECTIONS.accessRoutes.schema, COLLECTIONS.accessRoutes.defaults);
  return (
    <>
      {/* ---- access routes ---- */}
      <section id="access" className="section-tight">
        <div className="container-ad">
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <SectionHead
              eyebrow={c("global.closing.access_eyebrow", "ACCESS")}
              title={c("global.closing.access_title", "Everyone enters")}
              drop={c("global.closing.access_title_drop", "through their own door.")}
            />
            <Reveal delay={140}>
              <Link href="/access" className="btn btn-ghost">
                {c("global.closing.access_cta", "All access routes")}
                <span aria-hidden="true" className="text-[var(--color-slate)]">→</span>
              </Link>
            </Reveal>
          </div>

          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {accessRoutes.map((r, i) => (
              <Reveal key={r.id} delay={i * 70}>
                <Link
                  href={r.href}
                  className="group card flex h-full flex-col justify-between px-5 py-5 transition-shadow duration-300 hover:shadow-[var(--shadow-lift)]"
                >
                  <div>
                    <span
                      className="mono inline-flex h-6 min-w-11 items-center justify-center rounded-md px-2 text-[10px] tracking-[0.1em] transition-colors duration-300 group-hover:bg-[var(--color-ink)] group-hover:text-white"
                      style={{ background: "var(--color-wash)", color: "var(--color-slate)" }}
                    >
                      {r.code}
                    </span>
                    <p className="t-h3 mt-5">{r.role}</p>
                    <p className="label-sm mt-2">{r.product}</p>
                  </div>
                  <p
                    className="mono mt-8 border-t pt-4 text-[11px]"
                    style={{ color: "var(--color-faint)", borderColor: "var(--color-rule)" }}
                  >
                    {r.detail}
                  </p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---- closing ---- */}
      <section className="section">
        <div className="container-ad">
          <Reveal>
            <div
              className="relative overflow-hidden rounded-[var(--radius-slab)] px-6 py-16 text-center sm:px-12 lg:py-24"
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
                  {c("global.closing.eyebrow", "BRING YOUR HOSPITAL ONTO APNEDOCTORS")}
                </p>
                <h2 className="t-h1">
                  {c("global.closing.title", "Tell us how your floor runs.")}
                  <br />
                  <span className="t-drop">{c("global.closing.title_drop", "We will configure around it.")}</span>
                </h2>
                <p className="t-lead mx-auto mt-6 max-w-[48ch]">
                  {c(
                    "global.closing.lead",
                    "Onboarding starts with a conversation about your departments, your workflows and the systems you already use — then we provision an environment that matches them.",
                    { type: "rich" },
                  )}
                </p>
                <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                  <Link href="/company/contact" className="btn btn-primary">
                    {c("global.closing.cta_primary", "Talk to ApneDoctors")}
                  </Link>
                  <Link href="/hospitals" className="btn btn-ghost">
                    {c("global.closing.cta_secondary", "See what hospitals get")}
                    <span aria-hidden="true" className="text-[var(--color-slate)]">→</span>
                  </Link>
                </div>
                <p className="label-sm mt-10">
                  {c("global.closing.footnote", "DOCTORS AND PHARMACIES CAN JOIN DIRECTLY · SEE ACCESS ABOVE")}
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
