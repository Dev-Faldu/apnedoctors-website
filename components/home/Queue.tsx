"use client";

import { useEffect, useState } from "react";
import { Reveal, useInView } from "@/components/Reveal";
import { SectionHead } from "@/components/SectionHead";
import { PhoneFrame } from "@/components/mock/Frames";

export type QueueCopy = {
  eyebrow: string;
  title: string;
  titleDrop: string;
  lead: string;
  answers: { k: string; v: string }[];
  demo: {
    frameLabel: string;
    queueLabel: string;
    live: string;
    inQueue: string;
    estimatedWait: string;
    timeline: { k: string; t: string; state: "done" | "active" | "idle" }[];
    doctorInitials: string;
    doctor: string;
    doctorMeta: string;
    rating: string;
  };
};

export function Queue({ copy }: { copy: QueueCopy }) {
  const timeline = copy.demo.timeline;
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
              <PhoneFrame label={copy.demo.frameLabel}>
                <div className="px-5 pb-7 pt-3">
                  <div className="flex items-center justify-between">
                    <span className="label">{copy.demo.queueLabel}</span>
                    <span className="badge badge-live">
                      <span className="dot dot-live" aria-hidden="true" />
                      {copy.demo.live}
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
                      <p className="label-sm mt-3">{copy.demo.inQueue}</p>
                    </div>
                    <div className="pb-1">
                      <p className="label-sm mb-2">{copy.demo.estimatedWait}</p>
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
                      {copy.demo.doctorInitials}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] tracking-[-0.02em]">
                        {copy.demo.doctor}
                      </span>
                      <span
                        className="label-sm mt-1 block truncate"
                        style={{ fontSize: "0.5625rem" }}
                      >
                        {copy.demo.doctorMeta}
                      </span>
                    </span>
                    <span
                      className="mono shrink-0 text-[11px]"
                      style={{ color: "var(--color-slate)" }}
                    >
                      {copy.demo.rating}
                    </span>
                  </div>
                </div>
              </PhoneFrame>
            </Reveal>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-6 lg:pt-8">
            <SectionHead
              eyebrow={copy.eyebrow}
              dot="live"
              title={copy.title}
              drop={copy.titleDrop}
            >
              {copy.lead}
            </SectionHead>

            <Reveal delay={160}>
              <ul className="mt-10 space-y-px">
                {copy.answers.map(({ k, v }) => (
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
