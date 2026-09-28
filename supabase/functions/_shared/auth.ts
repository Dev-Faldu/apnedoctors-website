import { asUser, service } from "./clients.ts";

export type AdminRole = "owner" | "editor";

/** Decode a JWT payload (base64url) without verifying it; null if malformed. */
export function decodeJwtPayload(jwt: string): Record<string, unknown> | null {
  const parts = jwt.split(".");
  if (parts.length !== 3 || !parts[1]) return null;
  try {
    const b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
    const bytes = Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Guard for admin-only functions. Throws a Response (401/403) on failure.
 * The JWT is verified by Auth (getUser); admin status comes from the `admins`
 * table read with the service role, never from a claim; and the session must
 * have passed MFA (`aal === "aal2"`).
 */
export async function requireAdmin(req: Request, role: AdminRole = "editor") {
  const jwt = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim();
  if (!jwt) throw new Response("unauthorised", { status: 401 });

  const payload = decodeJwtPayload(jwt);
  if (!payload) throw new Response("unauthorised", { status: 401 });

  const { data, error } = await asUser(jwt).auth.getUser();
  const user = data?.user;
  if (error || !user) throw new Response("unauthorised", { status: 401 });

  const { data: admin } = await service().from("admins").select("role").eq("user_id", user.id).maybeSingle();
  const adminRole = admin?.role as AdminRole | undefined;
  if (!adminRole || (role === "owner" && adminRole !== "owner")) {
    throw new Response("forbidden", { status: 403 });
  }

  if (payload.aal !== "aal2") throw new Response("mfa required", { status: 403 });

  return { user, role: adminRole };
}
