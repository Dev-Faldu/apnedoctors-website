"use client";

import { Link } from "@/components/Link";
import { useEffect, useState } from "react";

/* ---------------------------------------------------------------------------
   THE OPENING.
   Near-black, edge to edge, one idea. Behind the type: a vital trace crossing
   the full width of the screen, swept the way a monitor sweeps — dim enough to
   read as atmosphere, not as a chart. Nothing else is allowed in this viewport.
   ------------------------------------------------------------------------- */

/* One 400-unit ECG motif, repeated across the viewport. Authored by hand so it
   is identical on server and client. */
const MOTIF =
  "l46,0 q17,-14 34,0 l26,0 l12,9 l13,-62 l13,96 l13,-45 l12,2 l40,0 q24,-18 48,0 l143,0";

function tracePath(repeats: number, baseline: number) {
  let d = `M0,${baseline}`;
  for (let i = 0; i < repeats; i++) d += MOTIF;
  return d;
}

export function Hero() {
  const [lit, setLit] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLit(true), 80);
    return () => clearTimeout(t);
  }, []);

  const d = tracePath(6, 110);

  return (
    <section
      data-nav-dark
      className="relative flex min-h-[92svh] flex-col justify-between overflow-hidden"
      style={{ background: "#05080e" }}
    >
      {/* --- atmosphere --------------------------------------------------- */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {/* depth behind the type */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(115% 72% at 50% 30%, rgba(34,58,86,0.62) 0%, rgba(14,22,34,0.28) 46%, rgba(5,8,14,0) 68%)",
          }}
        />
        {/* a second, colder pool low down so the trace sits in light */}
        <div
          className="absolute inset-x-0 bottom-0 h-[46%]"
          style={{
            background:
              "radial-gradient(90% 120% at 50% 100%, rgba(23,176,200,0.16) 0%, rgba(5,8,14,0) 70%)",
          }}
        />
        {/* the trace — kept in its own band under the type, never behind it */}
        <svg
          className="absolute inset-x-0 bottom-[104px] h-[22vh] w-full"
          viewBox="0 0 2400 220"
          preserveAspectRatio="none"
          fill="none"
          style={{
            maskImage:
              "linear-gradient(90deg, transparent 0%, #000 14%, #000 86%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(90deg, transparent 0%, #000 14%, #000 86%, transparent 100%)",
          }}
        >
          <defs>
            <linearGradient id="sweepFade" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor="#17b0c8" stopOpacity="0" />
              <stop offset="18%" stopColor="#17b0c8" stopOpacity="0.9" />
              <stop offset="55%" stopColor="#8ee6f4" stopOpacity="1" />
              <stop offset="100%" stopColor="#8ee6f4" stopOpacity="0" />
            </linearGradient>
            <filter id="bloom" x="-20%" y="-120%" width="140%" height="340%">
              <feGaussianBlur stdDeviation="6" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* the resting line — always there, barely */}
          <path
            d={d}
            stroke="#ffffff"
            strokeOpacity="0.11"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* the sweep — a lit segment travelling the same path */}
          <path
            className="hero-sweep"
            d={d}
            stroke="url(#sweepFade)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#bloom)"
          />
        </svg>

        {/* vignette: dark at the very top so the bar reads, open in the middle */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(5,8,14,0.88) 0%, rgba(5,8,14,0.12) 26%, rgba(5,8,14,0) 58%, rgba(5,8,14,0.55) 100%)",
          }}
        />
        {/* film grain — the difference between flat black and lit black */}
        <div
          className="absolute inset-0 opacity-[0.18] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E\")",
            backgroundSize: "140px 140px",
          }}
        />
      </div>

      {/* --- the one idea -------------------------------------------------- */}
      <div className="container-wide relative flex flex-1 items-center">
        <div
          className="mx-auto max-w-5xl pb-24 pt-32 text-center transition-all duration-[1400ms] lg:pb-28 lg:pt-36"
          style={{
            opacity: lit ? 1 : 0,
            transform: lit ? "none" : "translateY(18px)",
            transitionTimingFunction: "var(--ease-out-expo)",
          }}
        >
          <h1
            className="t-hero"
            style={{ color: "#ffffff" }}
          >
            Healthcare,
            <br />
            <span style={{ color: "#6c7c90" }}>connected.</span>
          </h1>

          <p
            className="mx-auto mt-8 max-w-[38ch] text-[1.0625rem] leading-relaxed tracking-[-0.012em] lg:text-[1.1875rem]"
            style={{ color: "#93a2b4" }}
          >
            The operating layer beneath the visit. One record, carried from the
            front door to the pharmacy counter.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link href="/platform" className="btn btn-invert">
              Explore the platform
            </Link>
            <Link href="/company/contact" className="btn btn-invert-ghost">
              Talk to us
            </Link>
          </div>
        </div>
      </div>

      {/* --- the ecosystem, stated not drawn -------------------------------- */}
      <div
        className="relative border-t"
        style={{ borderColor: "rgba(255,255,255,0.09)" }}
      >
        <div className="container-wide">
          <ul className="rail rail-fade flex items-center justify-between gap-6 overflow-x-auto py-5">
            {[
              ["PATIENT", "ApneDoctors"],
              ["HOSPITAL", "ApneDoctors OS"],
              ["DOCTOR", "ApneDoc"],
              ["PHARMACY", "ApneMeds"],
              ["NETWORK", "ApneDoctors HQ"],
            ].map(([role, product]) => (
              <li key={role} className="flex shrink-0 items-baseline gap-3">
                <span className="label-sm" style={{ color: "#4c5b6d" }}>
                  {role}
                </span>
                <span
                  className="text-[14px] tracking-[-0.02em]"
                  style={{ color: "#a9b6c4" }}
                >
                  {product}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <style>{`
        .hero-sweep {
          stroke-dasharray: 320 6000;
          stroke-dashoffset: 320;
          animation: hero-sweep 7s linear infinite;
        }
        @keyframes hero-sweep {
          to { stroke-dashoffset: -5400; }
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-sweep { animation: none; stroke-dasharray: none; opacity: 0.5; }
        }
      `}</style>
    </section>
  );
}
