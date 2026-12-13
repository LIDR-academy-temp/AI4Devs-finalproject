import { describe, expect, it } from "vitest";

import {
  checkRow,
  isLeftOut,
  type PersonRow,
  rowsToSend,
} from "../../src/components/people/person-rows";

// The person form's rule for detail rows (docs/02-UX-DESIGN.md, section 2.4;
// BR-32).

function row(values: Partial<PersonRow>): PersonRow {
  return { key: "k", name: "", value: "", suggested: false, ...values };
}

describe("person form rows", () => {
  it("T-13 a suggested row whose value is empty is left out", () => {
    const shoe = row({ name: "Shoe", suggested: true, value: "  " });

    expect(isLeftOut(shoe)).toBe(true);
    expect(checkRow(shoe)).toBeUndefined();
    expect(rowsToSend([shoe])).toEqual([]);
  });

  it("T-13 a suggested row with a value is sent", () => {
    const shoe = row({ key: "s", name: "Shoe", suggested: true, value: " 4 " });

    expect(checkRow(shoe)).toBeUndefined();
    expect(rowsToSend([shoe])).toEqual([
      { key: "s", detail: { name: "Shoe", value: "4" } },
    ]);
  });

  it("T-13 an empty row is left out", () => {
    expect(rowsToSend([row({})])).toEqual([]);
    expect(checkRow(row({}))).toBeUndefined();
  });

  it("BR-32 a row with a name and no value is indicated", () => {
    expect(checkRow(row({ name: "Hat" }))).toEqual({ value: "required" });
  });

  it("BR-32 a row with a value and no name is indicated, suggested or not", () => {
    expect(checkRow(row({ value: "4" }))).toEqual({ name: "required" });
    expect(checkRow(row({ value: "4", suggested: true }))).toEqual({
      name: "required",
    });
  });

  it("BR-32 parts over their limits are indicated", () => {
    expect(checkRow(row({ name: "x".repeat(41), value: "4" }))).toEqual({
      name: "too_long",
    });
    expect(checkRow(row({ name: "Hat", value: "x".repeat(151) }))).toEqual({
      value: "too_long",
    });
  });

  it("T-13 rows are sent in order", () => {
    const rows = [
      row({ key: "a", name: "Shoe", value: "4" }),
      row({ key: "b", name: "Clothing", suggested: true }),
      row({ key: "c", name: "Hair dye", value: "brown 5.3" }),
    ];

    expect(rowsToSend(rows).map(({ key }) => key)).toEqual(["a", "c"]);
  });
});
