"use client";

import { useMemo, useState } from "react";

/* ---------------------------------------------------------------------------
   PROVISIONING — what actually happens when a hospital signs.

   This began life as the page hero and has been demoted to a mid-page chapter:
   "You don't buy software" is a closing argument, and it only lands on someone
   who already knows what ApneDoctors is.

   Everything shown is true at hour zero of Phase 1: tenant created, QR
   generated, admin login issued. Departments and doctors arrive at hours 1–4,
   and the rail says so.

   Deliberately absent: any workspace URL (the subdomain is not built), any
   populated ward, any signup button, and any section-level CTA — the page
   already opens and closes with one.

   The section ground is light so the page keeps a single dark inversion (the
   hero). The manifest stays dark as an object on that ground.

   Server-rendered with defaults, so with no JavaScript the whole proposition
   still reads and the manifest renders with a neutral placeholder hospital.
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

export type ProvisioningCopy = {
  eyebrow: string;
  title: string;
  titleDrop: string;
  lead: string;
  line: string;
  workspaceLabel: string;
  ready: string;
  hospitalLabel: string;
  cityLabel: string;
  edit: string;
  /* the placeholder hospital the manifest renders with before anyone types */
  hospitalName: string;
  city: string;
  illustration: string;
  /* The real four phases, and their only appearance on the page. Not a
     countdown — a timeline that has already finished. */
  phases: { t: string; k: string }[];
  chips: string[];
  rows: { hospital: string; tenant: string; admin: string; adminValue: string; isolation: string; isolationValue: string };
};

export function Provisioning({ copy }: { copy: ProvisioningCopy }) {
  const [name, setName] = useState(copy.hospitalName);
  const [city, setCity] = useState(copy.city);

  const display = name.trim() || copy.hospitalName;
  const code = `HOSP-${cityCode(city || copy.city)}-${serial(display + city)}`;

  return (
    <section className="section" aria-label="Provisioning">
      <div className="container-ad">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          {/* ---- the argument ---- */}
          <div className="lg:col-span-5">
            <p className="eyebrow label mb-6">
              <span className="dot dot-vital" aria-hidden="true" />
              {copy.eyebrow}
            </p>

            <h2 className="t-h2">
              {copy.title}
              <br />
              <span className="t-drop">{copy.titleDrop}</span>
            </h2>

            <p className="t-lead mt-6 max-w-[44ch]">
              {copy.lead}
            </p>

            <p
              className="mono mt-8 border-t pt-6 text-[11px] leading-relaxed tracking-[0.14em]"
              style={{
                color: "var(--color-faint)",
                borderColor: "var(--color-rule)",
              }}
            >
              {copy.line}
            </p>
          </div>

          {/* ---- the workspace ---- */}
          <div className="lg:col-span-7">
            <div
              className="overflow-hidden rounded-[var(--radius-slab)]"
              style={{
                background: "var(--color-deep-2)",
                border: "1px solid rgba(255,255,255,0.09)",
                boxShadow: "0 30px 60px -30px rgba(10,18,32,0.45)",
              }}
            >
              <div
                className="flex items-center justify-between gap-4 border-b px-5 py-3.5"
                style={{ borderColor: "rgba(255,255,255,0.08)" }}
              >
                <p className="label" style={{ color: "#67788c" }}>
                  {copy.workspaceLabel}
                </p>
                <span
                  className="badge"
                  style={{ background: "rgba(14,122,99,0.18)", color: "#4fbfa2" }}
                >
                  {copy.ready}
                </span>
              </div>

              <div
                className="grid grid-cols-2 gap-px"
                style={{ background: "rgba(255,255,255,0.08)" }}
              >
                {[
                  { id: "hosp", label: copy.hospitalLabel, v: name, set: setName, ph: copy.hospitalName },
                  { id: "city", label: copy.cityLabel, v: city, set: setCity, ph: copy.city },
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
                      <span className="tenant-pencil" aria-hidden="true">
                        {copy.edit}
                      </span>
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
                      [copy.rows.hospital, display],
                      [copy.rows.tenant, code],
                      [copy.rows.admin, copy.rows.adminValue],
                      [copy.rows.isolation, copy.rows.isolationValue],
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
                  {copy.illustration}
                </p>

                <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {copy.chips.map((s) => (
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
                  {copy.phases.map((p, i) => {
                    const last = i === copy.phases.length - 1;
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
