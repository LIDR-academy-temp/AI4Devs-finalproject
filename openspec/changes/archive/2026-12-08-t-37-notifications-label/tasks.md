# Tasks

T-37 has no acceptance criterion IDs. Its scenarios are named after the ticket, as [Security and testing §2.6](../../../docs/07-SECURITY-AND-TESTING.md#26-coverage-targets) describes: "T-37 no screen shows an unformatted text in Spanish or English" (task 1.2), "T-37 no screen logs a formatting error in development" (task 5.3, a documented manual check), "T-37 a text formatted without its variables fails a test" (task 3.3), "T-37 the notifications region is named in the page's language" (task 1.3), and "T-37 a toast is announced after the translated word for a notification" (task 1.4). The ticket's "Done when" conditions map to them as follows:

- **No screen logs a formatting error in Spanish or English:** task 5.3, checked by hand in development, because a production build logs none (design decision 4). Tasks 1.2 and 2.3 check that no screen shows unformatted text, and the type check in group 3 covers the cause, in server code too.
- **The notifications region's accessible name is the translated text:** tasks 1.3 and 2.3.
- **A test fails if a string is formatted without its variables:** tasks 3.3 to 3.5 and the type check in CI.
- **All tests pass:** group 5.

Of the definition of done, items 3, 4, and 5 apply. Item 3 is group 5; no endpoint changes, so the OpenAPI document is unchanged. Item 4 is task 2.1, and item 5 is group 4.

## 1. Browser tests first

- [x] 1.1 Revert `tests/e2e/support.ts` to `main`: the `collectPageErrors` and `collectFormattingErrors` helpers aren't needed, because a production build logs no formatting errors (design decision 4). Verify that `git diff main -- tests/e2e/support.ts` is empty and that `npx tsc --noEmit` passes.
- [x] 1.2 In `tests/e2e/app-shell.spec.ts`, replace the console-based test with "T-37 no screen shows an unformatted text in Spanish or English". It uses a helper in the same file that reads the page's visible text and its `aria-label`, `title`, `alt`, and `placeholder` attributes, and returns each unfilled variable (`{name}`) and each whole message key from `en.json` it finds. For Spanish and then English, one user goes through the screens below; on each, the test waits for the level-1 heading and expects the helper to find nothing (design decision 4):
  - **Signed out, with the language cookie:** Welcome and the Invitation screen, from `inviteFromNewMember`.
  - **Signed in before onboarding:** One last step.
  - **Onboarded, with `myGroup` read before `addMember` makes them a buyer in the inviter's group:** Lists, the item form, an item page from `createItem`, People, Group, To buy, My purchases, and Profile.
- [x] 1.3 In `tests/e2e/group.spec.ts`, change the `toasts` locator to the region name for the test's language, `common.notifications` with `{hotkey}` replaced by `F8`. Add "T-37 the notifications region is named in the page's language", which opens Group in Spanish and then English and checks the region's accessible name exactly.
- [x] 1.4 In `tests/e2e/group.spec.ts`, add "T-37 a toast is announced after the translated word for a notification". For Spanish and then English, a member cancels a pending invitation, and the test checks that Radix's status element reads the language's `common.notification` text followed by the cancellation message, and never `common.`.
- [x] 1.5 Run `npm run test:e2e -- --grep "T-36|T-37"` in Chromium and WebKit against the current `ToastProvider`, and record the output for the pull request. Confirm that:
  - The T-36 tests still pass.
  - The Spanish tests in 1.3 and both languages' tests in 1.4 fail on the English region name and the raw announcement text. The English region-name test passes before the fix, because Radix's English default matches.
  - The test in 1.2 passes, and fails when one screen temporarily calls a message without its variables. Revert that call afterwards.

## 2. Toast labels

- [x] 2.1 Add `common.notification` to `src/i18n/es.json` ("Notificación") and `src/i18n/en.json` ("Notification"), and keep `common.notifications` with its `{hotkey}` variable. Verify with `npm run test:unit -- translations`.
- [x] 2.2 In `ToastProvider` (`src/components/ui/toast.tsx`), pass `t("notification")` as the `Toast.Provider` `label`. Add a hotkey constant (`["F8"]`), pass it as the `Toast.Viewport` `hotkey`, and pass `t("notifications", { hotkey })` as the viewport's `label`, with the shortcut text built from that constant (design decision 1). Update the component's comment to say which label is which. Verify with `npx tsc --noEmit`.
- [x] 2.3 Run `npm run test:e2e -- --grep "T-37|T-08"` in Chromium and WebKit, and confirm the T-37 tests and the existing Group toast tests pass.

## 3. Type check of message variables

- [x] 3.1 In `next.config.ts`, pass `experimental: { createMessagesDeclaration: "./src/i18n/en.json" }` to `createNextIntlPlugin`. In `tsconfig.json`, set `allowArbitraryExtensions: true`. Run `npx next typegen`, or `npm run build` if typegen doesn't run the plugin, to generate `src/i18n/en.d.json.ts`, and commit it. Add it to `.prettierignore` and to the ESLint ignores as a generated file. Update the comment in `src/i18n/types.d.ts` to say that message variables are checked too (design decision 2). Verify the file exists and `npm run lint` passes.
- [x] 3.2 Run `npx tsc --noEmit` and fix every call it flags for a message's variables, in client and server code. List each fix for the pull request. If the fixes go well beyond the toast and a few call sites, stop and update the change first (design, Risks). Verify `npx tsc --noEmit` passes.
- [x] 3.3 In `tests/unit/translations.test.ts`, add "T-37 a text formatted without its variables fails a test". It builds a translator with `createTranslator` from `next-intl`, the English messages, and an `onError` that collects errors, and calls `t("common.notifications")` without values under `// @ts-expect-error`. It expects one error with the code `FORMATTING_ERROR` (design decision 3). Confirm that removing the `@ts-expect-error` line makes `npx tsc --noEmit` fail, then restore it. Verify with `npm run test:unit -- translations`.
- [x] 3.4 In `tests/unit/translations.test.ts`, add "T-37 the message declaration matches the English file". It reads `src/i18n/en.d.json.ts`, takes the JSON after `declare const messages:`, and expects it to equal `en.json`. Confirm that it fails when `en.json` gains a message the declaration lacks, then restore the file. Verify with `npm run test:unit -- translations`.
- [x] 3.5 In `tests/unit/translations.test.ts`, add "T-37 each Spanish message uses the same variables as its English one", with a small extractor that reads argument names from plain arguments and from `plural` and `select` sub-messages. Confirm it fails when a Spanish message gains a variable, then restore the file. Verify with `npm run test:unit -- translations`.
- [x] 3.6 After the adversarial review, in `tests/unit/translations.test.ts`: the reader returns each argument's kind and throws on quoting or a message it can't read to the end, and the Spanish-variables test compares kinds too. Add "T-37 every message formats in both languages without errors" and "T-37 the server translator requires a message's variables" (design decision 3). Confirm they fail on a Spanish `plural` turned plain, a `select` with no `other`, and a `translator()` call without its variables, then restore the files. Verify with `npm run test:unit -- translations` and `npx tsc --noEmit`. Add `en.d.json.ts` to Architecture §2 and bump its version and date.

## 4. Documents

- [x] 4.1 In [UX §2.10](../../../docs/02-UX-DESIGN.md#210-spanish-interface-strings), add the rows "Notification | Notificación" and "Notifications (F8) | Notificaciones (F8)". Bump the document's version and date in its header.
- [x] 4.2 In the Translations row of [Security and testing §2.2](../../../docs/07-SECURITY-AND-TESTING.md#22-what-each-component-is-tested-with), add the type check of message variables against the English file, the unit tests that the declaration matches it and that both files use the same variables, and the browser test that no screen shows an unfilled variable or a message key. Bump the document's version and date in its header.
- [x] 4.3 Run `npm run check:links` and confirm every link and anchor resolves.

## 5. Checks

- [x] 5.1 Run the whole browser suite (`npm run test:e2e`) in Chromium and WebKit and confirm it passes.
- [x] 5.2 Run `npm run lint`, `npx tsc --noEmit`, and `npm test`, and confirm they pass.
- [x] 5.3 Manual check "T-37 no screen logs a formatting error in development": with `npm run dev`, open each screen from task 1.2 in Spanish and in English. Confirm that neither the browser console nor the server's output shows `FORMATTING_ERROR`, and list each screen and language checked in the pull request description.
