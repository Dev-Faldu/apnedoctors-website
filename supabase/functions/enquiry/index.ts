// Public form endpoint. Accepts a plain HTML form post (no JS) or JSON (JS).
// Form posts land on a static thank-you page; JSON callers get a JSON body.
import { service } from "../_shared/clients.ts";
import { cors, json } from "../_shared/cors.ts";

const SOURCES = new Set(["contact", "hospital-onboarding", "doctor-join", "careers"]);
const SITE = (Deno.env.get("SITE_URL") ?? "https://apnedoctors.in").replace(/\/$/, "");
const LIMIT = 5; // submissions per IP per hour
const MAX_BYTES = 65_536; // 64 KB — a contact form needs a fraction of this
const MAX_FIELDS = 40;

type Outcome = "ok" | "invalid" | "rate" | "store";
const REDIRECTS: Record<Outcome, string> = {
  ok: "/thanks/",
  invalid: "/thanks/invalid/",
  rate: "/thanks/rate/",
  store: "/thanks/invalid/",
};
const STATUSES: Record<Outcome, number> = { ok: 200, invalid: 400, rate: 429, store: 500 };

/* The rate-limit key. `x-forwarded-for` is a list the caller starts and each
   proxy appends to, so its *first* entry is whatever the client chose to send
   — keying on that lets a caller pick a fresh bucket per request and the limit
   never trips. Take a header the platform sets (`x-real-ip`), or failing that
   the *last* xff entry, which is the one the trusted edge appended. With
   neither, fall back to one shared bucket: a single global 5/hour is wrong for
   real visitors but safe, where "0" per request would be no limit at all. */
function clientIp(req: Request): string {
  const real = req.headers.get("x-real-ip")?.trim();
  if (real) return real;
  const xff = req.headers.get("x-forwarded-for")?.split(",").map((s) => s.trim()).filter(Boolean) ?? [];
  return xff.at(-1) ?? "shared";
}

/* Warn once per instance, not per request. */
let saltWarned = false;

/* Returns null when IP_HASH_SALT is unset: an unsalted SHA-256 of an IPv4
   address is reversible with a rainbow table in minutes, so storing one would
   be false privacy. The rate limiter still keys on the unsalted digest — it
   only needs a stable key, not a secret one — but nothing reversible is
   written to the enquiries row. */
async function ipHash(req: Request): Promise<{ key: string; store: string | null }> {
  const ip = clientIp(req);
  const salt = Deno.env.get("IP_HASH_SALT") ?? "";
  if (!salt && !saltWarned) {
    saltWarned = true;
    console.warn("IP_HASH_SALT is not set: storing ip_hash as null (an unsalted IP hash is reversible)");
  }
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip + salt));
  const key = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  return { key, store: salt ? key : null };
}

/* Two caps, because content-length is a claim and not a guarantee: reject on
   the declared length before parsing anything, then re-check the bytes we
   actually read. The field-count cap is what stops one POST of 10,000 keys
   from becoming a 40 MB jsonb row — the per-field clamp in handle() only caps
   each field, never how many. */
async function readBody(req: Request, isForm: boolean): Promise<Record<string, string> | null> {
  const declared = Number(req.headers.get("content-length") ?? "");
  if (Number.isFinite(declared) && declared > MAX_BYTES) return null;
  try {
    const text = await req.text();
    if (new TextEncoder().encode(text).byteLength > MAX_BYTES) return null;
    const out: Record<string, string> = {};
    if (isForm) {
      for (const [k, v] of new URLSearchParams(text).entries()) out[k] = v;
    } else {
      const raw = JSON.parse(text);
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
      for (const [k, v] of Object.entries(raw)) if (typeof v === "string") out[k] = v;
    }
    if (Object.keys(out).length > MAX_FIELDS) return null;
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
  const { key: hash, store: storedHash } = await ipHash(req);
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
    ip_hash: storedHash,
    user_agent: req.headers.get("user-agent")?.slice(0, 300) ?? null,
  });
  if (error) {
    console.error("enquiries insert failed", error);
    return reply("store");
  }
  return reply("ok");
}

if (import.meta.main) Deno.serve(handle);
