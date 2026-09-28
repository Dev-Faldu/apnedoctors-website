// Public form endpoint. Accepts a plain HTML form post (no JS) or JSON (JS).
// Form posts land on a static thank-you page; JSON callers get a JSON body.
import { service } from "../_shared/clients.ts";
import { cors, json } from "../_shared/cors.ts";

const SOURCES = new Set(["contact", "hospital-onboarding", "doctor-join", "careers"]);
const SITE = (Deno.env.get("SITE_URL") ?? "https://apnedoctors.in").replace(/\/$/, "");
const LIMIT = 5; // submissions per IP per hour

type Outcome = "ok" | "invalid" | "rate" | "store";
const REDIRECTS: Record<Outcome, string> = {
  ok: "/thanks/",
  invalid: "/thanks/invalid/",
  rate: "/thanks/rate/",
  store: "/thanks/invalid/",
};
const STATUSES: Record<Outcome, number> = { ok: 200, invalid: 400, rate: 429, store: 500 };

async function ipHash(req: Request): Promise<string> {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "0";
  const salt = Deno.env.get("IP_HASH_SALT") ?? "";
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip + salt));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function readBody(req: Request, isForm: boolean): Promise<Record<string, string> | null> {
  try {
    if (isForm) {
      const out: Record<string, string> = {};
      for (const [k, v] of (await req.formData()).entries()) if (typeof v === "string") out[k] = v;
      return out;
    }
    const raw = await req.json();
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(raw)) if (typeof v === "string") out[k] = v;
    return out;
  } catch {
    return null;
  }
}

export async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "method" }, 405);

  const isForm = (req.headers.get("content-type") ?? "").includes("application/x-www-form-urlencoded");
  const reply = (outcome: Outcome) =>
    isForm
      ? Response.redirect(`${SITE}${REDIRECTS[outcome]}`, 303)
      : json(req, outcome === "ok" ? { ok: true } : { error: outcome }, STATUSES[outcome]);

  const body = await readBody(req, isForm);
  if (!body) return reply("invalid");

  const { source, website, ...fields } = body;
  if (website) return reply("invalid"); // honeypot
  if (!SOURCES.has(source)) return reply("invalid");
  if (!Object.values(fields).some((v) => v.trim())) return reply("invalid");

  const db = service();
  const hash = await ipHash(req);
  const window = new Date();
  window.setMinutes(0, 0, 0);
  const { data: count, error: rateError } = await db.rpc("bump_rate_limit", {
    p_hash: hash,
    p_window: window.toISOString(),
  });
  if (rateError) {
    console.error("bump_rate_limit failed", rateError);
    return reply("store");
  }
  if ((count ?? 0) > LIMIT) return reply("rate");

  const clean = Object.fromEntries(
    Object.entries(fields).map(([k, v]) => [k.slice(0, 64), v.trim().slice(0, 4000)]),
  );
  const { error } = await db.from("enquiries").insert({
    source,
    fields: clean,
    ip_hash: hash,
    user_agent: req.headers.get("user-agent")?.slice(0, 300) ?? null,
  });
  if (error) {
    console.error("enquiries insert failed", error);
    return reply("store");
  }
  return reply("ok");
}

if (import.meta.main) Deno.serve(handle);
