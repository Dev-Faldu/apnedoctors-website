// Trigger a preview deploy (the Vercel Preview env builds from drafts).
// Poll `deploy-status?target=preview` for the resulting URL.
//
// Like publish, this redeploys the latest preview deployment through the Vercel
// REST API rather than calling a deploy hook — the project is not git-connected,
// so it has no hooks. See _shared/vercel.ts.
import { requireAdmin } from "../_shared/auth.ts";
import { cors, json } from "../_shared/cors.ts";
import { redeploy } from "../_shared/vercel.ts";

export async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "method" }, 405);
  try {
    await requireAdmin(req);
    const deploy = await redeploy("preview");
    if (!deploy.ok) {
      console.error("preview: redeploy failed", deploy.error);
      return json(req, { error: "preview deploy failed" }, deploy.status);
    }
    return json(req, { jobId: deploy.value });
  } catch (e) {
    if (e instanceof Response) return e;
    console.error("preview: unexpected error", e);
    return json(req, { error: "preview failed" }, 500);
  }
}

if (import.meta.main) Deno.serve(handle);
