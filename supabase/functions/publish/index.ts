// Freeze the drafts into a publishes row and trigger the production deploy.
// With `revertOf`, copy an earlier publish's snapshot into a new row instead.
//
// The deploy is a *redeploy* of the latest production deployment through the
// Vercel REST API, not a deploy hook: this project is not git-connected, so no
// hook can exist for it. See _shared/vercel.ts — a publish puts new content
// live, code changes still need `vercel --prod`.
import { requireAdmin } from "../_shared/auth.ts";
import { service } from "../_shared/clients.ts";
import { cors, json } from "../_shared/cors.ts";
import { redeploy } from "../_shared/vercel.ts";

type Row<K extends string> = Record<K, unknown>;

export async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "method" }, 405);
  try {
    const { user } = await requireAdmin(req);
    const body = (await req.json().catch(() => ({}))) as { note?: unknown; revertOf?: unknown };
    const note = typeof body.note === "string" ? body.note.slice(0, 500) : null;
    const revertOf = typeof body.revertOf === "string" ? body.revertOf : null;
    const db = service();

    let snapshot: unknown;
    if (revertOf) {
      const { data } = await db.from("publishes").select("snapshot").eq("id", revertOf).maybeSingle();
      if (!data) return json(req, { error: "not found" }, 404);
      snapshot = data.snapshot;
    } else {
      const [c, k, s] = await Promise.all([
        db.from("content").select("key,value"),
        db.from("collections").select("name,items"),
        db.from("settings").select("key,value"),
      ]);
      const failed = c.error ?? k.error ?? s.error;
      if (failed) {
        console.error("publish: reading drafts failed", failed);
        return json(req, { error: "could not read drafts" }, 500);
      }
      snapshot = {
        content: Object.fromEntries((c.data ?? []).map((r: Row<"key" | "value">) => [r.key, r.value])),
        collections: Object.fromEntries((k.data ?? []).map((r: Row<"name" | "items">) => [r.name, r.items])),
        settings: Object.fromEntries((s.data ?? []).map((r: Row<"key" | "value">) => [r.key, r.value])),
      };
    }

    const { data: pub, error } = await db
      .from("publishes")
      .insert({ snapshot, note: note ?? (revertOf ? `revert of ${revertOf}` : null), created_by: user.id })
      .select("id")
      .single();
    if (error || !pub) {
      console.error("publish: insert failed", error);
      return json(req, { error: "could not save publish" }, 500);
    }

    // The snapshot row is already stored, so a failed deploy is recorded on it
    // rather than lost — the dashboard shows the error and offers a retry.
    const deploy = await redeploy("production");
    if (!deploy.ok) {
      console.error("publish: redeploy failed", deploy.error);
      await db.from("publishes").update({ status: "error", error: deploy.error }).eq("id", pub.id);
      return json(req, { error: "publish saved but deploy failed", id: pub.id }, deploy.status);
    }
    const jobId = deploy.value;
    await db.from("publishes").update({ deployment_id: jobId }).eq("id", pub.id);
    return json(req, { id: pub.id, jobId });
  } catch (e) {
    if (e instanceof Response) return e;
    console.error("publish: unexpected error", e);
    return json(req, { error: "publish failed" }, 500);
  }
}

if (import.meta.main) Deno.serve(handle);
