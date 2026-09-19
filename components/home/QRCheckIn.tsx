"use client";

import { Link } from "@/components/Link";
import { useEffect, useState } from "react";
import { Reveal, useInView } from "@/components/Reveal";
import { SectionHead, FactRow } from "@/components/SectionHead";
import { ScreenFrame } from "@/components/mock/Frames";

export type QRCheckInCopy = {
  eyebrow: string;
  title: string;
  titleDrop: string;
  lead: string;
  facts: { k: string; v: string }[];
  cta: string;
  demo: {
    context: string;
    status: string;
    scanTitle: string;
    scanTitleDrop: string;
    hospitalCodeLabel: string;
    hospitalCode: string;
    displayLabel: string;
    display: string;
    illustration: string;
    intakeLabel: string;
    arrivals: { name: string; dept: string; t: string }[];
    awaiting: string;
    footnote: string;
  };
};

/* A deterministic QR-like field. It is a graphic, not a scannable code —
   labelled as such so nobody points a phone at it expecting a hospital. */
function QRField() {
  const n = 25;
  const cells: boolean[] = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      // deterministic hash — even coverage at roughly half density, so it
      // reads as a code rather than as clumps
      let h = (x * 374761393 + y * 668265263) >>> 0;
      h = (h ^ (h >>> 13)) * 1274126177;
      cells.push(((h >>> 16) & 1) === 1);
    }
  }
  const finder = (x: number, y: number) =>
    (x < 7 && y < 7) || (x > n - 8 && y < 7) || (x < 7 && y > n - 8);

  return (
    <svg
      viewBox={`0 0 ${n} ${n}`}
      className="h-full w-full"
      role="img"
      aria-label="Illustration of a hospital check-in code"
    >
      {cells.map((on, idx) => {
        const x = idx % n;
        const y = Math.floor(idx / n);
        if (finder(x, y)) return null;
        return on ? (
          <rect
            key={idx}
            x={x + 0.12}
            y={y + 0.12}
            width={0.76}
            height={0.76}
            rx={0.18}
            fill="var(--color-ink)"
          />
        ) : null;
      })}
      {[
        [0, 0],
        [n - 7, 0],
        [0, n - 7],
      ].map(([fx, fy]) => (
        <g key={`${fx}-${fy}`}>
          <rect
            x={fx + 0.3}
            y={fy + 0.3}
            width={6.4}
            height={6.4}
            rx={1.6}
            fill="none"
            stroke="var(--color-ink)"
            strokeWidth={1}
          />
          <rect
            x={fx + 2.3}
            y={fy + 2.3}
            width={2.4}
            height={2.4}
            rx={0.7}
            fill="var(--color-ink)"
          />
        </g>
      ))}
    </svg>
  );
}

export function QRCheckIn({ copy }: { copy: QRCheckInCopy }) {
  const arrivals = copy.demo.arrivals;
  const { ref, inView } = useInView<HTMLDivElement>(0.3);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCount(arrivals.length);
      return;
    }
    let n = 0;
    const t = setInterval(() => {
      n += 1;
      setCount(n);
      if (n >= arrivals.length) clearInterval(t);
    }, 900);
    return () => clearInterval(t);
  }, [inView, arrivals.length]);

  return (
    <section id="check-in" className="section">
      <div className="container-ad">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHead eyebrow={copy.eyebrow} dot="vital" title={copy.title} drop={copy.titleDrop}>
              {copy.lead}
            </SectionHead>

            <FactRow items={copy.facts} />

            <Reveal delay={200}>
              <Link
                href="/patients/qr-check-in"
                className="btn btn-ghost mt-10"
              >
                {copy.cta}
                <span aria-hidden="true" className="text-[var(--color-slate)]">→</span>
              </Link>
            </Reveal>
          </div>

          <div className="lg:col-span-7" ref={ref}>
            <Reveal delay={100}>
              <ScreenFrame
                context={copy.demo.context}
                status={copy.demo.status}
                statusTone="live"
              >
                <div className="grid md:grid-cols-2">
                  <div
                    className="panel-warm px-6 py-8 md:px-8"
                    style={{ borderRight: "1px solid var(--color-rule)" }}
                  >
                    <p className="t-h3">
                      {copy.demo.scanTitle}
                      <br />
                      <span className="t-drop">{copy.demo.scanTitleDrop}</span>
                    </p>

                    <div
                      className="mt-6 rounded-[18px] p-4"
                      style={{
                        background: "#fff",
                        border: "1px solid var(--color-rule)",
                        boxShadow: "var(--shadow-soft)",
                      }}
                    >
                      <div className="aspect-square w-full">
                        <QRField />
                      </div>
                    </div>

                    <dl className="mt-6 space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <dt className="label-sm">{copy.demo.hospitalCodeLabel}</dt>
                        <dd className="mono text-[13px]">{copy.demo.hospitalCode}</dd>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="label-sm">{copy.demo.displayLabel}</dt>
                        <dd className="mono text-[13px]">{copy.demo.display}</dd>
                      </div>
                    </dl>
                    <p className="mono mt-5 text-[10px]" style={{ color: "var(--color-faint)" }}>
                      {copy.demo.illustration}
                    </p>
                  </div>

                  <div className="px-6 py-8 md:px-8">
                    <div className="flex items-center justify-between">
                      <p className="label">{copy.demo.intakeLabel}</p>
                      <span className="badge badge-live">
                        <span className="dot dot-live" aria-hidden="true" />
                        {count}
                      </span>
                    </div>

                    <ul className="mt-6 space-y-2.5" aria-live="polite">
                      {arrivals.slice(0, count).map((a) => (
                        <li
                          key={a.name}
                          className="card-inner flex items-center gap-3 px-4 py-3"
                          style={{
                            animation:
                              "reveal-in 620ms var(--ease-out-expo) both",
                          }}
                        >
                          <span className="dot dot-vital" aria-hidden="true" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[15px] tracking-[-0.015em]">
                              {a.name}
                            </span>
                            <span className="label-sm mt-1 block">{a.dept}</span>
                          </span>
                          <span className="mono text-[12px]" style={{ color: "var(--color-slate)" }}>
                            {a.t}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {count === 0 && (
                      <div className="mt-6 flex flex-col items-center justify-center gap-3 py-14 text-center">
                        <span
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full"
                          style={{ border: "1px solid var(--color-rule)" }}
                          aria-hidden="true"
                        >
                          <span className="dot dot-idle" />
                        </span>
                        <p className="mono text-[12px]" style={{ color: "var(--color-faint)" }}>
                          {copy.demo.awaiting}
                        </p>
                      </div>
                    )}

                    {count > 0 && (
                      <p
                        className="mono mt-6 border-t pt-4 text-[11px]"
                        style={{
                          color: "var(--color-faint)",
                          borderColor: "var(--color-rule)",
                        }}
                      >
                        {copy.demo.footnote}
                      </p>
                    )}
                  </div>
                </div>
              </ScreenFrame>
            </Reveal>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes reveal-in {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: none; }
        }
      `}</style>
    </section>
  );
}
