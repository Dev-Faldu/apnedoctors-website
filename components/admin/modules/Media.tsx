"use client";

/* Task 19 — the Media module: an upload surface plus the library grid.

   Delete is guarded: before calling deleteMedia we search every draft value
   (content, collections, settings) and the last published snapshot for the
   file's URL as a JSON substring. A hit refuses the delete and names where
   the URL still lives; a miss asks for confirmation first. Nothing here
   fails silently — every branch ends in a toast or an inline message. */

import { useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { deleteMedia, getDrafts, latestPublished, listMedia, type MediaRow } from "@/lib/admin/api";
import { Button, Card, EmptyState, Eyebrow, HAIRLINE, INK, Spinner, useToast } from "../ui";
import { MediaGrid, MediaUploader } from "../MediaGrid";

function errMessage(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

function containsUrl(value: unknown, url: string): boolean {
  try {
    return JSON.stringify(value).includes(url);
  } catch {
    return false;
  }
}

/* Names every place the URL still shows up — as many locations as apply, not
   just the first, so a refusal message is complete on the first try. */
async function findUsage(sb: SupabaseClient, url: string): Promise<string | null> {
  const locations: string[] = [];
  const drafts = await getDrafts(sb);

  for (const [key, value] of Object.entries(drafts.content)) {
    if (containsUrl(value, url)) locations.push(`content field "${key}"`);
  }
  for (const [name, items] of Object.entries(drafts.collections)) {
    if (containsUrl(items, url)) locations.push(`the "${name}" collection`);
  }
  for (const [key, value] of Object.entries(drafts.settings)) {
    if (containsUrl(value, url)) locations.push(`setting "${key}"`);
  }

  const published = await latestPublished(sb);
  if (published && containsUrl(published.snapshot, url)) {
    locations.push("the last published snapshot");
  }

  return locations.length ? locations.join(", ") : null;
}

export function Media({ sb }: { sb: SupabaseClient }) {
  const toast = useToast();
  const [items, setItems] = useState<MediaRow[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<MediaRow | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function load() {
    try {
      setItems(await listMedia(sb));
      setLoadError(null);
    } catch (e) {
      setLoadError(errMessage(e));
    }
  }

  function handleUploaded(row: MediaRow) {
    setItems((prev) => (prev ? [row, ...prev] : [row]));
    toast(`Uploaded "${row.path.split("/").pop()}".`);
  }

  async function handleDeleteRequest(item: MediaRow) {
    setCheckingId(item.id);
    try {
      const usage = await findUsage(sb, item.url);
      if (usage) {
        toast(`Can't delete — still used in ${usage}.`, "error");
        return;
      }
      setConfirmTarget(item);
    } catch (e) {
      toast(errMessage(e), "error");
    } finally {
      setCheckingId(null);
    }
  }

  async function confirmDelete() {
    if (!confirmTarget) return;
    const target = confirmTarget;
    setDeletingId(target.id);
    try {
      await deleteMedia(sb, target.id);
      setItems((prev) => prev?.filter((m) => m.id !== target.id) ?? prev);
      toast("Deleted.");
      setConfirmTarget(null);
    } catch (e) {
      toast(errMessage(e), "error");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="py-4">
      <Eyebrow>{`MEDIA${items ? ` · ${items.length} FILE${items.length === 1 ? "" : "S"}` : ""}`}</Eyebrow>
      <h1 className="mt-5 text-[2rem] leading-none tracking-[-0.045em]" style={{ fontWeight: 300, color: INK.bright }}>
        Media library.
      </h1>
      <p className="mt-4 max-w-[60ch] text-[15px] leading-relaxed" style={{ color: INK.dim }}>
        Every image used across the site lives here. Upload it once, then copy its URL into any
        field — or pick it straight from a field's own picker without leaving that field.
      </p>

      <Card className="mt-8 p-5">
        <MediaUploader sb={sb} onUploaded={handleUploaded} toast={toast} />
      </Card>

      {loadError ? (
        <p className="mono mt-6 text-[12px]" style={{ color: "#e0964f" }}>
          {loadError}
        </p>
      ) : null}

      <div className="mt-8">
        {items === null ? (
          <div className="flex items-center gap-3 py-10" style={{ color: INK.faint }}>
            <Spinner /> Loading media…
          </div>
        ) : items.length === 0 ? (
          <EmptyState title="No media yet." line="Drag an image into the drop zone above to add the first one." />
        ) : (
          <MediaGrid items={items} toast={toast} onDelete={handleDeleteRequest} busyId={checkingId ?? deletingId} />
        )}
      </div>

      {confirmTarget ? (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center px-4"
          style={{ background: "rgba(4,7,12,0.72)" }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && deletingId !== confirmTarget.id) setConfirmTarget(null);
          }}
        >
          <Card className="w-full max-w-[420px] p-6">
            <Eyebrow>CONFIRM DELETE</Eyebrow>
            <p className="mt-4 text-[15px] leading-relaxed" style={{ color: INK.body }}>
              Delete <span className="mono">{confirmTarget.path.split("/").pop()}</span>? This removes the
              file from storage and cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="ghost" disabled={deletingId === confirmTarget.id} onClick={() => setConfirmTarget(null)}>
                Cancel
              </Button>
              <Button variant="danger" disabled={deletingId === confirmTarget.id} onClick={() => void confirmDelete()}>
                {deletingId === confirmTarget.id ? <Spinner size={12} /> : "Delete"}
              </Button>
            </div>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
