import type { FieldError } from "@/shared/fields";
import { fieldLimits } from "@/shared/limits";

// Which detail rows of the person form are sent, and which are indicated
// (docs/02-UX-DESIGN.md, section 2.4; BR-32, FR-39). A row left empty is left
// out, and so is a suggested row ("Clothing", "Shoe") whose value is still
// empty. Any other row with one part missing, or a part over its limit, is
// indicated. The server checks the same limits again.

export type PersonRow = {
  /** Stable while the form is open, so React and error messages follow the row. */
  key: string;
  name: string;
  value: string;
  /** A suggested row that keeps its suggested name. */
  suggested: boolean;
};

export type RowErrors = { name?: FieldError; value?: FieldError };

const { name: NAME, value: VALUE } = fieldLimits.recipientDetails;

/** True for a row that is left out on save instead of being checked. */
export function isLeftOut(row: PersonRow): boolean {
  const value = row.value.trim();
  const name = row.name.trim();
  return value === "" && (row.suggested || name === "");
}

function checkPart(text: string, max: number): FieldError | undefined {
  const trimmed = text.trim();
  if (trimmed === "") return "required";
  return trimmed.length > max ? "too_long" : undefined;
}

/** What is wrong with each part of the row, or nothing. */
export function checkRow(row: PersonRow): RowErrors | undefined {
  if (isLeftOut(row)) return undefined;
  const errors: RowErrors = {
    name: checkPart(row.name, NAME.max),
    value: checkPart(row.value, VALUE.max),
  };
  return errors.name || errors.value ? errors : undefined;
}

/** The rows to send, in order, each with the key of the row it came from. */
export function rowsToSend(rows: readonly PersonRow[]) {
  return rows
    .filter((row) => !isLeftOut(row))
    .map((row) => ({
      key: row.key,
      detail: { name: row.name.trim(), value: row.value.trim() },
    }));
}
