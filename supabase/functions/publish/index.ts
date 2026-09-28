// Freeze the drafts into a publishes row and trigger the production deploy.
// With `revertOf`, copy an earlier publish's snapshot into a new row instead.
import { requireAdmin } from "../_shared/auth.ts";
import { service } from "../_shared/clients.ts";
import { cors, json } from "../_shared/cors.ts";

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
      if (failed) return json(req, { error: `read drafts: ${failed.message}` }, 500);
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
    if (error || !pub) return json(req, { error: "insert" }, 500);

    const hookUrl = Deno.env.get("VERCEL_DEPLOY_HOOK_PROD");
    if (!hookUrl) {
      await db.from("publishes").update({ status: "error", error: "VERCEL_DEPLOY_HOOK_PROD not set" }).eq("id", pub.id);
      return json(req, { error: "deploy hook not configured", id: pub.id }, 500);
    }
    const hook = await fetch(hookUrl, { method: "POST" });
    if (!hook.ok) {
      await db.from("publishes").update({ status: "error", error: `deploy hook ${hook.status}` }).eq("id", pub.id);
      return json(req, { error: "deploy hook failed", id: pub.id }, 502);
    }
    const { job } = (await hook.json().catch(() => ({}))) as { job?: { id?: string } };
    const jobId = job?.id ?? null;
    await db.from("publishes").update({ deployment_id: jobId }).eq("id", pub.id);
    return json(req, { id: pub.id, jobId });
  } catch (e) {
    return e instanceof Response ? e : json(req, { error: String(e) }, 500);
  }
}

if (import.meta.main) Deno.serve(handle);
