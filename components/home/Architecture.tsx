import { Link } from "@/components/Link";
import { Reveal } from "@/components/Reveal";
import { SectionHead } from "@/components/SectionHead";

const tenants = [
  {
    n: "Hospital A",
    c: "HOSP-RJK-04421",
    mods: ["Reception", "Doctors", "ApneMeds", "Billing", "Analytics"],
    roles: "6 roles · 214 users",
  },
  {
    n: "Hospital B",
    c: "HOSP-AMD-01188",
    mods: ["Reception", "Doctors", "Billing", "Theatre", "Wards", "Analytics"],
    roles: "8 roles · 486 users",
  },
  {
    n: "Hospital C",
    c: "HOSP-SUR-07734",
    mods: ["Reception", "Doctors", "ApneMeds"],
    roles: "4 roles · 39 users",
  },
];

export function Architecture() {
  return (
    <section id="architecture" className="section">
      <div className="container-ad">
        <div className="max-w-2xl">
          <SectionHead
            eyebrow="PLATFORM · MULTI-TENANT"
            title="One platform."
            drop="Many hospitals. No mixing."
          >
            Every hospital runs as its own tenant with its own identity, users,
            modules, workflows and data. The infrastructure underneath is
            shared; the environment on top is not. A hospital configures what it
            needs and never inherits somebody else&rsquo;s setup — or sees a
            row of their data.
          </SectionHead>
        </div>

        <Reveal delay={100}>
          <div className="card mt-14 overflow-hidden">
            <div
              className="flex items-center justify-between gap-4 border-b px-5 py-3.5"
              style={{ borderColor: "var(--color-rule)" }}
            >
              <p className="label">TENANCY MODEL</p>
              <p className="mono text-[11px]" style={{ color: "var(--color-faint)" }}>
                SHARED INFRASTRUCTURE · ISOLATED ENVIRONMENTS
              </p>
            </div>

            <div className="px-5 py-10 lg:px-10 lg:py-14" style={{ background: "var(--color-warm)" }}>
              {/* HQ */}
              <div className="flex flex-col items-center">
                <div
                  className="inline-flex items-center gap-2.5 rounded-full px-5 py-2.5"
                  style={{ background: "var(--color-ink)" }}
                >
                  <span className="dot dot-live" aria-hidden="true" />
                  <span className="label" style={{ color: "#fff" }}>
                    APNEDOCTORS HQ
                  </span>
                </div>
                <span
                  className="h-8 w-px"
                  style={{ background: "var(--color-rule)" }}
                  aria-hidden="true"
                />

                {/* platform bar */}
                <div
                  className="w-full rounded-[18px] px-5 py-4 text-center"
                  style={{
                    background: "var(--color-paper)",
                    border: "1px solid var(--color-rule)",
                    boxShadow: "var(--shadow-soft)",
                  }}
                >
                  <p className="label mb-2">APNEDOCTORS PLATFORM</p>
                  <p className="t-small" style={{ color: "var(--color-ink)" }}>
                    Provisioning · Role-based access · Tenant isolation ·
                    Configurable modules · Audit
                  </p>
                </div>

                <span
                  className="h-8 w-px"
                  style={{ background: "var(--color-rule)" }}
                  aria-hidden="true"
                />
              </div>

              {/* tenants */}
              <div className="relative">
                {/* the bus that fans out */}
                <div
                  className="absolute left-[16.66%] right-[16.66%] top-0 hidden h-px md:block"
                  style={{ background: "var(--color-rule)" }}
                  aria-hidden="true"
                />
                <div className="grid items-stretch gap-5 md:grid-cols-3 md:gap-6">
                  {tenants.map((t) => (
                    <div key={t.c} className="relative flex flex-col items-center">
                      <span
                        className="hidden h-8 w-px md:block"
                        style={{ background: "var(--color-rule)" }}
                        aria-hidden="true"
                      />
                      <div
                        className="flex w-full flex-1 flex-col rounded-[18px] p-5"
                        style={{
                          background: "var(--color-paper)",
                          border: "1px solid var(--color-rule)",
                        }}
                      >
                        <div className="flex items-baseline justify-between gap-3">
                          <p className="text-[16px] tracking-[-0.025em]">{t.n}</p>
                          <span className="badge badge-vital">Isolated</span>
                        </div>
                        <p
                          className="mono mt-2 text-[11px]"
                          style={{ color: "var(--color-slate)" }}
                        >
                          {t.c}
                        </p>

                        <div
                          className="mt-4 border-t pt-4"
                          style={{ borderColor: "var(--color-rule)" }}
                        >
                          <p className="label-sm mb-3" style={{ fontSize: "0.5625rem" }}>
                            ENABLED MODULES
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {t.mods.map((m) => (
                              <span
                                key={m}
                                className="mono rounded-md px-2 py-1 text-[10px]"
                                style={{
                                  background: "var(--color-wash)",
                                  color: "var(--color-muted)",
                                }}
                              >
                                {m}
                              </span>
                            ))}
                          </div>
                        </div>

                        <p
                          className="mono mt-auto pt-4 text-[11px]"
                          style={{ color: "var(--color-faint)" }}
                        >
                          {t.roles}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div
                className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 border-t pt-8"
                style={{ borderColor: "var(--color-rule)" }}
              >
                {[
                  "OWNER",
                  "ADMIN",
                  "RECEPTION",
                  "DOCTOR",
                  "PHARMACY",
                  "BILLING",
                ].map((r) => (
                  <span key={r} className="label-sm">
                    {r}
                  </span>
                ))}
              </div>
              <p
                className="mono mt-4 text-center text-[11px]"
                style={{ color: "var(--color-faint)" }}
              >
                ROLES ARE GRANTED PER TENANT · NEVER ACROSS THEM
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={160}>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/platform/architecture" className="btn btn-ghost">
              The architecture
              <span aria-hidden="true" className="text-[var(--color-slate)]">→</span>
            </Link>
            <Link href="/hospitals/onboarding" className="btn btn-ghost">
              How a hospital goes live
              <span aria-hidden="true" className="text-[var(--color-slate)]">→</span>
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
