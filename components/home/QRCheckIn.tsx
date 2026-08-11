"use client";

import { Link } from "@/components/Link";
import { useEffect, useState } from "react";
import { Reveal, useInView } from "@/components/Reveal";
import { SectionHead, FactRow } from "@/components/SectionHead";
import { ScreenFrame } from "@/components/mock/Frames";

const arrivals = [
  { name: "A. Mehta", dept: "General Medicine", t: "09:41" },
  { name: "K. Sharma", dept: "Endocrinology", t: "09:43" },
  { name: "R. Iyer", dept: "Cardiology", t: "09:44" },
  { name: "S. Bano", dept: "General Medicine", t: "09:46" },
];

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

export function QRCheckIn() {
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
  }, [inView]);

  return (
    <section id="check-in" className="section">
      <div className="container-ad">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHead eyebrow="NODE 02 · CHECK-IN" dot="vital" title="Walk in." drop="Scan once.">
              Every hospital on ApneDoctors has its own code. The patient scans
              it on arrival and the system learns two things at once: which
              hospital this visit belongs to, and which patient just walked
              through the door. Nothing is typed at a counter.
            </SectionHead>

            <FactRow
              items={[
                { k: "Establishes", v: "The hospital tenant for this visit" },
                { k: "Carries", v: "Only what the patient chooses to share" },
                { k: "Ends at", v: "A queue position and a prepared brief" },
              ]}
            />

            <Reveal delay={200}>
              <Link
                href="/patients/qr-check-in"
                className="btn btn-ghost mt-10"
              >
                How check-in works
                <span aria-hidden="true" className="text-[var(--color-slate)]">→</span>
              </Link>
            </Reveal>
          </div>

          <div className="lg:col-span-7" ref={ref}>
            <Reveal delay={100}>
              <ScreenFrame
                context="APNEDOCTORS OS · RECEPTION DISPLAY"
                status="Realtime"
                statusTone="live"
              >
                <div className="grid md:grid-cols-2">
                  <div
                    className="panel-warm px-6 py-8 md:px-8"
                    style={{ borderRight: "1px solid var(--color-rule)" }}
                  >
                    <p className="t-h3">
                      Scan to
                      <br />
                      <span className="t-drop">check in.</span>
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
                        <dt className="label-sm">HOSPITAL CODE</dt>
                        <dd className="mono text-[13px]">HOSP-RJK-04421</dd>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="label-sm">DISPLAY</dt>
                        <dd className="mono text-[13px]">RECEPTION · 01</dd>
                      </div>
                    </dl>
                    <p className="mono mt-5 text-[10px]" style={{ color: "var(--color-faint)" }}>
                      ILLUSTRATION ONLY · NOT A SCANNABLE CODE
                    </p>
                  </div>

                  <div className="px-6 py-8 md:px-8">
                    <div className="flex items-center justify-between">
                      <p className="label">LIVE PATIENT INTAKE</p>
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
                          Awaiting patient scans…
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
                        EACH ARRIVAL OPENS A VISIT ON THIS TENANT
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
