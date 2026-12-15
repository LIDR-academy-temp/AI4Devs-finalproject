import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { relative } from "node:path";

import {
  buildReportFromRepository,
  renderReport,
  REPORT_PATH,
} from "./acceptance-test-report";

// `npm run report:acceptance`: writes docs/10-ACCEPTANCE-TEST-REPORT.md. A
// unit test fails when the committed file differs from what this writes.

const existing = existsSync(REPORT_PATH)
  ? readFileSync(REPORT_PATH, "utf8")
  : undefined;
const { body, missing } = buildReportFromRepository();
const document = renderReport(existing, body, new Date());

if (document === existing) {
  console.log(`${relative(process.cwd(), REPORT_PATH)} is up to date.`);
} else {
  writeFileSync(REPORT_PATH, document);
  console.log(`Wrote ${relative(process.cwd(), REPORT_PATH)}.`);
}
if (missing.length > 0) {
  console.log(`Criteria tagged M1 without a test: ${missing.join(", ")}.`);
}
