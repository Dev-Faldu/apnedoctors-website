import type { ReactNode } from "react";

/* A desktop product surface: title bar with a mono context line, then content.
   Mirrors the chrome used across ApneDoctors OS, ApneDoc and ApneMeds. */
export function ScreenFrame({
  context,
  status,
  statusTone = "vital",
  children,
  className = "",
  bodyClass = "",
}: {
  context: string;
  status?: string;
  statusTone?: "vital" | "live" | "alert" | "neutral";
  children: ReactNode;
  className?: string;
  bodyClass?: string;
}) {
  return (
    <div className={`slab ${className}`}>
      <div
        className="flex items-center justify-between gap-4 border-b px-5 py-3.5"
        style={{ borderColor: "var(--color-rule)" }}
      >
        <p className="label truncate">{context}</p>
        {status && (
          <span className={`badge badge-${statusTone} shrink-0`}>
            {statusTone === "live" && <span className="dot dot-live" aria-hidden="true" />}
            {status}
          </span>
        )}
      </div>
      <div className={bodyClass}>{children}</div>
    </div>
  );
}

/* Phone frame for the patient app. Deliberately plain — no glossy bezel,
   no notch theatre. It is a container, not the subject. */
export function PhoneFrame({
  children,
  className = "",
  label,
}: {
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  return (
    <div className={className}>
      {label && <p className="label-sm mb-3">{label}</p>}
      <div
        className="relative mx-auto w-full max-w-[300px] rounded-[38px] p-2"
        style={{
          background: "var(--color-paper)",
          border: "1px solid var(--color-rule)",
          boxShadow: "var(--shadow-lift)",
        }}
      >
        <div
          className="relative overflow-hidden rounded-[30px]"
          style={{ background: "#fcfcfb", border: "1px solid var(--color-rule-2)" }}
        >
          <div className="flex items-center justify-between px-5 pt-3.5 pb-1">
            <span className="mono text-[11px]" style={{ color: "var(--color-ink)" }}>
              9:41
            </span>
            <span
              className="h-4 w-14 rounded-full"
              style={{ background: "var(--color-ink)" }}
              aria-hidden="true"
            />
            <span className="mono text-[11px]" style={{ color: "var(--color-slate)" }}>
              ▮▮▮
            </span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

/* Stat tile from the product UI: large light number, tiny mono caption. */
export function Stat({
  value,
  label,
  tone,
}: {
  value: string;
  label: string;
  tone?: "vital" | "live" | "alert";
}) {
  const color =
    tone === "vital"
      ? "var(--color-vital)"
      : tone === "live"
        ? "var(--color-live)"
        : tone === "alert"
          ? "var(--color-alert)"
          : "var(--color-ink)";
  return (
    <div className="card-inner px-4 py-3.5">
      <p
        className="text-[1.6rem] leading-none tracking-[-0.04em]"
        style={{ color, fontWeight: 400 }}
      >
        {value}
      </p>
      <p className="label-sm mt-2.5">{label}</p>
    </div>
  );
}
