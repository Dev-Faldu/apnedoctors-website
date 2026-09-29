"use client";

/* The enquiries Inbox: everything that lands in the `enquiries` table through
   the public forms (contact, hospital onboarding, doctor join, careers).

   Two panes — a filterable list on the left, the open enquiry on the right —
   collapsing to one column under 900px. The list polls every 60s so a new
   submission shows up without a reload; the selection is kept in this
   component's own state (not the URL) so a poll landing mid-read never yanks
   the reader back to nothing.

   Every value under `fields` came from a public HTML form with no server-side
   shape guarantee beyond "a string". It is rendered as text everywhere, never
   as HTML, and only ever reaches a URL through encodeURIComponent — the same
   rule the site applies to any other user-submitted string. */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  listEnquiries,
  updateEnquiry,
  type EnquiryRow,
  type EnquirySource,
  type EnquiryStatus,
} from "@/lib/admin/api";
import {
  Badge,
  type BadgeTone,
  Button,
  Card,
  EmptyState,
  Eyebrow,
  HAIRLINE,
  INK,
  Input,
  Select,
  Spinner,
  Textarea,
  useToast,
} from "../ui";

/* ------------------------------------------------------------------ helpers */

const SOURCE_LABEL: Record<EnquirySource, string> = {
  contact: "Contact",
  "hospital-onboarding": "Hospital onboarding",
  "doctor-join": "Doctor join",
  careers: "Careers",
};

const SOURCE_TONE: Record<EnquirySource, BadgeTone> = {
  contact: "neutral",
  "hospital-onboarding": "vital",
  "doctor-join": "live",
  careers: "alert",
};

const STATUS_TONE: Record<EnquiryStatus, BadgeTone> = {
  new: "live",
  replied: "vital",
  archived: "neutral",
};

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "new", label: "New" },
  { value: "replied", label: "Replied" },
  { value: "archived", label: "Archived" },
];

const SOURCE_OPTIONS = [
  { value: "", label: "All sources" },
  ...(Object.keys(SOURCE_LABEL) as EnquirySource[]).map((s) => ({ value: s, label: SOURCE_LABEL[s] })),
];

/* `person`, then `name`, then `org`, then whatever has a value first — the
   order the brief asks for. Insertion order of `fields` is preserved by
   `Object.entries` for string keys, which is all these ever have. */
function bestName(fields: Record<string, string>): string {
  for (const key of ["person", "name", "org"]) {
    const v = fields[key];
    if (v && v.trim()) return v.trim();
  }
  for (const v of Object.values(fields)) {
    if (v && v.trim()) return v.trim();
  }
  return "(no name given)";
}

/* An `email` field wins outright; failing that, the first key that merely
   mentions "email" (forms differ: `email`, `contact_email`, `work_email`). */
function emailOf(fields: Record<string, string>): string | null {
  if (fields.email && fields.email.trim()) return fields.email.trim();
  for (const [k, v] of Object.entries(fields)) {
    if (/email/i.test(k) && v && v.trim()) return v.trim();
  }
  return null;
}

/* snake_case / kebab-case / camelCase -> "Title Case", so a raw form field
   name like `hospital_name` reads as "Hospital Name" in the detail view. */
function humanizeKey(key: string): string {
  const spaced = key
    .replace(/[_-]+/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .trim();
  if (!spaced) return key;
  return spaced
    .split(/\s+/)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(" ");
}

/* Coarse and deliberately unlibraried: seconds/minutes/hours/days/months/
   years, no Intl.RelativeTimeFormat locale fuss. */
function relativeTime(iso: string, now: number): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const sec = Math.max(0, Math.floor((now - then) / 1000));
  if (sec < 45) return "just now";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min} min ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} hr ago`;
  const day = Math.floor(hr / 24);
  if (day < 30) return `${day}d ago`;
  const mon = Math.floor(day / 30);
  if (mon < 12) return `${mon}mo ago`;
  const yr = Math.floor(mon / 12);
  return `${yr}y ago`;
}

function fullTimestamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function todayStamp(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

/* RFC 4180-ish: quote a field only when it needs it, doubling embedded quotes.

   Before that, neutralise formula injection. Excel, LibreOffice and Sheets all
   evaluate a cell whose first character is =, +, - or @ (or a leading tab or
   carriage return that they strip before looking), so a contact-form value of
   `=HYPERLINK(...)` or `=cmd|...` becomes live code the moment the founder
   opens the export. Quoting does not stop it — the quotes are consumed by the
   CSV parser. A leading apostrophe does: the spreadsheet reads the rest as
   literal text and does not display the apostrophe itself. */
const FORMULA_LEAD = /^[=+\-@\t\r]/;

function csvCell(value: string): string {
  const safe = FORMULA_LEAD.test(value) ? `'${value}` : value;
  if (/[",\r\n]/.test(safe)) return `"${safe.replace(/"/g, '""')}"`;
  return safe;
}

function buildCsv(rows: EnquiryRow[]): string {
  const fieldKeys: string[] = [];
  const seen = new Set<string>();
  for (const row of rows) {
    for (const key of Object.keys(row.fields)) {
      if (!seen.has(key)) {
        seen.add(key);
        fieldKeys.push(key);
      }
    }
  }
  const header = ["id", "source", "status", "created_at", ...fieldKeys];
  const lines = [header.map(csvCell).join(",")];
  for (const row of rows) {
    const cells = [
      row.id,
      row.source,
      row.status,
      row.created_at,
      ...fieldKeys.map((k) => row.fields[k] ?? ""),
    ];
    lines.push(cells.map(csvCell).join(","));
  }
  /* UTF-8 BOM so Excel on Windows reads Devanagari/Indian names as UTF-8
     rather than guessing a legacy codepage. \r\n throughout, per the brief. */
  return `﻿${lines.join("\r\n")}\r\n`;
}

function downloadCsv(csv: string, filename: string): void {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/* ------------------------------------------------------------------- Inbox */

export function Inbox({ id, sb }: { id?: string; sb: SupabaseClient }) {
  const [enquiries, setEnquiries] = useState<EnquiryRow[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [sourceFilter, setSourceFilter] = useState<string>("");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(id ?? null);
  const [now, setNow] = useState(() => Date.now());
  const toast = useToast();

  /* The client itself never changes identity concerns worth re-running the
     poll for, but keeping it in a ref means `load` doesn't need to be
     recreated (and the interval restarted) if the caller ever passes a new
     instance. */
  const sbRef = useRef(sb);
  sbRef.current = sb;

  const load = useCallback(async () => {
    try {
      const rows = await listEnquiries(sbRef.current);
      setEnquiries(rows);
      setLoadError(null);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "Could not load enquiries.");
    }
  }, []);

  useEffect(() => {
    void load();
    const t = setInterval(() => void load(), 60_000);
    return () => clearInterval(t);
  }, [load]);

  /* A tick purely for "4 min ago" staying roughly current between polls —
     no network cost, just a re-render. */
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  /* A deep link's id is honoured whenever it changes, but never overrides a
     selection the reader made by hand inside this session. */
  useEffect(() => {
    if (id) setSelectedId(id);
  }, [id]);

  const filtered = useMemo(() => {
    let rows = enquiries ?? [];
    if (statusFilter) rows = rows.filter((r) => r.status === statusFilter);
    if (sourceFilter) rows = rows.filter((r) => r.source === sourceFilter);
    const q = search.trim().toLowerCase();
    if (q) {
      rows = rows.filter((r) => {
        if (r.source.toLowerCase().includes(q)) return true;
        if (r.notes.toLowerCase().includes(q)) return true;
        return Object.values(r.fields).some((v) => v.toLowerCase().includes(q));
      });
    }
    return rows;
  }, [enquiries, statusFilter, sourceFilter, search]);

  const selected = useMemo(
    () => (enquiries ?? []).find((r) => r.id === selectedId) ?? null,
    [enquiries, selectedId],
  );

  const applyPatch = useCallback(
    async (rowId: string, patch: Partial<{ status: EnquiryStatus; notes: string }>) => {
      const prev = enquiries;
      setEnquiries((rows) => rows?.map((r) => (r.id === rowId ? { ...r, ...patch } : r)) ?? rows);
      try {
        await updateEnquiry(sbRef.current, rowId, patch);
        return true;
      } catch (e) {
        setEnquiries(prev ?? null);
        toast(e instanceof Error ? e.message : "Could not save the change.", "error");
        return false;
      }
    },
    [enquiries, toast],
  );

  function exportCsv() {
    const csv = buildCsv(filtered);
    downloadCsv(csv, `enquiries-${todayStamp()}.csv`);
  }

  return (
    <div className="py-4">
      <style>{INBOX_CSS}</style>

      <Eyebrow>INBOX</Eyebrow>
      <h1 className="mt-4 text-[2rem] leading-none tracking-[-0.045em]" style={{ fontWeight: 300, color: INK.bright }}>
        Enquiries.
      </h1>

      <div className="ad-inbox mt-7">
        {/* --------------------------------------------------------- list */}
        <Card className="ad-inbox-list-card px-0">
          <div className="ad-inbox-filters">
            <Select
              aria-label="Filter by status"
              options={STATUS_OPTIONS}
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ minWidth: 0 }}
            />
            <Select
              aria-label="Filter by source"
              options={SOURCE_OPTIONS}
              value={sourceFilter}
              onChange={setSourceFilter}
              style={{ minWidth: 0 }}
            />
            <Input
              aria-label="Search enquiries"
              placeholder="Search name, email, message…"
              value={search}
              onChange={(e) => setSearch(e.currentTarget.value)}
            />
            <Button variant="ghost" onClick={exportCsv} disabled={filtered.length === 0} className="ad-inbox-export">
              Export CSV
            </Button>
          </div>

          <div className="ad-inbox-list" role="list">
            {enquiries === null && !loadError ? (
              <div className="flex items-center gap-2 px-5 py-8 text-[13.5px]" style={{ color: INK.faint }}>
                <Spinner /> Loading enquiries…
              </div>
            ) : loadError ? (
              <div className="px-5 py-8">
                <p className="mono text-[12px]" style={{ color: "#e0964f" }}>
                  {loadError}
                </p>
                <Button variant="ghost" className="mt-3" onClick={() => void load()}>
                  Retry
                </Button>
              </div>
            ) : filtered.length === 0 ? (
              <div className="px-5 py-8">
                <EmptyState
                  title="Nothing here"
                  line={
                    enquiries && enquiries.length > 0
                      ? "No enquiry matches the current filters."
                      : "No one has submitted a form yet."
                  }
                />
              </div>
            ) : (
              filtered.map((row) => (
                <button
                  key={row.id}
                  type="button"
                  role="listitem"
                  onClick={() => setSelectedId(row.id)}
                  className="ad-inbox-row"
                  data-active={row.id === selectedId ? "" : undefined}
                >
                  <span className="ad-inbox-row-top">
                    <Badge tone={SOURCE_TONE[row.source]}>{SOURCE_LABEL[row.source]}</Badge>
                    {row.status === "new" ? (
                      <span className="ad-inbox-dot" aria-label="New" title="New" />
                    ) : null}
                    <span className="ad-inbox-row-name">{bestName(row.fields)}</span>
                  </span>
                  <span className="ad-inbox-row-bottom">
                    <span className="ad-inbox-row-email">{emailOf(row.fields) ?? ""}</span>
                    <span className="mono ad-inbox-row-time">{relativeTime(row.created_at, now)}</span>
                  </span>
                </button>
              ))
            )}
          </div>
        </Card>

        {/* ------------------------------------------------------- detail */}
        <div className="ad-inbox-detail">
          {selected ? (
            <Detail key={selected.id} row={selected} onPatch={applyPatch} />
          ) : selectedId ? (
            <Card className="px-6 py-8">
              <EmptyState title="Enquiry not found" line="It may have been filtered out, or the id in the link no longer matches a row." />
            </Card>
          ) : (
            <Card className="px-6 py-8">
              <EmptyState title="Nothing selected" line="Pick an enquiry from the list to see its details." />
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Detail */

function Detail({
  row,
  onPatch,
}: {
  row: EnquiryRow;
  onPatch: (id: string, patch: Partial<{ status: EnquiryStatus; notes: string }>) => Promise<boolean>;
}) {
  const [draftNotes, setDraftNotes] = useState(row.notes);
  const [notesState, setNotesState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [actionPending, setActionPending] = useState<EnquiryStatus | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  /* A fresh row prop (new selection, or this row's own status/notes changing
     under it) restarts the local draft — otherwise leftover input from the
     previous enquiry could get saved onto this one. */
  useEffect(() => {
    setDraftNotes(row.notes);
    setNotesState("idle");
  }, [row.id, row.notes]);

  const email = emailOf(row.fields);
  const entries = Object.entries(row.fields);

  async function saveNotes() {
    if (draftNotes === row.notes) return;
    setNotesState("saving");
    const ok = await onPatch(row.id, { notes: draftNotes });
    setNotesState(ok ? "saved" : "error");
  }

  async function setStatus(status: EnquiryStatus) {
    setActionPending(status);
    setActionError(null);
    const ok = await onPatch(row.id, { status });
    setActionPending(null);
    if (!ok) setActionError("Could not update the status. Try again.");
  }

  const mailHref = email
    ? `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent("Re: your enquiry to ApneDoctors")}`
    : undefined;

  return (
    <Card className="px-6 py-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="flex items-center gap-2.5">
            <Badge tone={SOURCE_TONE[row.source]}>{SOURCE_LABEL[row.source]}</Badge>
            <Badge tone={STATUS_TONE[row.status]}>{row.status}</Badge>
          </span>
          <h2 className="mt-3 truncate text-[1.375rem] tracking-[-0.03em]" style={{ fontWeight: 300, color: INK.bright }}>
            {bestName(row.fields)}
          </h2>
          <p className="mono mt-1.5 text-[11.5px]" style={{ color: INK.faint }}>
            {fullTimestamp(row.created_at)}
          </p>
        </div>

        {mailHref ? (
          <a href={mailHref} className="btn btn-invert-ghost">
            Reply
          </a>
        ) : (
          <span className="text-right">
            <Button variant="ghost" disabled>
              Reply
            </Button>
            <span className="mt-1.5 block max-w-[22ch] text-[11px] leading-snug" style={{ color: INK.ghost }}>
              No email address on this enquiry.
            </span>
          </span>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2.5">
        {row.status !== "replied" ? (
          <Button variant="ghost" disabled={actionPending !== null} onClick={() => void setStatus("replied")}>
            {actionPending === "replied" ? <Spinner /> : "Mark replied"}
          </Button>
        ) : null}
        {row.status !== "archived" ? (
          <Button variant="ghost" disabled={actionPending !== null} onClick={() => void setStatus("archived")}>
            {actionPending === "archived" ? <Spinner /> : "Archive"}
          </Button>
        ) : null}
        {row.status !== "new" ? (
          <Button variant="ghost" disabled={actionPending !== null} onClick={() => void setStatus("new")}>
            {actionPending === "new" ? <Spinner /> : "Reopen"}
          </Button>
        ) : null}
        {actionError ? (
          <span className="mono text-[11.5px]" style={{ color: "#e0964f" }}>
            {actionError}
          </span>
        ) : null}
      </div>

      <div className="ad-inbox-dl mt-7">
        {entries.length === 0 ? (
          <p className="text-[13.5px]" style={{ color: INK.faint }}>
            This submission carried no fields.
          </p>
        ) : (
          entries.map(([key, value]) => (
            <div key={key} className="ad-inbox-dl-row">
              <dt className="label-sm" style={{ color: INK.fainter }}>
                {humanizeKey(key)}
              </dt>
              <dd className="ad-inbox-dl-value">{value || <span style={{ color: INK.ghost }}>(empty)</span>}</dd>
            </div>
          ))
        )}
      </div>

      <div className="mt-7">
        <span className="label-sm block" style={{ color: INK.fainter }}>
          Notes
        </span>
        <span className="mt-2.5 block">
          <Textarea
            value={draftNotes}
            onChange={(e) => {
              setDraftNotes(e.currentTarget.value);
              if (notesState !== "idle") setNotesState("idle");
            }}
            onBlur={() => void saveNotes()}
            placeholder="Internal notes — never shown to the enquirer."
          />
        </span>
        <span className="mt-2 block text-[11.5px]" style={{ color: notesState === "error" ? "#e0964f" : INK.faint }}>
          {notesState === "saving" ? "Saving…" : notesState === "saved" ? "Saved." : notesState === "error" ? "Failed to save — try again." : " "}
        </span>
      </div>
    </Card>
  );
}

/* Scoped rather than added to globals.css: this grid and its 900px break are
   specific to the Inbox module, the same reasoning Shell.tsx uses for its own
   inline stylesheet. */
const INBOX_CSS = `
.ad-inbox { display: grid; grid-template-columns: 360px 1fr; gap: 20px; align-items: start; }

.ad-inbox-filters {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  padding: 16px;
  border-bottom: 1px solid ${HAIRLINE};
}
.ad-inbox-filters > :nth-child(3) { grid-column: 1 / -1; }
.ad-inbox-export { grid-column: 1 / -1; }

.ad-inbox-list { max-height: 68vh; overflow-y: auto; }

.ad-inbox-row {
  display: block;
  width: 100%;
  text-align: left;
  padding: 12px 16px;
  border-bottom: 1px solid ${HAIRLINE};
  transition: background 150ms ease;
}
.ad-inbox-row:hover { background: rgba(255,255,255,0.03); }
.ad-inbox-row[data-active] { background: rgba(23,176,200,0.09); }

.ad-inbox-row-top { display: flex; align-items: center; gap: 8px; min-width: 0; }
.ad-inbox-row-name {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 14px;
  letter-spacing: -0.015em;
  color: ${INK.body};
}
.ad-inbox-row-bottom {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  margin-top: 4px;
  padding-left: 2px;
}
.ad-inbox-row-email {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  color: ${INK.faint};
}
.ad-inbox-row-time { flex: none; font-size: 10.5px; color: ${INK.ghost}; }

.ad-inbox-dot {
  width: 6px; height: 6px; border-radius: 999px; flex: none;
  background: var(--color-live);
  box-shadow: 0 0 0 3px rgba(23,176,200,0.18);
}

.ad-inbox-dl-row {
  display: grid;
  grid-template-columns: 160px 1fr;
  gap: 14px;
  padding: 10px 0;
  border-top: 1px solid ${HAIRLINE};
}
.ad-inbox-dl-row:first-child { border-top: none; }
.ad-inbox-dl-value {
  font-size: 14px;
  line-height: 1.55;
  color: ${INK.soft};
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

@media (max-width: 899px) {
  .ad-inbox { grid-template-columns: 1fr; }
  .ad-inbox-list { max-height: 50vh; }
  .ad-inbox-dl-row { grid-template-columns: 1fr; gap: 4px; }
}
`;
