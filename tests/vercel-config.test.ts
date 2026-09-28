import { describe, it, expect } from "vitest";
import { buildConfig, validateRedirectsForBuild, isValidSnapshot } from "../scripts/vercel-config.mjs";

/* A trimmed but structurally faithful stand-in for the committed vercel.json:
   two hard-coded redirects (order matters for the "survive and come first"
   test) and the one header group that actually carries the CSP. */
function baseConfig() {
  return {
    $schema: "https://openapi.vercel.sh/vercel.json",
    framework: "nextjs",
    redirects: [
      { source: "/login", destination: "/access/", permanent: true },
      { source: "/signin", destination: "/access/", permanent: true },
    ],
    headers: [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Content-Security-Policy",
            value:
              "default-src 'self'; img-src 'self' data: https://*.supabase.co; connect-src 'self' https://*.supabase.co wss://*.supabase.co; form-action 'self' https://*.supabase.co",
          },
        ],
      },
      {
        source: "/admin/(.*)",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ],
  };
}

function snapshot(redirects: unknown) {
  return { content: {}, collections: {}, settings: { redirects } };
}

describe("validateRedirectsForBuild", () => {
  it("matches the UI-side copy's shape: empty array means valid", () => {
    expect(validateRedirectsForBuild([{ source: "/a", destination: "/b", permanent: true }])).toEqual([]);
  });

  it("flags a source that doesn't start with /", () => {
    const problems = validateRedirectsForBuild([{ source: "a", destination: "/b", permanent: true }]);
    expect(problems).toEqual([`source "a" must start with /`]);
  });

  it("flags a loop across the whole chain", () => {
    const problems = validateRedirectsForBuild([
      { source: "/a", destination: "/b", permanent: true },
      { source: "/b", destination: "/a", permanent: true },
    ]);
    expect(problems.length).toBe(1);
    expect(problems[0]).toContain("loops");
  });
});

describe("isValidSnapshot", () => {
  it("accepts the { content, collections, settings } shape", () => {
    expect(isValidSnapshot({ content: {}, collections: {}, settings: {} })).toBe(true);
  });

  it("rejects null, arrays, and missing keys", () => {
    expect(isValidSnapshot(null)).toBe(false);
    expect(isValidSnapshot([])).toBe(false);
    expect(isValidSnapshot({ content: {} })).toBe(false);
  });
});

describe("buildConfig — redirects", () => {
  it("keeps the committed redirects first and appends a valid draft redirect after them", () => {
    const base = baseConfig();
    const { config, notes } = buildConfig(base, snapshot([{ source: "/old-path", destination: "/new-path", permanent: true }]), undefined);

    expect(config.redirects).toEqual([
      { source: "/login", destination: "/access/", permanent: true },
      { source: "/signin", destination: "/access/", permanent: true },
      { source: "/old-path", destination: "/new-path", permanent: true },
    ]);
    expect(notes.some((n) => n.includes("appended"))).toBe(true);
  });

  it("skips a draft redirect whose source a committed redirect already claims", () => {
    const base = baseConfig();
    const { config, notes } = buildConfig(
      base,
      snapshot([
        { source: "/login", destination: "/somewhere-else", permanent: true },
        { source: "/fresh-path", destination: "/target", permanent: false },
      ]),
      undefined,
    );

    // /login stays exactly as committed -- the draft's override of it never lands.
    expect(config.redirects).toEqual([
      { source: "/login", destination: "/access/", permanent: true },
      { source: "/signin", destination: "/access/", permanent: true },
      { source: "/fresh-path", destination: "/target", permanent: false },
    ]);
    expect(notes.some((n) => n.includes("already committed"))).toBe(true);
  });

  it("skips the whole draft list when validateRedirects reports a problem, and never writes a broken config", () => {
    const base = baseConfig();
    const { config, notes } = buildConfig(
      base,
      snapshot([
        { source: "/loop-a", destination: "/loop-b", permanent: true },
        { source: "/loop-b", destination: "/loop-a", permanent: true },
      ]),
      undefined,
    );

    // Neither half of the loop is appended -- the committed list is untouched.
    expect(config.redirects).toEqual(base.redirects);
    expect(notes.some((n) => n.startsWith("skipped settings.redirects:") && n.includes("loops"))).toBe(true);
  });

  it("skips malformed entries (wrong types) without throwing", () => {
    const base = baseConfig();
    expect(() =>
      buildConfig(base, snapshot([{ source: "/x" /* missing destination/permanent */ }]), undefined),
    ).not.toThrow();
    const { config, notes } = buildConfig(base, snapshot([{ source: "/x" }]), undefined);
    expect(config.redirects).toEqual(base.redirects);
    expect(notes.some((n) => n.includes("malformed"))).toBe(true);
  });

  it("leaves redirects untouched when settings.redirects is absent", () => {
    const base = baseConfig();
    const { config, notes } = buildConfig(base, { content: {}, collections: {}, settings: {} }, undefined);
    expect(config.redirects).toEqual(base.redirects);
    expect(notes.length).toBe(0);
  });
});

describe("buildConfig — CSP host substitution", () => {
  function csp(config: ReturnType<typeof baseConfig>): string {
    const group = config.headers.find((h: { source: string }) => h.source === "/(.*)")!;
    return group.headers.find((h: { key: string }) => h.key === "Content-Security-Policy")!.value as string;
  }

  it("replaces the wildcard with the exact host when NEXT_PUBLIC_SUPABASE_URL is set", () => {
    const base = baseConfig();
    const { config, notes } = buildConfig(base, snapshot(undefined), "https://abcxyz.supabase.co");
    const value = csp(config);
    expect(value).toContain("https://abcxyz.supabase.co");
    expect(value).toContain("wss://abcxyz.supabase.co");
    expect(value).not.toContain("https://*.supabase.co");
    expect(value).not.toContain("wss://*.supabase.co");
    expect(notes.some((n) => n.includes("pinned CSP"))).toBe(true);
  });

  it("leaves the wildcard in place when the env var is absent", () => {
    const base = baseConfig();
    const { config, notes } = buildConfig(base, snapshot(undefined), undefined);
    expect(csp(config)).toContain("https://*.supabase.co");
    expect(csp(config)).toContain("wss://*.supabase.co");
    expect(notes.some((n) => n.includes("pinned CSP"))).toBe(false);
  });

  it("leaves the wildcard in place when the env var is not a valid URL", () => {
    const base = baseConfig();
    const { config } = buildConfig(base, snapshot(undefined), "not-a-url");
    expect(csp(config)).toContain("https://*.supabase.co");
  });
});

describe("buildConfig — idempotence", () => {
  it("running buildConfig again on its own output changes nothing", () => {
    const base = baseConfig();
    const snap = snapshot([{ source: "/old-path", destination: "/new-path", permanent: true }]);

    const first = buildConfig(base, snap, "https://abcxyz.supabase.co");
    const second = buildConfig(first.config, snap, "https://abcxyz.supabase.co");

    expect(second.config).toEqual(first.config);
    // The config itself is byte-for-byte the same on the second pass -- that's
    // what idempotence means. A note may still explain "nothing new to add",
    // but nothing gets appended or re-pinned a second time.
    expect(second.notes.some((n) => n.includes("appended") || n.includes("pinned CSP"))).toBe(false);
  });

  it("is idempotent with no snapshot redirects and no supabase URL too", () => {
    const base = baseConfig();
    const snap = { content: {}, collections: {}, settings: {} };

    const first = buildConfig(base, snap, undefined);
    const second = buildConfig(first.config, snap, undefined);

    expect(second.config).toEqual(first.config);
    expect(first.config).toEqual(base);
  });
});
