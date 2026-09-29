import type { SupabaseClient } from "@supabase/supabase-js";
import { FUNCTIONS_URL } from "@/lib/supabase/browser";
import type { Snapshot } from "@/lib/content/types";

/* Every function here takes the caller's SupabaseClient (so RLS applies as
   that user) and never swallows a failure: a Postgres/storage error or a
   non-2xx Edge Function response is always thrown as an `Error` carrying the
   server's own message text, so callers can surface it inline. */

export type PublishRow = {
  id: string;
  note: string | null;
  status: "building" | "ready" | "error";
  error: string | null;
  deployment_id: string | null;
  created_by: string | null;
  created_at: string;
};

export type EnquiryStatus = "new" | "replied" | "archived";
export type EnquirySource = "contact" | "hospital-onboarding" | "doctor-join" | "careers";
export type EnquiryRow = {
  id: string;
  source: EnquirySource;
  fields: Record<string, string>;
  status: EnquiryStatus;
  notes: string;
  created_at: string;
};

export type MediaRow = {
  id: string;
  path: string;
  url: string;
  alt: string;
  width: number | null;
  height: number | null;
  bytes: number | null;
  created_at: string;
};

export type AdminRow = {
  user_id: string;
  email: string;
  role: "owner" | "editor";
  created_at: string;
};

export type AuditRow = {
  id: number;
  actor: string | null;
  table: string;
  row_key: string;
  before: unknown;
  after: unknown;
  at: string;
};

/* ---- Edge Function plumbing ---- */

async function callFunction<T>(sb: SupabaseClient, path: string, init: RequestInit = {}): Promise<T> {
  const {
    data: { session },
  } = await sb.auth.getSession();
  const headers: Record<string, string> = { ...(init.headers as Record<string, string> | undefined) };
  if (session?.access_token) headers.Authorization = `Bearer ${session.access_token}`;

  const base = FUNCTIONS_URL.replace(/\/$/, "");
  const res = await fetch(`${base}/${path}`, { ...init, headers });
  if (!res.ok) throw new Error(await extractErrorMessage(res));
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

async function extractErrorMessage(res: Response): Promise<string> {
  const text = await res.text().catch(() => "");
  if (!text) return `${res.status} ${res.statusText}`;
  try {
    const parsed = JSON.parse(text) as { error?: unknown; detail?: unknown };
    if (typeof parsed?.detail === "string") return parsed.detail;
    if (typeof parsed?.error === "string") return parsed.error;
  } catch {
    // not JSON — the auth guard throws plain-text Responses ("unauthorised", "forbidden", ...)
  }
  return text;
}

function throwIfError(error: { message: string } | null): void {
  if (error) throw new Error(error.message);
}

/* ---- Content / collections / settings drafts ---- */

export async function getDrafts(sb: SupabaseClient): Promise<Snapshot> {
  const [c, k, s] = await Promise.all([
    sb.from("content").select("key,value"),
    sb.from("collections").select("name,items"),
    sb.from("settings").select("key,value"),
  ]);
  throwIfError(c.error);
  throwIfError(k.error);
  throwIfError(s.error);
  return {
    content: Object.fromEntries((c.data ?? []).map((r: { key: string; value: unknown }) => [r.key, r.value])),
    collections: Object.fromEntries((k.data ?? []).map((r: { name: string; items: unknown[] }) => [r.name, r.items])),
    settings: Object.fromEntries((s.data ?? []).map((r: { key: string; value: unknown }) => [r.key, r.value])),
  };
}

export async function setContent(sb: SupabaseClient, key: string, value: string | boolean | null): Promise<void> {
  if (value === null) {
    const { error } = await sb.from("content").delete().eq("key", key);
    throwIfError(error);
    return;
  }
  const { error } = await sb.from("content").upsert({ key, value });
  throwIfError(error);
}

export async function setCollection(sb: SupabaseClient, name: string, items: unknown[]): Promise<void> {
  const { error } = await sb.from("collections").upsert({ name, items });
  throwIfError(error);
}

export async function resetCollection(sb: SupabaseClient, name: string): Promise<void> {
  const { error } = await sb.from("collections").delete().eq("name", name);
  throwIfError(error);
}

export async function setSetting(sb: SupabaseClient, key: string, value: unknown | null): Promise<void> {
  if (value === null) {
    const { error } = await sb.from("settings").delete().eq("key", key);
    throwIfError(error);
    return;
  }
  const { error } = await sb.from("settings").upsert({ key, value });
  throwIfError(error);
}

/* ---- Publishing ---- */

export async function listPublishes(sb: SupabaseClient, limit = 20): Promise<PublishRow[]> {
  const { data, error } = await sb
    .from("publishes")
    .select("id,note,status,error,deployment_id,created_by,created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  throwIfError(error);
  return (data ?? []) as PublishRow[];
}

export async function latestPublished(sb: SupabaseClient): Promise<{ id: string; snapshot: Snapshot; created_at: string } | null> {
  const { data, error } = await sb
    .from("publishes")
    .select("id,snapshot,created_at")
    .eq("status", "ready")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  throwIfError(error);
  if (!data) return null;
  return { id: data.id, snapshot: data.snapshot as Snapshot, created_at: data.created_at };
}

export async function publish(sb: SupabaseClient, note?: string, revertOf?: string): Promise<{ id: string; jobId: string | null }> {
  return callFunction(sb, "publish", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ note, revertOf }),
  });
}

export async function preview(sb: SupabaseClient): Promise<{ jobId: string | null }> {
  return callFunction(sb, "preview", { method: "POST" });
}

export async function deployStatus(
  sb: SupabaseClient,
  target: "production" | "preview",
  publishId?: string,
): Promise<{ status: "building" | "ready" | "error"; url?: string; createdAt?: number }> {
  const params = new URLSearchParams({ target });
  if (publishId) params.set("publishId", publishId);
  return callFunction(sb, `deploy-status?${params.toString()}`, { method: "GET" });
}

export async function invite(sb: SupabaseClient, email: string): Promise<void> {
  await callFunction(sb, "invite", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email }),
  });
}

/* ---- Enquiries ---- */

export async function listEnquiries(
  sb: SupabaseClient,
  filter?: { status?: EnquiryStatus; source?: EnquirySource },
): Promise<EnquiryRow[]> {
  let query = sb.from("enquiries").select("*").order("created_at", { ascending: false });
  if (filter?.status) query = query.eq("status", filter.status);
  if (filter?.source) query = query.eq("source", filter.source);
  const { data, error } = await query;
  throwIfError(error);
  return (data ?? []) as EnquiryRow[];
}

export async function updateEnquiry(sb: SupabaseClient, id: string, patch: { status?: EnquiryStatus; notes?: string }): Promise<void> {
  const { error } = await sb.from("enquiries").update(patch).eq("id", id);
  throwIfError(error);
}

export async function countNewEnquiries(sb: SupabaseClient): Promise<number> {
  const { count, error } = await sb.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "new");
  throwIfError(error);
  return count ?? 0;
}

/* ---- Media ---- */

export async function listMedia(sb: SupabaseClient): Promise<MediaRow[]> {
  const { data, error } = await sb.from("media").select("*").order("created_at", { ascending: false });
  throwIfError(error);
  return (data ?? []) as MediaRow[];
}

function slugify(filename: string): string {
  const base = filename.replace(/\.[^./]+$/, "");
  const slug = base.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return slug || "file";
}

function extOf(filename: string): string {
  const m = /\.([a-zA-Z0-9]+)$/.exec(filename);
  return m ? m[1].toLowerCase() : "bin";
}

function randomHex(bytes = 3): string {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function uploadMedia(sb: SupabaseClient, file: File, alt: string): Promise<MediaRow> {
  const now = new Date();
  const yyyy = String(now.getFullYear());
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const path = `${yyyy}/${mm}/${slugify(file.name)}-${randomHex()}.${extOf(file.name)}`;

  let width: number | null = null;
  let height: number | null = null;
  try {
    const bitmap = await createImageBitmap(file);
    width = bitmap.width;
    height = bitmap.height;
    bitmap.close();
  } catch {
    // a file the browser cannot decode as a bitmap — no dimensions to record
    width = null;
    height = null;
  }

  const { error: uploadError } = await sb.storage.from("media").upload(path, file, { contentType: file.type || undefined });
  throwIfError(uploadError);

  const { data: publicUrlData } = sb.storage.from("media").getPublicUrl(path);
  const url = publicUrlData.publicUrl;

  const { data, error } = await sb
    .from("media")
    .insert({ path, url, alt, width, height, bytes: file.size })
    .select("*")
    .single();
  throwIfError(error);
  return data as MediaRow;
}

export async function deleteMedia(sb: SupabaseClient, id: string): Promise<void> {
  const { data, error } = await sb.from("media").select("path").eq("id", id).maybeSingle();
  throwIfError(error);
  if (data?.path) {
    const { error: storageError } = await sb.storage.from("media").remove([data.path]);
    throwIfError(storageError);
  }
  const { error: deleteError } = await sb.from("media").delete().eq("id", id);
  throwIfError(deleteError);
}

/* ---- Admins ---- */

export async function listAdmins(sb: SupabaseClient): Promise<AdminRow[]> {
  const { data, error } = await sb.from("admins").select("user_id,email,role,created_at").order("created_at", { ascending: true });
  throwIfError(error);
  return (data ?? []) as AdminRow[];
}

export async function removeAdmin(sb: SupabaseClient, userId: string): Promise<void> {
  const { error } = await sb.from("admins").delete().eq("user_id", userId);
  throwIfError(error);
}

/* ---- Audit ---- */

export async function listAudit(sb: SupabaseClient, filter?: { actor?: string; table?: string; limit?: number }): Promise<AuditRow[]> {
  let query = sb
    .from("audit")
    .select("*")
    .order("at", { ascending: false })
    .limit(filter?.limit ?? 100);
  if (filter?.actor) query = query.eq("actor", filter.actor);
  if (filter?.table) query = query.eq("table", filter.table);
  const { data, error } = await query;
  throwIfError(error);
  return (data ?? []) as AuditRow[];
}
