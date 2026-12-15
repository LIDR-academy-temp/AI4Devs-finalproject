# T-17 End-to-end test of the core cycle and test suite completion

**Issue:** [#43](https://github.com/ojordan0/AI4Devs-finalproject/issues/43) · **Ticket:** [docs/08-WORK-TICKETS.md, T-17](../../../docs/08-WORK-TICKETS.md#t-17-end-to-end-test-of-the-core-cycle-and-test-suite-completion) · **Branch:** `chore/t-17-e2e-core-cycle`

**Covers:** Epic E-08. Stories: none (foundation work). Functional requirements, business rules, and acceptance criteria: none of its own. The ticket verifies milestone 1 as a whole: flows A, B, C, E, and F ([UX design §1](../../../docs/02-UX-DESIGN.md#1-user-flows), [PRD §8.1](../../../docs/01-PRD.md#81-milestone-1-core-cycle-end-to-end)), every acceptance criterion tagged M1 in [PRD §17](../../../docs/01-PRD.md#17-acceptance-criteria), and the coverage targets in [Security and testing §2.6](../../../docs/07-SECURITY-AND-TESTING.md#26-coverage-targets). Its scenarios are named after the ticket and its conditions, as §2.6 describes for tickets without acceptance criterion IDs.

## Why

T-16 closed the last step of the core cycle, so milestone 1's features are built. Each ticket tested its own part, but nothing yet proves that one new family and one new buyer can go through the whole cycle in the app, in both languages and on an iPhone, and nothing shows in one place that every M1 acceptance criterion has a test. Milestone 1, and the final course delivery on December 18, 2026, are complete only when both are shown ([Security and testing §2.6](../../../docs/07-SECURITY-AND-TESTING.md#26-coverage-targets), [PRD §8.1](../../../docs/01-PRD.md#81-milestone-1-core-cycle-end-to-end)).

## What Changes

- **The core cycle in one browser test.** A new scenario goes through flows A, B, C, E, and F through the screens only, with two people side by side in separate browser sessions:
  - A new member signs up on Welcome with the development sign-in, completes One last step, and lands on Lists (flow A).
  - They add an item with the quick field (flow B), and a delivery address in Group, so flow F has one to choose.
  - In Group they invite a buyer and create the link (flow C). The link is read from the screen, not the clipboard, which WebKit tests can't read.
  - A new buyer opens the link, signs up, completes One last step, accepts, and lands on To buy (flow C).
  - The buyer reserves the item on To buy, opens it, and marks it as purchased (flow E). In My purchases they select it, ship it to the preselected default address, and see the shipping details (flow F).
  - After the reservation, the purchase, and the shipment, the member sees the item's new status (PRD §8.1).
  - It runs in Spanish and in English, on the Chromium phone screen and the WebKit iPhone screen that `playwright.config.ts` already defines.
- **A report of the M1 acceptance criteria and their tests.** A script reads the acceptance criteria tagged M1 from PRD §17 and the test names in `tests/`, and writes a new document listing each criterion with every test whose name starts with its ID, by file and level. A unit test fails when an M1 criterion has no test, or when the committed report differs from what the script produces, so the report can't drift. Today all 58 M1 criteria have at least one test.
- **Accessibility checks on every M1 screen.** Every screen and state in `design/screens.md` already runs the automated WCAG 2.1 AA checks, except a few states, which get checks: the loading states of the shell (through Profile), Group, the person page, To buy, and My purchases; the shipping sheet with its field errors and after a refused shipment; My purchases with items selected for shipping; and the failed saves of the invite sheet, the address form, a reservation on To buy, an accept on the Invitation screen, a release on the item page, the I bought it and Couldn't buy it sheets, the New list sheet, the person form, cancelling a pending invitation, and deleting an address; and Welcome after a failed sign-in. The two error screens get a documented manual accessibility check (decision 1).
- **The full suite passes.** The browser tests, the unit and integration tests, and the coverage target pass together on the branch. The domain services are at 100% line coverage today, above the 80% target that CI already enforces.
- **Decided by the project owner.** The proposal review left two questions open. The user decided each one while reviewing the proposal, accepting the review's recommendation:
  1. **The error screens' accessibility.** The ticket asks for automated accessibility checks on every M1 screen, but a browser test can't make the error screens (in the shell and outside it) appear without code that exists only for tests, which the `screen-states` spec already rejected for their behavior. *Decided:* a documented manual check. On a local run, a screen is made to fail in the shell and outside it, the same axe WCAG 2.1 AA checks run in Spanish and in English, the screen is restored, and the results are recorded in the pull request. A scenario in the `screen-states` delta says so. *Reason:* it checks the two screens with the same rules as every other screen without adding test-only code to the app, and it follows the decision the `screen-states` spec already made.
  2. **Where the report lives.** No document said. *Decided:* `docs/10-ACCEPTANCE-TEST-REPORT.md`, after the setup checklist, generated by `npm run report:acceptance` and kept current by a unit test, linked from the readme's documentation table and from Security and testing §2.6. *Reason:* it follows the documents' numbering and the generated `docs/openapi.yaml` precedent, gives T-18 and readers a permanent link, and is covered by the link check.
- **Settled by the documents:**
  - **The report's header.** Documents carry a version and date (CLAUDE.md, Documentation). The script keeps the header when the list is unchanged and raises the version and sets today's date when it changes, so the up-to-date check compares only the list.
  - **"Has a passing test".** The report lists each M1 criterion and its test, and passing is shown by CI (Security and testing §2.6). The report doesn't record a test run's results, which would change on every run.

## Capabilities

### New Capabilities

- `core-cycle`: the end-to-end browser scenario of milestone 1's core cycle, in both languages and both browsers.
- `acceptance-test-report`: the generated list of M1 acceptance criteria and their tests, the check that each has one, and the check that the committed list is current.

### Modified Capabilities

- `screen-states`: the loading states of the shell, Group, the person page, To buy, and My purchases pass the automated accessibility checks, and the error screens pass the same checks in a documented manual check (decision 1).
- `shipping-sheet`: the sheet with its field errors, and after a refused shipment, passes the automated accessibility checks.
- `group-screen`: the invite sheet and the address form after a failed save, a pending invitation after a failed cancel, and an address after a failed delete pass the automated accessibility checks.
- `to-buy-screen`: To buy after a failed reservation passes the automated accessibility checks.
- `invitation-screen`: the Invitation screen after a failed accept passes the automated accessibility checks.
- `item-page`: the item page after a failed release, and the I bought it and Couldn't buy it sheets after a failed save, pass the automated accessibility checks.
- `onboarding`: Welcome after a failed sign-in passes the automated accessibility checks.
- `lists-screen`: the New list sheet after a failed save passes the automated accessibility checks.
- `people-screen`: the person page after a failed save passes the automated accessibility checks.
- `purchases-screen`: My purchases with items selected for shipping passes the automated accessibility checks.

## Non-goals

| Left out | Owner |
| --- | --- |
| Milestone 2 acceptance criteria in the report | Milestone 2 tickets |
| Flows D and G to L, beyond what their own tickets test | Their tickets; most are milestone 2 |
| Changing any screen, endpoint, or rule. A failure that is a product bug stops the work and becomes its own ticket | — |
| Deployment evidence and the final documentation | T-18 |
| Visual regression and load tests | Out of scope for the MVP ([Security and testing §2.8](../../../docs/07-SECURITY-AND-TESTING.md#28-out-of-scope-for-the-mvp)) |

## Impact

- **Tests (new):** `tests/e2e/core-cycle.spec.ts`; `tests/unit/acceptance-test-report.test.ts`.
- **Tests (existing):** `tests/e2e/app-shell.spec.ts`, `group.spec.ts`, `to-buy.spec.ts`, `purchases.spec.ts`, `shipping.spec.ts`, `invitations.spec.ts`, `item-page.spec.ts`, `welcome.spec.ts`, `lists.spec.ts`, and `people.spec.ts` gain accessibility checks; `tests/e2e/support.ts` (reused: `expectNoAccessibilityViolations`, `holdScreen`, `newEmail`).
- **Scripts (new):** `scripts/acceptance-test-report.ts` and `scripts/generate-acceptance-test-report.ts`, with the npm script `report:acceptance` in `package.json` (existing).
- **Documents:**
  - `docs/10-ACCEPTANCE-TEST-REPORT.md` (new, generated).
  - `docs/07-SECURITY-AND-TESTING.md` (existing): §2.5 lists `npm run report:acceptance`; §2.6 links the report and says when to run the command.
  - `docs/03-ARCHITECTURE.md` (existing): §2's `scripts/` and `docs/` lines name the report, and §1.6's `typescript` and `tsx` rows name its uses.
  - `readme.md` (existing): the documentation table links the report.
  - `openspec/specs/core-cycle`, `acceptance-test-report` (new on archive), `screen-states`, `shipping-sheet`, `purchases-screen`, `group-screen`, `to-buy-screen`, `invitation-screen`, `item-page`, `onboarding`, `lists-screen`, `people-screen` (existing).
- **Application code, tables, endpoints, and components:** none changed.
- **Dependencies:** none added. The script uses `typescript` and `tsx`, already listed in Architecture §1.6.
