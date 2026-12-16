# Tasks

## 1. Documents

- [x] 1.1 In `docs/01-PRD.md`, raise the version and date, then:
  - add FR-40 "Privacy Policy and Terms of Service" to §13.1, including that the tickets that start email (FR-36), link lookup (FR-14), and thumbnail storage update the Privacy Policy and its date (proposal, decision 7);
  - add the profile picture to BR-05's list of erased personal data (proposal, decision 9);
  - add AC-103 to AC-106 (M1) to the §17.1 table, as the specs' scenarios describe them;
  - add the FR-40 row to §19 (stories: None; BR-01; no endpoint; no table; increment 1);
  - answer §10 question 2 (published at `/privacy` and `/terms`, FR-40) and question 3 (`support@comproparati.com`, proposal decision 5).

  Verify with `npm run check:links`.
- [x] 1.2 In `docs/02-UX-DESIGN.md`, raise the version and date, then:
  - add Privacy Policy and Terms of Service to §2.3's screen table (FR-40);
  - in screen 1 (Welcome), add the existing tagline (`welcome.tagline`), and the sentence on what the app does and the two links. The sentence adds to the tagline: families keep shared lists, and the buyers they invite reserve, buy, and ship each item;
  - in screen 2 (One last step), add the line with the two links that open in a new tab;
  - in §2.8, add the legal pages, for people who aren't signed in, to the places with the language selector;
  - add their Spanish strings to §2.10: the tagline, the page titles, the sentence, the link labels, "Effective {date}", and "Back to ComproParaTi". "Opens in a new tab" already has its row.

  Verify with `npm run check:links`.
- [x] 1.3 In `DESIGN.md`, rename Product Tile to Logo:
  - the `logo-inverse` mark at the same sizes (96 px and 80 px) with the Level 1 shadow;
  - the master files in `design/brand/`;
  - the icons and how they are generated (design decision 4);
  - `logo.svg` kept as a master only.

  Add a Legal Page entry under Components:
  - the canvas, a header with the 40 px logo and the product name linking to `/`, and the language selector when signed out;
  - a `headline-xl` title, then the effective date in `body-md`;
  - one card holding the sections: `headline-md` headings, `body-lg` text, bulleted lists, a line length of at most `70ch`, and links in the `Button` `link` style.

  Also:
  - in the Components intro, name the ComproParaTi logo among the brand marks drawn in the code;
  - in Using the Stitch Screens, update the Welcome row: Welcome now shows its own description and the legal links, not the script's terms sentence and help line;
  - raise the version and date.

  Update every link to the old anchor. Verify with `npm run check:links`.
- [x] 1.4 In `design/screens.md`:
  - add T-41 to the Welcome and One last step rows;
  - add rows for Privacy Policy (`/privacy`) and Terms of Service (`/terms`), with components `src/app/(public)/privacy/page.tsx`, `src/app/(public)/terms/page.tsx`, and `src/components/legal/legal-page.tsx`, no Stitch folder, Tickets "T-41 → T-41", Fit "No Stitch design", and status Restyled;
  - raise the version and date.

  Verify with `npm run check:links`.
- [x] 1.5 Update these lines and raise each document's version and date:
  - `docs/04-DATA-MODEL.md`, users: `image` is "null after deletion" (proposal, decision 9).
  - `docs/03-ARCHITECTURE.md`: the source tree's `(public)` line becomes "Welcome, invitation, onboarding, Privacy Policy, Terms of Service".
  - `docs/06-INFRASTRUCTURE.md` §5: backups are kept at most 30 days (proposal, decision 3). §7: `SUPPORT_EMAIL` is published on the legal pages.

  Verify with `npm run check:links`.

## 2. Logo and icons

- [x] 2.1 Copy the owner's files unchanged to `design/brand/`: `/Users/ovazquez/.claude/uploads/94035aa2-210d-42d9-9c86-4fe58b3c30c0/b7102de8-logo.svg` as `logo.svg`, and `…/1b9b7e89-logo-inverse.svg` as `logo-inverse.svg`. Verify that `git diff --no-index` against each source is empty.
- [x] 2.2 Generate `design/brand/google-oauth-logo.png` (120 × 120) and `src/app/apple-icon.png` (180 × 180). Draw each edge to edge from `logo-inverse` without its rounded corners, opaque, using a scratch script with the installed `sharp` (design decision 4), and copy `logo-inverse.svg` to `src/app/icon.svg`. Verify:
  - each PNG's size and that it has no alpha channel (`sips -g pixelWidth -g pixelHeight -g hasAlpha`);
  - the Google file is under 1 MB.
- [x] 2.3 Add `src/components/brand/logo.tsx`:
  - an inline `logo-inverse` SVG with a `size` prop;
  - `data-slot="logo"` and `aria-hidden`;
  - the `shadow-card` class.

  Verify with `npx tsc --noEmit`.
- [x] 2.4 Make the matcher in `src/proxy.ts` skip `icon.svg` and `apple-icon.png`. Verify with the existing `tests/e2e/security-headers.spec.ts`.
- [x] 2.5 Add `T-41 the page declares the logo as its icons` to `tests/e2e/legal-pages.spec.ts`: Welcome's head links `rel="icon"` and `rel="apple-touch-icon"`, and both answer 200 with an image type. Verify with `npx playwright test legal-pages`.

## 3. The legal pages

- [x] 3.1 Add `supportEmail()` to `src/server/support-email.ts` (throws when `SUPPORT_EMAIL` is unset), and `PRIVACY_EFFECTIVE_DATE` and `TERMS_EFFECTIVE_DATE` to `src/shared/legal.ts` (design decision 3). Add `SUPPORT_EMAIL` to `webServer.env` in `playwright.config.ts` with a test-only default, as for `BETTER_AUTH_SECRET`, since CI has no `.env`. Verify with `npx tsc --noEmit`.
- [x] 3.2 Write the `privacy` namespace in `src/i18n/en.json` and `src/i18n/es.json`, following design decision 2's structure and decision 6's checklist, in that order. Each practice must match the document it cites. Regenerate and commit `src/i18n/en.d.json.ts` (with `next dev` or `next build`). Verify with `npm test -- translations`.
- [x] 3.3 Write the `terms` namespace the same way, following decision 7's sections, and the `legal` namespace's shared strings. Move `item.opensInNewTab` to `common.opensInNewTab` in both files and read it from there in `src/components/lists/item-page.tsx`. Regenerate `src/i18n/en.d.json.ts`. Verify with `npm test -- translations` and the existing `tests/e2e/item-page.spec.ts`.
- [x] 3.4 Add `tests/unit/legal-pages.test.ts`:
  - `T-41 the Privacy Policy has every required section in both languages`: the decision 6 section IDs in order, with the same order in both files;
  - `T-41 the Terms of Service have every required section in both languages`: the same for decision 7;
  - every `<mail>` tag holds the `{email}` variable.

  Verify with `npm test -- legal-pages`.
- [x] 3.5 Add `src/components/legal/legal-page.tsx`, presentational with typed props, following DESIGN.md's new Legal Page entry. It renders the section blocks as paragraphs and lists with `t.rich` and the fixed tags (design decision 2). Add `src/app/(public)/privacy/page.tsx` and `src/app/(public)/terms/page.tsx`. Both:
  - load the session only to decide whether to show `WelcomeLanguage`;
  - pass the formatted date and `supportEmail()`;
  - set `generateMetadata` titles.

  Verify with `npx tsc --noEmit` and `npm run lint`.
- [x] 3.6 Add `AC-103 a person who isn't signed in reads the Privacy Policy` to `tests/e2e/legal-pages.spec.ts`. Verify with `npx playwright test legal-pages`.
- [x] 3.7 Add `AC-104 a person who isn't signed in reads the Terms of Service`. Verify with `npx playwright test legal-pages`.
- [x] 3.8 Add `AC-99 the Privacy Policy in English` and `AC-99 the Terms of Service in English`: English chosen on Welcome in a browser that prefers Spanish, with the date in English. Verify with `npx playwright test legal-pages`.
- [x] 3.9 Add `T-41 a signed-in user reads both pages in their own language`. Cover a user who hasn't finished onboarding (not sent to One last step) and an onboarded Spanish user, with no language selector shown to either. Verify with `npx playwright test legal-pages`.
- [x] 3.10 Add `T-41 choosing a language on a legal page switches it`. Verify with `npx playwright test legal-pages`.
- [x] 3.11 Add `T-41 the legal pages have no accessibility violations`: both pages, both languages, phone size. Verify with `npx playwright test legal-pages`.
- [x] 3.12 Add `T-41 the legal pages show their date, contact, and a way back`: on `/privacy` in Spanish, check the date in the `long` format in Spanish, the `mailto:` link to the `SUPPORT_EMAIL` set in `playwright.config.ts`, and the link back to Welcome. Verify with `npx playwright test legal-pages`.

## 4. Welcome and One last step

- [x] 4.1 In `src/app/(public)/page.tsx`:
  - replace the shopping-bag tile with `Logo` at 96 px;
  - below the card, add the sentence on what the app does and the links to `/privacy` and `/terms` (`Button` `link` variant).

  Change markup only: the redirect and the sign-in actions stay as they are. Verify with the existing `tests/e2e/welcome.spec.ts`.
- [x] 4.2 In `src/app/(public)/onboarding/page.tsx`, replace the tile with `Logo` at 80 px. In `src/app/(public)/onboarding/onboarding-form.tsx`, add the line under the checkbox with the two links. They open in a new tab (`target="_blank"`, `rel="noopener noreferrer"`), with the `ExternalLink` icon and the `common.opensInNewTab` screen-reader text (design decision 5). Verify with the existing `tests/e2e/onboarding.spec.ts`, including `T-04 One last step has no accessibility violations`.
- [x] 4.3 Add `AC-105 Welcome links to the Privacy Policy and the Terms of Service` and `T-41 Welcome shows the logo` to `tests/e2e/welcome.spec.ts`. Verify with `npx playwright test welcome`.
- [x] 4.4 Add `AC-106 opening the Terms of Service from One last step keeps the answers`, `T-41 One last step links to the Privacy Policy`, and `T-41 One last step shows the logo` to `tests/e2e/onboarding.spec.ts`. Verify with `npx playwright test onboarding`.
- [x] 4.5 Check at 360 px and 1280 px, in Spanish and English: Welcome, One last step, `/privacy`, and `/terms`, against DESIGN.md (Content Constraints, 48 px touch targets). Record the check in the pull request.

## 5. Setup checklist

- [x] 5.1 In `docs/09-SETUP-CHECKLIST.md`, raise the version and date, then:
  - in §1.1 step 2, drop "Don't upload a logo" and point to the new section;
  - add a section, before publishing, to verify `comproparati.com` in Google Search Console (DNS TXT record);
  - in that section, fill in Branding: the app name, the support email, the logo `design/brand/google-oauth-logo.png`, the home page `https://app.comproparati.com`, the privacy policy `https://app.comproparati.com/privacy`, the terms `https://app.comproparati.com/terms`, the authorized domain `comproparati.com`, and the developer contact; then select **Verify branding**, with a "Worked if" step;
  - change §3.2 so that publishing follows brand verification;
  - make the `SUPPORT_EMAIL` row's value `support@comproparati.com`, a mailbox that receives mail (or forwards to one), set before the legal pages are published.

  Verify with `npm run check:links`.

## 6. Integration checks

- [x] 6.1 Run `npm run report:acceptance` and commit the regenerated `docs/10-ACCEPTANCE-TEST-REPORT.md`, which lists AC-103 to AC-106 with their tests. Verify with `npm test -- acceptance-test-report`.
- [x] 6.2 Verify that `npm run lint`, `npx tsc --noEmit`, `npm test`, and `npm run test:e2e` pass. Also verify that `package.json` has no new dependency.

## 7. The About page (proposal, decision 11)

- [x] 7.1 In `docs/01-PRD.md`, update the date, then:
  - add FR-41 "About page" to §13.1 after FR-40: anyone, signed in or not, can read what the app is, how it works, and how it uses the Google account, in their language, with links to the legal pages; Welcome links to it, and it is the home page given to Google;
  - add AC-107 (M1) to §17.1, as the spec's scenario describes it;
  - add the FR-41 row to §19 (stories: None; BR-01; no endpoint; no table; increment 1).

  Verify with `npm run check:links`.
- [x] 7.2 In `docs/02-UX-DESIGN.md`, update the date, then:
  - add screen 15, About, to §2.3 (anyone, signed in or not; FR 01, 37, 41), with design decision 8's contents;
  - in screen 1 (Welcome), add the link to the About page, and 41 to its FR column;
  - in §2.8, add the About page to the places with the language selector;
  - add design decision 8's strings to §2.10.

  Verify with `npm run check:links`.
- [x] 7.3 Update these documents and their dates:
  - `DESIGN.md`: an About Page entry under Components (design decision 8's layout, with the same type styles); the Legal Page's header described as the shared public header; the Logo entry's `40px` header including the About page; and the About link in the Welcome row of Using the Stitch Screens;
  - `design/screens.md`: a row for About (`/about`), with components `src/app/(public)/about/page.tsx` and `src/components/about/about-page.tsx`, no Stitch folder, Tickets "T-41 → T-41", Fit "No Stitch design", and status Restyled;
  - `docs/03-ARCHITECTURE.md`: the `(public)` line adds the About page;
  - `docs/09-SETUP-CHECKLIST.md`: §3.4's home page becomes `https://app.comproparati.com/about`, and its intro says the About page is the home page Google checks (FR-41); §6 step 4 also opens `/about`;
  - `PRODUCT.md`: Brand Commitments, Logo points to [DESIGN.md, Logo](../../../DESIGN.md#logo); raise the version.

  Verify with `npm run check:links`.
- [x] 7.4 Move the legal pages' header to `PublicHeader` in `src/components/brand/public-header.tsx`, and use it in `LegalPage`. Change no markup. Verify with `npx playwright test legal-pages`.
- [x] 7.5 Write the `about` namespace in `src/i18n/en.json` and `src/i18n/es.json` with design decision 8's strings, and add `about.title` as the Welcome link's label. Regenerate `src/i18n/en.d.json.ts`. Verify with `npm test -- translations`.
- [x] 7.6 Add `src/components/about/about-page.tsx`, presentational with typed props, following DESIGN.md's About Page entry, and `src/app/(public)/about/page.tsx` (design decision 8): no redirect, `WelcomeLanguage` only for a person who isn't signed in, `supportEmail()` for the contact line, and `generateMetadata` with the title and description. In Welcome's footer, add the link to `/about` before the legal links. Verify with `npx tsc --noEmit` and `npm run lint`.
- [x] 7.7 Add to `tests/e2e/about-page.spec.ts`: `AC-107 a person who isn't signed in reads what ComproParaTi is` (including the language selector), `AC-99 the About page in English`, and `T-41 the About page links to the legal pages`. Both follow the legal links inside the footer (`getByRole("contentinfo")`), since the Google section also links the Privacy Policy. Add `/about` to `T-41 a signed-in user reads the public pages in their own language` and `T-41 the public pages have no accessibility violations` in `tests/e2e/legal-pages.spec.ts`, renaming them as the spec does. Add `T-41 Welcome links to the About page` to `tests/e2e/welcome.spec.ts`. Verify with `npx playwright test about-page legal-pages welcome`.
- [x] 7.8 Check the About page and Welcome at 360 px and 1280 px, in Spanish and English, against DESIGN.md (Content Constraints, 48 px touch targets), and check the About page's text against design decision 8's sources. Record both checks in the pull request. Expect conflicts in `design/screens.md` and the work tickets' header if PR #124 merges first.
- [x] 7.9 Run `npm run report:acceptance` and commit `docs/10-ACCEPTANCE-TEST-REPORT.md`, which now lists AC-107. Verify that `npm run lint`, `npx tsc --noEmit`, `npm test`, and `npm run test:e2e` pass, and that `package.json` has no new dependency.

## Workflow follow-up

- Run `/opsx:verify` before the pull request, and `/opsx:archive` as the last commit before the merge (CLAUDE.md, finishing a ticket).
- The pull request says that the legal pages are a draft for the owner's review, not legal advice. It also records the manual checks of decisions 6 and 7.
