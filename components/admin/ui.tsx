"use client";

/* The control room's whole vocabulary of parts.

   Every module imports from here and nothing else, which is what keeps eight
   independently built screens looking like one surface. There is no component
   library underneath: these are the site's own tokens and utility classes
   (.label, .mono, .badge, .btn, .btn-invert*) restated for a dark ground, the
   way components/home/ControlPlane.tsx does it.

   Colour discipline, unchanged from the public site: --color-vital is the only
   accent, --color-live marks live state, --color-alert marks trouble. */

import { useEffect, useState } from "react";

/* One place for the greys, because "which #5d6d80 was that" is how a surface
   drifts. Bright to dim. */
export const INK = {
  bright: "#ffffff",
  body: "#e6ebf0",
  soft: "#c3ced9",
  dim: "#8d9aab",
  faint: "#68788c",
  fainter: "#5d6d80",
  ghost: "#4a5868",
} as const;

export const HAIRLINE = "rgba(255,255,255,0.09)";
export const HAIRLINE_SOFT = "rgba(255,255,255,0.06)";

/* ---------------------------------------------------------------- Eyebrow */

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="label" style={{ color: INK.fainter }}>
      {children}
    </p>
  );
}

/* ------------------------------------------------------------------- Card */

export function Card({
  children,
  className = "",
  style,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={`rounded-[var(--radius-card)] ${className}`}
      style={{
        background: "var(--color-deep-2)",
        border: `1px solid ${HAIRLINE}`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/* ----------------------------------------------------------------- Button */

export type ButtonVariant = "primary" | "ghost" | "danger";

export function Button({
  variant = "primary",
  disabled,
  onClick,
  type = "button",
  children,
  className = "",
}: {
  variant?: ButtonVariant;
  disabled?: boolean;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  type?: "button" | "submit" | "reset";
  children: React.ReactNode;
  className?: string;
}) {
  /* primary and ghost are the site's invert buttons verbatim. danger gets its
     own tint rather than a variant of alert-soft, which is a light-ground
     colour and turns to mud on --color-deep-2. */
  const base = variant === "danger" ? "btn" : `btn ${variant === "primary" ? "btn-invert" : "btn-invert-ghost"}`;
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${base} ${className}`}
      style={{
        ...(variant === "danger"
          ? {
              background: "rgba(180,83,9,0.16)",
              color: "#e0964f",
              border: "1px solid rgba(180,83,9,0.35)",
            }
          : null),
        ...(disabled ? { opacity: 0.45, cursor: "not-allowed" } : null),
      }}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ Field */

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="label-sm block" style={{ color: INK.fainter }}>
        {label}
      </span>
      <span className="mt-2.5 block">{children}</span>
      {/* The hint yields to the error: two lines of small print under one
          input is how a form stops being readable. */}
      {error ? (
        <span className="mono mt-2 block text-[11px]" style={{ color: "#e0964f" }}>
          {error}
        </span>
      ) : hint ? (
        <span className="mt-2 block text-[12.5px] leading-snug" style={{ color: INK.faint }}>
          {hint}
        </span>
      ) : null}
    </label>
  );
}

/* ------------------------------------------------------- Input / Textarea */

const CONTROL: React.CSSProperties = {
  width: "100%",
  background: "var(--color-deep-2)",
  border: `1px solid ${HAIRLINE}`,
  borderRadius: "var(--radius-chip)",
  color: INK.body,
  fontSize: "14.5px",
  letterSpacing: "-0.015em",
  padding: "10px 12px",
  outline: "none",
};

/* Focus is a border colour change rather than the global :focus-visible ring:
   on a dark ground a --color-vital outline at 2px reads as an error state. */
function focusable(style?: React.CSSProperties): {
  style: React.CSSProperties;
  onFocus: (e: React.FocusEvent<HTMLElement>) => void;
  onBlur: (e: React.FocusEvent<HTMLElement>) => void;
} {
  return {
    style: { ...CONTROL, ...style },
    onFocus: (e) => {
      e.currentTarget.style.borderColor = "var(--color-live)";
    },
    onBlur: (e) => {
      e.currentTarget.style.borderColor = HAIRLINE;
    },
  };
}

export function Input(props: React.ComponentPropsWithRef<"input">) {
  const { style, onFocus, onBlur, className = "", ...rest } = props;
  const f = focusable(style);
  return (
    <input
      {...rest}
      className={className}
      style={f.style}
      onFocus={(e) => {
        f.onFocus(e);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        f.onBlur(e);
        onBlur?.(e);
      }}
    />
  );
}

export function Textarea(props: React.ComponentPropsWithRef<"textarea">) {
  const { style, onFocus, onBlur, className = "", ...rest } = props;
  const f = focusable({ minHeight: 120, lineHeight: 1.55, resize: "vertical", ...style });
  return (
    <textarea
      {...rest}
      className={className}
      style={f.style}
      onFocus={(e) => {
        f.onFocus(e);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        f.onBlur(e);
        onBlur?.(e);
      }}
    />
  );
}

/* ----------------------------------------------------------------- Select */

export type SelectOption = { value: string; label: string };

export function Select({
  options,
  value,
  onChange,
  style,
  className = "",
  ...rest
}: Omit<React.ComponentPropsWithRef<"select">, "value" | "onChange" | "children"> & {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
}) {
  const f = focusable({ appearance: "none", paddingRight: 32, ...style });
  return (
    <span className="relative block">
      <select
        {...rest}
        value={value}
        onChange={(e) => onChange(e.currentTarget.value)}
        className={className}
        style={f.style}
        onFocus={f.onFocus}
        onBlur={f.onBlur}
      >
        {options.map((o) => (
          /* The option list is painted by the OS, so it needs its own
             background or it renders white-on-white on some platforms. */
          <option key={o.value} value={o.value} style={{ background: "#0e1521", color: INK.body }}>
            {o.label}
          </option>
        ))}
      </select>
      <span
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px]"
        style={{ color: INK.faint }}
        aria-hidden="true"
      >
        ▾
      </span>
    </span>
  );
}

/* ----------------------------------------------------------------- Switch */

export function Switch({
  on,
  onChange,
  label,
}: {
  on: boolean;
  onChange: (on: boolean) => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className="inline-flex items-center gap-3"
    >
      <span
        className="relative block h-[22px] w-[38px] shrink-0 rounded-full transition-colors"
        style={{
          background: on ? "var(--color-vital)" : "rgba(255,255,255,0.12)",
          border: `1px solid ${on ? "rgba(79,191,162,0.5)" : HAIRLINE}`,
        }}
      >
        <span
          className="absolute top-[2px] block h-[16px] w-[16px] rounded-full transition-all"
          style={{ left: on ? 18 : 2, background: on ? "#fff" : INK.dim }}
        />
      </span>
      {label ? (
        <span className="text-[14px] tracking-[-0.015em]" style={{ color: INK.soft }}>
          {label}
        </span>
      ) : null}
    </button>
  );
}

/* ------------------------------------------------------------------ Badge */

export type BadgeTone = "vital" | "live" | "alert" | "neutral";

/* Same four tones as ControlPlane.tsx, retinted for the dark ground —
   .badge-vital and friends are built for light surfaces. */
const BADGE: Record<BadgeTone, React.CSSProperties> = {
  vital: { background: "rgba(14,122,99,0.18)", color: "#4fbfa2" },
  live: { background: "rgba(23,176,200,0.14)", color: "#4fc9dd" },
  alert: { background: "rgba(180,83,9,0.16)", color: "#e0964f" },
  neutral: { background: "rgba(255,255,255,0.06)", color: INK.dim },
};

export function Badge({ tone, children }: { tone: BadgeTone; children: React.ReactNode }) {
  return (
    <span className="badge shrink-0" style={BADGE[tone]}>
      {children}
    </span>
  );
}

/* ---------------------------------------------------------------- Spinner */

export function Spinner({ size = 14 }: { size?: number }) {
  return (
    <span
      className="inline-block shrink-0 rounded-full align-[-0.15em]"
      style={{
        width: size,
        height: size,
        border: "1.5px solid rgba(255,255,255,0.16)",
        borderTopColor: "var(--color-live)",
        animation: "admin-spin 700ms linear infinite",
      }}
      role="status"
      aria-label="Working"
    >
      {/* Declared inline so ui.tsx stays self-contained: globals.css should not
          have to carry a keyframe only the admin uses. */}
      <style>{"@keyframes admin-spin{to{transform:rotate(360deg)}}"}</style>
    </span>
  );
}

/* ------------------------------------------------------------- EmptyState */

export function EmptyState({ title, line }: { title: string; line?: string }) {
  return (
    <div
      className="rounded-[var(--radius-card)] px-6 py-14 text-center"
      style={{ border: `1px dashed ${HAIRLINE}` }}
    >
      <p className="text-[17px] tracking-[-0.03em]" style={{ color: INK.soft, fontWeight: 400 }}>
        {title}
      </p>
      {line ? (
        <p className="mx-auto mt-2.5 max-w-[42ch] text-[13.5px] leading-snug" style={{ color: INK.faint }}>
          {line}
        </p>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ Toast */

type Toast = { id: number; msg: string; tone: "ok" | "error" };

/* A module-level store rather than a context provider: every module would
   otherwise have to be mounted inside one, and a toast fired from a save
   handler three components deep is exactly the case a provider makes awkward.
   One <Toaster/> lives in the shell; useToast() works anywhere under it. */
let toasts: Toast[] = [];
let nextId = 1;
const listeners = new Set<(t: Toast[]) => void>();

function emit() {
  for (const l of listeners) l(toasts);
}

function push(msg: string, tone: "ok" | "error" = "ok") {
  const id = nextId++;
  toasts = [...toasts, { id, msg, tone }];
  emit();
  setTimeout(() => {
    toasts = toasts.filter((t) => t.id !== id);
    emit();
  }, 4000);
}

export function useToast(): (msg: string, tone?: "ok" | "error") => void {
  return push;
}

export function Toaster() {
  const [list, setList] = useState<Toast[]>(toasts);

  useEffect(() => {
    listeners.add(setList);
    setList(toasts);
    return () => {
      listeners.delete(setList);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed bottom-5 right-5 z-[80] flex flex-col items-end gap-2"
      aria-live="polite"
      aria-atomic="false"
    >
      {list.map((t) => (
        <div
          key={t.id}
          className="mono pointer-events-auto max-w-[min(380px,calc(100vw-40px))] rounded-[var(--radius-chip)] px-3.5 py-2.5 text-[11.5px]"
          style={{
            background: "var(--color-deep-3)",
            border: `1px solid ${t.tone === "error" ? "rgba(180,83,9,0.4)" : HAIRLINE}`,
            color: t.tone === "error" ? "#e0964f" : INK.soft,
            boxShadow: "0 20px 40px -20px rgba(0,0,0,0.9)",
          }}
        >
          {t.msg}
        </div>
      ))}
    </div>
  );
}
