import { Link } from "@/components/Link";
import { Reveal } from "@/components/Reveal";
import { SectionHead } from "@/components/SectionHead";
import { c } from "@/lib/content";

/* Hand-plotted flow curve — arrivals across a working day. No chart library;
   the shape is the point, not the precision. */
const flowPath =
  "M0,86 C24,84 34,58 52,54 C70,50 78,66 96,62 C114,58 124,26 148,22 C170,18 182,40 202,44 C224,48 236,32 258,28 C282,24 292,52 312,58 C332,64 344,54 366,48 C388,42 400,58 420,66 C440,74 452,70 480,72";

export function HospitalOS() {
  const sidebar = [
    { g: c("platform.os.demo.sidebar_1.g", "FLOOR"), items: [c("platform.os.demo.sidebar_1.item_1", "Overview"), c("platform.os.demo.sidebar_1.item_2", "Live map"), c("platform.os.demo.sidebar_1.item_3", "Queue"), c("platform.os.demo.sidebar_1.item_4", "Admissions")] },
    { g: c("platform.os.demo.sidebar_2.g", "PEOPLE"), items: [c("platform.os.demo.sidebar_2.item_1", "Doctors"), c("platform.os.demo.sidebar_2.item_2", "Staff"), c("platform.os.demo.sidebar_2.item_3", "Departments")] },
    { g: c("platform.os.demo.sidebar_3.g", "REVENUE"), items: [c("platform.os.demo.sidebar_3.item_1", "Billing"), c("platform.os.demo.sidebar_3.item_2", "Invoices"), c("platform.os.demo.sidebar_3.item_3", "Claims")] },
    { g: c("platform.os.demo.sidebar_4.g", "MODULES"), items: [c("platform.os.demo.sidebar_4.item_1", "ApneMeds"), c("platform.os.demo.sidebar_4.item_2", "Reception"), c("platform.os.demo.sidebar_4.item_3", "Configuration")] },
  ];

  const kpis = [
    { v: c("platform.os.demo.kpi_1.v", "127"), k: c("platform.os.demo.kpi_1.k", "ADMITTED"), d: c("platform.os.demo.kpi_1.d", "+8 today"), tone: "ink" },
    { v: c("platform.os.demo.kpi_2.v", "23"), k: c("platform.os.demo.kpi_2.k", "IN QUEUE"), d: c("platform.os.demo.kpi_2.d", "avg 14 min"), tone: "live" },
    { v: c("platform.os.demo.kpi_3.v", "8"), k: c("platform.os.demo.kpi_3.k", "IN SURGERY"), d: c("platform.os.demo.kpi_3.d", "2 theatres"), tone: "ink" },
    { v: c("platform.os.demo.kpi_4.v", "94%"), k: c("platform.os.demo.kpi_4.k", "SLOT USE"), d: c("platform.os.demo.kpi_4.d", "+3.1% wk"), tone: "vital" },
    { v: c("platform.os.demo.kpi_5.v", "₹47K"), k: c("platform.os.demo.kpi_5.k", "BILLED TODAY"), d: c("platform.os.demo.kpi_5.d", "demo value"), tone: "vital" },
    { v: c("platform.os.demo.kpi_6.v", "02"), k: c("platform.os.demo.kpi_6.k", "NEEDS ATTENTION"), d: c("platform.os.demo.kpi_6.d", "stock + one no-show"), tone: "alert" },
  ];

  const decisions = [
    [c("platform.os.demo.decision_1.k", "Stock"), c("platform.os.demo.decision_1.v", "Insulin below reorder point"), "alert"],
    [c("platform.os.demo.decision_2.k", "Rostering"), c("platform.os.demo.decision_2.v", "Cardiology unstaffed 16:00–18:00"), "alert"],
    [c("platform.os.demo.decision_3.k", "Access"), c("platform.os.demo.decision_3.v", "2 pending staff invitations"), "neutral"],
  ];

  return (
    <section id="os" className="section" style={{ background: "var(--color-warm)" }}>
      <div className="container-ad">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <SectionHead
              eyebrow={c("platform.os.demo.eyebrow", "APNEDOCTORS OS · HOSPITALS")}
              dot="vital"
              title={c("platform.os.demo.title", "Your hospital,")}
              drop={c("platform.os.demo.drop", "running as one system.")}
            >
              {c(
                "platform.os.demo.lead",
                "Reception, doctors, pharmacy, billing and administration usually run as separate software with a person in between. ApneDoctors OS is one environment where the patient who checked in at the door is the same record the doctor opens, the counter dispenses against, and finance bills.",
                { type: "rich" },
              )}
            </SectionHead>
          </div>
          <Reveal delay={140}>
            <Link href="/hospitals" className="btn btn-primary">
              {c("platform.os.demo.cta", "For hospitals")}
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
              <p className="label">{c("platform.os.demo.context", "CITY HOSPITAL · RAJKOT · COMMAND BRIDGE")}</p>
              <div className="flex items-center gap-2">
                <span className="badge badge-vital">{c("platform.os.demo.status", "Tenant active")}</span>
                <span className="mono hidden text-[11px] sm:inline" style={{ color: "var(--color-faint)" }}>
                  {c("platform.os.demo.tenant_code", "HOSP-RJK-04421")}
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
                  <p className="label mb-4">{c("platform.os.demo.vitals_label", "HOSPITAL VITALS · REAL-TIME")}</p>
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
                      <p className="t-h3">{c("platform.os.demo.flow_title", "Patient flow")}</p>
                      <p className="label-sm">{c("platform.os.demo.flow_range", "08:00 → 20:00")}</p>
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
                        {c("platform.os.demo.flow_peak", "PEAK 11:20 · 41 WAITING")}
                      </span>
                      <span className="label-sm">
                        <span className="dot dot-idle mr-2 inline-block align-middle" />
                        {c("platform.os.demo.flow_footnote", "DEMO VALUES")}
                      </span>
                    </div>
                  </div>

                  <div className="px-6 py-7 lg:px-8">
                    <p className="label mb-5">{c("platform.os.demo.decisions_label", "NEEDS A DECISION")}</p>
                    <ul className="space-y-2.5">
                      {decisions.map(([k, v, tone]) => (
                        <li key={k} className="card-inner px-4 py-3">
                          <span className="flex items-center justify-between gap-2">
                            <span className="label-sm">{k}</span>
                            <span className={`badge badge-${tone}`}>
                              {tone === "alert" ? c("platform.os.demo.decision_act", "Act") : c("platform.os.demo.decision_review", "Review")}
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
