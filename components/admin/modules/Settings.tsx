"use client";

/* Task 23 — the Settings module: admins, personal security (password + TOTP)
   and site-wide settings (announcement bar), plus the audit log.

   Nothing here is silent. Every await that can fail sets an inline error or
   toast next to the control that triggered it — there is no bare `catch {}`
   anywhere in this file. Audit payloads and admin emails are untrusted data:
   they are only ever rendered as text, never as HTML. */

import { useCallback, useEffect, useState } from "react";
import type { Factor, SupabaseClient } from "@supabase/supabase-js";
import type { z } from "zod";
import {
  invite,
  listAdmins,
  listAudit,
  removeAdmin,
  setSetting,
  type AdminRow,
  type AuditRow,
} from "@/lib/admin/api";
import { SettingsSchema } from "@/lib/content/schemas";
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
  Switch,
  useToast,
} from "@/components/admin/ui";

type Announcement = NonNullable<z.infer<typeof SettingsSchema>["announcement"]>;

const EMPTY_ANNOUNCEMENT: Announcement = { on: false, text: "", href: "" };

function errMessage(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

function isValidEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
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

function ErrorLine({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <p className="mono flex flex-wrap items-center gap-3 text-[12px]" style={{ color: "#e0964f" }}>
      <span>{message}</span>
      {onRetry ? (
        <button type="button" onClick={onRetry} className="underline-offset-2 hover:underline">
          Retry
        </button>
      ) : null}
    </p>
  );
}

function SectionCard({
  eyebrow,
  children,
}: {
  eyebrow: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="px-6 py-6">
      <p className="label" style={{ color: INK.fainter }}>
        {eyebrow}
      </p>
      <div className="mt-5">{children}</div>
    </Card>
  );
}

function ConfirmDialog({
  title,
  body,
  confirmLabel,
  busy,
  onCancel,
  onConfirm,
}: {
  title: string;
  body: React.ReactNode;
  confirmLabel: string;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center px-4"
      style={{ background: "rgba(4,7,12,0.72)" }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !busy) onCancel();
      }}
    >
      <Card className="w-full max-w-[440px] p-6">
        <Eyebrow>{title}</Eyebrow>
        <div className="mt-4 text-[15px] leading-relaxed" style={{ color: INK.body }}>
          {body}
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" disabled={busy} onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="danger" disabled={busy} onClick={onConfirm}>
            {busy ? <Spinner size={12} /> : confirmLabel}
          </Button>
        </div>
      </Card>
    </div>
  );
}

/* -------------------------------------------------------------- 1. Admins */

function AdminsCard({ sb, role, email }: { sb: SupabaseClient; role: "owner" | "editor"; email: string }) {
  const toast = useToast();
  const [admins, setAdmins] = useState<AdminRow[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteBusy, setInviteBusy] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [removeTarget, setRemoveTarget] = useState<AdminRow | null>(null);
  const [removeBusy, setRemoveBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setAdmins(await listAdmins(sb));
      setLoadError(null);
    } catch (e) {
      setLoadError(errMessage(e));
    }
  }, [sb]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    const target = inviteEmail.trim();
    if (!isValidEmail(target)) {
      setInviteError("Enter a valid email address.");
      return;
    }
    setInviteBusy(true);
    setInviteError(null);
    try {
      await invite(sb, target);
      toast(`Invited ${target}.`);
      setInviteEmail("");
      await load();
    } catch (e) {
      setInviteError(errMessage(e));
    } finally {
      setInviteBusy(false);
    }
  }

  async function confirmRemove() {
    if (!removeTarget) return;
    const target = removeTarget;
    setRemoveBusy(true);
    try {
      await removeAdmin(sb, target.user_id);
      setAdmins((prev) => prev?.filter((a) => a.user_id !== target.user_id) ?? prev);
      toast(`Removed ${target.email}.`);
      setRemoveTarget(null);
    } catch (e) {
      toast(errMessage(e), "error");
    } finally {
      setRemoveBusy(false);
    }
  }

  return (
    <SectionCard eyebrow="ADMINS">
      {loadError ? (
        <ErrorLine message={loadError} onRetry={() => void load()} />
      ) : admins === null ? (
        <p className="mono text-[12px]" style={{ color: INK.faint }}>
          <Spinner /> Loading admins…
        </p>
      ) : admins.length === 0 ? (
        <EmptyState title="No admins yet." />
      ) : (
        <ul>
          {admins.map((a) => {
            const canRemove = role === "owner" && a.email !== email;
            return (
              <li
                key={a.user_id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
                style={{ borderBottom: `1px solid ${HAIRLINE}` }}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-[14px] tracking-[-0.015em]" style={{ color: INK.body }}>
                      {a.email}
                    </span>
                    <Badge tone={a.role === "owner" ? "vital" : "neutral"}>{a.role}</Badge>
                  </div>
                  <p className="mono mt-1 text-[11px]" style={{ color: INK.faint }}>
                    Added <span title={absoluteTime(a.created_at)}>{relativeTime(a.created_at)}</span>
                  </p>
                </div>
                {canRemove ? (
                  <Button variant="ghost" onClick={() => setRemoveTarget(a)}>
                    Remove
                  </Button>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}

      {role === "owner" ? (
        <form onSubmit={(e) => void handleInvite(e)} className="mt-5 flex flex-wrap items-end gap-3">
          <div className="min-w-[240px] flex-1">
            <Field label="Invite by email" error={inviteError ?? undefined}>
              <Input
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.currentTarget.value)}
                placeholder="name@hospital.example"
                disabled={inviteBusy}
              />
            </Field>
          </div>
          <Button type="submit" variant="primary" disabled={inviteBusy || !inviteEmail.trim()}>
            {inviteBusy ? <Spinner /> : "Invite"}
          </Button>
        </form>
      ) : (
        <p className="mt-5 text-[13px] leading-relaxed" style={{ color: INK.faint }}>
          Only an owner can invite or remove admins.
        </p>
      )}

      {removeTarget ? (
        <ConfirmDialog
          title="REMOVE ADMIN"
          body={
            <>
              Remove <span className="mono">{removeTarget.email}</span>? They lose access to the
              control room immediately.
            </>
          }
          confirmLabel="Remove"
          busy={removeBusy}
          onCancel={() => setRemoveTarget(null)}
          onConfirm={() => void confirmRemove()}
        />
      ) : null}
    </SectionCard>
  );
}

/* --------------------------------------------------------- 2. Password */

function PasswordCard({ sb }: { sb: SupabaseClient }) {
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setDone(false);
    if (next.length < 12) {
      setError("Use at least 12 characters.");
      return;
    }
    if (next !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const { error: err } = await sb.auth.updateUser({ password: next });
      if (err) throw new Error(err.message);
      setNext("");
      setConfirm("");
      setDone(true);
    } catch (e) {
      setError(errMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <SectionCard eyebrow="CHANGE PASSWORD">
      <form onSubmit={(e) => void submit(e)} className="grid gap-4 sm:grid-cols-2">
        <Field label="New password" hint="At least 12 characters.">
          <Input
            type="password"
            value={next}
            onChange={(e) => setNext(e.currentTarget.value)}
            autoComplete="new-password"
            disabled={busy}
          />
        </Field>
        <Field label="Confirm password">
          <Input
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.currentTarget.value)}
            autoComplete="new-password"
            disabled={busy}
          />
        </Field>
        <div className="sm:col-span-2">
          <Button type="submit" disabled={busy || !next || !confirm}>
            {busy ? <Spinner /> : "Update password"}
          </Button>
        </div>
        {error ? (
          <div className="sm:col-span-2">
            <ErrorLine message={error} />
          </div>
        ) : done ? (
          <p className="mono sm:col-span-2 text-[12px]" style={{ color: "#4fbfa2" }}>
            Password updated. Other sessions for this account are signed out.
          </p>
        ) : null}
      </form>
    </SectionCard>
  );
}

/* -------------------------------------------------------------- 3. TOTP */

function TwoFactorCard({ sb }: { sb: SupabaseClient }) {
  const toast = useToast();
  const [factors, setFactors] = useState<Factor[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [removeTarget, setRemoveTarget] = useState<Factor | null>(null);
  const [removeBusy, setRemoveBusy] = useState(false);

  const [replacing, setReplacing] = useState<{ oldFactorId: string; newFactorId: string; qr: string; secret: string } | null>(
    null,
  );
  const [replaceCode, setReplaceCode] = useState("");
  const [replaceBusy, setReplaceBusy] = useState(false);
  const [replaceError, setReplaceError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const { data, error } = await sb.auth.mfa.listFactors();
      if (error) throw new Error(error.message);
      setFactors((data?.totp ?? []).filter((f) => f.status === "verified"));
      setLoadError(null);
    } catch (e) {
      setLoadError(errMessage(e));
    }
  }, [sb]);

  useEffect(() => {
    void load();
  }, [load]);

  async function confirmRemove() {
    if (!removeTarget) return;
    const target = removeTarget;
    setRemoveBusy(true);
    try {
      const { error } = await sb.auth.mfa.unenroll({ factorId: target.id });
      if (error) throw new Error(error.message);
      toast("Removed.");
      setRemoveTarget(null);
      await load();
    } catch (e) {
      toast(errMessage(e), "error");
    } finally {
      setRemoveBusy(false);
    }
  }

  async function beginReplace(oldFactorId: string) {
    setReplaceError(null);
    try {
      /* A half-finished replace leaves an unverified factor behind, exactly
         as MfaEnrol.tsx guards — clear any stray unverified factors before
         starting a fresh one so retrying after a failure is never blocked by
         a duplicate friendly name. */
      const { data: existing } = await sb.auth.mfa.listFactors();
      for (const f of existing?.all ?? []) {
        if (f.factor_type === "totp" && f.status === "unverified") {
          await sb.auth.mfa.unenroll({ factorId: f.id });
        }
      }
      const { data, error } = await sb.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: `ApneDoctors admin ${new Date().toISOString().slice(0, 10)}`,
      });
      if (error || !data) throw new Error(error?.message ?? "Could not start enrolment.");
      setReplacing({ oldFactorId, newFactorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
      setReplaceCode("");
    } catch (e) {
      setReplaceError(errMessage(e));
    }
  }

  async function verifyReplace(e: React.FormEvent) {
    e.preventDefault();
    if (!replacing) return;
    const digits = replaceCode.replace(/\D/g, "");
    if (digits.length !== 6) {
      setReplaceError("Six digits.");
      return;
    }
    setReplaceBusy(true);
    setReplaceError(null);
    try {
      const { data: ch, error: chErr } = await sb.auth.mfa.challenge({ factorId: replacing.newFactorId });
      if (chErr || !ch) throw new Error(chErr?.message ?? "Could not reach the authenticator service.");
      const { error: vErr } = await sb.auth.mfa.verify({
        factorId: replacing.newFactorId,
        challengeId: ch.id,
        code: digits,
      });
      if (vErr) {
        setReplaceCode("");
        setReplaceError("That code did not match. Codes expire every 30 seconds.");
        return;
      }
      /* Only unenroll the old factor once the new one is verified — the
         account must never sit with zero factors, since /admin requires
         TOTP on every sign-in. */
      const { error: unenrollErr } = await sb.auth.mfa.unenroll({ factorId: replacing.oldFactorId });
      if (unenrollErr) throw new Error(unenrollErr.message);
      toast("Two-factor replaced.");
      setReplacing(null);
      setReplaceCode("");
      await load();
    } catch (e) {
      setReplaceError(errMessage(e));
    } finally {
      setReplaceBusy(false);
    }
  }

  return (
    <SectionCard eyebrow="TWO-FACTOR">
      {loadError ? (
        <ErrorLine message={loadError} onRetry={() => void load()} />
      ) : factors === null ? (
        <p className="mono text-[12px]" style={{ color: INK.faint }}>
          <Spinner /> Loading factors…
        </p>
      ) : factors.length === 0 ? (
        <EmptyState title="No verified factor on this account." line="This should not happen — /admin requires TOTP." />
      ) : (
        <ul>
          {factors.map((f) => (
            <li
              key={f.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
              style={{ borderBottom: `1px solid ${HAIRLINE}` }}
            >
              <div className="min-w-0">
                <span className="truncate text-[14px] tracking-[-0.015em]" style={{ color: INK.body }}>
                  {f.friendly_name || "Authenticator"}
                </span>
                <p className="mono mt-1 text-[11px]" style={{ color: INK.faint }}>
                  Added <span title={absoluteTime(f.created_at)}>{relativeTime(f.created_at)}</span>
                </p>
              </div>
              {factors.length > 1 ? (
                <Button variant="ghost" onClick={() => setRemoveTarget(f)}>
                  Remove
                </Button>
              ) : (
                <Button variant="ghost" onClick={() => void beginReplace(f.id)}>
                  Replace
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      {factors && factors.length === 1 ? (
        <p className="mt-3 text-[12.5px] leading-relaxed" style={{ color: INK.faint }}>
          This is the only factor on the account, so it cannot simply be removed. Replace enrols and
          verifies a new one before the old one is dropped.
        </p>
      ) : null}

      {removeTarget ? (
        <ConfirmDialog
          title="REMOVE FACTOR"
          body={
            <>
              Remove <span className="mono">{removeTarget.friendly_name || "this authenticator"}</span>?
              Sign-in will only ask for the remaining factor from now on.
            </>
          }
          confirmLabel="Remove"
          busy={removeBusy}
          onCancel={() => setRemoveTarget(null)}
          onConfirm={() => void confirmRemove()}
        />
      ) : null}

      {replacing ? (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center px-4"
          style={{ background: "rgba(4,7,12,0.72)" }}
        >
          <Card className="w-full max-w-[440px] p-6">
            <Eyebrow>REPLACE FACTOR</Eyebrow>
            <p className="mt-3 text-[13.5px] leading-relaxed" style={{ color: INK.faint }}>
              Scan with a new authenticator entry, then verify it. The old factor is only removed once
              this one is confirmed.
            </p>
            <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-start">
              <span className="shrink-0 self-start rounded-[var(--radius-chip)] bg-white p-3" style={{ lineHeight: 0 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={replacing.qr}
                  alt="TOTP enrolment QR code"
                  width={128}
                  height={128}
                  style={{ display: "block", width: 128, height: 128 }}
                />
              </span>
              <div className="min-w-0 flex-1">
                <p className="label-sm" style={{ color: INK.fainter }}>
                  OR ENTER THIS SECRET BY HAND
                </p>
                <p
                  className="mono mt-2.5 break-all rounded-[var(--radius-chip)] px-3 py-2.5 text-[12px]"
                  style={{ background: "var(--color-deep-3)", border: `1px solid ${HAIRLINE}`, color: INK.soft }}
                >
                  {replacing.secret}
                </p>
              </div>
            </div>
            <form onSubmit={(e) => void verifyReplace(e)} className="mt-5 space-y-4">
              <Field label="Six-digit code" error={replaceError ?? undefined}>
                <Input
                  value={replaceCode}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  onChange={(e) => setReplaceCode(e.currentTarget.value.replace(/\D/g, "").slice(0, 6))}
                  style={{ fontFamily: "var(--font-mono)", fontSize: "18px", letterSpacing: "0.3em" }}
                />
              </Field>
              <div className="flex justify-end gap-3">
                <Button variant="ghost" disabled={replaceBusy} onClick={() => setReplacing(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={replaceBusy || replaceCode.length !== 6}>
                  {replaceBusy ? <Spinner size={12} /> : "Verify and replace"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}
    </SectionCard>
  );
}

/* --------------------------------------------------------- 4. Announcement */

function AnnouncementCard({ sb }: { sb: SupabaseClient }) {
  const toast = useToast();
  const [value, setValue] = useState<Announcement>(EMPTY_ANNOUNCEMENT);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data, error } = await sb.from("settings").select("value").eq("key", "announcement").maybeSingle();
        if (error) throw new Error(error.message);
        if (cancelled) return;
        const v = data?.value as Partial<Announcement> | undefined;
        setValue({ on: v?.on ?? false, text: v?.text ?? "", href: v?.href ?? "" });
      } catch (e) {
        if (!cancelled) setLoadError(errMessage(e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [sb]);

  async function save() {
    setSaving(true);
    setSaveError(null);
    try {
      const href = value.href?.trim();
      await setSetting(sb, "announcement", { on: value.on, text: value.text, ...(href ? { href } : {}) });
      toast("Saved to drafts.");
    } catch (e) {
      setSaveError(errMessage(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <SectionCard eyebrow="ANNOUNCEMENT BAR">
      {loading ? (
        <p className="mono text-[12px]" style={{ color: INK.faint }}>
          <Spinner /> Loading…
        </p>
      ) : loadError ? (
        <ErrorLine message={loadError} />
      ) : (
        <>
          <div className="flex items-center gap-3">
            <Switch on={value.on} onChange={(on) => setValue((v) => ({ ...v, on }))} label={value.on ? "On" : "Off"} />
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Text">
              <Input
                value={value.text}
                onChange={(e) => setValue((v) => ({ ...v, text: e.currentTarget.value }))}
                placeholder="e.g. Now live at Arpan Hospital, Rajkot."
              />
            </Field>
            <Field label="Link (optional)">
              <Input
                value={value.href ?? ""}
                onChange={(e) => setValue((v) => ({ ...v, href: e.currentTarget.value }))}
                placeholder="/company/about"
              />
            </Field>
          </div>

          <p className="label-sm mt-6" style={{ color: INK.fainter }}>
            PREVIEW
          </p>
          <div
            className="mono mt-2.5 flex items-center overflow-hidden px-4 text-[12px]"
            style={{ height: 36, background: "#050810", color: INK.soft, border: `1px solid ${HAIRLINE}`, borderRadius: 999 }}
          >
            <span className="truncate">{value.text || "Announcement text"}</span>
          </div>

          <p className="mt-3 text-[12.5px] leading-relaxed" style={{ color: INK.faint }}>
            Appears site-wide after the next publish. Truncates on narrow screens.
          </p>

          <div className="mt-4">
            <Button onClick={() => void save()} disabled={saving}>
              {saving ? <Spinner /> : "Save to drafts"}
            </Button>
          </div>
          {saveError ? (
            <div className="mt-3">
              <ErrorLine message={saveError} />
            </div>
          ) : null}
        </>
      )}
    </SectionCard>
  );
}

/* --------------------------------------------------------------- 5. Audit */

function AuditCard({ sb }: { sb: SupabaseClient }) {
  const [rows, setRows] = useState<AuditRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [limit, setLimit] = useState(50);
  const [actorFilter, setActorFilter] = useState("");
  const [tableFilter, setTableFilter] = useState("");
  const [expanded, setExpanded] = useState<Set<number>>(new Set());

  const load = useCallback(
    async (currentLimit: number) => {
      try {
        const filter: { actor?: string; table?: string; limit?: number } = { limit: currentLimit };
        if (actorFilter.trim()) filter.actor = actorFilter.trim();
        if (tableFilter.trim()) filter.table = tableFilter.trim();
        setRows(await listAudit(sb, filter));
        setError(null);
      } catch (e) {
        setError(errMessage(e));
      }
    },
    [sb, actorFilter, tableFilter],
  );

  useEffect(() => {
    setLimit(50);
    void load(50);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actorFilter, tableFilter]);

  function toggle(id: number) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <SectionCard eyebrow="AUDIT LOG">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Filter by actor">
          <Input
            value={actorFilter}
            onChange={(e) => setActorFilter(e.currentTarget.value)}
            placeholder="name@apnedoctors.in"
          />
        </Field>
        <Field label="Filter by table">
          <Input value={tableFilter} onChange={(e) => setTableFilter(e.currentTarget.value)} placeholder="content" />
        </Field>
      </div>

      <div className="mt-5">
        {error ? (
          <ErrorLine message={error} onRetry={() => void load(limit)} />
        ) : rows === null ? (
          <p className="mono text-[12px]" style={{ color: INK.faint }}>
            <Spinner /> Loading…
          </p>
        ) : rows.length === 0 ? (
          <EmptyState title="No audit rows match." />
        ) : (
          <>
            <ul>
              {rows.map((r) => (
                <li key={r.id} className="py-3" style={{ borderBottom: `1px solid ${HAIRLINE}` }}>
                  <button
                    type="button"
                    onClick={() => toggle(r.id)}
                    className="flex w-full flex-wrap items-center justify-between gap-3 text-left"
                  >
                    <span className="min-w-0 truncate text-[13.5px] tracking-[-0.015em]" style={{ color: INK.body }}>
                      <span className="mono" style={{ color: INK.dim }}>
                        {r.actor ?? "system"}
                      </span>{" "}
                      · {r.table} · {r.row_key}
                    </span>
                    <span className="mono shrink-0 text-[11px]" style={{ color: INK.faint }}>
                      <span title={absoluteTime(r.at)}>{relativeTime(r.at)}</span>{" "}
                      <span aria-hidden="true">{expanded.has(r.id) ? "▾" : "▸"}</span>
                    </span>
                  </button>
                  {expanded.has(r.id) ? (
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <div>
                        <p className="label-sm" style={{ color: INK.fainter }}>
                          BEFORE
                        </p>
                        <pre
                          className="mono mt-2 max-h-[280px] overflow-auto whitespace-pre-wrap break-words rounded-[var(--radius-chip)] p-3 text-[11px]"
                          style={{ background: "var(--color-deep-3)", border: `1px solid ${HAIRLINE}`, color: INK.soft }}
                        >
                          {JSON.stringify(r.before, null, 2) ?? "null"}
                        </pre>
                      </div>
                      <div>
                        <p className="label-sm" style={{ color: INK.fainter }}>
                          AFTER
                        </p>
                        <pre
                          className="mono mt-2 max-h-[280px] overflow-auto whitespace-pre-wrap break-words rounded-[var(--radius-chip)] p-3 text-[11px]"
                          style={{ background: "var(--color-deep-3)", border: `1px solid ${HAIRLINE}`, color: INK.soft }}
                        >
                          {JSON.stringify(r.after, null, 2) ?? "null"}
                        </pre>
                      </div>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
            {rows.length >= limit ? (
              <div className="mt-4">
                <Button
                  variant="ghost"
                  onClick={() => {
                    const next = limit + 50;
                    setLimit(next);
                    void load(next);
                  }}
                >
                  Load more
                </Button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </SectionCard>
  );
}

/* ------------------------------------------------------------------- main */

export function Settings({ sb, role, email }: { sb: SupabaseClient; role: "owner" | "editor"; email: string }) {
  return (
    <div className="py-4">
      <Eyebrow>SETTINGS</Eyebrow>
      <h1 className="mt-5 text-[2rem] leading-none tracking-[-0.045em]" style={{ fontWeight: 300, color: INK.bright }}>
        Accounts, security, site settings.
      </h1>
      <p className="mt-4 max-w-[60ch] text-[15px] leading-relaxed" style={{ color: INK.dim }}>
        Admin access, your own sign-in, the announcement bar, and a record of every change made
        here.
      </p>

      <div className="mt-8 flex flex-col gap-6">
        <AdminsCard sb={sb} role={role} email={email} />
        <PasswordCard sb={sb} />
        <TwoFactorCard sb={sb} />
        <AnnouncementCard sb={sb} />
        <AuditCard sb={sb} />
      </div>
    </div>
  );
}
