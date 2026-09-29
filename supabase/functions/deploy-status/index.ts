// Report the latest Vercel deployment for a target and, once it settles,
// record the outcome on the publishes row.
import { requireAdmin } from "../_shared/auth.ts";
import { service } from "../_shared/clients.ts";
import { cors, json } from "../_shared/cors.ts";
import { latestDeployment } from "../_shared/vercel.ts";

export async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== "GET") return json(req, { error: "method" }, 405);
  try {
    await requireAdmin(req);
    const url = new URL(req.url);
    const target = url.searchParams.get("target") === "preview" ? "preview" : "production";
    const publishId = url.searchParams.get("publishId");

    const latest = await latestDeployment(target);
    if (!latest.ok) return json(req, { error: latest.error }, latest.status);
    const d = latest.value;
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
