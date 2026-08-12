"use client";

import { useEffect, useRef, useState } from "react";

/* A slow monochrome marquee of the companies we build and ship alongside.

   Logos are greyscale at rest and come up to full strength on hover, so the
   row reads as texture until you look at it. The track pauses on hover and on
   keyboard focus, and collapses to a static wrapped row under reduced motion —
   a strip that scrolls forever is exactly the thing that should stop when
   somebody has asked for less movement. */

type Partner = { name: string; logo: string; href?: string };

const partners: Partner[] = [
  { name: "Elystra AI", logo: "/partners/elystra-ai.png" },
  { name: "Sutra Gala", logo: "/partners/sutra-gala.png" },
  { name: "Learn Fluent", logo: "/partners/learn-fluent.png" },
  { name: "Speedwell Hospital", logo: "/partners/speedwell-hospital.png" },
];

/* Repeated so the track is wider than any viewport and the loop is seamless. */
const REPEATS = 4;

function Logo({ p }: { p: Partner }) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  /* The row is server-rendered, so a missing file fires its error before React
     attaches the handler. Re-check the decoded state on mount. */
  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed) {
    return (
      <span
        className="whitespace-nowrap text-[1.0625rem] tracking-[-0.03em]"
        style={{ color: "var(--color-ink)", fontWeight: 500 }}
      >
        {p.name}
      </span>
    );
  }

  return (
    <img
      ref={ref}
      src={p.logo}
      alt={p.name}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className="h-7 w-auto max-w-[168px] object-contain"
    />
  );
}

function Track({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul
      className="flex shrink-0 items-center"
      aria-hidden={hidden || undefined}
      style={{ gap: "clamp(48px, 7vw, 96px)", paddingRight: "clamp(48px, 7vw, 96px)" }}
    >
      {Array.from({ length: REPEATS }).flatMap((_, r) =>
        partners.map((p) => (
          <li key={`${r}-${p.name}`} className="shrink-0 partner">
            <Logo p={p} />
          </li>
        )),
      )}
    </ul>
  );
}

export function Partners() {
  return (
    <section
      className="overflow-hidden py-14 lg:py-16"
      style={{ background: "var(--color-warm)" }}
      aria-label="Partners and collaborators"
    >
      <div className="container-ad">
        <p className="t-small text-center" style={{ color: "var(--color-muted)" }}>
          Building and shipping alongside
        </p>
      </div>

      <div className="marquee mt-9">
        <div className="marquee-inner">
          <Track />
          <Track hidden />
        </div>
      </div>

      <style>{`
        .marquee {
          display: flex;
          overflow: hidden;
          mask-image: linear-gradient(90deg, transparent, #000 9%, #000 91%, transparent);
          -webkit-mask-image: linear-gradient(90deg, transparent, #000 9%, #000 91%, transparent);
        }
        .marquee-inner {
          display: flex;
          width: max-content;
          animation: partner-slide 46s linear infinite;
        }
        .marquee:hover .marquee-inner,
        .marquee:focus-within .marquee-inner { animation-play-state: paused; }

        @keyframes partner-slide { to { transform: translateX(-50%); } }

        .partner {
          filter: grayscale(1);
          opacity: 0.5;
          transition: opacity 420ms var(--ease-out-expo),
            filter 420ms var(--ease-out-expo);
        }
        .partner:hover { opacity: 1; filter: grayscale(0); }

        @media (prefers-reduced-motion: reduce) {
          .marquee { mask-image: none; -webkit-mask-image: none; overflow: visible; }
          .marquee-inner { animation: none; width: 100%; justify-content: center; }
          .marquee-inner > ul[aria-hidden] { display: none; }
          .marquee-inner > ul {
            flex-wrap: wrap;
            justify-content: center;
            padding-right: 0;
          }
          /* one set is enough when nothing is moving */
          .marquee-inner > ul > li:nth-child(n + 5) { display: none; }
          .partner { opacity: 0.75; }
        }
      `}</style>
    </section>
  );
}
