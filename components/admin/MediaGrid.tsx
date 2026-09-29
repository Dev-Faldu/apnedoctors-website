"use client";

/* The shared thumbnail grid behind both the Media module (components/admin/
   modules/Media.tsx) and the field-level picker (components/admin/
   MediaPicker.tsx) — one visual vocabulary for "here is every image", however
   it's being browsed. This file also carries MediaUploader, the drop-zone +
   alt-text staging list every upload surface needs, so the two callers don't
   duplicate validation and sequencing logic: Media.tsx mounts it full width,
   MediaPicker.tsx mounts it `compact` so the modal never grows past its own
   frame.

   Tile actions are small mono chips rather than the standard 44px Button —
   at a 168px tile width a full-size button would dominate the thumbnail. */

import { useEffect, useRef, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { uploadMedia, type MediaRow } from "@/lib/admin/api";
import { Field, HAIRLINE, INK, Input, Spinner } from "./ui";

/* ---------------------------------------------------------------- helpers */

/* No SVG. An SVG is executable markup, so one served from the media bucket is a
   script-execution vector; the bucket's own `allowed_mime_types` no longer
   accepts it either. These two constants are the single source for the file
   input's `accept`, the client-side check and the label the founder reads, so
   the UI can never offer an upload the storage layer will reject. Keep them in
   step with the bucket policy in supabase/. */
const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const ALLOWED_LABEL = "PNG, JPEG, WEBP or GIF";
const MAX_BYTES = 5 * 1024 * 1024;
const MAX_LABEL = "5 MB";

function formatBytes(bytes: number | null): string {
  if (bytes == null) return "—";
  const kb = bytes / 1024;
  return kb >= 1000 ? `${(kb / 1024).toFixed(1)} MB` : `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
}

function formatDims(width: number | null, height: number | null): string {
  return width && height ? `${width}×${height}` : "—";
}

function filenameOf(path: string): string {
  return path.split("/").pop() ?? path;
}

const CHECKERBOARD: React.CSSProperties = {
  backgroundImage: "repeating-conic-gradient(rgba(255,255,255,0.09) 0% 25%, transparent 0% 50%)",
  backgroundSize: "16px 16px",
  backgroundColor: "rgba(255,255,255,0.02)",
};

/* -------------------------------------------------------------- TileAction */

function TileAction({
  children,
  onClick,
  tone = "default",
  disabled,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  tone?: "default" | "danger" | "select";
  disabled?: boolean;
}) {
  const palette =
    tone === "danger"
      ? { color: "#e0964f", border: "rgba(180,83,9,0.35)", background: "rgba(180,83,9,0.1)" }
      : tone === "select"
        ? { color: "#4fc9dd", border: "rgba(23,176,200,0.35)", background: "rgba(23,176,200,0.12)" }
        : { color: INK.dim, border: HAIRLINE, background: "transparent" };
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="mono flex-1"
      style={{
        fontSize: 10.5,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        padding: "6px 8px",
        borderRadius: 999,
        border: `1px solid ${palette.border}`,
        color: palette.color,
        background: palette.background,
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? "not-allowed" : "pointer",
        textAlign: "center",
      }}
    >
      {disabled ? <Spinner size={11} /> : children}
    </button>
  );
}

/* ------------------------------------------------------------- MediaGrid */

export function MediaGrid({
  items,
  toast,
  onSelect,
  onDelete,
  busyId,
}: {
  items: MediaRow[];
  toast: (msg: string, tone?: "ok" | "error") => void;
  onSelect?: (item: MediaRow) => void;
  onDelete?: (item: MediaRow) => void;
  busyId?: string | null;
}) {
  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      toast("URL copied.");
    } catch {
      toast("Couldn't copy — copy it manually.", "error");
    }
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(168px, 1fr))", gap: 14 }}>
      {items.map((item) => {
        const busy = busyId === item.id;
        return (
          <div
            key={item.id}
            className="overflow-hidden rounded-[var(--radius-card)]"
            style={{ background: "var(--color-deep-2)", border: `1px solid ${HAIRLINE}` }}
          >
            <button
              type="button"
              onClick={onSelect ? () => onSelect(item) : undefined}
              disabled={!onSelect}
              aria-label={onSelect ? `Use ${filenameOf(item.path)}` : filenameOf(item.path)}
              className="block w-full"
              style={{
                cursor: onSelect ? "pointer" : "default",
                aspectRatio: "1 / 1",
                position: "relative",
                border: "none",
                ...CHECKERBOARD,
              }}
            >
              {/* Plain <img>, deliberately: the site is a static export and
                  these URLs are already public Supabase Storage URLs — no
                  loader is configured for next/image here. */}
              <img
                src={item.url}
                alt={item.alt || ""}
                loading="lazy"
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", padding: 10 }}
              />
              {busy ? (
                <span
                  className="absolute inset-0 flex items-center justify-center"
                  style={{ background: "rgba(4,7,12,0.55)" }}
                >
                  <Spinner />
                </span>
              ) : null}
            </button>

            <div className="px-3 py-3">
              <p className="truncate text-[13px]" style={{ color: item.alt ? INK.soft : INK.ghost }} title={item.alt || "No alt text"}>
                {item.alt || "No alt text"}
              </p>
              <p className="mono mt-1.5 text-[11px]" style={{ color: INK.faint }}>
                {formatDims(item.width, item.height)} · {formatBytes(item.bytes)}
              </p>

              <div className="mt-3 flex items-center gap-1.5">
                <TileAction onClick={() => void copy(item.url)}>Copy URL</TileAction>
                {onSelect ? (
                  <TileAction tone="select" onClick={() => onSelect(item)}>
                    Use
                  </TileAction>
                ) : onDelete ? (
                  <TileAction tone="danger" disabled={busy} onClick={() => onDelete(item)}>
                    Delete
                  </TileAction>
                ) : null}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ----------------------------------------------------------- MediaUploader */

type PendingFile = {
  id: string;
  file: File;
  alt: string;
  previewUrl: string;
  status: "pending" | "uploading" | "error";
  error?: string;
};

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function MediaUploader({
  sb,
  onUploaded,
  toast,
  compact = false,
}: {
  sb: SupabaseClient;
  onUploaded: (row: MediaRow) => void;
  toast: (msg: string, tone?: "ok" | "error") => void;
  compact?: boolean;
}) {
  const [pending, setPending] = useState<PendingFile[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const warnedEmptyAlt = useRef(false);

  /* Preview URLs are per-mount object URLs; revoke every one still open when
     the uploader itself unmounts (e.g. the picker closes mid-stage). */
  useEffect(() => {
    return () => {
      for (const p of pending) URL.revokeObjectURL(p.previewUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function addFiles(files: File[]) {
    const accepted: PendingFile[] = [];
    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        toast(`"${file.name}" skipped — only ${ALLOWED_LABEL} images are allowed.`, "error");
        continue;
      }
      if (file.size > MAX_BYTES) {
        toast(`"${file.name}" skipped — ${(file.size / (1024 * 1024)).toFixed(1)} MB is over the ${MAX_LABEL} limit.`, "error");
        continue;
      }
      accepted.push({ id: makeId(), file, alt: "", previewUrl: URL.createObjectURL(file), status: "pending" });
    }
    if (accepted.length) setPending((prev) => [...prev, ...accepted]);
  }

  function removePending(id: string) {
    setPending((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((f) => f.id !== id);
    });
  }

  function setAlt(id: string, alt: string) {
    setPending((prev) => prev.map((f) => (f.id === id ? { ...f, alt } : f)));
  }

  async function uploadAll() {
    setBusy(true);
    const queue = pending.filter((f) => f.status !== "uploading");
    for (const item of queue) {
      if (item.alt.trim() === "" && !warnedEmptyAlt.current) {
        warnedEmptyAlt.current = true;
        toast("Uploading without alt text — fine for a purely decorative image, but add alt text wherever the image carries meaning.");
      }
      setPending((prev) => prev.map((f) => (f.id === item.id ? { ...f, status: "uploading", error: undefined } : f)));
      try {
        const row = await uploadMedia(sb, item.file, item.alt.trim());
        onUploaded(row);
        setPending((prev) => {
          const found = prev.find((f) => f.id === item.id);
          if (found) URL.revokeObjectURL(found.previewUrl);
          return prev.filter((f) => f.id !== item.id);
        });
      } catch (e) {
        const message = e instanceof Error ? e.message : String(e);
        setPending((prev) => prev.map((f) => (f.id === item.id ? { ...f, status: "error", error: message } : f)));
        toast(`"${item.file.name}" failed to upload — ${message}`, "error");
      }
    }
    setBusy(false);
  }

  return (
    <div>
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          addFiles(Array.from(e.dataTransfer.files));
        }}
        className="rounded-[var(--radius-card)] text-center"
        style={{
          padding: compact ? "18px 14px" : "32px 20px",
          border: `1px dashed ${dragOver ? "var(--color-live)" : HAIRLINE}`,
          background: dragOver ? "rgba(23,176,200,0.06)" : "transparent",
          cursor: "pointer",
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ALLOWED_TYPES.join(",")}
          multiple
          className="sr-only"
          onChange={(e) => {
            addFiles(Array.from(e.target.files ?? []));
            e.target.value = "";
          }}
        />
        <p className="text-[14px]" style={{ color: INK.soft }}>
          Drop images here, or click to choose files.
        </p>
        <p className="mono mt-1.5 text-[11px]" style={{ color: INK.faint }}>
          {ALLOWED_LABEL} · up to {MAX_LABEL} each
        </p>
      </div>

      {pending.length > 0 ? (
        <div className="mt-4 space-y-3">
          {pending.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-3 rounded-[var(--radius-chip)] p-3"
              style={{ border: `1px solid ${HAIRLINE}`, background: "var(--color-deep)" }}
            >
              <div
                className="shrink-0 overflow-hidden rounded-[10px]"
                style={{ width: 48, height: 48, position: "relative", ...CHECKERBOARD }}
              >
                <img
                  src={item.previewUrl}
                  alt=""
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" }}
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px]" style={{ color: INK.soft }} title={item.file.name}>
                  {item.file.name}
                </p>
                <p className="mono mt-0.5 text-[10.5px]" style={{ color: INK.faint }}>
                  {(item.file.size / 1024).toFixed(1)} KB
                </p>

                <div className="mt-2">
                  <Field label="Alt text" hint={compact ? undefined : "Leave empty only for decorative images."}>
                    <Input
                      value={item.alt}
                      placeholder="Describe the image"
                      disabled={item.status === "uploading"}
                      onChange={(e) => setAlt(item.id, e.currentTarget.value)}
                    />
                  </Field>
                </div>

                {item.status === "error" && item.error ? (
                  <p className="mono mt-2 text-[11px]" style={{ color: "#e0964f" }}>
                    {item.error}
                  </p>
                ) : null}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {item.status === "uploading" ? (
                  <Spinner />
                ) : (
                  <button
                    type="button"
                    onClick={() => removePending(item.id)}
                    aria-label={`Remove ${item.file.name}`}
                    className="mono"
                    style={{ fontSize: 13, color: INK.faint }}
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          ))}

          <button
            type="button"
            disabled={busy}
            onClick={() => void uploadAll()}
            className="mono w-full rounded-[999px] py-2.5 text-[11.5px]"
            style={{
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              background: busy ? "rgba(255,255,255,0.06)" : "#fff",
              color: busy ? INK.faint : "var(--color-deep)",
              opacity: busy ? 0.7 : 1,
              cursor: busy ? "not-allowed" : "pointer",
            }}
          >
            {busy ? "Uploading…" : `Upload ${pending.length} file${pending.length === 1 ? "" : "s"}`}
          </button>
        </div>
      ) : null}
    </div>
  );
}
