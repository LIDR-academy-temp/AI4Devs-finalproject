## Context

`ToastProvider` (`src/components/ui/toast.tsx`) passes `t("notifications")` to the `label` of Radix's `Toast.Provider`. Radix uses two labels:

- **`Toast.Provider` `label`** (default "Notification") is read before each toast. Radix renders it, followed by the toast's text, in a short-lived visually hidden status element.
- **`Toast.Viewport` `label`** (default "Notifications ({hotkey})") is the region's `aria-label`. Radix replaces `{hotkey}` in it with the viewport's `hotkey` (default `["F8"]`).

Today the message meant for the viewport goes to the provider, without its variable, and the viewport keeps Radix's English default.

The translation types (`src/i18n/types.d.ts`) give next-intl `typeof en`, where `en` is imported from `en.json`. TypeScript types JSON strings as plain `string`, so it checks keys but not a message's variables. next-intl's Next.js plugin can write a declaration of the English file with each message's exact text (`experimental.createMessagesDeclaration`). With `allowArbitraryExtensions` on, TypeScript reads `en.d.json.ts` in place of `en.json`, and `t()` then requires each message's variables with the right types. The plugin writes the file on `next dev`, `next build`, and `next typegen`, not on `tsc`. CI runs `npx tsc --noEmit` right after `npm ci`, without a build.

The browser tests run against a production build. There, use-intl returns a message called without values as written, without compiling it, so a missing variable raises no error and the page shows the raw text, such as "Notificaciones ({hotkey})". Only the development build compiles every message and logs `FORMATTING_ERROR` through next-intl's default error handler, in the browser and on the server. That is how the ticket's bug was seen.

## Goals / Non-Goals

**Goals:**

- Both Radix labels come from the translation files, fully formatted.
- Formatting any message without its variables, or with the wrong kind of value, fails the type check in client and server code alike.
- The Spanish file can't need a variable that the English file, and so the type check, doesn't know about.
- A browser test catches unformatted text that any screen shows, in either language, and a manual check in development confirms that no screen logs a formatting error.

**Non-Goals:**

- Changing next-intl's error handling at runtime, for example throwing on a formatting error. A missed variable should still show a readable page in production; the checks stop it before the merge.
- Checking server logs in the browser tests (see proposal.md, Non-goals).

## Decisions

### 1. Two messages, one per Radix label

`common.notification` ("Notificación", "Notification") becomes the provider's `label`. `common.notifications` keeps its `{hotkey}` variable and becomes the viewport's `label`, formatted by next-intl with the shortcut text built from the same constant that is passed as the viewport's `hotkey`. Radix then finds no `{hotkey}` left to replace.

- *Alternative: pass Radix the raw "Notificaciones ({hotkey})" so Radix fills it in.* next-intl would need `{hotkey}` escaped as literal text in both files, and the message would no longer be a normal message with a variable, which is what the type check is meant to see.
- *Alternative: drop the shortcut from the text.* The region would no longer tell keyboard users how to reach it, which is the reason Radix puts it there.

### 2. Strict message variables through next-intl's message declaration

The plugin in `next.config.ts` is given `experimental: { createMessagesDeclaration: "./src/i18n/en.json" }`, `tsconfig.json` gets `allowArbitraryExtensions: true`, and the generated `src/i18n/en.d.json.ts` is committed so `tsc` in CI sees it without a build. ESLint and Prettier skip it as a generated file. English is the reference language, as in `types.d.ts` today.

17 messages have variables today. Any existing call to one of them that the check flags, for missing values or values of the wrong type, is fixed in this change.

- *Alternative: a unit test that scans the source for `t("…")` calls.* It would have to follow namespaces, aliases, and `t.rich`, and would miss server code that formats through `getTranslations`. The type check covers every call the compiler sees.
- *Alternative: an `onError` that throws outside production.* The browser tests run a production build, so it wouldn't fail them. It also needs a client wrapper around `NextIntlClientProvider`, because functions can't be passed from the server layout.
- *Alternative: write the declaration with a project script instead of the plugin.* That duplicates what the plugin does on every build, and the two could disagree.

### 3. Unit tests guard the declaration, the Spanish file, and the check itself

`tests/unit/translations.test.ts` gains three tests:

- **T-37 a text formatted without its variables fails a test.** It builds a translator with next-intl's `createTranslator`, the English messages, and an `onError` that collects errors. It calls `t("common.notifications")` without values under `// @ts-expect-error`, and expects one `FORMATTING_ERROR`. If the type check stopped requiring the variable, the unused `@ts-expect-error` would fail `tsc`. The runtime assertion shows what users would get.
- **The committed declaration matches the English file.** The test compares the JSON in `en.d.json.ts` with `en.json`. A message edited without a `next dev` or `next build` afterwards then fails the tests instead of type-checking against old text.
- **Each Spanish message uses the same variables as its English one.** A small reader in the test reads each argument's name and kind (plain, `plural`, `select`, and so on) from each ICU message, including those inside `plural` and `select` options, which are all the forms the files use. It throws on quoting, or on a message it can't read to the end, so nothing is skipped silently. The test compares the two lists per key, so a Spanish-only variable, or a Spanish plain `{count}` where English has a `plural`, can't slip past the English-based type check.
- **Every message formats in both languages without errors.** Each message is formatted with `createTranslator`, with a value of the right kind for each argument, and an `onError` that collects errors. A syntax error, or a `select` with no `other`, fails here, where a production build would only show the raw text.
- **The server translator requires a message's variables.** `translator()` in `src/server/translate.ts` types its messages itself, so a call through it sits under `@ts-expect-error`, as in the first test.

### 4. The browser test checks what each screen shows; development is checked by hand

The browser test in `app-shell.spec.ts` checks what users get from a production build. On each screen, it reads the page's visible text and the accessible names and descriptions that come from attributes (`aria-label`, `title`, `alt`, `placeholder`). It fails if any contains a variable left unfilled (`{` followed by a name and `}`) or any message key from `en.json`, matched as a whole word. Matching whole keys, rather than any dotted word, keeps email addresses and links from matching. One user goes through every screen, for Spanish and then English, with the language set as the page would set it:

- **Signed out, with the language cookie:** Welcome and the Invitation screen, from an invitation created by another member.
- **Signed in before onboarding:** One last step.
- **A member of their own group, also a buyer in the inviter's group:** Lists, the item form, an item page, People, Group, To buy, My purchases, and Profile. Their own group's lists are read before the buyer membership is added, since the first membership then points to the other group.

The test waits for each screen's level-1 heading, so client components have rendered. "No screen logs a formatting error" is checked by hand in `npm run dev`, in the browser console and the server's output, for the same screens in both languages, and recorded in the pull request. `tests/e2e/support.ts` stays as it was: no console helper is needed.

- *Alternative: collect `FORMATTING_ERROR` from the console in the browser tests.* A production build never logs it (see Context), so the test could never fail.
- *Alternative: a second Playwright project running `next dev` for this test.* It would see the logged errors, but it adds a second server to CI, and development compiles make it slow and prone to timeouts.

### 5. Group's tests check both labels exactly

The `toasts` locator in `group.spec.ts` uses the translated, formatted region name for the test's language instead of accepting either word. A new test opens Group in Spanish and English and checks the region's name. It cancels a pending invitation and checks that the status element Radix renders reads the translated word followed by the toast's message.

## Risks / Trade-offs

- [`createMessagesDeclaration` is marked experimental in next-intl] → It only writes a type declaration; the runtime is unchanged. If a future next-intl removes it, the check is lost but the app still works. The T-37 unit test then fails `tsc` through its unused `@ts-expect-error`, so the loss doesn't go unnoticed.
- [The committed declaration can go stale when someone edits `en.json` without running the app] → The declaration-match unit test fails in CI, and `next dev` or `next build` regenerates it.
- [Strict types may flag existing calls whose values have the wrong type, for example a string where a plural needs a number] → Each one is a real formatting risk and is fixed here. The ticket is size S; if fixes reach beyond the toast and a handful of call sites, the change is updated before continuing.
- [The screen scan wouldn't have caught this ticket's bug] → The provider's label shows only in the brief announcement after a toast, and the region used Radix's own English name, so no screen showed raw text at rest. The Group tests in decision 5 cover the toast, the type check covers the cause, and the scan is shown to fail by temporarily calling a message without its variables on a screen. Before the fix, the English region-name test passes too, because Radix's English default matches the English text; the Spanish one shows the bug.
- [The screen scan sees each screen as it loads, not states reached by interaction, such as field errors, dialogs, and toasts] → The type check covers every call, and a unit test formats every message in both languages with values of the kinds its arguments need, so a message that would show raw text fails there.
- [The manual check in development can be skipped] → The pull request lists each screen and language checked, as with design tickets' "Done when" conditions.
- [Radix's announcement element exists only briefly] → The Group test reads it right after the cancellation, using Playwright's retrying assertions, as the existing T-08 toast test does for the live region.
