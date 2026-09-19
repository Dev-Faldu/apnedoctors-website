"use client";

import { Link } from "@/components/Link";
import { useEffect, useState } from "react";
import { Reveal, useInView } from "@/components/Reveal";
import { SectionHead } from "@/components/SectionHead";
import { PhoneFrame } from "@/components/mock/Frames";

export type PrescreenCopy = {
  eyebrow: string;
  title: string;
  titleDrop: string;
  lead: string;
  disclaimer: string;
  cta: string;
  demo: {
    frameLabel: string;
    appTitle: string;
    live: string;
    turns: { from: "ai" | "patient"; text: string }[];
    aiLabel: string;
    patientLabel: string;
    composerDone: string;
    composerIdle: string;
    becomes: string;
    briefLabel: string;
    /* The brief is not a transcript. Each field appears only once the answer
       that supports it has been given — that is the whole point of the section. */
    brief: { at: number; k: string; v: string }[];
    listening: string;
    delivered: string;
    locked: string;
  };
};

export function Prescreen({ copy }: { copy: PrescreenCopy }) {
  const { turns, brief } = copy.demo;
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
  }, [inView, turns.length]);

  const done = step >= turns.length;

  return (
    <section id="prescreen" className="section" style={{ background: "var(--color-warm)" }}>
      <div className="container-ad">
        <div className="max-w-2xl">
          <SectionHead
            eyebrow={copy.eyebrow}
            dot="live"
            title={copy.title}
            drop={copy.titleDrop}
          >
            {copy.lead}
          </SectionHead>
        </div>

        <div ref={ref} className="mt-14 grid items-start gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-14">
          {/* ---- the conversation ---- */}
          <Reveal className="lg:col-span-5">
            <PhoneFrame label={copy.demo.frameLabel}>
              <div className="px-4 pb-6 pt-3">
                <div className="flex items-center justify-between px-1 pb-4">
                  <span className="text-[15px] tracking-[-0.02em]">
                    {copy.demo.appTitle}
                  </span>
                  <span className="badge badge-live">
                    <span className="dot dot-live" aria-hidden="true" />
                    {copy.demo.live}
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
                        {t.from === "ai" ? copy.demo.aiLabel : copy.demo.patientLabel}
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
                    {done ? copy.demo.composerDone : copy.demo.composerIdle}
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
                {copy.demo.becomes}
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
                <p className="label">{copy.demo.briefLabel}</p>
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
                          <span className="mono text-[13px] italic">{copy.demo.listening}</span>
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
                  {done ? copy.demo.delivered : copy.demo.locked}
                </p>
              </div>
            </div>

            <div
              className="mt-5 flex items-start gap-3 rounded-[14px] px-4 py-3.5"
              style={{ background: "var(--color-paper)", border: "1px solid var(--color-rule)" }}
            >
              <span className="dot dot-idle mt-2" aria-hidden="true" />
              <p className="t-small">{copy.disclaimer}</p>
            </div>

            <Reveal delay={180}>
              <Link href="/platform/ai" className="btn btn-ghost mt-6">
                {copy.cta}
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
