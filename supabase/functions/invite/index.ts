// Owner-only: invite an editor by email and grant them the editor role.
import { requireAdmin } from "../_shared/auth.ts";
import { service } from "../_shared/clients.ts";
import { cors, json } from "../_shared/cors.ts";

const SITE = (Deno.env.get("SITE_URL") ?? "https://apnedoctors.in").replace(/\/$/, "");
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "method" }, 405);
  try {
    const { user: caller } = await requireAdmin(req, "owner");
    const body = (await req.json().catch(() => ({}))) as { email?: unknown };
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!EMAIL.test(email) || email.length > 254) return json(req, { error: "invalid email" }, 400);

    // inviteUserByEmail needs the service role (auth admin API).
    const db = service();
    const { data, error } = await db.auth.admin.inviteUserByEmail(email, { redirectTo: `${SITE}/admin/` });
    if (error || !data?.user) {
      console.error("invite: inviteUserByEmail failed", error);
      return json(req, { error: "invite failed" }, 400);
    }

    const { error: grantError } = await db.from("admins").insert({
      user_id: data.user.id,
      email: data.user.email ?? email,
      role: "editor",
      invited_by: caller.id,
    });
    if (grantError) {
      console.error("invite: admins insert failed", grantError);
      return json(req, {
        error: "invited but not granted",
        detail: `${email} was invited but could not be granted admin access; retry the grant from Settings.`,
        userId: data.user.id,
      }, 500);
    }
    return json(req, { ok: true });
  } catch (e) {
    if (e instanceof Response) return e;
    console.error("invite: unexpected error", e);
    return json(req, { error: "invite failed" }, 500);
  }
}

if (import.meta.main) Deno.serve(handle);
