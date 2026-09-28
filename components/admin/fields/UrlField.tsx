"use client";

/* A link target. The site only ever wants three shapes here: an absolute
   https:// URL, a mailto: address, or a root-relative path. Anything else is
   almost always a typo ("apnedoctors.in/contact" with no scheme, or a pasted
   file path) and a typed link that 404s is worse than a default, so the row
   says so out loud instead of quietly storing it.

   It warns; it does not block. The admin is for the people who run the site,
   and a refused save with no way through is its own kind of bug. */

import type { ManifestField } from "@/lib/content/types";
import { Input } from "@/components/admin/ui";
import { FieldRow, useFieldEditor, type FieldCommit } from "./FieldRow";

export function isAcceptableHref(value: string): boolean {
  const v = value.trim();
  if (!v) return true;
  return v.startsWith("https://") || v.startsWith("mailto:") || v.startsWith("/");
}

export function UrlField({
  field,
  value,
  commit,
}: {
  field: ManifestField;
  value: string | null;
  commit: FieldCommit;
}) {
  const e = useFieldEditor(value, commit);
  const warning = isAcceptableHref(e.draft)
    ? undefined
    : "Not a link this site can follow — use https://…, mailto:… or a path starting with /.";

  return (
    <FieldRow
      fieldKey={field.key}
      changed={value !== null}
      saving={e.saving}
      onReset={e.reset}
      hint="An absolute https:// URL, a mailto: address, or a path starting with /."
      warning={warning}
    >
      <Input
        id={`f-${field.key}`}
        type="text"
        inputMode="url"
        value={e.draft}
        placeholder={field.default}
        onChange={(ev) => e.setDraft(ev.currentTarget.value)}
        onBlur={e.flush}
        autoComplete="off"
        spellCheck={false}
        aria-invalid={warning ? true : undefined}
      />
    </FieldRow>
  );
}
