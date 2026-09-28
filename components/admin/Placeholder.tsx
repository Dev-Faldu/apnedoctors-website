"use client";

/* A stand-in for a module that has not been built yet. Every entry in
   AdminApp's MODULE_VIEW map starts here and is replaced by a one-line import
   swap when the real module lands. */

import { Eyebrow, INK } from "./ui";

export function Placeholder({ name }: { name: string }) {
  return (
    <div className="py-4">
      <Eyebrow>{`${name.toUpperCase()} · NOT BUILT YET`}</Eyebrow>
      <h1
        className="mt-5 text-[2rem] leading-none tracking-[-0.045em]"
        style={{ fontWeight: 300, color: INK.bright }}
      >
        {name}.
      </h1>
      <p className="mt-4 max-w-[52ch] text-[15px] leading-relaxed" style={{ color: INK.dim }}>
        The shell, the router and the gate are in place. This module arrives in
        its own task and will replace this panel exactly where it stands.
      </p>
      <p className="mono mt-8 text-[11px]" style={{ color: INK.ghost }}>
        SHELL READY · AAL2 · NOTHING HERE IS FABRICATED
      </p>
    </div>
  );
}
