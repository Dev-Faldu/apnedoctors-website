/* What /admin/ looks like on any build without Supabase credentials — which
   includes every local `npm run build`. It names the two variables rather than
   failing silently, because the alternative is a blank dark screen and a
   console error nobody reads. */
export function NotConfigured() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-20">
      <div
        className="w-full max-w-[520px] rounded-[var(--radius-card)] px-8 py-9"
        style={{
          background: "var(--color-deep-2)",
          border: "1px solid rgba(255,255,255,0.09)",
          boxShadow: "0 40px 80px -40px rgba(0,0,0,0.9)",
        }}
      >
        <p className="label" style={{ color: "#5d6d80" }}>
          CONTROL ROOM
        </p>
        <h1
          className="mt-5 text-[1.75rem] leading-none tracking-[-0.045em]"
          style={{ fontWeight: 300, color: "#fff" }}
        >
          Not configured.
        </h1>
        <p className="mt-5 text-[15px] leading-relaxed" style={{ color: "#8d9aab" }}>
          This build has no Supabase credentials. Set{" "}
          <span className="mono text-[13px]" style={{ color: "#c3ced9" }}>
            NEXT_PUBLIC_SUPABASE_URL
          </span>{" "}
          and{" "}
          <span className="mono text-[13px]" style={{ color: "#c3ced9" }}>
            NEXT_PUBLIC_SUPABASE_ANON_KEY
          </span>{" "}
          in the environment and rebuild — both are read at build time, so a
          running deployment will not pick them up until it is redeployed.
        </p>
      </div>
    </div>
  );
}
