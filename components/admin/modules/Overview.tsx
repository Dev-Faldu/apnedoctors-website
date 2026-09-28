"use client";

/* Task 23 — the Overview module: four status tiles plus a compact activity
   feed. Every tile loads independently so a slow or failing check never
   blocks the others; each surfaces its own error inline rather than failing
   silently. Audit rows are untrusted data — rendered as text only. */

import { useCallback, useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Manifest } from "@/lib/content/types";
import rawManifest from "@/lib/content/manifest.json";
import {
  countNewEnquiries,
  getDrafts,
  latestPublished,
  listAudit,
  listPublishes,
  type AuditRow,
  type PublishRow,
} from "@/lib/admin/api";
import { diffSnapshots } from "@/lib/admin/diff";
import type { Route } from "@/lib/admin/router";
import { Badge, type BadgeTone, Card, EmptyState, Eyebrow, HAIRLINE, INK, Spinner } from "@/components/admin/ui";

/* manifest.json is a plain data file — resolveJsonModule widens its `type`
   field to `string`, so it needs a cast to the literal-typed Manifest
   diffSnapshots expects, exactly as Publish.tsx does. */
const manifest = rawManifest as Manifest;

const HEALTH_URL = "https://apnedoctors.in/";
const HEALTH_TIMEOUT_MS = 8000;

function errMessage(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

/* No date library, per the brief — matches Publish.tsx's own copy. */
function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return iso;
  const diffMs = Date.now() - then;
  if (diffMs < 0) return "just now";
  const seconds = Math.floor(diffMs / 1000);
  if (seconds < 45) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} ${days === 1 ? "day" : "days"} ago`;
  return new Date(iso).toLocaleDateString();
}

function absoluteTime(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString();
}

type Async<T> = { status: "loading" } | { status: "ready"; value: T } | { status: "error"; message: string };

const STATUS_TONE: Record<PublishRow["status"], BadgeTone> = { building: "live", ready: "vital", error: "alert" };

/* -------------------------------------------------------------- tile shell */

function Tile({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="block w-full text-left transition-opacity hover:opacity-90"
      style={{ borderRadius: "var(--radius-card)" }}
    >
      <Card className="flex h-full flex-col px-5 py-5">
        <p className="label" style={{ color: INK.fainter }}>
          {label}
        </p>
        <div className="mt-4">{children}</div>
      </Card>
    </button>
  );
}

function TileLoading() {
  return (
    <p className="mono text-[12px]" style={{ color: INK.faint }}>
      <Spinner /> Checking…
    </p>
  );
}

function TileError({ message }: { message: string }) {
  return (
    <p className="mono text-[12px]" style={{ color: "#e0964f" }}>
      {message}
    </p>
  );
}

function TileNumber({ n }: { n: number }) {
  return (
    <p className="text-[2rem] leading-none tracking-[-0.03em]" style={{ fontWeight: 300, color: INK.bright }}>
      {n}
    </p>
  );
}

/* ------------------------------------------------------------------- main */

export function Overview({ sb, go }: { sb: SupabaseClient; go: (r: Route) => void }) {
  const [pending, setPending] = useState<Async<number>>({ status: "loading" });
  const [enquiries, setEnquiries] = useState<Async<number>>({ status: "loading" });
  const [lastPublish, setLastPublish] = useState<Async<PublishRow | null>>({ status: "loading" });
  const [health, setHealth] = useState<Async<{ ok: boolean; ms: number }>>({ status: "loading" });
  const [audit, setAudit] = useState<AuditRow[] | null>(null);
  const [auditError, setAuditError] = useState<string | null>(null);

  const loadPending = useCallback(async () => {
    setPending({ status: "loading" });
    try {
      const [drafts, last] = await Promise.all([getDrafts(sb), latestPublished(sb)]);
      const changes = diffSnapshots(drafts, last?.snapshot ?? null, manifest);
      setPending({ status: "ready", value: changes.length });
    } catch (e) {
      setPending({ status: "error", message: errMessage(e) });
    }
  }, [sb]);

  const loadEnquiries = useCallback(async () => {
    setEnquiries({ status: "loading" });
    try {
      setEnquiries({ status: "ready", value: await countNewEnquiries(sb) });
    } catch (e) {
      setEnquiries({ status: "error", message: errMessage(e) });
    }
  }, [sb]);

  const loadLastPublish = useCallback(async () => {
    setLastPublish({ status: "loading" });
    try {
      const rows = await listPublishes(sb, 1);
      setLastPublish({ status: "ready", value: rows[0] ?? null });
    } catch (e) {
      setLastPublish({ status: "error", message: errMessage(e) });
    }
  }, [sb]);

  const loadHealth = useCallback(async () => {
    setHealth({ status: "loading" });
    const started = performance.now();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), HEALTH_TIMEOUT_MS);
    try {
      /* `no-cors` hides the status entirely (an opaque response), so this can
         only ever report reachability and timing — never a status code it
         cannot actually see. */
      await fetch(HEALTH_URL, { method: "HEAD", mode: "no-cors", signal: controller.signal });
      setHealth({ status: "ready", value: { ok: true, ms: Math.round(performance.now() - started) } });
    } catch {
      setHealth({ status: "ready", value: { ok: false, ms: Math.round(performance.now() - started) } });
    } finally {
      clearTimeout(timer);
    }
  }, []);

  const loadAudit = useCallback(async () => {
    try {
      setAudit(await listAudit(sb, { limit: 10 }));
      setAuditError(null);
    } catch (e) {
      setAuditError(errMessage(e));
    }
  }, [sb]);

  useEffect(() => {
    void loadPending();
    void loadEnquiries();
    void loadLastPublish();
    void loadHealth();
    void loadAudit();
  }, [loadPending, loadEnquiries, loadLastPublish, loadHealth, loadAudit]);

  return (
    <div className="py-4">
      <Eyebrow>OVERVIEW</Eyebrow>
      <h1 className="mt-5 text-[2rem] leading-none tracking-[-0.045em]" style={{ fontWeight: 300, color: INK.bright }}>
        The control room, at a glance.
      </h1>
      <p className="mt-4 max-w-[60ch] text-[15px] leading-relaxed" style={{ color: INK.dim }}>
        What is waiting to publish, what came in, what shipped last, and whether the live site is
        reachable right now.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Tile label="PENDING CHANGES" onClick={() => go({ module: "publish" })}>
          {pending.status === "loading" ? (
            <TileLoading />
          ) : pending.status === "error" ? (
            <TileError message={pending.message} />
          ) : (
            <TileNumber n={pending.value} />
          )}
        </Tile>

        <Tile label="NEW ENQUIRIES" onClick={() => go({ module: "inbox" })}>
          {enquiries.status === "loading" ? (
            <TileLoading />
          ) : enquiries.status === "error" ? (
            <TileError message={enquiries.message} />
          ) : (
            <TileNumber n={enquiries.value} />
          )}
        </Tile>

        <Tile label="LAST PUBLISH" onClick={() => go({ module: "publish" })}>
          {lastPublish.status === "loading" ? (
            <TileLoading />
          ) : lastPublish.status === "error" ? (
            <TileError message={lastPublish.message} />
          ) : lastPublish.value === null ? (
            <p className="text-[14px]" style={{ color: INK.faint }}>
              Nothing published yet.
            </p>
          ) : (
            <>
              <Badge tone={STATUS_TONE[lastPublish.value.status]}>{lastPublish.value.status}</Badge>
              <p className="mono mt-2 text-[12px]" style={{ color: INK.faint }}>
                <span title={absoluteTime(lastPublish.value.created_at)}>
                  {relativeTime(lastPublish.value.created_at)}
                </span>
              </p>
            </>
          )}
        </Tile>

        <Tile label="SITE HEALTH" onClick={() => go({ module: "publish" })}>
          {health.status === "loading" ? (
            <TileLoading />
          ) : health.status === "error" ? (
            <TileError message={health.message} />
          ) : health.value.ok ? (
            <p className="mono text-[13px]" style={{ color: "#4fbfa2" }}>
              Reachable in {health.value.ms} ms
            </p>
          ) : (
            <p className="mono text-[13px]" style={{ color: "#e0964f" }}>
              Could not reach apnedoctors.in
            </p>
          )}
        </Tile>
      </div>

      <Card className="mt-6 px-6 py-6">
        <p className="label" style={{ color: INK.fainter }}>
          RECENT ACTIVITY
        </p>
        <div className="mt-5">
          {auditError ? (
            <p className="mono flex flex-wrap items-center gap-3 text-[12px]" style={{ color: "#e0964f" }}>
              <span>{auditError}</span>
              <button type="button" onClick={() => void loadAudit()} className="underline-offset-2 hover:underline">
                Retry
              </button>
            </p>
          ) : audit === null ? (
            <p className="mono text-[12px]" style={{ color: INK.faint }}>
              <Spinner /> Loading…
            </p>
          ) : audit.length === 0 ? (
            <EmptyState title="Nothing recorded yet." />
          ) : (
            <ul>
              {audit.map((r) => (
                <li
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-[13px]"
                  style={{ borderBottom: `1px solid ${HAIRLINE}` }}
                >
                  <span className="min-w-0 truncate" style={{ color: INK.soft }}>
                    <span className="mono" style={{ color: INK.dim }}>
                      {r.actor ?? "system"}
                    </span>{" "}
                    · {r.table} · {r.row_key}
                  </span>
                  <span className="mono shrink-0 text-[11px]" style={{ color: INK.faint }}>
                    <span title={absoluteTime(r.at)}>{relativeTime(r.at)}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Card>
    </div>
  );
}
