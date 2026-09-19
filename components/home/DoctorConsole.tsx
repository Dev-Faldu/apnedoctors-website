import { Link } from "@/components/Link";
import { Reveal } from "@/components/Reveal";
import { SectionHead } from "@/components/SectionHead";
import { ScreenFrame } from "@/components/mock/Frames";
import { c } from "@/lib/content";

export function DoctorConsole() {
  const queue = [
    { n: c("home.doctor.demo.patient_1", "A. Mehta"), meta: c("home.doctor.demo.patient_1_meta", "34 · M · Fever + sore throat"), state: "now" },
    { n: c("home.doctor.demo.patient_2", "K. Sharma"), meta: c("home.doctor.demo.patient_2_meta", "51 · F · Diabetes review"), state: "next" },
    { n: c("home.doctor.demo.patient_3", "R. Iyer"), meta: c("home.doctor.demo.patient_3_meta", "62 · M · Post-op follow-up"), state: "waiting" },
  ];

  const rx = [
    { d: c("home.doctor.demo.rx_1", "Azithromycin 500mg"), s: c("home.doctor.demo.rx_1_dose", "1 tablet · once daily · 3 days") },
    { d: c("home.doctor.demo.rx_2", "Paracetamol 650mg"), s: c("home.doctor.demo.rx_2_dose", "1 tablet · as needed · max 3/day") },
    { d: c("home.doctor.demo.rx_3", "Warm saline gargle"), s: c("home.doctor.demo.rx_3_dose", "Twice daily · 5 days") },
  ];

  return (
    <section id="consult" className="section" style={{ background: "var(--color-warm)" }}>
      <div className="container-ad">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <SectionHead
              eyebrow={c("home.doctor.eyebrow", "NODE 05–06 · CONSULTATION & PRESCRIPTION")}
              title={c("home.doctor.title", "The consultation starts")}
              drop={c("home.doctor.title_drop", "before the call does.")}
            >
              {c(
                "home.doctor.lead",
                "The doctor opens a patient who is already understood — brief read, history attached, allergies flagged, last visit one click away. What is left is the part only a clinician can do.",
                { type: "rich" },
              )}
            </SectionHead>
          </div>
          <Reveal delay={140}>
            <Link href="/doctors" className="btn btn-ghost">
              {c("home.doctor.cta", "For doctors")}
              <span aria-hidden="true" className="text-[var(--color-slate)]">→</span>
            </Link>
          </Reveal>
        </div>

        <Reveal delay={100}>
          <ScreenFrame
            className="mt-14"
            context={c("home.doctor.demo.context", "APNEDOC · DR. P. KAPOOR · CARDIOLOGY · ROOM 03")}
            status={c("home.doctor.demo.status", "In consultation")}
            statusTone="live"
          >
            <div className="grid lg:grid-cols-12">
              {/* queue */}
              <div
                className="border-b px-5 py-6 lg:col-span-3 lg:border-b-0 lg:border-r"
                style={{ borderColor: "var(--color-rule)" }}
              >
                <p className="label mb-5">{c("home.doctor.demo.queue_label", "TODAY’S QUEUE")}</p>
                <ul className="space-y-2">
                  {queue.map((q) => (
                    <li
                      key={q.n}
                      className="rounded-[14px] px-3.5 py-3 transition-colors"
                      style={{
                        background:
                          q.state === "now" ? "var(--color-paper)" : "transparent",
                        border:
                          q.state === "now"
                            ? "1px solid var(--color-rule)"
                            : "1px solid transparent",
                        boxShadow: q.state === "now" ? "var(--shadow-soft)" : "none",
                      }}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span
                          className="text-[14.5px] tracking-[-0.02em]"
                          style={{
                            color:
                              q.state === "waiting"
                                ? "var(--color-slate)"
                                : "var(--color-ink)",
                          }}
                        >
                          {q.n}
                        </span>
                        {q.state === "now" && (
                          <span className="badge badge-live">
                            <span className="dot dot-live" aria-hidden="true" />
                            {c("home.doctor.demo.now", "Now")}
                          </span>
                        )}
                        {q.state === "next" && (
                          <span className="label-sm">{c("home.doctor.demo.next", "NEXT")}</span>
                        )}
                      </span>
                      <span className="label-sm mt-2 block" style={{ fontSize: "0.5625rem" }}>
                        {q.meta}
                      </span>
                    </li>
                  ))}
                </ul>
                <p
                  className="mono mt-6 border-t pt-4 text-[11px]"
                  style={{ color: "var(--color-faint)", borderColor: "var(--color-rule)" }}
                >
                  {c("home.doctor.demo.queue_footnote", "BUILT FROM CHECK-IN ORDER")}
                </p>
              </div>

              {/* brief */}
              <div
                className="border-b px-5 py-6 lg:col-span-5 lg:border-b-0 lg:border-r lg:px-7"
                style={{ borderColor: "var(--color-rule)" }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="t-h3">{c("home.doctor.demo.patient_name", "Arjun Mehta")}</p>
                    <p className="label-sm mt-2">{c("home.doctor.demo.patient_meta", "34 · MALE · O+ · MRN 44-0912")}</p>
                  </div>
                  <span className="badge badge-alert">{c("home.doctor.demo.allergy_badge", "Penicillin allergy")}</span>
                </div>

                <div
                  className="mt-6 rounded-[16px] p-4"
                  style={{ background: "var(--color-wash)" }}
                >
                  <p className="label mb-4">{c("home.doctor.demo.brief_label", "PRE-CONSULTATION BRIEF")}</p>
                  <dl className="space-y-3">
                    {[
                      [c("home.doctor.demo.brief_1.k", "CHIEF"), c("home.doctor.demo.brief_1.v", "Fever + sore throat")],
                      [c("home.doctor.demo.brief_2.k", "DURATION"), c("home.doctor.demo.brief_2.v", "2 days")],
                      [c("home.doctor.demo.brief_3.k", "MEASURED"), c("home.doctor.demo.brief_3.v", "101°F · last night")],
                      [c("home.doctor.demo.brief_4.k", "TAKEN"), c("home.doctor.demo.brief_4.v", "Paracetamol 650mg")],
                      [c("home.doctor.demo.brief_5.k", "SEVERITY"), c("home.doctor.demo.brief_5.v", "Moderate")],
                    ].map(([k, v]) => (
                      <div key={k} className="grid grid-cols-[104px_1fr] gap-3">
                        <dt className="label-sm">{k}</dt>
                        <dd className="text-[14.5px] tracking-[-0.015em]">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2">
                  {[
                    [c("home.doctor.demo.vital_1.k", "BP"), c("home.doctor.demo.vital_1.v", "118/76")],
                    [c("home.doctor.demo.vital_2.k", "PULSE"), c("home.doctor.demo.vital_2.v", "88")],
                    [c("home.doctor.demo.vital_3.k", "SPO2"), c("home.doctor.demo.vital_3.v", "98%")],
                  ].map(([k, v]) => (
                    <div key={k} className="card-inner px-3 py-2.5">
                      <p className="label-sm mb-1.5" style={{ fontSize: "0.5625rem" }}>
                        {k}
                      </p>
                      <p className="mono text-[14px]">{v}</p>
                    </div>
                  ))}
                </div>

                <p
                  className="mono mt-5 text-[11px]"
                  style={{ color: "var(--color-faint)" }}
                >
                  {c("home.doctor.demo.last_visit", "LAST VISIT · 11 FEB 2026 · CITY HOSPITAL, RAJKOT")}
                </p>
              </div>

              {/* prescription */}
              <div className="px-5 py-6 lg:col-span-4 lg:px-7">
                <div className="flex items-center justify-between">
                  <p className="label">{c("home.doctor.demo.rx_label", "PRESCRIPTION")}</p>
                  <span className="badge badge-neutral">{c("home.doctor.demo.rx_status", "DRAFT")}</span>
                </div>

                <ul className="mt-5 space-y-2">
                  {rx.map((r) => (
                    <li key={r.d} className="card-inner px-3.5 py-3">
                      <p className="text-[14.5px] tracking-[-0.02em]">{r.d}</p>
                      <p className="label-sm mt-1.5" style={{ fontSize: "0.5625rem" }}>
                        {r.s}
                      </p>
                    </li>
                  ))}
                </ul>

                <div
                  className="mt-5 rounded-[14px] px-4 py-3"
                  style={{ background: "var(--color-alert-soft)" }}
                >
                  <p className="mono text-[11px]" style={{ color: "var(--color-alert)" }}>
                    {c("home.doctor.demo.allergy_check", "ALLERGY CHECK · PENICILLIN CLASS SUPPRESSED")}
                  </p>
                </div>

                <div
                  className="mt-5 flex items-center justify-between gap-3 rounded-full px-4 py-3"
                  style={{ background: "var(--color-ink)" }}
                >
                  <span className="text-[14px] text-white">{c("home.doctor.demo.sign", "Sign & release")}</span>
                  <span className="mono text-[11px]" style={{ color: "#8494a6" }}>
                    {c("home.doctor.demo.sign_target", "→ APNEMEDS")}
                  </span>
                </div>
                <p className="mono mt-4 text-[11px]" style={{ color: "var(--color-faint)" }}>
                  {c("home.doctor.demo.release_footnote", "RELEASE SENDS TO THE PATIENT AND THE COUNTER AT ONCE")}
                </p>
              </div>
            </div>
          </ScreenFrame>
        </Reveal>
      </div>
    </section>
  );
}
