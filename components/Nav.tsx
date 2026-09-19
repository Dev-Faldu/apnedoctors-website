"use client";

import { Link } from "@/components/Link";
import { useEffect, useRef, useState } from "react";
import type { AccessRoute, NavGroup } from "@/lib/content/schemas";
import { Wordmark } from "./Logo";

/* Every string the bar renders, already resolved by NavServer. This file is a
   client component and must not touch the content layer itself. */
export type NavCopy = {
  signIn: string;
  talk: string;
  menu: string;
  overview: string;
  accessHeading: string;
};

export type NavProps = {
  groups: NavGroup[];
  access: AccessRoute[];
  copy: NavCopy;
  /* An optional strip mounted inside the fixed header, above the bar (the
     announcement). Living here rather than in page flow keeps it visible with
     the bar and lets the dark-hero measurement account for its height. */
  banner?: React.ReactNode;
};

export function Nav({ groups, access, copy, banner }: NavProps) {
  const [open, setOpen] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobile, setMobile] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bannerRef = useRef<HTMLDivElement | null>(null);

  /* A page can open on a dark full-bleed hero. While the bar is still over it,
     the bar goes light-on-dark and keeps its background transparent. */
  const [onDark, setOnDark] = useState(false);

  useEffect(() => {
    const measure = () => {
      setScrolled(window.scrollY > 8);
      const hero = document.querySelector<HTMLElement>("[data-nav-dark]");
      /* 72 = the 64px bar plus a little slack; a banner above it pushes the
         bar down by its own height, so the threshold moves with it. */
      const offset = bannerRef.current?.offsetHeight ?? 0;
      setOnDark(!!hero && hero.getBoundingClientRect().bottom > 72 + offset);
    };
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
        setMobile(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobile ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobile]);

  const hold = (label: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(label);
  };
  const release = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(null), 140);
  };

  const active = groups.find((g) => g.label === open);

  /* The bar and its panel always take the tone of whatever they are sitting
     over. Over the dark hero that means a dark panel — a light one there reads
     as a grey slab dropped on the artwork. */
  const dark = onDark;

  const c = dark
    ? {
        bar: open || scrolled ? "rgba(6, 10, 17, 0.72)" : "rgba(5, 8, 14, 0)",
        blur: open || scrolled,
        rule: "rgba(255,255,255,0.10)",
        navIdle: "rgba(255,255,255,0.62)",
        navOn: "#ffffff",
        eyebrow: "#67788c",
        intro: "#93a2b4",
        title: "#e6ebf0",
        desc: "#6f8095",
        chipBg: "rgba(255,255,255,0.07)",
        chipFg: "#8a99ab",
        hover: "rgba(255,255,255,0.055)",
        overview: "#ffffff",
      }
    : {
        bar:
          open || scrolled ? "rgba(250, 250, 249, 0.82)" : "rgba(250,250,249,0)",
        blur: open || scrolled,
        rule: "var(--color-rule)",
        navIdle: "var(--color-muted)",
        navOn: "var(--color-ink)",
        eyebrow: "var(--color-faint)",
        intro: "var(--color-muted)",
        title: "var(--color-ink)",
        desc: "var(--color-slate)",
        chipBg: "var(--color-wash)",
        chipFg: "var(--color-slate)",
        hover: "#ffffff",
        overview: "var(--color-ink)",
      };

  return (
    <header
      className="fixed inset-x-0 top-0 z-50"
      onMouseLeave={release}
      data-open={open ? "true" : "false"}
    >
      {banner ? <div ref={bannerRef}>{banner}</div> : null}
      <div
        className="transition-[background-color,border-color,backdrop-filter] duration-300"
        style={{
          backgroundColor: c.bar,
          backdropFilter: c.blur ? "saturate(180%) blur(18px)" : "none",
          borderBottom: `1px solid ${c.blur ? c.rule : "transparent"}`,
        }}
      >
        <div className="container-wide">
          <div className="flex h-16 items-center justify-between gap-6">
            <Link
              href="/"
              className="shrink-0"
              onMouseEnter={release}
              aria-label="ApneDoctors home"
            >
              <Wordmark tone={dark ? "invert" : "ink"} />
            </Link>

            <nav className="hidden lg:flex items-center gap-1" aria-label="Main">
              {groups.map((group) => (
                <div key={group.label} onMouseEnter={() => hold(group.label)}>
                  <Link
                    href={group.href}
                    className="label px-3 py-2 rounded-lg transition-colors duration-200"
                    style={{
                      color: open === group.label ? c.navOn : c.navIdle,
                    }}
                    aria-expanded={open === group.label}
                  >
                    {group.label}
                  </Link>
                </div>
              ))}
            </nav>

            <div className="hidden lg:flex items-center gap-2" onMouseEnter={release}>
              <Link
                href="/access"
                className="btn btn-quiet"
                style={dark ? { color: "rgba(255,255,255,0.8)" } : undefined}
              >
                {copy.signIn}
              </Link>
              <Link
                href="/company/contact"
                className={`btn ${dark ? "btn-invert" : "btn-primary"}`}
              >
                {copy.talk}
              </Link>
            </div>

            <button
              type="button"
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-full"
              style={{
                border: `1px solid ${dark ? "rgba(255,255,255,0.22)" : "var(--color-rule)"}`,
                color: dark ? "#fff" : "var(--color-ink)",
              }}
              onClick={() => setMobile(true)}
              aria-label="Open menu"
            >
              <span className="sr-only">{copy.menu}</span>
              <svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true">
                <path d="M0 1h16M0 6h16M0 11h11" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </button>
          </div>
        </div>

        {/* ---- mega panel ---- */}
        <div
          className="hidden lg:block overflow-hidden transition-[max-height,opacity] duration-[420ms]"
          style={{
            maxHeight: active ? 420 : 0,
            opacity: active ? 1 : 0,
            transitionTimingFunction: "var(--ease-out-expo)",
          }}
          onMouseEnter={() => active && hold(active.label)}
        >
          <div className="container-wide pb-8 pt-2">
            {active && (
              <div
                className="grid grid-cols-12 gap-10 border-t pt-8"
                style={{ borderColor: c.rule }}
              >
                <div className="col-span-4">
                  <p className="label mb-3" style={{ color: c.eyebrow }}>
                    {active.label}
                  </p>
                  <p className="t-small max-w-xs" style={{ color: c.intro }}>
                    {active.intro}
                  </p>
                  <Link
                    href={active.href}
                    className="mono mt-5 inline-flex items-center gap-1.5 text-[13px]"
                    style={{ color: c.overview }}
                    onClick={() => setOpen(null)}
                  >
                    {copy.overview}
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
                {active.columns.map((col) => (
                  <div key={col.title} className="col-span-4">
                    <p className="label-sm mb-4" style={{ color: c.eyebrow }}>
                      {col.title}
                    </p>
                    <ul className="space-y-0.5">
                      {col.links.map((l) => (
                        <li key={l.href + l.label}>
                          <Link
                            href={l.href}
                            onClick={() => setOpen(null)}
                            className="nav-item group flex items-start gap-3 rounded-xl px-3 py-2.5 -mx-3 transition-colors duration-200"
                            style={
                              { "--nav-hover": c.hover } as React.CSSProperties
                            }
                          >
                            {l.code && (
                              <span
                                className="mono mt-0.5 inline-flex h-5 min-w-9 items-center justify-center rounded-md px-1.5 text-[10px] tracking-[0.08em]"
                                style={{
                                  background: c.chipBg,
                                  color: c.chipFg,
                                }}
                              >
                                {l.code}
                              </span>
                            )}
                            <span>
                              <span
                                className="block text-[15px] leading-tight tracking-[-0.015em]"
                                style={{ color: c.title }}
                              >
                                {l.label}
                              </span>
                              {l.desc && (
                                <span
                                  className="block text-[13px] leading-snug mt-0.5"
                                  style={{ color: c.desc }}
                                >
                                  {l.desc}
                                </span>
                              )}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ---- mobile ---- */}
      <MobileMenu
        open={mobile}
        onClose={() => setMobile(false)}
        groups={groups}
        access={access}
        copy={copy}
      />
    </header>
  );
}

function MobileMenu({
  open,
  onClose,
  groups,
  access,
  copy,
}: {
  open: boolean;
  onClose: () => void;
  groups: NavGroup[];
  access: AccessRoute[];
  copy: NavCopy;
}) {
  const [section, setSection] = useState<string | null>(null);

  return (
    <div
      className="lg:hidden fixed inset-0 z-50"
      style={{
        pointerEvents: open ? "auto" : "none",
        opacity: open ? 1 : 0,
        transition: "opacity 300ms var(--ease-out-expo)",
        background: "#fafaf9",
      }}
      aria-hidden={!open}
    >
      <div className="flex h-16 items-center justify-between px-6 border-b" style={{ borderColor: "var(--color-rule)" }}>
        <Wordmark />
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full"
          style={{ border: "1px solid var(--color-rule)" }}
          aria-label="Close menu"
        >
          <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true">
            <path d="M1 1l11 11M12 1L1 12" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </button>
      </div>

      <div className="h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain pb-10">
        <ul>
          {groups.map((group) => {
            const isOpen = section === group.label;
            return (
              <li key={group.label} className="border-b" style={{ borderColor: "var(--color-rule)" }}>
                <button
                  type="button"
                  className="flex w-full items-center justify-between px-6 py-5 text-left"
                  onClick={() => setSection(isOpen ? null : group.label)}
                  aria-expanded={isOpen}
                >
                  <span className="t-h3">{group.label}</span>
                  <span
                    className="mono text-[18px] leading-none transition-transform duration-300"
                    style={{
                      color: "var(--color-faint)",
                      transform: isOpen ? "rotate(45deg)" : "none",
                    }}
                    aria-hidden="true"
                  >
                    +
                  </span>
                </button>
                <div
                  className="overflow-hidden transition-[max-height] duration-[420ms]"
                  style={{
                    maxHeight: isOpen ? 640 : 0,
                    transitionTimingFunction: "var(--ease-out-expo)",
                  }}
                >
                  <div className="px-6 pb-6">
                    <p className="t-small mb-5">{group.intro}</p>
                    {group.columns.map((col) => (
                      <div key={col.title} className="mb-5 last:mb-0">
                        <p className="label-sm mb-3" style={{ color: "var(--color-faint)" }}>
                          {col.title}
                        </p>
                        <ul className="space-y-3">
                          {col.links.map((l) => (
                            <li key={l.href + l.label}>
                              <Link
                                href={l.href}
                                onClick={onClose}
                                className="flex items-center gap-3 text-[16px] tracking-[-0.02em]"
                              >
                                {l.code && (
                                  <span
                                    className="mono inline-flex h-5 min-w-9 items-center justify-center rounded-md px-1.5 text-[10px] tracking-[0.08em]"
                                    style={{
                                      background: "var(--color-wash)",
                                      color: "var(--color-slate)",
                                    }}
                                  >
                                    {l.code}
                                  </span>
                                )}
                                {l.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="px-6 pt-8">
          <p className="label-sm mb-4" style={{ color: "var(--color-faint)" }}>
            {copy.accessHeading}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {access.map((r) => (
              <Link
                key={r.role}
                href={r.href}
                onClick={onClose}
                className="card-inner px-4 py-3"
              >
                <span className="label-sm block mb-1.5">{r.code}</span>
                <span className="text-[15px] tracking-[-0.02em]">{r.role}</span>
              </Link>
            ))}
          </div>
          <Link
            href="/company/contact"
            onClick={onClose}
            className="btn btn-primary mt-4 w-full justify-center"
          >
            {copy.talk}
          </Link>
        </div>
      </div>
    </div>
  );
}
