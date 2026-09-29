// Production origins, this project's own local dev ports, and — narrowly —
// this project's own Vercel preview deployments. Every preview hostname for
// this project starts "apnedoctors-" and ends ".vercel.app" (Vercel derives
// it from the project name), so match that exact shape rather than the whole
// *.vercel.app namespace: matching the full namespace would let any other
// Vercel project's hostname (e.g. evil.vercel.app) get the same permissive
// header. An origin that matches neither list gets no Access-Control-Allow-
// Origin for itself — see the fallback in cors() below.
//
// `enquiry` is a public, unauthenticated endpoint; CORS here only controls
// which *browser* origins may read its response, not who may call it. Its
// real access control is the honeypot, the per-IP rate limit and the
// `source` allowlist enforced in supabase/functions/enquiry/index.ts.
const ORIGINS = [
  "https://apnedoctors.in",
  "https://www.apnedoctors.in",
  "http://localhost:4310",
  "http://localhost:4399",
];

function allowed(origin: string): boolean {
  if (ORIGINS.includes(origin)) return true;
  try {
    const url = new URL(origin);
    return url.protocol === "https:" &&
      url.hostname.startsWith("apnedoctors-") &&
      url.hostname.endsWith(".vercel.app");
  } catch {
    return false;
  }
}

export function cors(req: Request, extra: Record<string, string> = {}): Record<string, string> {
  const origin = req.headers.get("origin") ?? "";
  return {
    "Access-Control-Allow-Origin": allowed(origin) ? origin : ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, content-type",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Vary": "Origin",
    ...extra,
  };
}

export function json(req: Request, body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...cors(req) },
  });
}
