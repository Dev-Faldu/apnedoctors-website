import { Link } from "@/components/Link";
import { Reveal } from "@/components/Reveal";
import { SectionHead, FactRow } from "@/components/SectionHead";

const tenants = [
  { n: "City Hospital", c: "HOSP-RJK-04421", s: "Live", tone: "vital", m: "6 modules" },
  { n: "Sterling Multispeciality", c: "HOSP-AMD-01188", s: "Live", tone: "vital", m: "8 modules" },
  { n: "Aarogya Clinic Network", c: "HOSP-SUR-07734", s: "Provisioning", tone: "live", m: "4 modules" },
  { n: "Vatsalya Womens", c: "HOSP-BRD-02290", s: "Config review", tone: "alert", m: "5 modules" },
];

const provisioning = [
  ["Requirements captured", "done"],
  ["Modules selected", "done"],
  ["Tenant created", "done"],
  ["Roles & permissions", "active"],
  ["Credentials issued", "idle"],
  ["Go live", "idle"],
];

export function ControlPlane() {
  return (
    <section
      id="hq"
      className="section relative overflow-hidden"
      style={{ background: "var(--color-deep)" }}
    >
      <div
        className="grid-field-deep pointer-events-none absolute inset-0 opacity-70"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-96"
        style={{
          background:
            "radial-gradient(60% 100% at 50% 0%, rgba(23,176,200,0.10) 0%, rgba(23,176,200,0) 100%)",
        }}
        aria-hidden="true"
      />

      <div className="container-ad relative">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHead
              eyebrow="APNEDOCTORS HQ · INTERNAL"
              dot="live"
              title="One control plane."
              drop="Every hospital."
              invert
            >
              HQ is ours, not the hospital&rsquo;s. It is where a hospital
              becomes a tenant: requirements captured, modules chosen,
              environment provisioned, roles set, credentials issued. Once a
              hospital is live, HQ is how we keep the network healthy — and
              nothing more than that.
            </SectionHead>

            <FactRow
              invert
              items={[
                { k: "Operates", v: "Provisioning, configuration, platform health" },
                { k: "Separate from", v: "Every hospital's own environment" },
                { k: "Records", v: "Administrative action, with an audit trail" },
              ]}
            />

            <Reveal delay={220}>
              <Link href="/platform/hq" className="btn btn-invert-ghost mt-10">
                Inside the control plane
                <span aria-hidden="true" style={{ color: "#68788c" }}>→</span>
              </Link>
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <Reveal delay={80}>
              <div
                className="overflow-hidden rounded-[var(--radius-slab)]"
                style={{
                  background: "var(--color-deep-2)",
                  border: "1px solid rgba(255,255,255,0.09)",
                  boxShadow: "0 40px 80px -40px rgba(0,0,0,0.9)",
                }}
              >
                <div
                  className="flex items-center justify-between gap-4 border-b px-5 py-3.5"
                  style={{ borderColor: "rgba(255,255,255,0.08)" }}
                >
                  <p className="label" style={{ color: "#68788c" }}>
                    MISSION CONTROL · TIER 0
                  </p>
                  <span
                    className="badge"
                    style={{ background: "rgba(23,176,200,0.12)", color: "#4fc9dd" }}
                  >
                    <span className="dot dot-live" aria-hidden="true" />
                    Network stable
                  </span>
                </div>

                <div className="grid sm:grid-cols-5">
                  <div
                    className="px-5 py-6 sm:col-span-3"
                    style={{ borderRight: "1px solid rgba(255,255,255,0.08)" }}
                  >
                    <p className="label mb-5" style={{ color: "#5d6d80" }}>
                      HOSPITAL NETWORK
                    </p>
                    <ul className="space-y-2">
                      {tenants.map((t) => (
                        <li
                          key={t.c}
                          className="rounded-[14px] px-4 py-3"
                          style={{
                            background: "var(--color-deep-3)",
                            border: "1px solid rgba(255,255,255,0.06)",
                          }}
                        >
                          <span className="flex items-center justify-between gap-3">
                            <span
                              className="truncate text-[14.5px] tracking-[-0.02em]"
                              style={{ color: "#e6ebf0" }}
                            >
                              {t.n}
                            </span>
                            <span
                              className="badge shrink-0"
                              style={
                                t.tone === "vital"
                                  ? { background: "rgba(14,122,99,0.18)", color: "#4fbfa2" }
                                  : t.tone === "live"
                                    ? { background: "rgba(23,176,200,0.14)", color: "#4fc9dd" }
                                    : { background: "rgba(180,83,9,0.16)", color: "#e0964f" }
                              }
                            >
                              {t.s}
                            </span>
                          </span>
                          <span className="mt-2 flex items-center gap-3">
                            <span className="mono text-[11px]" style={{ color: "#5d6d80" }}>
                              {t.c}
                            </span>
                            <span className="mono text-[11px]" style={{ color: "#5d6d80" }}>
                              · {t.m}
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                    <p className="mono mt-5 text-[11px]" style={{ color: "#4a5868" }}>
                      ILLUSTRATIVE TENANTS · NOT CUSTOMERS
                    </p>
                  </div>

                  <div className="px-5 py-6 sm:col-span-2">
                    <p className="label mb-5" style={{ color: "#5d6d80" }}>
                      PROVISIONING · SUR-07734
                    </p>
                    <ol className="space-y-0">
                      {provisioning.map(([k, s], i) => (
                        <li key={k} className="relative flex gap-3 pb-4 last:pb-0">
                          {i < provisioning.length - 1 && (
                            <span
                              className="absolute left-[3px] top-3 h-full w-px"
                              style={{
                                background:
                                  s === "done" ? "rgba(79,191,162,0.5)" : "rgba(255,255,255,0.1)",
                              }}
                              aria-hidden="true"
                            />
                          )}
                          <span
                            className="mt-1.5 h-[7px] w-[7px] shrink-0 rounded-full"
                            style={{
                              background:
                                s === "done"
                                  ? "#4fbfa2"
                                  : s === "active"
                                    ? "var(--color-live)"
                                    : "transparent",
                              border:
                                s === "idle" ? "1px solid rgba(255,255,255,0.2)" : "none",
                              boxShadow:
                                s === "active" ? "0 0 0 4px rgba(23,176,200,0.15)" : "none",
                            }}
                            aria-hidden="true"
                          />
                          <span
                            className="text-[13.5px] leading-tight tracking-[-0.015em]"
                            style={{
                              color: s === "idle" ? "#5d6d80" : "#c3ced9",
                            }}
                          >
                            {k}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>

                <div
                  className="grid grid-cols-3 border-t"
                  style={{ borderColor: "rgba(255,255,255,0.08)" }}
                >
                  {[
                    ["99.9%", "PLATFORM UPTIME"],
                    ["02", "OPEN INCIDENTS"],
                    ["1.2M", "EVENTS TODAY"],
                  ].map(([v, k], i) => (
                    <div
                      key={k}
                      className="px-5 py-5"
                      style={{
                        borderRight:
                          i < 2 ? "1px solid rgba(255,255,255,0.08)" : "none",
                      }}
                    >
                      <p
                        className="text-[1.5rem] leading-none tracking-[-0.045em]"
                        style={{ fontWeight: 300, color: "#fff" }}
                      >
                        {v}
                      </p>
                      <p className="label-sm mt-3" style={{ color: "#5d6d80", fontSize: "0.5625rem" }}>
                        {k}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal delay={160}>
              <p className="mono mt-5 text-[11px]" style={{ color: "#4a5868" }}>
                ALL FIGURES ON THIS SURFACE ARE DEMO INTERFACE VALUES.
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
