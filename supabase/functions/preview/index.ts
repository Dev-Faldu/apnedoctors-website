// Trigger a preview deploy (the Vercel Preview env builds from drafts).
// Poll `deploy-status?target=preview` for the resulting URL.
import { requireAdmin } from "../_shared/auth.ts";
import { cors, json } from "../_shared/cors.ts";

export async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "method" }, 405);
  try {
    await requireAdmin(req);
    const hookUrl = Deno.env.get("VERCEL_DEPLOY_HOOK_PREVIEW");
    if (!hookUrl) return json(req, { error: "preview hook not configured" }, 500);
    const hook = await fetch(hookUrl, { method: "POST" });
    if (!hook.ok) return json(req, { error: `deploy hook ${hook.status}` }, 502);
    const { job } = (await hook.json().catch(() => ({}))) as { job?: { id?: string } };
    return json(req, { jobId: job?.id ?? null });
  } catch (e) {
    return e instanceof Response ? e : json(req, { error: String(e) }, 500);
  }
}

if (import.meta.main) Deno.serve(handle);
