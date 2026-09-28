"use client";

/* A rich field: textarea, plus the site's own <Rich> renderer underneath.

   The preview is the real component the page uses — not a second markdown
   implementation — so what is shown here cannot drift from what ships. It
   renders the default when the box is empty, because that is what the page
   will show. */

import type { ManifestField } from "@/lib/content/types";
import { Rich } from "@/components/page/Rich";
import { HAIRLINE, INK, Textarea } from "@/components/admin/ui";
import { FieldRow, useFieldEditor, type FieldCommit } from "./FieldRow";

const SYNTAX =
  "Blank line = new paragraph · **bold** · [text](href) · lines starting with “- ” become a list. Nothing else is interpreted.";

export function RichField({
  field,
  value,
  commit,
}: {
  field: ManifestField;
  value: string | null;
  commit: FieldCommit;
}) {
  const e = useFieldEditor(value, commit);
  const shown = e.draft.trim() ? e.draft : field.default;

  return (
    <FieldRow
      fieldKey={field.key}
      changed={value !== null}
      saving={e.saving}
      onReset={e.reset}
      hint={SYNTAX}
    >
      <Textarea
        id={`f-${field.key}`}
        value={e.draft}
        placeholder={field.default}
        onChange={(ev) => e.setDraft(ev.currentTarget.value)}
        onBlur={e.flush}
        rows={4}
        spellCheck
        style={{ minHeight: 96 }}
      />

      <div
        className="ad-rich-preview mt-2.5 rounded-[var(--radius-chip)] px-3.5 py-3"
        style={{ background: "var(--color-deep-3)", border: `1px solid ${HAIRLINE}` }}
      >
        <p className="mono text-[10px] uppercase tracking-[0.1em]" style={{ color: INK.ghost }}>
          {e.draft.trim() ? "Preview" : "Preview · default"}
        </p>
        <Rich text={shown} className="mt-2 text-[13.5px] leading-relaxed" />
        {/* Scoped here rather than in globals.css: <Rich> ships classless so
            the public pages can style it per section, and the control room is
            the only place that needs this particular reading. */}
        <style>{PREVIEW_CSS}</style>
      </div>
    </FieldRow>
  );
}

const PREVIEW_CSS = `
.ad-rich-preview p { color: ${INK.soft}; }
.ad-rich-preview p + p, .ad-rich-preview p + ul, .ad-rich-preview ul + p { margin-top: 0.7em; }
.ad-rich-preview strong { color: ${INK.bright}; font-weight: 500; }
.ad-rich-preview a { color: var(--color-live); text-decoration: underline; text-underline-offset: 2px; }
.ad-rich-preview ul { list-style: disc; padding-left: 1.15em; color: ${INK.soft}; }
.ad-rich-preview li + li { margin-top: 0.25em; }
`;
