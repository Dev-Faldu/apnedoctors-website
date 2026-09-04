"use client";

import { useMemo, useState } from "react";
import { Link } from "@/components/Link";

/* ---------------------------------------------------------------------------
   THE OPENING — a hospital becoming a tenant.

   Everything below the input is what is actually true at hour zero of Phase 1:
   tenant created, QR generated, admin login issued. Departments and doctors
   arrive at hours 1–4, and the timeline says so.

   Deliberately absent: any workspace URL (the subdomain is not built), any
   populated ward, and any signup button — provisioning is white-glove, so this
   previews the workspace rather than claiming to create one.

   Server-rendered with defaults, so with no JavaScript the whole proposition
   still reads. Typing only personalises it.
   ------------------------------------------------------------------------- */

/* Rajkot → RJK, Ahmedabad → AHM, Surat → SRT. Consonant skeleton, capped at 3. */
function cityCode(city: string) {
  const clean = city.trim().toUpperCase().replace(/[^A-Z]/g, "");
  if (!clean) return "IND";
  const skeleton = clean[0] + clean.slice(1).replace(/[AEIOU]/g, "");
  return (skeleton + clean.slice(1)).slice(0, 3).padEnd(3, "X");
}

/* Deterministic, so server and client agree and the value is stable per name. */
function hash(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const serial = (seed: string) => String((hash(seed) % 90000) + 10000);

function QRGlyph({ seed }: { seed: string }) {
  const n = 21;
  const cells = useMemo(() => {
    let h = hash(seed) || 1;
    const out: boolean[] = [];
    for (let i = 0; i < n * n; i++) {
      h ^= h << 13;
      h ^= h >>> 17;
      h ^= h << 5;
      out.push(((h >>> 8) & 1) === 1);
    }
    return out;
  }, [seed]);

  const finder = (x: number, y: number) =>
    (x < 7 && y < 7) || (x > n - 8 && y < 7) || (x < 7 && y > n - 8);

  return (
    <svg
      viewBox={`0 0 ${n} ${n}`}
      className="h-full w-full"
      role="img"
      aria-label="Illustration of a hospital check-in code"
    >
      {cells.map((on, i) => {
        const x = i % n;
        const y = Math.floor(i / n);
        if (finder(x, y) || !on) return null;
        return (
          <rect
            key={i}
            x={x + 0.14}
            y={y + 0.14}
            width={0.72}
            height={0.72}
            rx={0.16}
            fill="#0a1220"
          />
        );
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
            rx={1.5}
            fill="none"
            stroke="#0a1220"
            strokeWidth={1}
          />
          <rect
            x={fx + 2.3}
            y={fy + 2.3}
            width={2.4}
            height={2.4}
            rx={0.6}
            fill="#0a1220"
          />
        </g>
      ))}
    </svg>
  );
}

/* The real four phases. Not a countdown — a timeline that already finished. */
const PHASES = [
  { t: "T+0", k: "Tenant provisioned" },
  { t: "T+4", k: "Configured" },
  { t: "T+8", k: "Staff trained" },
  { t: "LIVE", k: "First patient" },
];

export function TenantHero() {
  const [name, setName] = useState("City Hospital");
  const [city, setCity] = useState("Rajkot");

  const display = name.trim() || "City Hospital";
  const code = `HOSP-${cityCode(city || "Rajkot")}-${serial(display + city)}`;

  return (
    <section
      data-nav-dark
      className="relative overflow-hidden pb-16 pt-32 lg:pb-24 lg:pt-40"
      style={{ background: "#05080e" }}
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(110% 70% at 50% 0%, rgba(34,58,86,0.6) 0%, rgba(5,8,14,0) 62%)",
          }}
        />
        <div className="grid-field-deep absolute inset-0 opacity-40" />
      </div>

      <div className="container-ad relative">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          {/* ---- the proposition ---- */}
          <div className="lg:col-span-6">
            <p className="eyebrow label mb-7" style={{ color: "#67788c" }}>
              <span className="dot dot-vital" aria-hidden="true" />
              AI-NATIVE HOSPITAL OS · INDIA
            </p>

            <h1 className="t-h1" style={{ color: "#fff" }}>
              You don&rsquo;t buy software.
              <br />
              <span style={{ color: "#5f6f83" }}>You get your hospital.</span>
            </h1>

            <p className="t-lead mt-7 max-w-[46ch]" style={{ color: "#93a2b4" }}>
              Your own isolated workspace, your doctors, your QR code, your
              data. Configured by our team and running your floor within 24
              hours — no servers, no implementation fee, no man-day charges.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/company/contact" className="btn btn-invert">
                Talk to us
              </Link>
              <Link href="/platform" className="btn btn-invert-ghost">
                What you get
                <span aria-hidden="true" style={{ color: "#5f6f83" }}>
                  →
                </span>
              </Link>
            </div>

            <p
              className="mono mt-8 text-[11px] tracking-[0.14em]"
              style={{ color: "#4c5b6d" }}
            >
              LIVE IN 24 HOURS · NO IMPLEMENTATION FEE · BROWSER ONLY
            </p>
          </div>

          {/* ---- the workspace ---- */}
          <div className="lg:col-span-6">
            <div
              className="overflow-hidden rounded-[var(--radius-slab)]"
              style={{
                background: "var(--color-deep-2)",
                border: "1px solid rgba(255,255,255,0.09)",
                boxShadow: "0 40px 80px -40px rgba(0,0,0,0.9)",
              }}
            >
              <div
                className="flex items-center justify-between gap-4 border-b px-5 py-3.5"
                style={{ borderColor: "rgba(255,255,255,0.08)" }}
              >
                <p className="label" style={{ color: "#67788c" }}>
                  YOUR WORKSPACE · T+0
                </p>
                <span
                  className="badge"
                  style={{ background: "rgba(14,122,99,0.18)", color: "#4fbfa2" }}
                >
                  Ready
                </span>
              </div>

              <div
                className="grid grid-cols-2 gap-px"
                style={{ background: "rgba(255,255,255,0.08)" }}
              >
                {[
                  { id: "hosp", label: "HOSPITAL NAME", v: name, set: setName, ph: "City Hospital" },
                  { id: "city", label: "CITY", v: city, set: setCity, ph: "Rajkot" },
                ].map((f) => (
                  <div
                    key={f.id}
                    className="px-5 py-4"
                    style={{ background: "var(--color-deep-2)" }}
                  >
                    <label
                      htmlFor={f.id}
                      className="label-sm mb-2.5 flex items-center gap-2"
                      style={{ color: "#4c5b6d" }}
                    >
                      {f.label}
                      <span className="tenant-pencil" aria-hidden="true">EDIT</span>
                    </label>
                    <input
                      id={f.id}
                      value={f.v}
                      placeholder={f.ph}
                      maxLength={38}
                      autoComplete="off"
                      spellCheck={false}
                      onChange={(e) => f.set(e.target.value)}
                      onFocus={(e) => e.currentTarget.select()}
                      className="tenant-field w-full bg-transparent text-[16px] tracking-[-0.02em] outline-none"
                      style={{ color: "#fff" }}
                    />
                  </div>
                ))}
              </div>

              <div className="px-5 py-6 lg:px-7">
                <div className="flex items-start gap-5">
                  <div
                    className="shrink-0 rounded-[14px] bg-white p-2.5"
                    style={{ width: 104 }}
                  >
                    <div className="aspect-square w-full">
                      <QRGlyph seed={code} />
                    </div>
                  </div>

                  <dl className="min-w-0 flex-1 space-y-3.5">
                    {[
                      ["HOSPITAL", display],
                      ["TENANT", code],
                      ["ADMIN LOGIN", "issued"],
                      ["ISOLATION", "row-level, India-resident"],
                    ].map(([k, v]) => (
                      <div
                        key={k}
                        className="flex items-baseline justify-between gap-4 border-b pb-3"
                        style={{ borderColor: "rgba(255,255,255,0.07)" }}
                      >
                        <dt className="label-sm shrink-0" style={{ color: "#4c5b6d" }}>
                          {k}
                        </dt>
                        <dd className="mono truncate text-[13px]" style={{ color: "#e6ebf0" }}>
                          {v}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <p
                  className="mono mt-4 text-[10px] tracking-[0.14em]"
                  style={{ color: "#3f4c5c" }}
                >
                  ILLUSTRATION · NOT A LIVE CODE
                </p>

                <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {["ApneOS", "ApneDoc", "ApneMeds", "Patient App"].map((s) => (
                    <div
                      key={s}
                      className="rounded-[10px] px-3 py-2.5 text-center"
                      style={{
                        background: "var(--color-deep-3)",
                        border: "1px solid rgba(255,255,255,0.06)",
                      }}
                    >
                      <span
                        className="text-[12.5px] tracking-[-0.015em]"
                        style={{ color: "#a9b6c4" }}
                      >
                        {s}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div
                className="border-t px-5 py-5 lg:px-7"
                style={{ borderColor: "rgba(255,255,255,0.08)" }}
              >
                <ol className="flex items-stretch justify-between gap-2">
                  {PHASES.map((p, i) => {
                    const last = i === PHASES.length - 1;
                    return (
                      <li key={p.t} className="min-w-0 flex-1">
                        <span
                          className="mono block text-[10px] tracking-[0.12em]"
                          style={{ color: last ? "#4fbfa2" : "#4c5b6d" }}
                        >
                          {p.t}
                        </span>
                        <span
                          className="mt-2 block h-px w-full"
                          style={{
                            background: last ? "#4fbfa2" : "rgba(255,255,255,0.14)",
                          }}
                        />
                        <span
                          className="mt-2.5 block text-[11.5px] leading-tight"
                          style={{ color: "#8494a6" }}
                        >
                          {p.k}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
