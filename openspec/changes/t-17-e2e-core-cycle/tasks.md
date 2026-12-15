## 1. Acceptance test report

- [x] 1.1 Build `scripts/acceptance-test-report.ts` (new) with `readCriteria`, `findTests`, and `buildReport`, reading PRD §17's tables and the `test` and `it` calls in `tests/unit`, `tests/integration`, and `tests/e2e` with the TypeScript compiler API (design decision 2). Verify with `npx tsc --noEmit`.
- [x] 1.2 Add `scripts/generate-acceptance-test-report.ts` (new) and the npm script `report:acceptance` in `package.json`. It writes `docs/10-ACCEPTANCE-TEST-REPORT.md`, keeping the header when the body is unchanged and otherwise raising the minor version and setting today's date. Run it to create the report. Verify with `npm run report:acceptance` twice: the second run changes nothing.
- [x] 1.3 Add `T-17 every acceptance criterion tagged M1 has a test` to `tests/unit/acceptance-test-report.test.ts` (new), failing with the IDs of the criteria without a test. Add parser cases: a test declared with `.skip`, `.fixme`, `.todo`, or `.fail` isn't counted, nor is one inside a `describe` or `test.describe` declared with `.skip` or `.fixme`, and a template literal name is. Verify with `npm test -- acceptance-test-report`.
- [x] 1.4 Add `T-17 the report lists each criterion and its test`: one entry per M1 criterion, in PRD order, each with at least one test by level, file, and name. Verify that it passes.
- [x] 1.5 Add `T-17 the report is up to date`: the committed body equals the built body, and the failure message says to run `npm run report:acceptance`. Verify that it passes, and that it fails after renaming an AC test locally without regenerating (then undo the rename).

## 2. Core cycle

- [x] 2.1 Add `tests/e2e/core-cycle.spec.ts` (new) with `T-17 the core cycle works end to end (${language})` for `es` and `en`, split into `test.step`s for flows A, B, C, E, and F, using the screens Welcome, One last step, Lists, Group (address sheet and invite sheet), Invitation, To buy, the item page, My purchases, and the Mark as shipped sheet, with the member in the test's page and the buyer in a second context (design decision 1). Verify with `npx playwright test core-cycle` in both projects.

## 3. Accessibility checks

- [x] 3.1 Compare each screen and state row in `design/screens.md`, and each sheet and dialog, with the existing accessibility checks in `tests/e2e`. For any state without a check beyond those in design decision 3, add a scenario to the screen's delta spec with `/opsx:update`, then a task here, before writing its check.
- [x] 3.2 Add `T-17 every loading state has no accessibility violations (${language})` to `tests/e2e/app-shell.spec.ts`: the shell's own loading state through Profile, and the loading states of Group, the person page (opened from People), To buy, and My purchases, each held with `holdScreen`. Verify with `npx playwright test app-shell`.
- [x] 3.3 Add `T-17 the sheet's field errors have no accessibility violations (${language})` and `T-17 the sheet after a refused shipment has no accessibility violations (${language})`, which uses `expectNoAccessibilityViolationsAfterRefresh` (design decision 3), to `tests/e2e/shipping.spec.ts`. Verify with `npx playwright test shipping`.
- [x] 3.4 Add `T-17 My purchases with items selected has no accessibility violations (${language})` to `tests/e2e/purchases.spec.ts`. Verify with `npx playwright test purchases`.
- [x] 3.5 Add `T-17 the invite sheet after a failed save has no accessibility violations (${language})` and `T-17 the address form after a failed save has no accessibility violations (${language})` to `tests/e2e/group.spec.ts`. Verify with `npx playwright test group`.
- [x] 3.6 Add `T-17 To buy after a failed reservation has no accessibility violations (${language})` to `tests/e2e/to-buy.spec.ts`. Verify with `npx playwright test to-buy`.
- [x] 3.7 Add `T-17 the Invitation screen after a failed accept has no accessibility violations (${language})` to `tests/e2e/invitations.spec.ts`. Verify with `npx playwright test invitations`.
- [x] 3.8 Add `T-17 the item page after a failed release has no accessibility violations (${language})` and `T-17 the I bought it sheet after a failed save has no accessibility violations (${language})` to `tests/e2e/item-page.spec.ts`. Verify with `npx playwright test item-page`.
- [x] 3.10 Add `T-17 a pending invitation after a failed cancel has no accessibility violations (${language})` and `T-17 an address after a failed delete has no accessibility violations (${language})` to `tests/e2e/group.spec.ts`. Verify with `npx playwright test group`.
- [x] 3.11 Add `T-17 the Couldn't buy it sheet after a failed save has no accessibility violations (${language})` to `tests/e2e/item-page.spec.ts`. Verify with `npx playwright test item-page`.
- [x] 3.12 Add `T-17 the New list sheet after a failed save has no accessibility violations (${language})` to `tests/e2e/lists.spec.ts`, `T-17 the person page after a failed save has no accessibility violations (${language})` to `tests/e2e/people.spec.ts`, and `T-17 Welcome after a failed sign-in has no accessibility violations (${language})` to `tests/e2e/welcome.spec.ts`. Verify with `npx playwright test lists people welcome`.
- [x] 3.9 Run the documented manual check `T-17 the error screens have no accessibility violations` (design decision 3): make a screen in the shell and one outside it throw on a local run, run the axe WCAG 2.1 AA checks on each error screen in Spanish and in English, restore the screens, and keep the results for the pull request. Verify with `git status` that no change to `src/` remains.

## 4. Documents

- [x] 4.1 In `docs/07-SECURITY-AND-TESTING.md`, add `npm run report:acceptance` to §2.5's table. In §2.6's acceptance criteria bullet, link `docs/10-ACCEPTANCE-TEST-REPORT.md` in place of "the report in T-17", and say that adding, renaming, or removing a test named after an M1 criterion, or changing a criterion's milestone, means running `npm run report:acceptance` in the same commit. Bump the version and date.
- [x] 4.2 In `docs/03-ARCHITECTURE.md`, name the acceptance test report in §2's `scripts/` line and `10-ACCEPTANCE-TEST-REPORT.md` in its `docs/` line, and in §1.6 add the report to the purposes of the `typescript` row (the compiler API reads the test names) and the `tsx` row (runs the report script). Bump the version and date.
- [x] 4.3 In `readme.md`, add `10-ACCEPTANCE-TEST-REPORT.md` to the documentation table.
- [x] 4.4 Run `npm run report:acceptance` again so the report includes this change's tests, then `npm run check:links`. Verify that both pass and the report test passes.

## 5. Full suite

- [x] 5.1 Run `npm run test:e2e` in full, in Chromium and WebKit. Fix any test that is wrong; stop and raise any product bug with the user as its own ticket. Verify that every test passes or is skipped only in WebKit as today.
- [x] 5.2 Run `npm run test:coverage`, `npm run lint`, and `npx tsc --noEmit`. Verify that all pass and the services stay at or above 80% line coverage (`T-17 the domain services meet the coverage target`).
- [ ] 5.3 After the pull request is opened, check that its CI run passes every check (`T-17 every acceptance criterion tagged M1 has a passing test`, `T-17 the domain services meet the coverage target`), and record it in the pull request.
