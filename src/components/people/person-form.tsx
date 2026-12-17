"use client";

import {
  CirclePlusIcon,
  NotebookPenIcon,
  RulerIcon,
  SaveIcon,
  Trash2Icon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { type FormEvent, useId, useRef, useState } from "react";

import { sendJson } from "@/components/api";
import { FieldError } from "@/components/field-error";
import { FormAlert } from "@/components/form-alert";
import { CharacterCount, showsCount } from "@/components/lists/character-count";
import { checkField } from "@/components/lists/field-checks";
import { useRefusalMessage } from "@/components/lists/item-refusals";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { RecipientView } from "@/server/services/recipients";
import type { FieldError as FieldErrorCode } from "@/shared/fields";
import { fieldLimits } from "@/shared/limits";

import {
  checkRow,
  type PersonRow,
  type RowErrors,
  rowsToSend,
} from "./person-rows";

// The person page and the new person form (docs/02-UX-DESIGN.md, section 2.4;
// FR-09, FR-10; design decision 5): the name, one row per detail with its
// delete button, Add detail up to 20 rows (BR-32), and the notes. A new person
// starts with the suggested rows "Clothing" and "Shoe". Fields are checked on
// save and, from then on, as the user types (FR-39). Saving returns to People.
// Laid out after DESIGN.md and the Stitch screen 07-person-detail: the name,
// the details, and the notes each in a section card, then Save.

const LIMITS = fieldLimits.recipientDetails;

const SECTION =
  "border-border bg-card shadow-card flex flex-col gap-2 rounded-xl border-[1.5px] p-4";

type Errors = {
  name?: FieldErrorCode;
  notes?: FieldErrorCode;
  rows: Record<string, RowErrors>;
};

const NO_ERRORS: Errors = { rows: {} };

let nextKey = 0;
function newKey() {
  nextKey += 1;
  return `row-${nextKey}`;
}

export function PersonForm({
  groupId,
  person,
}: {
  /** The group a new person is created in. */
  groupId: string;
  /** The person being edited; none for a new person. */
  person?: RecipientView;
}) {
  const t = useTranslations("people");
  const tItem = useTranslations("item");
  const tCommon = useTranslations("common");
  const tFields = useTranslations("fieldMessages");
  const refusalMessage = useRefusalMessage();
  const router = useRouter();
  const id = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const notesRef = useRef<HTMLTextAreaElement>(null);
  const addDetailRef = useRef<HTMLButtonElement>(null);
  const rowRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const [name, setName] = useState(person?.name ?? "");
  const [notes, setNotes] = useState(person?.notes ?? "");
  const [rows, setRows] = useState<PersonRow[]>(() =>
    person
      ? person.details.map((detail) => ({
          key: newKey(),
          name: detail.name,
          value: detail.value,
          suggested: false,
        }))
      : [
          {
            key: newKey(),
            name: t("suggestedClothing"),
            value: "",
            suggested: true,
          },
          {
            key: newKey(),
            name: t("suggestedShoe"),
            value: "",
            suggested: true,
          },
        ],
  );
  const [errors, setErrors] = useState<Errors>(NO_ERRORS);
  // After the first save, fields are checked as the user types (FR-39).
  const [checking, setChecking] = useState(false);
  const [alert, setAlert] = useState<string>();
  const [pending, setPending] = useState(false);

  const atLimit = rows.length >= LIMITS.maxCount;

  function check(next: {
    name: string;
    notes: string;
    rows: readonly PersonRow[];
  }): Errors {
    const rowErrors: Record<string, RowErrors> = {};
    for (const row of next.rows) {
      const found = checkRow(row);
      if (found) rowErrors[row.key] = found;
    }
    return {
      name: checkField("name", next.name),
      notes: checkField("notes", next.notes),
      rows: rowErrors,
    };
  }

  function update(next: { name?: string; notes?: string; rows?: PersonRow[] }) {
    const state = {
      name: next.name ?? name,
      notes: next.notes ?? notes,
      rows: next.rows ?? rows,
    };
    if (next.name !== undefined) setName(next.name);
    if (next.notes !== undefined) setNotes(next.notes);
    if (next.rows !== undefined) setRows(next.rows);
    if (checking) setErrors(check(state));
  }

  function changeRow(key: string, part: "name" | "value", text: string) {
    update({
      rows: rows.map((row) =>
        row.key !== key
          ? row
          : part === "name"
            ? // A suggested row whose name changes is checked like any other.
              {
                ...row,
                name: text,
                suggested: row.suggested && text === row.name,
              }
            : { ...row, value: text },
      ),
    });
  }

  function addRow() {
    if (atLimit) return;
    const key = newKey();
    update({ rows: [...rows, { key, name: "", value: "", suggested: false }] });
    // Focuses the new row once it is on screen.
    requestAnimationFrame(() => rowRefs.current[`${key}-name`]?.focus());
  }

  function deleteRow(key: string) {
    const index = rows.findIndex((row) => row.key === key);
    const remaining = rows.filter((row) => row.key !== key);
    update({ rows: remaining });
    // The deleted row's button leaves the page, so focus moves to the row now
    // in its place, the one before it, or Add detail.
    const next = remaining[index] ?? remaining[index - 1];
    requestAnimationFrame(() => {
      const target = next
        ? rowRefs.current[`${next.key}-name`]
        : addDetailRef.current;
      target?.focus();
    });
  }

  /** Shows the errors and moves focus to the first one; true when there are any. */
  function showErrors(next: Errors): boolean {
    setErrors(next);
    setChecking(true);
    if (next.name) {
      nameRef.current?.focus();
      return true;
    }
    for (const row of rows) {
      const rowErrors = next.rows[row.key];
      if (rowErrors?.name) {
        rowRefs.current[`${row.key}-name`]?.focus();
        return true;
      }
      if (rowErrors?.value) {
        rowRefs.current[`${row.key}-value`]?.focus();
        return true;
      }
    }
    if (next.notes) {
      notesRef.current?.focus();
      return true;
    }
    return false;
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    setAlert(undefined);
    if (showErrors(check({ name, notes, rows }))) return;

    const sent = rowsToSend(rows);
    const body = {
      name,
      notes: notes.trim() === "" ? null : notes,
      details: sent.map(({ detail }) => detail),
    };
    setPending(true);
    const result = person
      ? await sendJson(`/recipients/${person.id}`, "PATCH", body)
      : await sendJson(`/groups/${groupId}/recipients`, "POST", body);
    setPending(false);

    if (result.ok) {
      router.push("/people");
      router.refresh();
      return;
    }
    const serverFields = "offline" in result ? undefined : result.error.fields;
    if (serverFields) {
      // The server names details by their place in what was sent, such as
      // `details.2.value`; map each back to its row.
      const mapped: Errors = { rows: {} };
      for (const [key, error] of Object.entries(serverFields)) {
        const code = error as FieldErrorCode;
        if (key === "name" || key === "notes") mapped[key] = code;
        const match = /^details\.(\d+)\.(name|value)$/.exec(key);
        const rowKey = match && sent[Number(match[1])]?.key;
        if (match && rowKey) {
          const part = match[2] as "name" | "value";
          mapped.rows[rowKey] = { ...mapped.rows[rowKey], [part]: code };
        }
      }
      if (showErrors(mapped)) return;
    }
    setAlert(refusalMessage(result));
  }

  function partMessage(part: "name" | "value", error: FieldErrorCode) {
    if (error === "too_long") {
      return tFields("tooLong", { max: String(LIMITS[part].max) });
    }
    return tFields(part === "name" ? "detailRequired" : "valueRequired");
  }

  const fieldIds = {
    name: `${id}-name`,
    notes: `${id}-notes`,
    limit: `${id}-limit`,
  };

  return (
    <form onSubmit={save} noValidate className="gap-space-md flex flex-col">
      {alert && <FormAlert>{alert}</FormAlert>}

      <div className={SECTION}>
        <Label htmlFor={fieldIds.name} required>
          {t("name")}
        </Label>
        <Input
          ref={nameRef}
          id={fieldIds.name}
          value={name}
          onChange={(event) => update({ name: event.target.value })}
          required
          autoComplete="off"
          maxLength={fieldLimits.name.max}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={
            [
              errors.name && `${fieldIds.name}-error`,
              showsCount(name.length, fieldLimits.name.max) &&
                `${fieldIds.name}-count`,
            ]
              .filter(Boolean)
              .join(" ") || undefined
          }
        />
        {errors.name && (
          <FieldError id={`${fieldIds.name}-error`}>
            {errors.name === "too_long"
              ? tFields("tooLong", { max: String(fieldLimits.name.max) })
              : tFields("nameRequired")}
          </FieldError>
        )}
        <CharacterCount
          id={`${fieldIds.name}-count`}
          length={name.length}
          max={fieldLimits.name.max}
        />
      </div>

      <div className={SECTION}>
        <fieldset className="flex min-w-0 flex-col gap-4">
          <legend className="text-headline-md mb-4 flex items-center gap-2 font-bold">
            <RulerIcon className="text-primary size-6 shrink-0" aria-hidden />
            {t("details")}
          </legend>
          {rows.length > 0 && (
            <ul className="flex flex-col gap-3">
              {rows.map((row) => {
                const rowErrors = errors.rows[row.key] ?? {};
                const deleteLabel = row.name.trim()
                  ? t("deleteDetail", { detail: row.name.trim() })
                  : t("deleteThisDetail");
                return (
                  <li
                    key={row.key}
                    className="bg-muted flex flex-col gap-3 rounded-md p-3"
                  >
                    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-3">
                      {(["name", "value"] as const).map((part) => {
                        const inputId = `${id}-${row.key}-${part}`;
                        const error = rowErrors[part];
                        const max = LIMITS[part].max;
                        const length = row[part].length;
                        const describedBy = [
                          error && `${inputId}-error`,
                          showsCount(length, max) && `${inputId}-count`,
                        ]
                          .filter(Boolean)
                          .join(" ");
                        return (
                          <div
                            key={part}
                            className="flex min-w-0 flex-col gap-1.5"
                          >
                            <Label htmlFor={inputId}>
                              {part === "name"
                                ? t("detailName")
                                : t("detailValue")}
                            </Label>
                            <Input
                              ref={(element) => {
                                rowRefs.current[`${row.key}-${part}`] = element;
                              }}
                              id={inputId}
                              value={row[part]}
                              onChange={(event) =>
                                changeRow(row.key, part, event.target.value)
                              }
                              autoComplete="off"
                              maxLength={max}
                              aria-invalid={error ? true : undefined}
                              aria-describedby={describedBy || undefined}
                            />
                            {error && (
                              <FieldError id={`${inputId}-error`}>
                                {partMessage(part, error)}
                              </FieldError>
                            )}
                            <CharacterCount
                              id={`${inputId}-count`}
                              length={length}
                              max={max}
                            />
                          </div>
                        );
                      })}
                    </div>
                    <Button
                      type="button"
                      variant="destructive"
                      className="self-end px-4"
                      onClick={() => deleteRow(row.key)}
                      aria-label={deleteLabel}
                    >
                      <Trash2Icon aria-hidden />
                      {tItem("delete")}
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
          <Button
            type="button"
            variant="secondary"
            className="min-h-13 w-full"
            ref={addDetailRef}
            onClick={addRow}
            disabled={atLimit}
            aria-describedby={atLimit ? fieldIds.limit : undefined}
          >
            <CirclePlusIcon aria-hidden />
            {t("addDetail")}
          </Button>
          {atLimit && (
            <p
              id={fieldIds.limit}
              className="text-body-md text-muted-foreground"
            >
              {t("detailLimit", { max: String(LIMITS.maxCount) })}
            </p>
          )}
        </fieldset>
      </div>

      <div className={SECTION}>
        <div className="flex items-center gap-2">
          <NotebookPenIcon
            className="text-primary size-5 shrink-0"
            aria-hidden
          />
          <Label htmlFor={fieldIds.notes}>{t("notes")}</Label>
        </div>
        <Textarea
          ref={notesRef}
          id={fieldIds.notes}
          value={notes}
          onChange={(event) => update({ notes: event.target.value })}
          maxLength={fieldLimits.note.max}
          aria-invalid={errors.notes ? true : undefined}
          aria-describedby={
            [
              errors.notes && `${fieldIds.notes}-error`,
              showsCount(notes.length, fieldLimits.note.max) &&
                `${fieldIds.notes}-count`,
            ]
              .filter(Boolean)
              .join(" ") || undefined
          }
        />
        {errors.notes && (
          <FieldError id={`${fieldIds.notes}-error`}>
            {tFields("tooLong", { max: String(fieldLimits.note.max) })}
          </FieldError>
        )}
        <CharacterCount
          id={`${fieldIds.notes}-count`}
          length={notes.length}
          max={fieldLimits.note.max}
        />
      </div>

      <Button
        type="submit"
        className="min-h-14 w-full"
        disabled={pending}
        aria-busy={pending}
      >
        <SaveIcon aria-hidden />
        {pending ? tCommon("saving") : tCommon("save")}
      </Button>
    </form>
  );
}
