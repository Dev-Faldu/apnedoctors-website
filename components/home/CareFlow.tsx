"use client";

import { Link } from "@/components/Link";
import { useEffect, useState } from "react";
import type { CareStep } from "@/lib/content/schemas";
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

export type CareFlowCopy = {
  eyebrow: string;
  title: string;
  titleDrop: string;
  lead: string;
  handoffState: string;
  illustrative: string;
  paused: string;
  cta: string;
  /* keyed by care-sequence step id; a step without an entry renders empty */
  details: Record<string, { line: string; meta: string }>;
};

const EMPTY_DETAIL = { line: "", meta: "" };

export function CareFlow({ steps, copy }: { steps: CareStep[]; copy: CareFlowCopy }) {
  const careSequence = steps;
  const { ref, inView } = useInView<HTMLDivElement>(0.2);
  const [i, setI] = useState(0);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!inView) return;
    /* `% 0` is NaN — never start the cycle on an empty sequence. */
    if (careSequence.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRunning(false);
      setI(2);
      return;
    }
    const t = setInterval(() => setI((n) => (n + 1) % careSequence.length), 1600);
    return () => clearInterval(t);
  }, [inView, careSequence.length]);

  /* Belt and braces. `careSequence` is schema-validated with `.min(1)`, so a
     published empty list is rejected at the editor and, if one ever reaches a
     build, `collection()` falls back to the in-code defaults — this component
     should never see an empty array. If it somehow does, the section drops out
     of the page instead of throwing on `careSequence[i].id` and taking the
     whole home page's static generation down with it. The index is clamped for
     the same reason: a sequence that shrank under a running interval must not
     read past its end. */
  if (careSequence.length === 0) return null;

  const at = Math.min(i, careSequence.length - 1);
  const current = careSequence[at];
  const detail = copy.details[current.id] ?? EMPTY_DETAIL;
  const progress = careSequence.length > 1 ? (at / (careSequence.length - 1)) * 100 : 100;

  return (
    <section className="section" style={{ background: "var(--color-warm)" }}>
      <div className="container-ad" ref={ref}>
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow label mb-7 justify-center">
            <span className="dot dot-vital" aria-hidden="true" />
            {copy.eyebrow}
          </p>
          <h2 className="t-display">
            {copy.title}
            <br />
            <span className="t-drop">{copy.titleDrop}</span>
          </h2>
          <p className="t-lead mx-auto mt-7 max-w-[52ch]">
            {copy.lead}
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
                width: `${progress}%`,
                background:
                  "linear-gradient(90deg, var(--color-rule) 0%, var(--color-ink) 100%)",
                transitionTimingFunction: "var(--ease-out-expo)",
              }}
              aria-hidden="true"
            />
            <ol className="relative grid grid-cols-9">
              {careSequence.map((s, n) => {
                const done = n < at;
                const on = n === at;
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
              <p className="label-sm mb-3">{copy.handoffState}</p>
              <p className="mono text-[15px]">{detail.meta}</p>
              <p className="mono mt-6 text-[11px]" style={{ color: "var(--color-faint)" }}>
                {running ? copy.illustrative : copy.paused}
              </p>
            </div>
          </div>
        </div>

        {/* ---- mobile ---- */}
        <div className="mt-14 md:hidden">
          <ol>
            {careSequence.map((s, n) => {
              const on = n === at;
              const done = n < at;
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
            {copy.cta}
            <span aria-hidden="true" className="text-[var(--color-slate)]">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
