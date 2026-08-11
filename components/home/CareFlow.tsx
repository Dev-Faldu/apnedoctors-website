"use client";

import { Link } from "@/components/Link";
import { useEffect, useState } from "react";
import { careSequence } from "@/lib/site";
import { useInView } from "@/components/Reveal";

/* The signature, given its own room. It was competing with the headline in the
   hero; here it can be the only thing on screen. */

const actorTone: Record<string, string> = {
  PATIENT: "var(--color-ink)",
  HOSPITAL: "var(--color-vital)",
  DOCTOR: "var(--color-ink)",
  PHARMACY: "var(--color-vital)",
  PLATFORM: "var(--color-live)",
};

const stepDetail: Record<string, { line: string; meta: string }> = {
  identity: { line: "A health profile the patient holds", meta: "PRIVATE · NOT YET SHARED" },
  "check-in": { line: "One scan sets the hospital for this visit", meta: "HOSP-RJK-04421" },
  prescreen: { line: "Intake becomes a structured clinical brief", meta: "3 OF 6 QUESTIONS" },
  queue: { line: "A position, and an honest wait time", meta: "3 AHEAD · ~12 MIN" },
  consult: { line: "The doctor opens with the brief already read", meta: "ROOM 03 · CARDIOLOGY" },
  prescription: { line: "Signed once, released everywhere it is needed", meta: "RX #9047 · 4 ITEMS" },
  dispense: { line: "The counter verifies, checks stock and pulls", meta: "SAI PHARMACY · READY" },
  billing: { line: "Charges settle against the visit that opened", meta: "INVOICE RAISED" },
  record: { line: "The visit is written back to the patient", meta: "OWNED BY PATIENT" },
};

export function CareFlow() {
  const { ref, inView } = useInView<HTMLDivElement>(0.2);
  const [i, setI] = useState(0);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRunning(false);
      setI(2);
      return;
    }
    const t = setInterval(() => setI((n) => (n + 1) % careSequence.length), 1600);
    return () => clearInterval(t);
  }, [inView]);

  const current = careSequence[i];
  const detail = stepDetail[current.id];

  return (
    <section className="section" style={{ background: "var(--color-warm)" }}>
      <div className="container-ad" ref={ref}>
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow label mb-7 justify-center">
            <span className="dot dot-vital" aria-hidden="true" />
            ONE VISIT, END TO END
          </p>
          <h2 className="t-display">
            Nine handoffs.
            <br />
            <span className="t-drop">Nothing dropped.</span>
          </h2>
          <p className="t-lead mx-auto mt-7 max-w-[52ch]">
            A single visit changes hands nine times. Every one of those handoffs
            is where a form gets filled in again, a history gets retold, or a
            prescription gets photographed. ApneDoctors is the record that
            travels through all of them.
          </p>
        </div>

        {/* ---- the spine ---- */}
        <div className="mt-20 hidden md:block">
          <div className="relative">
            <div
              className="absolute left-0 right-0 top-[9px] h-px"
              style={{ background: "var(--color-wash-2)" }}
              aria-hidden="true"
            />
            <div
              className="absolute left-0 top-[9px] h-px transition-[width] duration-[900ms]"
              style={{
                width: `${(i / (careSequence.length - 1)) * 100}%`,
                background:
                  "linear-gradient(90deg, var(--color-rule) 0%, var(--color-ink) 100%)",
                transitionTimingFunction: "var(--ease-out-expo)",
              }}
              aria-hidden="true"
            />
            <ol className="relative grid grid-cols-9">
              {careSequence.map((s, n) => {
                const done = n < i;
                const on = n === i;
                return (
                  <li key={s.id} className="flex flex-col items-center">
                    <span
                      className="flex h-[19px] items-center justify-center"
                      aria-hidden="true"
                    >
                      <span
                        className="block rounded-full transition-all duration-500"
                        style={{
                          width: on ? 19 : 11,
                          height: on ? 19 : 11,
                          background: on
                            ? actorTone[s.actor]
                            : done
                              ? "var(--color-ink)"
                              : "var(--color-paper)",
                          border: on
                            ? "none"
                            : `1px solid ${done ? "var(--color-ink)" : "var(--color-wash-2)"}`,
                          boxShadow: on
                            ? `0 0 0 7px color-mix(in srgb, ${actorTone[s.actor]} 11%, transparent)`
                            : "none",
                          transitionTimingFunction: "var(--ease-out-expo)",
                        }}
                      />
                    </span>
                    <span
                      className="label-sm mt-5 text-center transition-colors duration-500"
                      style={{
                        color: on
                          ? "var(--color-ink)"
                          : done
                            ? "var(--color-muted)"
                            : "var(--color-faint)",
                      }}
                    >
                      {s.node}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* the running commentary, big enough to read from across the room */}
          <div className="mt-14 flex items-end justify-between gap-10">
            <div className="min-w-0">
              <p className="label mb-4">{current.actor}</p>
              <p className="t-h2 min-h-[2.3em] max-w-[20ch]">{detail.line}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className="label-sm mb-3">HANDOFF STATE</p>
              <p className="mono text-[15px]">{detail.meta}</p>
              <p className="mono mt-6 text-[11px]" style={{ color: "var(--color-faint)" }}>
                {running ? "ILLUSTRATIVE · NOT LIVE DATA" : "PAUSED"}
              </p>
            </div>
          </div>
        </div>

        {/* ---- mobile ---- */}
        <div className="mt-14 md:hidden">
          <ol>
            {careSequence.map((s, n) => {
              const on = n === i;
              const done = n < i;
              return (
                <li key={s.id} className="flex gap-4">
                  <span
                    className="flex w-3 flex-none flex-col items-center"
                    aria-hidden="true"
                  >
                    <span className="flex h-7 items-center">
                      <span
                        className="block rounded-full transition-all duration-500"
                        style={{
                          width: on ? 13 : 8,
                          height: on ? 13 : 8,
                          background: on
                            ? actorTone[s.actor]
                            : done
                              ? "var(--color-ink)"
                              : "var(--color-paper)",
                          border: on
                            ? "none"
                            : `1px solid ${done ? "var(--color-ink)" : "var(--color-wash-2)"}`,
                          boxShadow: on
                            ? `0 0 0 5px color-mix(in srgb, ${actorTone[s.actor]} 11%, transparent)`
                            : "none",
                        }}
                      />
                    </span>
                    {n < careSequence.length - 1 && (
                      <span
                        className="w-px flex-1"
                        style={{
                          background: done ? "var(--color-ink)" : "var(--color-wash-2)",
                        }}
                      />
                    )}
                  </span>
                  <span className="flex-1 pb-4">
                    <span
                      className="label-sm flex h-7 items-center transition-colors duration-500"
                      style={{
                        color: on
                          ? "var(--color-ink)"
                          : done
                            ? "var(--color-muted)"
                            : "var(--color-faint)",
                      }}
                    >
                      {s.node}
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>

          <div className="mt-6">
            <p className="label mb-3">{current.actor}</p>
            <p className="t-h3 min-h-[3.2em]">{detail.line}</p>
            <p className="mono mt-3 text-[12px]" style={{ color: "var(--color-slate)" }}>
              {detail.meta}
            </p>
          </div>
        </div>

        <div className="mt-12 flex justify-center">
          <Link href="/platform/architecture" className="btn btn-ghost">
            See how it fits together
            <span aria-hidden="true" className="text-[var(--color-slate)]">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
