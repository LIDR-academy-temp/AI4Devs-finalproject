import { existsSync, readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import {
  buildReport,
  buildReportFromRepository,
  findTests,
  PRD_PATH,
  readCriteria,
  renderReport,
  REPORT_PATH,
  splitReport,
} from "../../scripts/acceptance-test-report";

// The report of the acceptance criteria tagged M1 and their tests
// (docs/07-SECURITY-AND-TESTING.md, section 2.6).

const criteria = readCriteria(readFileSync(PRD_PATH, "utf8"));
const m1 = criteria.filter(({ milestones }) => milestones.includes("M1"));

describe("acceptance test report", () => {
  it("T-17 every acceptance criterion tagged M1 has a test", () => {
    expect(m1.length).toBeGreaterThan(0);
    const { missing } = buildReportFromRepository();

    expect(missing, "M1 criteria without a test named after them").toEqual([]);
  });

  it("T-17 the report lists each criterion and its test", () => {
    const { body } = buildReportFromRepository();
    const rows = body
      .split("\n")
      .map((line) =>
        /^\| (AC-\d+) \| (Unit|Integration|Browser) \| \[[^\]]+\]\(\.\.\/tests\/[^)]+\) \| (.+) \|$/.exec(
          line,
        ),
      )
      .filter((row) => row !== null);
    const listed = [...new Set(rows.map((row) => row[1]))];

    expect(listed).toEqual(m1.map(({ id }) => id));
    for (const row of rows) {
      expect(row[3]!.startsWith(row[1]!)).toBe(true);
    }
  });

  it("T-17 the report is up to date", () => {
    expect(
      existsSync(REPORT_PATH),
      "Run `npm run report:acceptance` to create the report.",
    ).toBe(true);
    const { header, body: committed } = splitReport(
      readFileSync(REPORT_PATH, "utf8"),
    );

    expect(
      header,
      "The report's title and version line are missing. Run `npm run report:acceptance`.",
    ).toMatch(
      /^# Acceptance test report\n\n\*\*Assisted Shopping Platform: ComproParaTi\*\* · \*\*Version:\*\* \d+\.\d+ · \*\*Date:\*\* [A-Z][a-z]+ \d{1,2}, \d{4}$/,
    );
    expect(
      committed,
      "The acceptance test report is out of date. Run `npm run report:acceptance`.",
    ).toBe(buildReportFromRepository().body);
  });
});

describe("reading the PRD and the tests", () => {
  const prd = [
    "## 16. Something else",
    "| AC-00 | M1 | Not in section 17 |",
    "## 17. Acceptance criteria",
    "### 17.1 Account",
    "| # | Milestone | Given |",
    "| --- | --- | --- |",
    "| AC-01 | M1 | A new user |",
    "| AC-07 | M2 | A member |",
    "### 17.2 Groups",
    "| AC-10 | M1, M2 | A buyer |",
    "## 18. Future features",
    "| AC-99 | M1 | Not in section 17 |",
  ].join("\n");

  it("T-17 reads the criteria of section 17 with their section and milestones", () => {
    expect(readCriteria(prd)).toEqual([
      { id: "AC-01", milestones: ["M1"], section: "17.1 Account" },
      { id: "AC-07", milestones: ["M2"], section: "17.1 Account" },
      { id: "AC-10", milestones: ["M1", "M2"], section: "17.2 Groups" },
    ]);
  });

  const read = (file: string, text: string) =>
    findTests([{ file, text }]).map(({ id, level, name }) => ({
      id,
      level,
      name,
    }));

  it("T-17 a template literal name counts, as written", () => {
    const text = [
      "for (const language of ['es', 'en']) {",
      "  test(`AC-10 joins as a buyer (${language})`, async () => {});",
      "}",
      'it(\n  "AC-01 gets a group",\n  () => {},\n);',
      'it("AC-1000 is another criterion", () => {});',
      'it("FR-06 is not a criterion", () => {});',
    ].join("\n");

    expect(read("tests/e2e/x.spec.ts", text)).toEqual([
      {
        id: "AC-10",
        level: "Browser",
        name: "AC-10 joins as a buyer (${language})",
      },
      { id: "AC-01", level: "Browser", name: "AC-01 gets a group" },
      { id: "AC-1000", level: "Browser", name: "AC-1000 is another criterion" },
    ]);
    expect(read("tests/unit/x.test.ts", 'it("AC-01 a", () => {});')).toEqual([
      { id: "AC-01", level: "Unit", name: "AC-01 a" },
    ]);
  });

  it("T-17 a file the test runners don't run doesn't count", () => {
    const text = 'test("AC-01 in a helper", () => {});';

    expect(read("tests/e2e/support.ts", text)).toEqual([]);
    expect(read("tests/unit/helpers.ts", text)).toEqual([]);
    expect(read("tests/integration/x.spec.ts", text)).toEqual([]);
    expect(read("tests/support/x.test.ts", text)).toEqual([]);
  });

  it("T-17 a skipped test, or one inside a skipped group, doesn't count", () => {
    const text = [
      'test.skip("AC-01 skipped", () => {});',
      'test.fixme("AC-02 to fix", () => {});',
      'it.todo("AC-03 to do");',
      'test.fail("AC-04 expected to fail", () => {});',
      'describe.skip("group", () => { it("AC-05 in a skipped group", () => {}); });',
      'test.describe.fixme("group", () => { test("AC-06 in a group to fix", () => {}); });',
      'test.describe("group", () => { test("AC-07 counts", ({ browserName }) => {',
      '  test.skip(browserName === "webkit", "Not in WebKit.");',
      "}); });",
      'test.only("AC-08 counts", () => {});',
    ].join("\n");

    expect(read("tests/e2e/x.spec.ts", text).map(({ id }) => id)).toEqual([
      "AC-07",
      "AC-08",
    ]);
  });

  it("T-17 the report names criteria without a test, and its header changes only with its body", () => {
    const parsed = readCriteria(prd);
    const tests = findTests([
      {
        file: "tests/integration/x.test.ts",
        text: 'it("AC-01 a | b", () => {});',
      },
    ]);
    const { body, missing } = buildReport(parsed, tests);

    expect(missing).toEqual(["AC-10"]);
    expect(body).toContain(
      "| AC-01 | Integration | [x.test.ts](../tests/integration/x.test.ts) | AC-01 a \\| b |",
    );
    expect(body).toContain("| AC-10 | — | — | No test |");
    expect(body).not.toContain("AC-07");

    const first = renderReport(
      undefined,
      body,
      new Date("2026-12-15T12:00:00Z"),
    );
    expect(first).toContain("**Version:** 1.0 · **Date:** December 15, 2026");
    const later = new Date("2027-01-04T12:00:00Z");
    expect(renderReport(first, body, later)).toBe(first);
    const changed = renderReport(first, `${body}\nMore.\n`, later);
    expect(changed).toContain("**Version:** 1.1 · **Date:** January 4, 2027");
    expect(splitReport(changed).body).toBe(`${body}\nMore.\n`);
  });
});
