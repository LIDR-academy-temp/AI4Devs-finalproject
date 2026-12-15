# Tasks

T-39 has no acceptance criterion IDs. Its scenarios are named after the ticket, as [Security and testing §2.6](../../../docs/07-SECURITY-AND-TESTING.md#26-coverage-targets) describes: "T-39 a signed-out person sees what a buyer does" (task 2.1), "T-39 a signed-in user sees what a member does" (task 2.2), "T-39 a message screen shows no role line" (task 2.3), and "T-39 the screen with the line at 360 px and 1280 px" (task 4.2, a documented manual check, plus the existing accessibility test). The ticket's "Done when" conditions map to them as follows:

- **The line for the invitation's role under the role, signed out and signed in, from the translation files in Spanish and English:** tasks 1.1, 2.1, 2.2, and 3.1.
- **The line follows DESIGN.md and the role row of `design/stitch/03-invitation`:** task 3.1, checked in task 4.2.
- **A browser test checks the line for a member and a buyer invitation:** tasks 2.1 and 2.2.
- **The screen is checked at 360 px and 1280 px in both languages:** task 4.2.
- **All tests pass:** group 5.

Of the definition of done, items 3, 4, and 5 apply. Item 3 is group 5; no endpoint changes, so the OpenAPI document is unchanged. Item 4 is task 1.1, and item 5 is task 4.1.

The screen has no loading, empty, or error state of its own for the line: the page renders on the server with the invitation already loaded, and the no-longer-valid and already-in-group states are covered by task 2.3.

## 1. Translations

- [x] 1.1 Add `invitation.roleDescription.member` and `invitation.roleDescription.buyer` to `src/i18n/en.json` and `src/i18n/es.json`, with the text from UX §2.10, and regenerate `src/i18n/en.d.json.ts` (`npx next typegen`, or `npm run build`) (design decision 1). They come first because the browser tests read their texts from the message files (design decision 4). Verify with `npm run test:unit -- translations`.

## 2. Browser tests first

- [x] 2.1 In `tests/e2e/invitations.spec.ts`, add "T-39 a signed-out person sees what a buyer does", for Spanish and English: with `chooseLanguage`, a signed-out person opens the seed's pending invitation (`seedInvitationCode("pending")`), and the test expects `t.invitation.roleDescription.buyer` visible in the `main` landmark and `t.invitation.roleDescription.member` with a count of 0 (design decision 4).
- [x] 2.2 In `tests/e2e/invitations.spec.ts`, add "T-39 a signed-in user sees what a member does", for Spanish and English: `inviteFromNewMember(request, { type: "member" })` creates a member invitation, `signUpOnboarded(page, { language })` signs in a new, onboarded user in the test's language, and `page.goto(path)` opens it, as in "T-08 the Invitation screen has no accessibility violations". Once **Accept** and **Decline** are visible, the test expects the member's line visible and the buyer's line with a count of 0 (design decision 4).
- [x] 2.3 In `tests/e2e/invitations.spec.ts`, add "T-39 a message screen shows no role line": the seed's expired invitation (as in AC-11) and the seed member on the pending buyer invitation (as in AC-15) show their message, and neither role's line, in Spanish or English (`messages.es` and `messages.en`), has a count above 0.
- [x] 2.4 Run `npm run test:e2e -- --grep "T-39"` before task 3 and confirm 2.1 and 2.2 fail because the line isn't visible, and 2.3 passes. Record the output for the pull request.

## 3. The role line

- [x] 3.1 In `InvitationDetails` (`src/app/(public)/invitations/[code]/invitation-screen.tsx`), turn the role block into a column that keeps the existing label and pill row, and add below it a paragraph with the `invitation.roleDescription` message for `invitation.type` in `text-body-lg text-muted-foreground`, on the same `bg-muted` surface (design decisions 2 and 3). Update the component's comment. Verify with `npx tsc --noEmit` and `npm run test:e2e -- --grep "T-39|FR-06|T-08 the Invitation screen"` in Chromium and WebKit.

## 4. Documents and checks

- [x] 4.1 In `design/screens.md`, add T-39 to the Invitation row's tickets ("T-08, T-39 → T-23"), and bump the file's version and date. Run `npm run check:links`.
- [x] 4.2 Check the Invitation screen signed out and ready to accept, for a member and a buyer invitation, in Spanish and English, at 360 px and 1280 px, against DESIGN.md and the role row of `design/stitch/03-invitation`: the line wraps without overflow, sits under the label and pill, and **Accept**, **Decline**, and the sign-in buttons keep their 48 px targets. Record the result and screenshots for the pull request.

## 5. Lint, types, and tests

- [x] 5.1 Run `npm run lint`, `npx tsc --noEmit`, and `npm test`, and fix anything that fails.
- [x] 5.2 Run `npm run test:e2e -- tests/e2e/invitations.spec.ts` in Chromium and WebKit, and confirm every test in the file passes, including the accessibility test for each state.
