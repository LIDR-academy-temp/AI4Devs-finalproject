import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

import ts from "typescript";

// Builds docs/10-ACCEPTANCE-TEST-REPORT.md: each acceptance criterion tagged
// M1 in docs/01-PRD.md, section 17, with the tests whose names start with its
// ID (docs/07-SECURITY-AND-TESTING.md, section 2.6). Run from the repository
// root, like the other scripts.

const ROOT = process.cwd();
export const PRD_PATH = join(ROOT, "docs/01-PRD.md");
export const REPORT_PATH = join(ROOT, "docs/10-ACCEPTANCE-TEST-REPORT.md");
const TEST_FOLDERS = ["unit", "integration", "e2e"] as const;

export type Criterion = {
  id: string;
  milestones: string[];
  /** The PRD heading the criterion is under, such as "17.1 Account". */
  section: string;
};

export type Level = "Unit" | "Integration" | "Browser";

export type NamedTest = {
  id: string;
  level: Level;
  /** Repository-relative, with forward slashes. */
  file: string;
  name: string;
};

export type TestFile = { file: string; text: string };

const LEVELS: Record<(typeof TEST_FOLDERS)[number], Level> = {
  unit: "Unit",
  integration: "Integration",
  e2e: "Browser",
};
const LEVEL_ORDER: Level[] = ["Unit", "Integration", "Browser"];

/** The rows of PRD section 17's tables, in the PRD's order. */
export function readCriteria(prd: string): Criterion[] {
  const criteria: Criterion[] = [];
  let inSection = false;
  let section = "";
  for (const line of prd.split("\n")) {
    if (line.startsWith("## ")) {
      inSection = line.startsWith("## 17.");
      continue;
    }
    if (!inSection) continue;
    const heading = /^### (17\.\d+ .+)$/.exec(line);
    if (heading) {
      section = heading[1]!.trim();
      continue;
    }
    const row = /^\|\s*(AC-\d+)\s*\|\s*([^|]+?)\s*\|/.exec(line);
    if (row) {
      criteria.push({
        id: row[1]!,
        milestones: row[2]!.split(",").map((milestone) => milestone.trim()),
        section,
      });
    }
  }
  return criteria;
}

/** The test files the report reads: every `.ts` file in tests/unit, tests/integration, and tests/e2e. */
export function readTestFiles(root = ROOT): TestFile[] {
  const files: TestFile[] = [];
  for (const folder of TEST_FOLDERS) {
    const base = join(root, "tests", folder);
    const entries = readdirSync(base, { recursive: true, encoding: "utf8" });
    for (const entry of entries.filter((name) => name.endsWith(".ts")).sort()) {
      const path = join(base, entry);
      files.push({
        file: relative(root, path).split(sep).join("/"),
        text: readFileSync(path, "utf8"),
      });
    }
  }
  return files;
}

/** The level of a test file, from its folder under tests/. */
/**
 * The level of a file the test runners run, from its folder under tests/;
 * undefined for any other file, such as a helper. Vitest runs `*.test.ts`
 * (vitest.config.mts), and Playwright `*.spec.ts` and `*.test.ts`.
 */
function levelOf(file: string): Level | undefined {
  const folder = file.split("/")[1] as keyof typeof LEVELS;
  const runs = folder === "e2e" ? /\.(spec|test)\.ts$/ : /\.test\.ts$/;
  return runs.test(file) ? LEVELS[folder] : undefined;
}

const SKIPPING = new Set(["skip", "fixme", "todo", "fail"]);

/** `test` or `it`, optionally through a modifier: returns the modifier, or "" for none. */
function testCall(callee: ts.Expression): string | undefined {
  if (ts.isIdentifier(callee)) {
    return callee.text === "test" || callee.text === "it" ? "" : undefined;
  }
  if (
    ts.isPropertyAccessExpression(callee) &&
    ts.isIdentifier(callee.expression) &&
    (callee.expression.text === "test" || callee.expression.text === "it")
  ) {
    const modifier = callee.name.text;
    return modifier === "only" || SKIPPING.has(modifier) ? modifier : undefined;
  }
  return undefined;
}

/** `describe.skip`, `describe.fixme`, `test.describe.skip`, and the like. */
function isSkippedDescribe(callee: ts.Expression): boolean {
  if (!ts.isPropertyAccessExpression(callee)) return false;
  if (!SKIPPING.has(callee.name.text)) return false;
  const target = callee.expression;
  if (ts.isIdentifier(target)) return target.text === "describe";
  return (
    ts.isPropertyAccessExpression(target) &&
    target.name.text === "describe" &&
    ts.isIdentifier(target.expression) &&
    target.expression.text === "test"
  );
}

/** A string or template literal's text as written, placeholders included. */
function literalText(node: ts.Expression): string | undefined {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    return node.text;
  }
  if (ts.isTemplateExpression(node)) {
    return node.getText().slice(1, -1);
  }
  return undefined;
}

/**
 * The tests whose names start with an acceptance criterion ID. Tests declared
 * as skipped, to do, or expected to fail, or inside a skipped group, are left
 * out. A test that skips itself in one browser, inside its body, still counts.
 */
export function findTests(files: TestFile[]): NamedTest[] {
  const found: NamedTest[] = [];
  for (const { file, text } of files) {
    const level = levelOf(file);
    if (!level) continue;
    const source = ts.createSourceFile(
      file,
      text,
      ts.ScriptTarget.Latest,
      true,
    );
    const visit = (node: ts.Node, skipped: boolean): void => {
      if (ts.isCallExpression(node)) {
        if (isSkippedDescribe(node.expression)) skipped = true;
        const modifier = testCall(node.expression);
        const [first] = node.arguments;
        const name = first && literalText(first);
        const id = name && /^(AC-\d+)(?=\s|$)/.exec(name)?.[1];
        if (
          modifier !== undefined &&
          !SKIPPING.has(modifier) &&
          !skipped &&
          name &&
          id
        ) {
          found.push({ id, level, file, name });
        }
      }
      ts.forEachChild(node, (child) => visit(child, skipped));
    };
    visit(source, false);
  }
  return found;
}

/** Keeps a test name from breaking the table. */
function cell(text: string): string {
  return text.replaceAll("|", "\\|").replaceAll("<", "&lt;");
}

function byLevelThenFile(a: NamedTest, b: NamedTest): number {
  return (
    LEVEL_ORDER.indexOf(a.level) - LEVEL_ORDER.indexOf(b.level) ||
    a.file.localeCompare(b.file)
  );
}

export type Report = {
  /** The document after its header line. */
  body: string;
  /** The M1 criteria with no test. */
  missing: string[];
};

/** The report's body for the criteria tagged M1, and the criteria with no test. */
export function buildReport(criteria: Criterion[], tests: NamedTest[]): Report {
  const m1 = criteria.filter(({ milestones }) => milestones.includes("M1"));
  const testsOf = (id: string) =>
    tests.filter((test) => test.id === id).sort(byLevelThenFile);
  const missing = m1.filter(({ id }) => testsOf(id).length === 0);
  const covering = tests.filter((test) => m1.some(({ id }) => id === test.id));
  const count = (level: Level) =>
    covering.filter((test) => test.level === level).length;

  const lines = [
    "Part of the project documentation ([readme](../readme.md)). It lists every acceptance criterion tagged M1 in [PRD §17](01-PRD.md#17-acceptance-criteria), with each test whose name starts with its ID ([Security and testing §2.6](07-SECURITY-AND-TESTING.md#26-coverage-targets)): its level, its file, and its name. Whether the tests pass is shown by each pull request's CI run.",
    "",
    "This document is generated from the PRD and the test files by `npm run report:acceptance`. A unit test fails when it is out of date, so it is never edited by hand. A test name with `${…}` is one test repeated for each value, such as each language, and is listed once, as written.",
    "",
    `**Summary:** ${m1.length} criteria tagged M1, ${m1.length - missing.length} of them with at least one test. Tests named after them: ${count("Unit")} unit, ${count("Integration")} integration, and ${count("Browser")} browser tests.`,
  ];
  if (missing.length > 0) {
    lines.push(
      "",
      `**Without a test:** ${missing.map(({ id }) => id).join(", ")}.`,
    );
  }

  const sections = [...new Set(m1.map(({ section }) => section))];
  for (const section of sections) {
    lines.push(
      "",
      `## ${section}`,
      "",
      "| Criterion | Level | File | Test |",
      "| --- | --- | --- | --- |",
    );
    for (const { id } of m1.filter(
      (criterion) => criterion.section === section,
    )) {
      const own = testsOf(id);
      if (own.length === 0) {
        lines.push(`| ${id} | — | — | No test |`);
      }
      for (const test of own) {
        const fileName = test.file.split("/").at(-1);
        lines.push(
          `| ${id} | ${test.level} | [${fileName}](../${test.file}) | ${cell(test.name)} |`,
        );
      }
    }
  }
  return {
    body: `${lines.join("\n")}\n`,
    missing: missing.map(({ id }) => id),
  };
}

const TITLE = "# Acceptance test report";
const HEADER_LINE =
  /^\*\*Assisted Shopping Platform: ComproParaTi\*\* · \*\*Version:\*\* (\d+)\.(\d+) · \*\*Date:\*\* .+$/m;

/** Splits a report into its header (title and version line) and its body. */
export function splitReport(document: string): {
  header: string;
  body: string;
} {
  const match = HEADER_LINE.exec(document);
  if (!match) return { header: "", body: document };
  const end = match.index + match[0].length;
  return {
    header: document.slice(0, end),
    body: document.slice(end).replace(/^\n+/, ""),
  };
}

function longDate(today: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(today);
}

/**
 * The whole document. The existing header is kept when the body hasn't
 * changed; otherwise the minor version goes up and the date is today's.
 */
export function renderReport(
  existing: string | undefined,
  body: string,
  today: Date,
): string {
  const previous = existing === undefined ? undefined : splitReport(existing);
  if (previous?.header && previous.body === body) {
    return `${previous.header}\n\n${body}`;
  }
  const version = previous?.header && HEADER_LINE.exec(previous.header);
  const next = version ? `${version[1]}.${Number(version[2]) + 1}` : "1.0";
  const header = `${TITLE}\n\n**Assisted Shopping Platform: ComproParaTi** · **Version:** ${next} · **Date:** ${longDate(today)}`;
  return `${header}\n\n${body}`;
}

/** The report built from the repository's PRD and tests. */
export function buildReportFromRepository(root = ROOT): Report {
  return buildReport(
    readCriteria(readFileSync(join(root, "docs/01-PRD.md"), "utf8")),
    findTests(readTestFiles(root)),
  );
}
