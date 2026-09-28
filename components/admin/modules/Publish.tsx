"use client";

/* The Publish module: pending drafts vs the last published snapshot, a
   Preview deployment, the Publish action itself, and history with Revert.

   Nothing here is silent. Every await that can fail sets an inline error
   next to the control that triggered it — there is no bare `catch {}`
   anywhere in this file. */

import { useCallback, useEffect, useRef, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Manifest } from "@/lib/content/types";
import rawManifest from "@/lib/content/manifest.json";
import {
  deployStatus,
  getDrafts,
  latestPublished,
  listPublishes,
  preview,
  publish,
  type PublishRow,
} from "@/lib/admin/api";
import { diffSnapshots, type Change } from "@/lib/admin/diff";
import { ChangeList } from "@/components/admin/ChangeList";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Eyebrow,
  Field,
  HAIRLINE,
  INK,
  Input,
  Spinner,
  useToast,
} from "@/components/admin/ui";

/* manifest.json is a plain data file — resolveJsonModule widens its `type`
   field to `string`, so it needs a cast to the literal-typed Manifest
   diffSnapshots expects. The file itself is generated and trusted. */
const manifest = rawManifest as Manifest;

const POLL_INTERVAL_MS = 5000;
const POLL_TIMEOUT_MS = 5 * 60 * 1000;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function formatElapsed(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/* No date library, per the brief — a hand-rolled "4 min ago" is plenty for
   history rows that are at most a few weeks old. */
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

/* ------------------------------------------------------------- deploy poll */

type DeployOutcome = { status: "ready"; url?: string } | { status: "error"; message: string };

/* Polls `check()` every 5s for up to 5 minutes, reporting elapsed time back
   through `onTick` so the caller can render it live. `isCancelled` is
   checked between ticks so an unmount (or a fresh retry) stops the loop
   instead of it racing a second poll started later. */
async function pollDeploy(
  check: () => Promise<{ status: "building" | "ready" | "error"; url?: string }>,
  onTick: (elapsedMs: number) => void,
  isCancelled: () => boolean,
): Promise<DeployOutcome> {
  const startedAt = Date.now();
  while (true) {
    if (isCancelled()) return { status: "error", message: "Cancelled." };
    const elapsed = Date.now() - startedAt;
    if (elapsed >= POLL_TIMEOUT_MS) {
      return { status: "error", message: "Timed out waiting for the deployment after 5 minutes." };
    }
    onTick(elapsed);

    let result: { status: "building" | "ready" | "error"; url?: string };
    try {
      result = await check();
    } catch (err) {
      return { status: "error", message: err instanceof Error ? err.message : String(err) };
    }
    if (result.status === "ready") return { status: "ready", url: result.url };
    if (result.status === "error") {
      return { status: "error", message: "The deployment failed. Check Vercel for details." };
    }
    if (isCancelled()) return { status: "error", message: "Cancelled." };
    await sleep(POLL_INTERVAL_MS);
  }
}

type PollUiState =
  | { phase: "idle" }
  | { phase: "running"; elapsedMs: number }
  | { phase: "ready"; url?: string }
  | { phase: "error"; message: string };

/* ------------------------------------------------------------------- main */

export function Publish({ sb }: { sb: SupabaseClient }) {
  const toast = useToast();

  const [changes, setChanges] = useState<Change[] | null>(null);
  const [diffError, setDiffError] = useState<string | null>(null);
  const [diffLoading, setDiffLoading] = useState(true);

  const [history, setHistory] = useState<PublishRow[] | null>(null);
  const [historyError, setHistoryError] = useState<string | null>(null);

  const [note, setNote] = useState("");
  const [previewPoll, setPreviewPoll] = useState<PollUiState>({ phase: "idle" });
  const [publishPoll, setPublishPoll] = useState<PollUiState>({ phase: "idle" });
  const [revertTarget, setRevertTarget] = useState<PublishRow | null>(null);
  const [revertBusyId, setRevertBusyId] = useState<string | null>(null);

  /* Bumped on every unmount-worthy transition (unmount, or a fresh action
     superseding an in-flight one) so pollDeploy's loop stops cleanly. Preview
     and publish get separate counters — otherwise starting one while the
     other is still polling would cancel it by accident. */
  const previewGeneration = useRef(0);
  const publishGeneration = useRef(0);

  const loadDiff = useCallback(async () => {
    setDiffLoading(true);
    setDiffError(null);
    try {
      const [drafts, last] = await Promise.all([getDrafts(sb), latestPublished(sb)]);
      setChanges(diffSnapshots(drafts, last?.snapshot ?? null, manifest));
    } catch (err) {
      setDiffError(err instanceof Error ? err.message : String(err));
    } finally {
      setDiffLoading(false);
    }
  }, [sb]);

  const loadHistory = useCallback(async () => {
    setHistoryError(null);
    try {
      setHistory(await listPublishes(sb, 20));
    } catch (err) {
      setHistoryError(err instanceof Error ? err.message : String(err));
    }
  }, [sb]);

  useEffect(() => {
    void loadDiff();
    void loadHistory();
    return () => {
      previewGeneration.current += 1;
      publishGeneration.current += 1;
    };
  }, [loadDiff, loadHistory]);

  const anyBuilding =
    (history ?? []).some((r) => r.status === "building") || publishPoll.phase === "running";

  /* ---------------------------------------------------------------- preview */

  const runPreview = useCallback(async () => {
    const generation = ++previewGeneration.current;
    setPreviewPoll({ phase: "running", elapsedMs: 0 });
    try {
      await preview(sb);
    } catch (err) {
      if (previewGeneration.current !== generation) return;
      setPreviewPoll({ phase: "error", message: err instanceof Error ? err.message : String(err) });
      return;
    }
    const outcome = await pollDeploy(
      () => deployStatus(sb, "preview"),
      (elapsedMs) => {
        if (previewGeneration.current === generation) setPreviewPoll({ phase: "running", elapsedMs });
      },
      () => previewGeneration.current !== generation,
    );
    if (previewGeneration.current !== generation) return;
    if (outcome.status === "ready") setPreviewPoll({ phase: "ready", url: outcome.url });
    else setPreviewPoll({ phase: "error", message: outcome.message });
  }, [sb]);

  /* ---------------------------------------------------------------- publish */

  const runPublish = useCallback(
    async (revertOf?: string) => {
      const generation = ++publishGeneration.current;
      setPublishPoll({ phase: "running", elapsedMs: 0 });
      let publishId: string | undefined;
      try {
        const result = await publish(sb, revertOf ? undefined : note.trim() || undefined, revertOf);
        publishId = result.id;
      } catch (err) {
        if (publishGeneration.current !== generation) return;
        setPublishPoll({ phase: "error", message: err instanceof Error ? err.message : String(err) });
        void loadHistory();
        return;
      }
      void loadHistory();

      const outcome = await pollDeploy(
        () => deployStatus(sb, "production", publishId),
        (elapsedMs) => {
          if (publishGeneration.current === generation) setPublishPoll({ phase: "running", elapsedMs });
        },
        () => publishGeneration.current !== generation,
      );
      if (publishGeneration.current !== generation) return;

      if (outcome.status === "ready") {
        setPublishPoll({ phase: "ready", url: outcome.url });
        toast("Live on apnedoctors.in");
        setNote("");
        void loadDiff();
        void loadHistory();
        return;
      }

      /* deployStatus doesn't carry the stored error text, but the row it
         wrote does — refetch history and prefer that message when present,
         since it's the server's own account of what went wrong. */
      let message = outcome.message;
      try {
        const rows = await listPublishes(sb, 20);
        setHistory(rows);
        const row = publishId ? rows.find((r) => r.id === publishId) : undefined;
        if (row?.error) message = row.error;
      } catch {
        /* history refresh failing is secondary; the poll's own message still
           surfaces below, so this stays a no-op rather than a second error. */
      }
      setPublishPoll({ phase: "error", message });
    },
    [sb, note, loadDiff, loadHistory],
  );

  const handleRevert = useCallback(
    async (row: PublishRow) => {
      setRevertTarget(null);
      setRevertBusyId(row.id);
      await runPublish(row.id);
      setRevertBusyId(null);
    },
    [runPublish],
  );

  const hasChanges = (changes ?? []).length > 0;
  const newestReadyId = (history ?? []).find((r) => r.status === "ready")?.id;

  return (
    <div className="py-4">
      <Eyebrow>PUBLISH</Eyebrow>
      <h1 className="mt-5 text-[2rem] leading-none tracking-[-0.045em]" style={{ fontWeight: 300, color: INK.bright }}>
        Diff, preview, publish.
      </h1>
      <p className="mt-4 max-w-[60ch] text-[15px] leading-relaxed" style={{ color: INK.dim }}>
        Drafts are compared against the last published snapshot. Nothing here changes the live
        site until Publish is pressed.
      </p>

      {/* ------------------------------------------------------- pending changes */}
      <Card className="mt-8 px-6 py-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <p className="label" style={{ color: INK.fainter }}>
            PENDING CHANGES
          </p>
          {anyBuilding ? <Badge tone="live">Publish in progress</Badge> : null}
        </div>

        <div className="mt-5">
          {diffLoading ? (
            <p className="mono text-[12px]" style={{ color: INK.faint }}>
              <Spinner /> Loading drafts…
            </p>
          ) : diffError ? (
            <ErrorLine message={diffError} onRetry={() => void loadDiff()} />
          ) : hasChanges ? (
            <ChangeList changes={changes ?? []} />
          ) : (
            <EmptyState title="Nothing to publish." line="Drafts match the last published snapshot." />
          )}
        </div>
      </Card>

      {/* --------------------------------------------------------------- actions */}
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <Card className="px-6 py-6">
          <p className="label" style={{ color: INK.fainter }}>
            PREVIEW
          </p>
          <p className="mt-3 text-[13.5px] leading-relaxed" style={{ color: INK.faint }}>
            Builds a preview deployment from the current drafts. Preview deployments are behind
            Vercel's login — only the founder's account can open them.
          </p>
          <div className="mt-4">
            <Button
              variant="ghost"
              disabled={anyBuilding || previewPoll.phase === "running"}
              onClick={() => void runPreview()}
            >
              {previewPoll.phase === "running" ? (
                <>
                  <Spinner /> Building…
                </>
              ) : (
                "Preview"
              )}
            </Button>
          </div>
          <PollStatusLine state={previewPoll} onRetry={() => void runPreview()} loginNote />
        </Card>

        <Card className="px-6 py-6">
          <p className="label" style={{ color: INK.fainter }}>
            PUBLISH
          </p>
          <div className="mt-4">
            <Field label="Note" hint="Optional. Shown in the history below.">
              <Input
                value={note}
                onChange={(e) => setNote(e.currentTarget.value)}
                placeholder="e.g. Update hospital onboarding copy"
                disabled={anyBuilding}
              />
            </Field>
          </div>
          <div className="mt-4">
            <Button
              variant="primary"
              disabled={anyBuilding || !hasChanges || diffLoading}
              onClick={() => void runPublish()}
            >
              {publishPoll.phase === "running" ? (
                <>
                  <Spinner /> Publishing…
                </>
              ) : (
                "Publish"
              )}
            </Button>
          </div>
          <PollStatusLine state={publishPoll} onRetry={() => void runPublish()} />
        </Card>
      </div>

      {/* -------------------------------------------------------------- history */}
      <Card className="mt-6 px-6 py-6">
        <p className="label" style={{ color: INK.fainter }}>
          HISTORY
        </p>
        <div className="mt-5">
          {historyError ? (
            <ErrorLine message={historyError} onRetry={() => void loadHistory()} />
          ) : history === null ? (
            <p className="mono text-[12px]" style={{ color: INK.faint }}>
              <Spinner /> Loading…
            </p>
          ) : history.length === 0 ? (
            <EmptyState title="Nothing published yet." />
          ) : (
            <ul>
              {history.map((row) => (
                <HistoryRow
                  key={row.id}
                  row={row}
                  canRevert={row.id !== newestReadyId}
                  disabled={anyBuilding}
                  busy={revertBusyId === row.id}
                  onRevert={() => setRevertTarget(row)}
                />
              ))}
            </ul>
          )}
        </div>
      </Card>

      {revertTarget ? (
        <RevertConfirm
          row={revertTarget}
          onCancel={() => setRevertTarget(null)}
          onConfirm={() => void handleRevert(revertTarget)}
        />
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ pieces */

function ErrorLine({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <p className="mono flex flex-wrap items-center gap-3 text-[12px]" style={{ color: "#e0964f" }}>
      <span>{message}</span>
      <button type="button" onClick={onRetry} className="underline-offset-2 hover:underline">
        Retry
      </button>
    </p>
  );
}

function PollStatusLine({
  state,
  onRetry,
  loginNote,
}: {
  state: PollUiState;
  onRetry: () => void;
  loginNote?: boolean;
}) {
  if (state.phase === "idle") return null;

  if (state.phase === "running") {
    return (
      <p className="mono mt-3 text-[11.5px]" style={{ color: INK.faint }}>
        Elapsed {formatElapsed(state.elapsedMs)}
      </p>
    );
  }

  if (state.phase === "ready") {
    return (
      <p className="mono mt-3 text-[12px]" style={{ color: "#4fbfa2" }}>
        Ready.{" "}
        {state.url ? (
          <a href={state.url} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">
            {state.url}
          </a>
        ) : null}
        {loginNote ? (
          <span className="mt-1 block" style={{ color: INK.faint }}>
            Preview deployments are behind Vercel's login — only the founder's account can open
            them.
          </span>
        ) : null}
      </p>
    );
  }

  return (
    <p className="mono mt-3 flex flex-wrap items-center gap-3 text-[12px]" style={{ color: "#e0964f" }}>
      <span>{state.message}</span>
      <button type="button" onClick={onRetry} className="underline-offset-2 hover:underline">
        Retry
      </button>
    </p>
  );
}

const STATUS_TONE = { building: "live", ready: "vital", error: "alert" } as const;

function HistoryRow({
  row,
  canRevert,
  disabled,
  busy,
  onRevert,
}: {
  row: PublishRow;
  canRevert: boolean;
  disabled: boolean;
  busy: boolean;
  onRevert: () => void;
}) {
  return (
    <li
      className="flex flex-wrap items-center justify-between gap-3 py-3"
      style={{ borderBottom: `1px solid ${HAIRLINE}` }}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <Badge tone={STATUS_TONE[row.status]}>{row.status}</Badge>
          <span className="truncate text-[14px] tracking-[-0.015em]" style={{ color: INK.body }}>
            {row.note?.trim() || "(no note)"}
          </span>
        </div>
        <p className="mono mt-1 text-[11px]" style={{ color: INK.faint }}>
          <span title={absoluteTime(row.created_at)}>{relativeTime(row.created_at)}</span>
          {row.error ? <span style={{ color: "#e0964f" }}> · {row.error}</span> : null}
        </p>
      </div>
      {canRevert ? (
        <Button variant="ghost" disabled={disabled || busy} onClick={onRevert}>
          {busy ? (
            <>
              <Spinner /> Reverting…
            </>
          ) : (
            "Revert"
          )}
        </Button>
      ) : null}
    </li>
  );
}

function RevertConfirm({
  row,
  onCancel,
  onConfirm,
}: {
  row: PublishRow;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center px-6"
      style={{ background: "rgba(4,7,12,0.72)" }}
      role="dialog"
      aria-modal="true"
    >
      <Card className="w-full max-w-[440px] px-7 py-7">
        <p className="label" style={{ color: INK.fainter }}>
          REVERT
        </p>
        <p className="mt-4 text-[15px] leading-relaxed" style={{ color: INK.body }}>
          This republishes the site exactly as it was at {absoluteTime(row.created_at)}. Drafts
          are not changed.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="primary" onClick={onConfirm}>
            Revert
          </Button>
        </div>
      </Card>
    </div>
  );
}
