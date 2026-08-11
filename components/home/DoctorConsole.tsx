import { Link } from "@/components/Link";
import { Reveal } from "@/components/Reveal";
import { SectionHead } from "@/components/SectionHead";
import { ScreenFrame } from "@/components/mock/Frames";

const queue = [
  { n: "A. Mehta", meta: "34 · M · Fever + sore throat", state: "now" },
  { n: "K. Sharma", meta: "51 · F · Diabetes review", state: "next" },
  { n: "R. Iyer", meta: "62 · M · Post-op follow-up", state: "waiting" },
];

const rx = [
  { d: "Azithromycin 500mg", s: "1 tablet · once daily · 3 days" },
  { d: "Paracetamol 650mg", s: "1 tablet · as needed · max 3/day" },
  { d: "Warm saline gargle", s: "Twice daily · 5 days" },
];

export function DoctorConsole() {
  return (
    <section id="consult" className="section" style={{ background: "var(--color-warm)" }}>
      <div className="container-ad">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <SectionHead
              eyebrow="NODE 05–06 · CONSULTATION & PRESCRIPTION"
              title="The consultation starts"
              drop="before the call does."
            >
              The doctor opens a patient who is already understood — brief read,
              history attached, allergies flagged, last visit one click away.
              What is left is the part only a clinician can do.
            </SectionHead>
          </div>
          <Reveal delay={140}>
            <Link href="/doctors" className="btn btn-ghost">
              For doctors
              <span aria-hidden="true" className="text-[var(--color-slate)]">→</span>
            </Link>
          </Reveal>
        </div>

        <Reveal delay={100}>
          <ScreenFrame
            className="mt-14"
            context="APNEDOC · DR. P. KAPOOR · CARDIOLOGY · ROOM 03"
            status="In consultation"
            statusTone="live"
          >
            <div className="grid lg:grid-cols-12">
              {/* queue */}
              <div
                className="border-b px-5 py-6 lg:col-span-3 lg:border-b-0 lg:border-r"
                style={{ borderColor: "var(--color-rule)" }}
              >
                <p className="label mb-5">TODAY&rsquo;S QUEUE</p>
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
                            Now
                          </span>
                        )}
                        {q.state === "next" && (
                          <span className="label-sm">NEXT</span>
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
                  BUILT FROM CHECK-IN ORDER
                </p>
              </div>

              {/* brief */}
              <div
                className="border-b px-5 py-6 lg:col-span-5 lg:border-b-0 lg:border-r lg:px-7"
                style={{ borderColor: "var(--color-rule)" }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="t-h3">Arjun Mehta</p>
                    <p className="label-sm mt-2">34 · MALE · O+ · MRN 44-0912</p>
                  </div>
                  <span className="badge badge-alert">Penicillin allergy</span>
                </div>

                <div
                  className="mt-6 rounded-[16px] p-4"
                  style={{ background: "var(--color-wash)" }}
                >
                  <p className="label mb-4">PRE-CONSULTATION BRIEF</p>
                  <dl className="space-y-3">
                    {[
                      ["CHIEF", "Fever + sore throat"],
                      ["DURATION", "2 days"],
                      ["MEASURED", "101°F · last night"],
                      ["TAKEN", "Paracetamol 650mg"],
                      ["SEVERITY", "Moderate"],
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
                    ["BP", "118/76"],
                    ["PULSE", "88"],
                    ["SPO2", "98%"],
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
                  LAST VISIT · 11 FEB 2026 · CITY HOSPITAL, RAJKOT
                </p>
              </div>

              {/* prescription */}
              <div className="px-5 py-6 lg:col-span-4 lg:px-7">
                <div className="flex items-center justify-between">
                  <p className="label">PRESCRIPTION</p>
                  <span className="badge badge-neutral">DRAFT</span>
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
                    ALLERGY CHECK · PENICILLIN CLASS SUPPRESSED
                  </p>
                </div>

                <div
                  className="mt-5 flex items-center justify-between gap-3 rounded-full px-4 py-3"
                  style={{ background: "var(--color-ink)" }}
                >
                  <span className="text-[14px] text-white">Sign &amp; release</span>
                  <span className="mono text-[11px]" style={{ color: "#8494a6" }}>
                    → APNEMEDS
                  </span>
                </div>
                <p className="mono mt-4 text-[11px]" style={{ color: "var(--color-faint)" }}>
                  RELEASE SENDS TO THE PATIENT AND THE COUNTER AT ONCE
                </p>
              </div>
            </div>
          </ScreenFrame>
        </Reveal>
      </div>
    </section>
  );
}
