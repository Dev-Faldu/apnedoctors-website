"use client";

import { useEffect } from "react";

/* Two jobs, both about the page surviving a bad network:

   1. Cancel the reveal bail-out. An inline script in the document head arms a
      timer that force-shows every scroll-revealed element. If React hydrates,
      we cancel it and animations run normally. If the bundle never arrives,
      the timer fires and the page is readable instead of blank.

   2. Register the offline shell in production, and make sure no stale worker
      is left running in development. */

declare global {
  interface Window {
    __adRevealBail?: number;
  }
}

export function Boot() {
  useEffect(() => {
    if (window.__adRevealBail) {
      clearTimeout(window.__adRevealBail);
      window.__adRevealBail = undefined;
    }
    document.documentElement.classList.remove("reveal-bail");
  }, []);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    if (process.env.NODE_ENV !== "production") {
      navigator.serviceWorker
        .getRegistrations()
        .then((rs) => rs.forEach((r) => r.unregister()))
        .catch(() => {});
      return;
    }

    const onLoad = () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        /* offline support is an enhancement — never block the page on it */
      });
    };

    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });

    return () => window.removeEventListener("load", onLoad);
  }, []);

  return null;
}
