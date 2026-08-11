"use client";

import { useEffect, useState } from "react";

/* The products already speak this way on a dropped link — "MISSION CONTROL
   OFFLINE — RETRYING…" — so the website says it the same way. It states what
   happened and what is being done about it, and it gets out of the way the
   moment the connection returns. */

type State = "online" | "offline" | "restored";

export function ConnectionStatus() {
  const [state, setState] = useState<State>("online");

  useEffect(() => {
    if (!navigator.onLine) setState("offline");

    const goOffline = () => setState("offline");
    const goOnline = () => {
      setState("restored");
      window.setTimeout(() => setState("online"), 2600);
    };

    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);
    return () => {
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
    };
  }, []);

  const shown = state !== "online";

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex justify-center px-4 pb-5"
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? "none" : "translateY(12px)",
        transition: "opacity 420ms var(--ease-out-expo), transform 420ms var(--ease-out-expo)",
        visibility: shown ? "visible" : "hidden",
      }}
    >
      <div
        className="pointer-events-auto flex items-center gap-3 rounded-full py-2.5 pl-4 pr-5"
        style={{
          background: "var(--color-deep)",
          boxShadow: "0 18px 40px -18px rgba(5,8,14,0.7)",
          border: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <span
          className={`dot ${state === "offline" ? "dot-alert" : "dot-vital"}`}
          aria-hidden="true"
        />
        <span className="mono text-[11.5px] tracking-[0.1em]" style={{ color: "#e6ebf0" }}>
          {state === "offline"
            ? "OFFLINE — SHOWING THE LAST PAGES YOU LOADED"
            : "CONNECTION RESTORED"}
        </span>
      </div>
    </div>
  );
}
