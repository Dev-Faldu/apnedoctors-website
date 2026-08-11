"use client";

import { useEffect, useState } from "react";
import { Reveal, useInView } from "@/components/Reveal";
import { SectionHead } from "@/components/SectionHead";
import { PhoneFrame } from "@/components/mock/Frames";

const timeline = [
  { k: "Booking confirmed", t: "9:32 AM", state: "done" },
  { k: "AI pre-screening complete", t: "9:38 AM", state: "done" },
  { k: "Waiting for doctor", t: "now", state: "active" },
  { k: "Consultation starts", t: "—", state: "idle" },
  { k: "Prescription ready", t: "—", state: "idle" },
];

export function Queue() {
  const { ref, inView } = useInView<HTMLDivElement>(0.3);
  const [ahead, setAhead] = useState(3);
  const [mins, setMins] = useState(12);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      setMins((m) => {
        const next = m - 1;
        if (next <= 4) {
          setAhead(1);
          return 4;
        }
        if (next <= 8) setAhead(2);
        return next;
      });
    }, 1800);
    return () => clearInterval(t);
  }, [inView]);

  return (
    <section id="queue" className="section">
      <div className="container-ad">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="order-2 lg:order-1 lg:col-span-6" ref={ref}>
            <Reveal>
              <PhoneFrame label="PATIENT · LIVE QUEUE">
                <div className="px-5 pb-7 pt-3">
                  <div className="flex items-center justify-between">
                    <span className="label">LIVE QUEUE</span>
                    <span className="badge badge-live">
                      <span className="dot dot-live" aria-hidden="true" />
                      Live
                    </span>
                  </div>

                  <div className="mt-6 flex items-end gap-5">
                    <div>
                      <p
                        className="text-[3.25rem] leading-[0.85] tracking-[-0.05em]"
                        style={{ fontWeight: 300 }}
                      >
                        {ahead}
                      </p>
                      <p className="label-sm mt-3">IN QUEUE</p>
                    </div>
                    <div className="pb-1">
                      <p className="label-sm mb-2">ESTIMATED WAIT</p>
                      <p className="mono text-[15px]">~{mins} min</p>
                    </div>
                  </div>

                  <ol className="mt-7 space-y-0">
                    {timeline.map((s, i) => (
                      <li key={s.k} className="relative flex gap-3.5 pb-5 last:pb-0">
                        {i < timeline.length - 1 && (
                          <span
                            className="absolute left-[3px] top-3 h-full w-px"
                            style={{
                              background:
                                s.state === "done"
                                  ? "var(--color-vital)"
                                  : "var(--color-rule)",
                            }}
                            aria-hidden="true"
                          />
                        )}
                        <span
                          className={`dot mt-1.5 ${
                            s.state === "done"
                              ? "dot-vital"
                              : s.state === "active"
                                ? "dot-live"
                                : "dot-idle"
                          }`}
                          aria-hidden="true"
                        />
                        <span className="flex flex-1 items-baseline justify-between gap-3">
                          <span
                            className="text-[13.5px] leading-tight tracking-[-0.015em]"
                            style={{
                              color:
                                s.state === "idle"
                                  ? "var(--color-faint)"
                                  : "var(--color-ink)",
                            }}
                          >
                            {s.k}
                          </span>
                          <span
                            className="mono shrink-0 text-[11px]"
                            style={{
                              color:
                                s.state === "active"
                                  ? "var(--color-live)"
                                  : "var(--color-slate)",
                            }}
                          >
                            {s.state === "active" ? `~${mins} min` : s.t}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ol>

                  <div
                    className="mt-6 flex items-center gap-3 rounded-[16px] px-3.5 py-3"
                    style={{ border: "1px solid var(--color-rule)" }}
                  >
                    <span
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[12px]"
                      style={{ background: "var(--color-wash)", color: "var(--color-ink)" }}
                      aria-hidden="true"
                    >
                      PK
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] tracking-[-0.02em]">
                        Dr. Priya Kapoor
                      </span>
                      <span
                        className="label-sm mt-1 block truncate"
                        style={{ fontSize: "0.5625rem" }}
                      >
                        CARDIOLOGY · ROOM 03
                      </span>
                    </span>
                    <span
                      className="mono shrink-0 text-[11px]"
                      style={{ color: "var(--color-slate)" }}
                    >
                      4.9
                    </span>
                  </div>
                </div>
              </PhoneFrame>
            </Reveal>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-6 lg:pt-8">
            <SectionHead
              eyebrow="NODE 04 · QUEUE"
              dot="live"
              title="Waiting is the part"
              drop="nobody designed."
            >
              A waiting room tells a patient nothing. The live queue answers the
              three questions people actually have — how many are ahead of me,
              how long is this going to take, and has anything happened yet —
              and it updates itself as the floor moves.
            </SectionHead>

            <Reveal delay={160}>
              <ul className="mt-10 space-y-px">
                {[
                  ["Where am I", "Position and estimated wait, recalculated live"],
                  ["What has happened", "Every step stamped, in the patient's own timeline"],
                  ["What is next", "The next event named before it happens"],
                ].map(([k, v]) => (
                  <li
                    key={k}
                    className="grid grid-cols-[132px_1fr] items-baseline gap-5 border-t py-4"
                    style={{ borderColor: "var(--color-rule)" }}
                  >
                    <span className="label-sm">{k}</span>
                    <span className="t-small" style={{ color: "var(--color-ink)" }}>
                      {v}
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
