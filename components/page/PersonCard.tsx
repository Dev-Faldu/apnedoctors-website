"use client";

import { useEffect, useRef, useState } from "react";

/* Portraits are line drawings on white, so they are multiplied onto the card
   wash — the paper disappears and the ink sits on the surface.

   If a portrait file is missing the card falls back to a monogram rather than
   a broken image icon, so the page is never wrong-looking while a photograph
   is being swapped in. */

export function PersonCard({
  name,
  role,
  focus,
  portrait,
  monogram,
}: {
  name: string;
  role: string;
  focus: string[];
  /* Optional so a team entry without a photograph yet renders the monogram
     from the first paint, the same way a missing file does. */
  portrait?: string;
  monogram: string;
}) {
  const [failed, setFailed] = useState(!portrait);
  const imgRef = useRef<HTMLImageElement>(null);

  /* The markup is server-rendered, so the browser starts fetching the portrait
     long before React hydrates — a missing file fires its error event with no
     handler attached yet. Re-check the decoded state on mount to catch it. */
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  return (
    <article className="group">
      <div
        className="relative overflow-hidden rounded-[var(--radius-card)]"
        style={{
          background: "var(--color-wash)",
          border: "1px solid var(--color-rule)",
          aspectRatio: "4 / 5",
        }}
      >
        {failed ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-4">
            <span
              className="text-[3.5rem] leading-none tracking-[-0.05em]"
              style={{ color: "var(--color-faint)", fontWeight: 300 }}
            >
              {monogram}
            </span>
            <span className="label-sm">PORTRAIT TO FOLLOW</span>
          </div>
        ) : (
          <img
            ref={imgRef}
            src={portrait}
            alt={`${name}, ${role} at ApneDoctors`}
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover object-top transition-transform duration-[900ms] group-hover:scale-[1.02]"
            style={{
              mixBlendMode: "multiply",
              transitionTimingFunction: "var(--ease-out-expo)",
            }}
          />
        )}
      </div>

      <div className="mt-6">
        <h2 className="t-h3">{name}</h2>
        <p className="label mt-3">{role}</p>
        <ul className="mt-5 flex flex-wrap gap-1.5">
          {focus.map((f) => (
            <li
              key={f}
              className="mono rounded-md px-2.5 py-1.5 text-[10.5px] tracking-[0.08em] uppercase"
              style={{ background: "var(--color-wash)", color: "var(--color-muted)" }}
            >
              {f}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
