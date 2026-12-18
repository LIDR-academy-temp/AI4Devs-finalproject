# Design

## Context

- **Acceptance criteria today.** PRD §17 has 58 criteria tagged M1, in tables under §17.1 to §17.9 (`| AC-NN | M1 | …`). Every one already has at least one test whose name starts with its ID, in `tests/unit`, `tests/integration`, or `tests/e2e`. No test named after an AC is declared skipped; the three `test.skip(…)` calls in the browser tests skip FR and T tests in WebKit only.
- **Coverage today.** `vitest.config.mts` measures `src/server/services/**/*.ts` with a line threshold of 80, and CI runs `npm run test:coverage`. On `main` the services are at 100% line coverage, with 744 unit and integration tests passing.
- **Browser tests.** `playwright.config.ts` runs every test in two projects: `chromium` on a Pixel 7 and `webkit` on an iPhone 15, against a production build with a freshly seeded test database and `DEV_SIGN_IN`. Welcome shows the development sign-in form when it is on. `tests/e2e/support.ts` has `expectNoAccessibilityViolations` (WCAG 2.1 A and AA tags), `holdScreen` (keeps a screen's loading state on screen), and API shortcuts for setting up data. `tests/e2e/shipping.spec.ts` already opens a second browser context for a second person.
- **Accessibility checks today.** Every screen and state row in `design/screens.md` runs the checks in its ticket's tests, except the states the proposal lists. The error screens are a documented manual check (`screen-states`, "T-05 a failed screen can be tried again").
- **Generated documents.** `scripts/generate-openapi.ts` writes `docs/openapi.yaml` from a module (`scripts/openapi-document.ts`) that a test also uses, and CI fails when the committed file differs. The report follows the same split.
- See proposal.md for why, and the specs for the required behavior.

## Goals / Non-Goals

**Goals:**

- The core-cycle test uses the screens for every step a person takes, so it fails when any step of flows A, B, C, E, or F breaks for a user.
- The report is produced by a command and checked by a unit test, so it can't be edited by hand or drift.
- No application code changes.

**Non-Goals:**

- No change to `playwright.config.ts`, the CI workflow, or the coverage threshold: they already do what §2.1, §2.5, and §2.6 describe.
- The report doesn't record test results; CI does.

## Decisions

### 1. One core-cycle test per language, through the screens

`tests/e2e/core-cycle.spec.ts` (new) holds `T-17 the core cycle works end to end (${language})` for `es` and `en`; the two Playwright projects run each in Chromium and WebKit, so four runs in all. The test is split with `test.step` into flows A, B, C, E, and F, so a failure names the flow. It sets a longer timeout than the default, because it signs up two users and builds no data through the API.

- **Two sessions.** The member uses the test's `page`. The buyer uses a page in a second context from `browser.newContext()`, as `shipping.spec.ts` does, so both stay signed in and the member can check each status change without signing out.
- **Sign-up through Welcome.** Each person chooses the language with Welcome's selector, signs in with the development form and a fresh address from `newEmail()`, and completes One last step with a valid number and the box checked. The buyer starts from the invitation link and comes back to it after One last step.
- **The invitation link** is read from the field Group shows after **Create link**, not the clipboard, which WebKit tests can't read. **Share on WhatsApp** isn't opened: it leaves the app.
- **The delivery address** is added in Group before the invitation, so it is the group's default and the sheet preselects it (FR-27, FR-28).
- **Status changes.** After the reservation and the purchase, the member taps the shell's **Refresh** button on Lists (PRD §16) and reads the item card's status, never reloading the browser, so the step goes through the screens. After the shipment, the member opens the item's page and reads the shipping block (FR-30). Lists collapses shipped items into its Shipped section, and only the item page shows the shipping details.
- **Locators** use roles and the translated names from `messages[language]`, as the other browser tests do, so a screen in the wrong language fails the test.

*Alternative:* sign one browser out and in again for each person. Rejected: it adds steps that aren't part of the flows, and it hides a status change that only shows after a reload.
*Alternative:* set up the invitation and the purchase through the API. Rejected: those are the steps the test exists to prove.

### 2. The report: a module, a command, and a unit test

- `scripts/acceptance-test-report.ts` (new) exports pure functions:
  - `readCriteria(prdMarkdown)`: the rows of PRD §17's tables, each with its ID, milestone, and the §17.x heading it is under.
  - `findTests(files)`: for each test file, the calls to `test` and `it` whose first argument is a string or template literal starting with an `AC-` ID, read with the TypeScript compiler API. Calls through `.skip`, `.fixme`, `.todo`, or `.fail` are left out, and so are tests inside a `describe` or `test.describe` declared with `.skip` or `.fixme`; `.only` is kept, though CI forbids it. A template literal's text is shown with its `${…}` placeholders as written. The level comes from the folder: `unit`, `integration`, or `e2e` (browser). Only the files the runners run count: `*.test.ts`, and in `e2e` also `*.spec.ts`, so a helper file can't stand in for a test.
  - `buildReport(criteria, tests)`: the document body, and the list of M1 criteria with no test.
- `scripts/generate-acceptance-test-report.ts` (new) writes `docs/10-ACCEPTANCE-TEST-REPORT.md`. It runs as `npm run report:acceptance`. It keeps the existing header when the body is unchanged; otherwise it raises the minor version and sets today's date.
- `tests/unit/acceptance-test-report.test.ts` (new) has the spec's three unit scenarios: every M1 criterion has a test, the report has one entry per M1 criterion in PRD order, and the committed body equals the built body, with a failure message naming `npm run report:acceptance`. It also has small cases for the parser: a skipped AC test, or one inside a skipped `describe`, isn't counted, and a template literal name is.
- **The document** has the standard header, a paragraph saying what it lists and how it is produced, a summary line (M1 criteria and how many have a test at each level), then one table per §17.x section: criterion, level, file (a relative link), and test name. Files are linked without line numbers, so an unrelated edit doesn't make the report stale.

*Alternative:* list the tests from `vitest list` and `playwright test --list`. Rejected: `vitest list` runs the integration project's global setup, which needs Postgres, so the unit test couldn't use it.
*Alternative:* a regular expression over the test files. Rejected: names split over lines, template literals, and modifiers like `.skip` are easy to get wrong, and `typescript` is already a dependency.
*Alternative:* a CI step that runs the command and compares, like the OpenAPI check. Rejected: the unit test does the same with no change to CI or to Infrastructure §3, and fails on a developer's machine before a push.

### 3. Accessibility checks for the states that lack them

Each new check follows the existing tests' pattern: Spanish and English, `expectNoAccessibilityViolations` once the state is on screen. The refused shipment is the exception: the sheet refreshes the screen behind it (BR-20), so its check uses `expectNoAccessibilityViolationsAfterRefresh`, as the item page's refused-change check does.

| State | Where | How it is reached |
| --- | --- | --- |
| Loading: shell (through Profile), Group, To buy, My purchases | `tests/e2e/app-shell.spec.ts`, beside the T-19 loading test | `holdScreen` on the screen's address, then its tab or link |
| Loading: person page | `tests/e2e/app-shell.spec.ts`, the same test | `holdScreen` on `**/people/<id>**`, then open a person from People |
| The shipping sheet's field errors | `tests/e2e/shipping.spec.ts`, "languages and accessibility" | **Done** with no service and tomorrow's date, as AC-70 and AC-71 do |
| The shipping sheet after a refused shipment | `tests/e2e/shipping.spec.ts`, "languages and accessibility" | The item goes back to reserved while the sheet is open, then **Done**, as "FR-29 a refused shipment refreshes the screen" does |
| My purchases with items selected | `tests/e2e/purchases.spec.ts`, "languages and accessibility" | Check a purchased item's box |
| The invite sheet after a failed save | `tests/e2e/group.spec.ts`, beside the T-08 check | `page.route` aborts the invitation `POST`, then **Create link**, as "T-08 a failed invitation keeps what the member typed" does |
| The address form after a failed save | `tests/e2e/group.spec.ts`, beside the T-15 check | `page.route` aborts the address `POST`, then **Save**, as "FR-27 a failed save keeps what the member typed" does |
| To buy after a failed reservation | `tests/e2e/to-buy.spec.ts`, "languages and accessibility" | `page.route` aborts the reservation, then **I'll buy it**, as "T-12 I'll buy it with no answer changes nothing" does |
| The Invitation screen after a failed accept | `tests/e2e/invitations.spec.ts`, beside the T-08 check | `page.route` aborts `**/accept`, then **Accept**, as "T-08 a failed accept keeps the invitation on screen" does |
| The item page after a failed release | `tests/e2e/item-page.spec.ts`, "languages and accessibility" | `page.route` aborts the release, then **Release**, as "T-12 Release with no answer changes nothing" does |
| The I bought it sheet after a failed save | `tests/e2e/item-page.spec.ts`, "languages and accessibility" | `page.route` aborts the purchase, then save the sheet, as "T-12 I bought it with no answer keeps the sheet and the note" does |
| The Couldn't buy it sheet after a failed save | `tests/e2e/item-page.spec.ts`, "languages and accessibility" | `page.route` aborts `**/items/*/unavailable`, then save the sheet with a note |
| A pending invitation after a failed cancel | `tests/e2e/group.spec.ts`, beside the T-08 check | `page.route` aborts the invitation `DELETE`, then **Cancel invitation** |
| An address after a failed delete | `tests/e2e/group.spec.ts`, beside the T-15 check | `page.route` aborts the address `DELETE`, then confirm the delete |
| The New list sheet after a failed save | `tests/e2e/lists.spec.ts`, "languages and accessibility" | `page.route` aborts `**/groups/*/lists`, then save a name |
| The person page after a failed save | `tests/e2e/people.spec.ts`, "languages and accessibility" | `page.route` aborts `**/groups/*/recipients`, then save a name |
| Welcome after a failed sign-in | `tests/e2e/welcome.spec.ts` | Open `/?error=sign-in`, where Google sign-in returns after a failure |

The two error screens are checked by hand (proposal, decision 1): on a local run, `src/app/(app)/error.tsx`'s screen is reached by making a screen in the shell throw while it renders, and `src/app/error.tsx`'s by making a screen outside it throw. The same `AxeBuilder` rules run in Spanish and in English from a one-off Playwright script in the scratch folder, not in `tests/`, and the throw is removed. The results go in the pull request.

The work starts by checking each row of `design/screens.md`, and each sheet, dialog, and failed save, against the existing checks. Any further state found without one gets a scenario in the screen's delta spec through `/opsx:update` before its check is written, so each check is named and verified as §2.6 requires.

### 4. Documents

- `docs/07-SECURITY-AND-TESTING.md`: §2.5 gains the `npm run report:acceptance` row. §2.6's acceptance criteria bullet links the report in place of "the report in T-17", and says that adding, renaming, or removing a test named after an M1 criterion, or changing a criterion's milestone, means running `npm run report:acceptance` in the same commit.
- `docs/03-ARCHITECTURE.md`: in §2, the `scripts/` line names the acceptance test report, and the `docs/` line names `10-ACCEPTANCE-TEST-REPORT.md`. In §1.6, the `typescript` row's purpose adds reading the test names for the report with the compiler API, and the `tsx` row's adds running the report script.
- `readme.md`: the documentation table gains `10-ACCEPTANCE-TEST-REPORT.md`.
- Each changed document's version and date go up, and `npm run check:links` passes.

## Risks / Trade-offs

- **The full browser suite may fail or be flaky in places T-17 runs it for the first time together, such as WebKit.** → A failing test that is wrong is fixed in this ticket. A failure that is a product bug stops the work and is raised with the user as its own ticket, since T-17 changes no application code. A flaky test is fixed or disabled with a linked issue the same day (§2.5).
- **The core-cycle test is long, and slow in WebKit.** → `test.step` names the failing flow, and the test has its own timeout. It runs four times, which adds about a minute to CI.
- **A test named after an AC in a way the parser doesn't read**, such as a name built from a variable, wouldn't be counted. → The unit test fails, naming the criterion, so the gap is visible; such a test is renamed to start with a literal ID.
- **The report goes stale whenever an AC test is renamed.** → Intended: the unit test says which command to run, and §2.6 says to run it in the same commit.
- **A PRD change that adds an M1 criterion fails `npm test` until the criterion has a test**, including the proposal-only commit that CLAUDE.md's "Starting a ticket" step 5 makes. → No hook runs the tests on commit, and CI checks the pull request's head, which has the criterion's test.
