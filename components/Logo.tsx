/* A vital sign that resolves into a node: the trace comes in flat, beats once,
   and ends as a recorded point. Clinical at the front, infrastructure at the
   end — which is the whole company in one glyph. */

export function Mark({
  size = 28,
  tone = "ink",
}: {
  size?: number;
  tone?: "ink" | "invert";
}) {
  const bg = tone === "ink" ? "var(--color-ink)" : "#ffffff";
  const fg = tone === "ink" ? "#ffffff" : "var(--color-ink)";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      style={{ flex: "none" }}
    >
      <rect width="28" height="28" rx="8.5" fill={bg} />
      <path
        d="M5.5 14.5h3.1l2-4.9 2.4 8.2 1.9-5.1 1.4 1.8h2.4"
        stroke={fg}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="21" cy="14.5" r="2.1" fill={fg} />
    </svg>
  );
}

export function Wordmark({
  tone = "ink",
  size = 28,
}: {
  tone?: "ink" | "invert";
  size?: number;
}) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Mark size={size} tone={tone} />
      <span
        className="text-[1.0625rem] tracking-[-0.03em]"
        style={{ color: tone === "ink" ? "var(--color-ink)" : "#fff" }}
      >
        <span className="font-normal">Apne</span>
        <span className="font-medium">Doctors</span>
      </span>
    </span>
  );
}
