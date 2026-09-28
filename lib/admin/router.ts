/* Hash routing, because the admin is one exported page.

   `output: "export"` means /admin/ is a single index.html; there is no server
   to resolve /admin/pages/. The fragment is also never sent to the host, so
   no content key ever lands in an access log. */

import { useCallback, useEffect, useState } from "react";

export const MODULES = [
  "overview",
  "pages",
  "collections",
  "inbox",
  "media",
  "seo",
  "publish",
  "settings",
] as const;

export type Module = (typeof MODULES)[number];

export type Route = { module: Module; id?: string };

/* `parts` is the single source: everything after `#/`, split on `/`.
   An unknown module falls back to overview rather than rendering nothing —
   a stale bookmark should still open the control room. */
export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, "").split("/");
  const mod = parts[0] as Module;
  if (!(MODULES as readonly string[]).includes(mod)) return { module: "overview" };
  return parts[1] ? { module: mod, id: decodeURIComponent(parts[1]) } : { module: mod };
}

export function toHash(r: Route): string {
  return `#/${r.module}${r.id ? `/${encodeURIComponent(r.id)}` : ""}`;
}

/* Starts at overview on the server pass, then syncs to the real fragment on
   mount — the hash is not knowable during prerender. */
export function useRoute(): [Route, (r: Route) => void] {
  const [route, set] = useState<Route>({ module: "overview" });

  useEffect(() => {
    const read = () => set(parseHash(window.location.hash));
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  /* Writing the hash is the only navigation: the `hashchange` listener above
     is what actually updates state, so Back works for free. */
  const go = useCallback((r: Route) => {
    window.location.hash = toHash(r);
  }, []);

  return [route, go];
}
