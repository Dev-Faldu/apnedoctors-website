"use client";

import { useEffect, useRef, useState } from "react";
import type { Partner } from "@/lib/content/schemas";

/* A slow marquee of the companies we build and ship alongside.

   The supplied files are all 1536×1024 with transparent grounds, but the mark
   inside occupies a different fraction of each one — 37% of the height for the
   horizontal lockups, 65% for the stacked one, 93% for the circular one. Sizing
   them all to a single box height therefore makes them read as wildly unequal.

   So each logo declares the size its *mark* should render at, plus the fraction
   of the file that mark occupies. The image is scaled up by that fraction and
   clipped to a tight box, which crops the surrounding emptiness in both axes
   without touching the source files.

   No blend mode: the grounds are already transparent, and multiply would erase
   the white script inside the Sutra Gala disc. */

/* The list itself (name, logo, mark, fracH, aspect) is the `partners`
   collection in lib/content/schemas.ts; PartnersSection resolves it on the
   server and passes it in. */

export type PartnersCopy = { eyebrow: string };

/* Uniform clip box — tall enough for the largest mark, so the row never jumps. */
const BOX_H = 64;

/* Enough repeats that the track outruns any viewport and the loop is seamless. */
const REPEATS = 3;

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
        className="whitespace-nowrap text-[1.25rem] tracking-[-0.03em]"
        style={{ color: "var(--color-ink)", fontWeight: 500 }}
      >
        {p.name}
      </span>
    );
  }

  return (
    <span
      className="flex items-center justify-center overflow-hidden"
      style={{ width: p.mark * p.aspect, height: BOX_H }}
    >
      <img
        ref={ref}
        src={p.logo}
        alt={p.name}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className="max-w-none shrink-0"
        style={{ height: p.mark / p.fracH, width: "auto" }}
      />
    </span>
  );
}

function Track({ items, hidden = false }: { items: Partner[]; hidden?: boolean }) {
  return (
    <ul
      className="flex shrink-0 items-center"
      aria-hidden={hidden || undefined}
      style={{
        gap: "clamp(48px, 6vw, 88px)",
        paddingRight: "clamp(48px, 6vw, 88px)",
      }}
    >
      {Array.from({ length: REPEATS }).flatMap((_, r) =>
        items.map((p) => (
          <li key={`${r}-${p.name}`} className="partner flex shrink-0 items-center">
            <Logo p={p} />
          </li>
        )),
      )}
    </ul>
  );
}

export function Partners({ items, copy }: { items: Partner[]; copy: PartnersCopy }) {
  return (
    <section
      className="py-16 lg:py-20"
      style={{ background: "var(--color-warm)" }}
      aria-label="Partners and collaborators"
    >
      <div className="container-ad">
        <p className="t-small text-center" style={{ color: "var(--color-muted)" }}>
          {copy.eyebrow}
        </p>

        {/* held inside the container so the row sits with the rest of the page
            rather than running the full width of the screen */}
        <div className="marquee mt-10">
          <div className="marquee-inner">
            <Track items={items} />
            <Track items={items} hidden />
          </div>
        </div>
      </div>

      <style>{`
        .marquee {
          display: flex;
          overflow: hidden;
          mask-image: linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent);
          -webkit-mask-image: linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent);
        }
        .marquee-inner {
          display: flex;
          width: max-content;
          animation: partner-slide 38s linear infinite;
        }
        .marquee:hover .marquee-inner,
        .marquee:focus-within .marquee-inner { animation-play-state: paused; }

        @keyframes partner-slide { to { transform: translateX(-50%); } }

        .partner {
          opacity: 0.82;
          transition: opacity 420ms var(--ease-out-expo);
        }
        .partner:hover { opacity: 1; }

        @media (prefers-reduced-motion: reduce) {
          .marquee { mask-image: none; -webkit-mask-image: none; overflow: visible; }
          .marquee-inner { animation: none; width: 100%; justify-content: center; }
          .marquee-inner > ul[aria-hidden] { display: none; }
          .marquee-inner > ul {
            flex-wrap: wrap;
            justify-content: center;
            padding-right: 0;
            row-gap: 20px;
          }
          /* one set is enough when nothing is moving */
          .marquee-inner > ul > li:nth-child(n + 5) { display: none; }
          .partner { opacity: 0.9; }
        }
      `}</style>
    </section>
  );
}
