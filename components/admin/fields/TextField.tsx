"use client";

/* A one-line string. The manifest default is the placeholder, never the
   value: an empty box has to read as "this page still says what the code
   says", not as "someone deleted the headline". */

import type { ManifestField } from "@/lib/content/types";
import { Input } from "@/components/admin/ui";
import { FieldRow, useFieldEditor, type FieldCommit } from "./FieldRow";

export function TextField({
  field,
  value,
  commit,
}: {
  field: ManifestField;
  value: string | null;
  commit: FieldCommit;
}) {
  const e = useFieldEditor(value, commit);
  return (
    <FieldRow fieldKey={field.key} changed={value !== null} saving={e.saving} onReset={e.reset}>
      <Input
        id={`f-${field.key}`}
        type="text"
        value={e.draft}
        placeholder={field.default}
        onChange={(ev) => e.setDraft(ev.currentTarget.value)}
        onBlur={e.flush}
        autoComplete="off"
        spellCheck
      />
    </FieldRow>
  );
}
