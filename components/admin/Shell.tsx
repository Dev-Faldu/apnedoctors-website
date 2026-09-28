"use client";

/* The frame every module renders inside: rail, topbar, one content column.

   It owns no data. Counts arrive as props from AdminApp so the shell never
   queries anything, and the module itself is `children` — which is what lets a
   module be swapped in without touching this file. */

import { useEffect, useState } from "react";
import { MODULES, type Module, type Route } from "@/lib/admin/router";
import { Badge, HAIRLINE, INK } from "./ui";

/* Display names, and the `g`-chord letter for each. The letters come straight
   off the module order (o p c i m s u t) rather than first initials, because
   p/p and s/s would otherwise collide. */
const META: Record<Module, { label: string; key: string }> = {
  overview: { label: "Overview", key: "o" },
  pages: { label: "Pages", key: "p" },
  collections: { label: "Collections", key: "c" },
  inbox: { label: "Inbox", key: "i" },
  media: { label: "Media", key: "m" },
  seo: { label: "SEO", key: "s" },
  publish: { label: "Publish", key: "u" },
  settings: { label: "Settings", key: "t" },
};

const BY_KEY = new Map<string, Module>(MODULES.map((m) => [META[m].key, m]));

/* True when a keystroke belongs to whatever the user is typing into. Without
   this, typing "g" in a page title silently navigates away mid-sentence. */
function inEditable(el: EventTarget | null): boolean {
  const node = el as HTMLElement | null;
  if (!node) return false;
  const tag = node.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    node.isContentEditable === true
  );
}

export function Shell({
  route,
  go,
  admin,
  email,
  onSignOut,
  counts,
  children,
}: {
  route: Route;
  go: (r: Route) => void;
  admin: { role: "owner" | "editor" };
  email: string;
  onSignOut: () => void;
  counts?: { inbox?: number; pending?: number };
  children: React.ReactNode;
}) {
  /* The chord is armed by `g` and disarms itself after 1.2s, so a stray `g`
     does not sit there waiting to eat the next letter typed. */
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (inEditable(e.target)) return;
      if (!armed) {
        if (e.key === "g") setArmed(true);
        return;
      }
      setArmed(false);
      const mod = BY_KEY.get(e.key.toLowerCase());
      if (mod) {
        e.preventDefault();
        go({ module: mod });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [armed, go]);

  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 1200);
    return () => clearTimeout(t);
  }, [armed]);

  const countFor = (m: Module): number | undefined =>
    m === "inbox" ? counts?.inbox : m === "publish" ? counts?.pending : undefined;

  return (
    <div className="ad-shell">
      <style>{SHELL_CSS}</style>

      {/* ------------------------------------------------------------- rail */}
      <nav className="ad-rail rail" aria-label="Control room modules">
        <div className="ad-rail-head">
          <p className="label" style={{ color: INK.fainter }}>
            APNEDOCTORS
          </p>
          <p className="label-sm mt-2" style={{ color: INK.ghost }}>
            CONTROL ROOM
          </p>
        </div>

        <ul className="ad-rail-list">
          {MODULES.map((m) => {
            const active = route.module === m;
            const n = countFor(m);
            return (
              <li key={m}>
                <button
                  type="button"
                  onClick={() => go({ module: m })}
                  aria-current={active ? "page" : undefined}
                  className="ad-rail-item mono"
                  data-active={active ? "" : undefined}
                >
                  <span className="ad-rail-mark" aria-hidden="true" />
                  <span className="ad-rail-label">{META[m].label}</span>
                  {n ? (
                    <span className="ad-rail-count" aria-label={`${n} waiting`}>
                      {n > 99 ? "99+" : n}
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>

        <p className="ad-rail-foot mono">
          {armed ? "G · PRESS O P C I M S U T" : "PRESS G THEN A LETTER"}
        </p>
      </nav>

      {/* ------------------------------------------------------ topbar + body */}
      <div className="ad-main">
        <header className="ad-topbar">
          <p className="mono ad-crumb">
            <span style={{ color: INK.ghost }}>CONTROL ROOM</span>
            <span style={{ color: INK.ghost }} aria-hidden="true">
              {" / "}
            </span>
            <span style={{ color: INK.soft }}>{META[route.module].label}</span>
            {route.id ? (
              <>
                <span style={{ color: INK.ghost }} aria-hidden="true">
                  {" / "}
                </span>
                <span style={{ color: "#4fc9dd" }}>{route.id}</span>
              </>
            ) : null}
          </p>

          <div className="ad-who">
            <span className="mono ad-email" title={email}>
              {email}
            </span>
            <Badge tone={admin.role === "owner" ? "vital" : "neutral"}>{admin.role}</Badge>
            <button
              type="button"
              onClick={onSignOut}
              className="mono ad-signout"
            >
              Sign out
            </button>
          </div>
        </header>

        <main className="ad-body">{children}</main>
      </div>
    </div>
  );
}

/* Scoped rather than added to globals.css: none of it is part of the public
   design system, and the 900px switch is a real media query — an inline style
   cannot express one. */
const SHELL_CSS = `
.ad-shell { display: flex; min-height: 100vh; align-items: stretch; }

.ad-rail {
  width: 232px;
  flex: none;
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 26px 16px 20px;
  background: var(--color-deep-2);
  border-right: 1px solid ${HAIRLINE};
}
.ad-rail-head { padding-inline: 10px; }
.ad-rail-list { display: flex; flex-direction: column; gap: 2px; flex: 1 1 auto; }

.ad-rail-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 9px 10px;
  border-radius: 10px;
  font-size: 12px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: ${INK.faint};
  transition: color 180ms ease, background 180ms ease;
}
.ad-rail-item:hover { color: ${INK.soft}; background: rgba(255,255,255,0.04); }
.ad-rail-item[data-active] { color: var(--color-live); background: rgba(23,176,200,0.10); }

.ad-rail-mark {
  width: 5px; height: 5px; border-radius: 999px; flex: none;
  background: transparent;
  border: 1px solid rgba(255,255,255,0.16);
}
.ad-rail-item[data-active] .ad-rail-mark {
  background: var(--color-live);
  border-color: transparent;
  box-shadow: 0 0 0 3px rgba(23,176,200,0.16);
}
.ad-rail-label { flex: 1 1 auto; text-align: left; white-space: nowrap; }

.ad-rail-count {
  flex: none;
  min-width: 20px;
  padding: 0 5px;
  height: 17px;
  display: inline-flex; align-items: center; justify-content: center;
  border-radius: 999px;
  font-size: 10px;
  letter-spacing: 0.04em;
  background: rgba(23,176,200,0.16);
  color: #4fc9dd;
}
.ad-rail-foot {
  padding-inline: 10px;
  font-size: 10px;
  letter-spacing: 0.1em;
  color: ${INK.ghost};
}

.ad-main { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; }

.ad-topbar {
  position: sticky; top: 0; z-index: 20;
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  padding: 14px 24px;
  background: rgba(7,12,20,0.88);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid ${HAIRLINE};
}
.ad-crumb {
  font-size: 11px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ad-who { display: flex; align-items: center; gap: 12px; flex: none; }
.ad-email {
  font-size: 11.5px;
  color: ${INK.faint};
  max-width: 220px;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.ad-signout {
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${INK.dim};
  padding: 6px 10px;
  border-radius: 999px;
  border: 1px solid ${HAIRLINE};
  transition: color 180ms ease, border-color 180ms ease;
}
.ad-signout:hover { color: #fff; border-color: rgba(255,255,255,0.28); }

.ad-body { width: 100%; max-width: 1180px; padding: 32px 24px 96px; }

/* Under 900px the rail stops being a column and becomes a scrolling row above
   the content — the same .rail overflow trick the public site uses. */
@media (max-width: 899px) {
  .ad-shell { flex-direction: column; }
  .ad-rail {
    width: 100%;
    flex-direction: row;
    align-items: center;
    gap: 8px;
    padding: 10px 16px;
    border-right: none;
    border-bottom: 1px solid ${HAIRLINE};
    overflow-x: auto;
    position: sticky; top: 0; z-index: 30;
  }
  .ad-rail-head, .ad-rail-foot { display: none; }
  .ad-rail-list { flex-direction: row; gap: 6px; flex: 0 0 auto; }
  .ad-rail-item { padding: 8px 12px; }
  .ad-topbar { position: static; padding: 12px 16px; flex-wrap: wrap; }
  .ad-email { max-width: 150px; }
  .ad-body { padding: 24px 16px 80px; }
}
`;
