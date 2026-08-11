import { Link } from "@/components/Link";
import { Reveal } from "@/components/Reveal";
import { SectionHead } from "@/components/SectionHead";

const sidebar = [
  { g: "FLOOR", items: ["Overview", "Live map", "Queue", "Admissions"] },
  { g: "PEOPLE", items: ["Doctors", "Staff", "Departments"] },
  { g: "REVENUE", items: ["Billing", "Invoices", "Claims"] },
  { g: "MODULES", items: ["ApneMeds", "Reception", "Configuration"] },
];

const kpis = [
  { v: "127", k: "ADMITTED", d: "+8 today", tone: "ink" },
  { v: "23", k: "IN QUEUE", d: "avg 14 min", tone: "live" },
  { v: "8", k: "IN SURGERY", d: "2 theatres", tone: "ink" },
  { v: "94%", k: "SLOT USE", d: "+3.1% wk", tone: "vital" },
  { v: "₹47K", k: "BILLED TODAY", d: "demo value", tone: "vital" },
  { v: "02", k: "NEEDS ATTENTION", d: "stock + one no-show", tone: "alert" },
];

/* Hand-plotted flow curve — arrivals across a working day. No chart library;
   the shape is the point, not the precision. */
const flowPath =
  "M0,86 C24,84 34,58 52,54 C70,50 78,66 96,62 C114,58 124,26 148,22 C170,18 182,40 202,44 C224,48 236,32 258,28 C282,24 292,52 312,58 C332,64 344,54 366,48 C388,42 400,58 420,66 C440,74 452,70 480,72";

export function HospitalOS() {
  return (
    <section id="os" className="section" style={{ background: "var(--color-warm)" }}>
      <div className="container-ad">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <SectionHead
              eyebrow="APNEDOCTORS OS · HOSPITALS"
              dot="vital"
              title="Your hospital,"
              drop="running as one system."
            >
              Reception, doctors, pharmacy, billing and administration usually
              run as separate software with a person in between. ApneDoctors OS
              is one environment where the patient who checked in at the door is
              the same record the doctor opens, the counter dispenses against,
              and finance bills.
            </SectionHead>
          </div>
          <Reveal delay={140}>
            <Link href="/hospitals" className="btn btn-primary">
              For hospitals
            </Link>
          </Reveal>
        </div>
      </div>

      <div className="container-wide mt-14">
        <Reveal delay={80}>
          <div className="slab">
            <div
              className="flex items-center justify-between gap-4 border-b px-5 py-3.5"
              style={{ borderColor: "var(--color-rule)" }}
            >
              <p className="label">CITY HOSPITAL · RAJKOT · COMMAND BRIDGE</p>
              <div className="flex items-center gap-2">
                <span className="badge badge-vital">Tenant active</span>
                <span className="mono hidden text-[11px] sm:inline" style={{ color: "var(--color-faint)" }}>
                  HOSP-RJK-04421
                </span>
              </div>
            </div>

            <div className="grid lg:grid-cols-12">
              {/* sidebar */}
              <div
                className="hidden px-5 py-7 lg:col-span-2 lg:block"
                style={{ borderRight: "1px solid var(--color-rule)" }}
              >
                {sidebar.map((s, gi) => (
                  <div key={s.g} className="mb-6 last:mb-0">
                    <p className="label-sm mb-3" style={{ fontSize: "0.5625rem" }}>
                      {s.g}
                    </p>
                    <ul className="space-y-1">
                      {s.items.map((it, i) => {
                        const on = gi === 0 && i === 0;
                        return (
                          <li key={it}>
                            <span
                              className="block rounded-lg px-2.5 py-1.5 text-[13.5px] tracking-[-0.015em]"
                              style={{
                                background: on ? "var(--color-wash)" : "transparent",
                                color: on ? "var(--color-ink)" : "var(--color-muted)",
                              }}
                            >
                              {it}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>

              {/* body */}
              <div className="lg:col-span-10">
                <div
                  className="panel-cool px-6 py-7 lg:px-8"
                  style={{ borderBottom: "1px solid var(--color-rule)" }}
                >
                  <p className="label mb-4">HOSPITAL VITALS · REAL-TIME</p>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
                    {kpis.map((k) => (
                      <div
                        key={k.k}
                        className="rounded-[16px] px-4 py-4"
                        style={{
                          background: "var(--color-paper)",
                          border: "1px solid var(--color-rule)",
                        }}
                      >
                        <p
                          className="text-[1.75rem] leading-none tracking-[-0.045em]"
                          style={{
                            fontWeight: 300,
                            color:
                              k.tone === "live"
                                ? "var(--color-live)"
                                : k.tone === "vital"
                                  ? "var(--color-vital)"
                                  : k.tone === "alert"
                                    ? "var(--color-alert)"
                                    : "var(--color-ink)",
                          }}
                        >
                          {k.v}
                        </p>
                        <p className="label-sm mt-3" style={{ fontSize: "0.5625rem" }}>
                          {k.k}
                        </p>
                        <p
                          className="mono mt-2 text-[10px]"
                          style={{ color: "var(--color-faint)" }}
                        >
                          {k.d}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid lg:grid-cols-3">
                  <div
                    className="px-6 py-7 lg:col-span-2 lg:px-8"
                    style={{ borderRight: "1px solid var(--color-rule)" }}
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <p className="t-h3">Patient flow</p>
                      <p className="label-sm">08:00 → 20:00</p>
                    </div>

                    <svg
                      viewBox="0 0 480 110"
                      className="mt-6 h-[150px] w-full"
                      preserveAspectRatio="none"
                      role="img"
                      aria-label="Illustrative curve of patient arrivals across a working day"
                    >
                      <defs>
                        <linearGradient id="flowFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--color-ink)" stopOpacity="0.10" />
                          <stop offset="100%" stopColor="var(--color-ink)" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      {[0, 27.5, 55, 82.5].map((y) => (
                        <line
                          key={y}
                          x1="0"
                          x2="480"
                          y1={y}
                          y2={y}
                          stroke="var(--color-rule)"
                          strokeWidth="1"
                        />
                      ))}
                      <path d={`${flowPath} L480,110 L0,110 Z`} fill="url(#flowFill)" />
                      <path
                        d={flowPath}
                        fill="none"
                        stroke="var(--color-ink)"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                      <circle cx="148" cy="22" r="3.5" fill="var(--color-ink)" />
                    </svg>

                    <div className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-3">
                      <span className="label-sm">
                        <span className="dot dot-vital mr-2 inline-block align-middle" />
                        PEAK 11:20 · 41 WAITING
                      </span>
                      <span className="label-sm">
                        <span className="dot dot-idle mr-2 inline-block align-middle" />
                        DEMO VALUES
                      </span>
                    </div>
                  </div>

                  <div className="px-6 py-7 lg:px-8">
                    <p className="label mb-5">NEEDS A DECISION</p>
                    <ul className="space-y-2.5">
                      {[
                        ["Stock", "Insulin below reorder point", "alert"],
                        ["Rostering", "Cardiology unstaffed 16:00–18:00", "alert"],
                        ["Access", "2 pending staff invitations", "neutral"],
                      ].map(([k, v, tone]) => (
                        <li key={k} className="card-inner px-4 py-3">
                          <span className="flex items-center justify-between gap-2">
                            <span className="label-sm">{k}</span>
                            <span className={`badge badge-${tone}`}>
                              {tone === "alert" ? "Act" : "Review"}
                            </span>
                          </span>
                          <span className="mt-2 block text-[14px] leading-snug tracking-[-0.015em]">
                            {v}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
