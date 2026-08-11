"use client";

import { Link } from "@/components/Link";
import { useEffect, useState } from "react";
import { Reveal, useInView } from "@/components/Reveal";
import { SectionHead } from "@/components/SectionHead";
import { PhoneFrame } from "@/components/mock/Frames";

const turns = [
  { from: "ai", text: "What brings you in today?" },
  { from: "patient", text: "Fever since 2 days, throat also paining" },
  { from: "ai", text: "Got it. How high has the fever been — did you measure it?" },
  { from: "patient", text: "101 last night, took Dolo" },
  { from: "ai", text: "Any trouble swallowing, or breathlessness?" },
] as const;

/* The brief is not a transcript. Each field appears only once the answer that
   supports it has been given — that is the whole point of the section. */
const brief = [
  { at: 2, k: "CHIEF", v: "Fever + sore throat" },
  { at: 2, k: "DURATION", v: "2 days" },
  { at: 4, k: "MEASURED", v: "101°F · last night" },
  { at: 4, k: "SELF-MEDICATED", v: "Paracetamol 650mg" },
  { at: 5, k: "SEVERITY", v: "Moderate" },
];

export function Prescreen() {
  const { ref, inView } = useInView<HTMLDivElement>(0.25);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStep(turns.length);
      return;
    }
    let n = 0;
    const t = setInterval(() => {
      n += 1;
      setStep(n);
      if (n >= turns.length) clearInterval(t);
    }, 1100);
    return () => clearInterval(t);
  }, [inView]);

  const done = step >= turns.length;

  return (
    <section id="prescreen" className="section" style={{ background: "var(--color-warm)" }}>
      <div className="container-ad">
        <div className="max-w-2xl">
          <SectionHead
            eyebrow="NODE 03 · PRE-SCREENING"
            dot="live"
            title="Before the doctor,"
            drop="the context is ready."
          >
            While the patient waits, ApneDoctors AI runs the intake in plain
            language — in the words the patient actually uses — and turns it
            into a structured brief the clinician can read in seconds. The
            questions a doctor would otherwise spend the first four minutes
            asking are already answered.
          </SectionHead>
        </div>

        <div ref={ref} className="mt-14 grid items-start gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-14">
          {/* ---- the conversation ---- */}
          <Reveal className="lg:col-span-5">
            <PhoneFrame label="PATIENT · APNEDOCTORS">
              <div className="px-4 pb-6 pt-3">
                <div className="flex items-center justify-between px-1 pb-4">
                  <span className="text-[15px] tracking-[-0.02em]">
                    AI Pre-screening
                  </span>
                  <span className="badge badge-live">
                    <span className="dot dot-live" aria-hidden="true" />
                    Live
                  </span>
                </div>

                <ol className="space-y-2.5">
                  {turns.slice(0, step).map((t, i) => (
                    <li
                      key={i}
                      className={t.from === "ai" ? "pr-6" : "pl-6"}
                      style={{ animation: "msg-in 560ms var(--ease-out-expo) both" }}
                    >
                      <div
                        className="rounded-[14px] px-3.5 py-2.5 text-[13.5px] leading-snug"
                        style={
                          t.from === "ai"
                            ? {
                                background: "var(--color-wash)",
                                color: "var(--color-ink)",
                              }
                            : {
                                background: "var(--color-ink)",
                                color: "#fff",
                              }
                        }
                      >
                        {t.text}
                      </div>
                      <p className="label-sm mt-1.5 px-1" style={{ fontSize: "0.5625rem" }}>
                        {t.from === "ai" ? "APNEAI" : "PATIENT"}
                      </p>
                    </li>
                  ))}
                </ol>

                <div
                  className="mt-4 flex items-center gap-2 rounded-full px-3.5 py-2.5"
                  style={{ border: "1px solid var(--color-rule)" }}
                >
                  <span
                    className="flex-1 text-[13px] italic"
                    style={{ color: "var(--color-faint)" }}
                  >
                    {done ? "Answer to continue" : "Describe how you're feeling"}
                  </span>
                  <span
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[12px] text-white"
                    style={{ background: "var(--color-ink)" }}
                    aria-hidden="true"
                  >
                    ↑
                  </span>
                </div>
                <p className="label-sm mt-3 text-center" style={{ fontSize: "0.5625rem" }}>
                  Q {Math.min(step, turns.length)} OF ~6
                </p>
              </div>
            </PhoneFrame>
          </Reveal>

          {/* ---- the arrow ---- */}
          <div className="hidden lg:col-span-1 lg:flex lg:h-full lg:items-center lg:justify-center">
            <div className="flex flex-col items-center gap-4" aria-hidden="true">
              <span className="h-20 w-px" style={{ background: "var(--color-rule)" }} />
              <span
                className="label-sm whitespace-nowrap"
                style={{ writingMode: "vertical-rl" }}
              >
                BECOMES
              </span>
              <span className="h-20 w-px" style={{ background: "var(--color-rule)" }} />
            </div>
          </div>

          {/* ---- the brief ---- */}
          <Reveal delay={120} className="lg:col-span-6">
            <div className="card overflow-hidden">
              <div
                className="flex items-center justify-between border-b px-5 py-3.5"
                style={{ borderColor: "var(--color-rule)" }}
              >
                <p className="label">CLINICAL BRIEF · BUILDING</p>
                <span className={`badge ${done ? "badge-vital" : "badge-neutral"}`}>
                  {brief.filter((b) => b.at <= step).length} OF {brief.length}
                </span>
              </div>

              <dl className="divide-y" style={{ borderColor: "var(--color-rule)" }}>
                {brief.map((b) => {
                  const on = b.at <= step;
                  return (
                    <div
                      key={b.k}
                      className="grid grid-cols-[130px_1fr] items-baseline gap-4 px-5 py-4 transition-colors duration-500"
                      style={{ borderColor: "var(--color-rule)" }}
                    >
                      <dt className="label-sm">{b.k}</dt>
                      <dd
                        className="text-[15px] tracking-[-0.015em] transition-all duration-500"
                        style={{
                          color: on ? "var(--color-ink)" : "var(--color-faint)",
                          opacity: on ? 1 : 0.85,
                        }}
                      >
                        {on ? (
                          b.v
                        ) : (
                          <span className="mono text-[13px] italic">listening…</span>
                        )}
                      </dd>
                    </div>
                  );
                })}
              </dl>

              <div
                className="border-t px-5 py-4"
                style={{
                  borderColor: "var(--color-rule)",
                  background: done ? "var(--color-vital-soft)" : "var(--color-wash)",
                  transition: "background 600ms var(--ease-out-expo)",
                }}
              >
                <p
                  className="mono text-[12px]"
                  style={{ color: done ? "var(--color-vital)" : "var(--color-slate)" }}
                >
                  {done
                    ? "→ DELIVERED TO DR. P. KAPOOR · ROOM 03 · BEFORE ARRIVAL"
                    : "SUBMIT UNLOCKS AFTER ALL QUESTIONS"}
                </p>
              </div>
            </div>

            <div
              className="mt-5 flex items-start gap-3 rounded-[14px] px-4 py-3.5"
              style={{ background: "var(--color-paper)", border: "1px solid var(--color-rule)" }}
            >
              <span className="dot dot-idle mt-2" aria-hidden="true" />
              <p className="t-small">
                Pre-screening prepares context. It does not diagnose, prescribe
                or triage on its own — the clinician reads the brief and
                decides everything that follows.
              </p>
            </div>

            <Reveal delay={180}>
              <Link href="/platform/ai" className="btn btn-ghost mt-6">
                How pre-screening is built
                <span aria-hidden="true" className="text-[var(--color-slate)]">→</span>
              </Link>
            </Reveal>
          </Reveal>
        </div>
      </div>

      <style>{`
        @keyframes msg-in {
          from { opacity: 0; transform: translateY(6px) scale(0.99); }
          to { opacity: 1; transform: none; }
        }
      `}</style>
    </section>
  );
}
