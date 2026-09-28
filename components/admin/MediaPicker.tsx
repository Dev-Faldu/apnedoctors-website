"use client";

/* A modal an image field opens to pick an existing file, or add a new one
   without leaving the field it's editing. Reuses MediaGrid for browsing and
   MediaUploader (compact) for the inline add.

   No portal: it renders inline with a fixed backdrop and a high z-index —
   nothing else in the admin app renders above it, so that's enough. Escape
   closes, the backdrop click closes, and Tab is trapped inside the dialog
   while it's open. */

import { useEffect, useRef, useState } from "react";
import { getSupabase } from "@/lib/supabase/browser";
import { listMedia, type MediaRow } from "@/lib/admin/api";
import { Card, Eyebrow, HAIRLINE, INK, Spinner, useToast } from "./ui";
import { MediaGrid, MediaUploader } from "./MediaGrid";

const FOCUSABLE_SELECTOR = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export function MediaPicker({
  open,
  onClose,
  onPick,
}: {
  open: boolean;
  onClose: () => void;
  onPick: (url: string) => void;
}) {
  const toast = useToast();
  const sb = getSupabase();
  const [items, setItems] = useState<MediaRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open || !sb) return;
    let cancelled = false;
    setItems(null);
    setError(null);
    void listMedia(sb)
      .then((rows) => {
        if (!cancelled) setItems(rows);
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e));
      });
    return () => {
      cancelled = true;
    };
  }, [open, sb]);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const root = dialogRef.current;
      if (!root) return;
      const focusables = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (el) => !el.hasAttribute("disabled"),
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  function handleUploaded(row: MediaRow) {
    setItems((prev) => (prev ? [row, ...prev] : [row]));
  }

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center px-4 py-8"
      style={{ background: "rgba(4,7,12,0.75)" }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Choose an image"
        className="flex w-full max-w-[860px] flex-col"
        style={{ maxHeight: "min(88vh, 760px)" }}
      >
        <Card className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="flex items-center justify-between gap-4 border-b px-5 py-4" style={{ borderColor: HAIRLINE }}>
            <Eyebrow>MEDIA · CHOOSE AN IMAGE</Eyebrow>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="mono"
              style={{ fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: INK.dim }}
            >
              Close ✕
            </button>
          </div>

          <div className="overflow-y-auto px-5 py-5" style={{ flex: "1 1 auto" }}>
            {sb ? (
              <MediaUploader sb={sb} onUploaded={handleUploaded} toast={toast} compact />
            ) : (
              <p className="text-[13.5px]" style={{ color: INK.faint }}>
                Media needs Supabase configured — nothing can be uploaded here yet.
              </p>
            )}

            <div className="mt-5">
              {error ? (
                <p className="mono text-[12px]" style={{ color: "#e0964f" }}>
                  {error}
                </p>
              ) : items === null ? (
                sb ? (
                  <div className="flex items-center gap-3 py-10" style={{ color: INK.faint }}>
                    <Spinner /> Loading media…
                  </div>
                ) : null
              ) : items.length === 0 ? (
                <p className="text-[13.5px]" style={{ color: INK.faint }}>
                  No media yet — upload the first image above.
                </p>
              ) : (
                <MediaGrid
                  items={items}
                  toast={toast}
                  onSelect={(item) => {
                    onPick(item.url);
                    onClose();
                  }}
                />
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
