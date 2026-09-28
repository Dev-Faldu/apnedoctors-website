// Report the latest Vercel deployment for a target and, once it settles,
// record the outcome on the publishes row.
import { requireAdmin } from "../_shared/auth.ts";
import { service } from "../_shared/clients.ts";
import { cors, json } from "../_shared/cors.ts";

type Deployment = { readyState?: string; url?: string; createdAt?: number };

export async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== "GET") return json(req, { error: "method" }, 405);
  try {
    await requireAdmin(req);
    const url = new URL(req.url);
    const target = url.searchParams.get("target") === "preview" ? "preview" : "production";
    const publishId = url.searchParams.get("publishId");

    const projectId = Deno.env.get("VERCEL_PROJECT_ID");
    const token = Deno.env.get("VERCEL_TOKEN");
    if (!projectId || !token) return json(req, { error: "vercel not configured" }, 500);

    const q = new URLSearchParams({ projectId, target, limit: "1" });
    const res = await fetch(`https://api.vercel.com/v6/deployments?${q}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return json(req, { error: `vercel ${res.status}` }, 502);
    const { deployments } = (await res.json()) as { deployments?: Deployment[] };
    const d = deployments?.[0];
    if (!d) return json(req, { status: "building" });

    const status = d.readyState === "READY"
      ? "ready"
      : d.readyState === "ERROR" || d.readyState === "CANCELED"
      ? "error"
      : "building";
    if (publishId && status !== "building") {
      await service()
        .from("publishes")
        .update({ status, error: status === "error" ? d.readyState : null })
        .eq("id", publishId)
        .eq("status", "building");
    }
    return json(req, { status, url: d.url ? `https://${d.url}` : undefined, createdAt: d.createdAt });
  } catch (e) {
    return e instanceof Response ? e : json(req, { error: String(e) }, 500);
  }
}

if (import.meta.main) Deno.serve(handle);
