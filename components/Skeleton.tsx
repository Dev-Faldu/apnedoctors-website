/* Placeholders that hold the shape of the real thing. A skeleton that does not
   match the geometry it replaces is worse than no skeleton — the page settles
   with a jolt when the content arrives. */

export function Skeleton({
  className = "",
  sweep = false,
  style,
}: {
  className?: string;
  sweep?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <span
      aria-hidden="true"
      className={`skeleton ${sweep ? "skeleton-sweep" : ""} block ${className}`}
      style={style}
    />
  );
}

/* A run of text lines, last one short so it reads as a paragraph. */
export function SkeletonText({
  lines = 3,
  className = "",
}: {
  lines?: number;
  className?: string;
}) {
  return (
    <span aria-hidden="true" className={`block space-y-2.5 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className="skeleton-line"
          style={{ width: i === lines - 1 ? "62%" : "100%" }}
        />
      ))}
    </span>
  );
}

/* The shape every page shares: eyebrow, two-line headline, paragraph, actions,
   then one wide surface. Used by the route-level loading state. */
export function PageSkeleton() {
  return (
    <div
      className="section pt-40"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className="sr-only">Loading</span>
      <div className="container-ad">
        <div className="mx-auto max-w-3xl">
          <Skeleton className="skeleton-line" style={{ width: 168, height: 10 }} />

          <div className="mt-8 space-y-4">
            <Skeleton
              className="skeleton-block"
              style={{ height: "clamp(2.5rem, 5vw, 3.75rem)", width: "88%" }}
              sweep
            />
            <Skeleton
              className="skeleton-block"
              style={{ height: "clamp(2.5rem, 5vw, 3.75rem)", width: "64%" }}
              sweep
            />
          </div>

          <SkeletonText className="mt-9 max-w-[52ch]" lines={3} />

          <div className="mt-10 flex gap-3">
            <Skeleton style={{ width: 148, height: 44, borderRadius: 999 }} />
            <Skeleton style={{ width: 178, height: 44, borderRadius: 999 }} />
          </div>
        </div>

        <div
          className="mt-20 overflow-hidden rounded-[var(--radius-slab)]"
          style={{ border: "1px solid var(--color-rule)" }}
        >
          <div
            className="flex items-center justify-between gap-4 border-b px-5 py-3.5"
            style={{ borderColor: "var(--color-rule)" }}
          >
            <Skeleton className="skeleton-line" style={{ width: 190, height: 9 }} />
            <Skeleton style={{ width: 86, height: 24, borderRadius: 8 }} />
          </div>
          <div className="panel-cool px-5 py-12 lg:px-10">
            <div className="grid gap-4 sm:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="rounded-[var(--radius-inner)] p-5"
                  style={{
                    background: "var(--color-paper)",
                    border: "1px solid var(--color-rule)",
                  }}
                >
                  <Skeleton className="skeleton-line" style={{ width: 64, height: 9 }} />
                  <Skeleton
                    className="skeleton-block mt-4"
                    style={{ height: 30, width: "58%" }}
                  />
                  <SkeletonText className="mt-5" lines={2} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="label mt-8 text-center">LOADING</p>
      </div>
    </div>
  );
}
