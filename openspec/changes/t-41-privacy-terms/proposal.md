# T-41 Privacy Policy, Terms of Service, and app logo

**Issue:** [#121](https://github.com/ojordan0/AI4Devs-finalproject/issues/121) · **Ticket:** [docs/08-WORK-TICKETS.md, T-41](../../../docs/08-WORK-TICKETS.md#t-41-privacy-policy-terms-of-service-and-app-logo) · **Branch:** `feat/t-41-privacy-terms`

**Covers:** Epic E-01. Stories: none. Functional requirements: FR-40 (new), FR-41 (new), FR-03, FR-37. Business rules: BR-01. Acceptance criteria: AC-103 to AC-107 (new).

## Why

The project owner wants to publish the Google sign-in for everyone. Google shows the app's name and logo on its sign-in screen only after brand verification. That verification asks for three things:

- a public home page that describes the app and links to a privacy policy on the same domain;
- the logo, uploaded in Google Auth Platform;
- the domain, verified in Google Search Console.

Google doesn't accept a home page that is only a sign-in page, and Welcome, to a person who isn't signed in, is one.

The PRD makes a published Privacy Policy a pilot entry criterion and the Terms of Service a launch criterion (PRD §8.2), and leaves open who writes them (PRD §10, question 2). Meanwhile One last step asks the user to accept terms that don't exist (FR-03). The setup checklist tells the owner not to upload a logo.

## What Changes

- **New FR-40 and acceptance criteria AC-103 to AC-106 (PRD §13.1, §17.1, §19).** Anyone, signed in or not, can read the Privacy Policy at `/privacy` and the Terms of Service at `/terms` in their language. Welcome and One last step link to both. PRD §10 question 2 is answered: the project owner publishes them in this ticket.
- **New FR-41 and acceptance criterion AC-107.** Anyone, signed in or not, can read what ComproParaTi is at `/about`, in their language. This is the home page given to Google (decision 11).
- **About page (`/about`).** A public page in Spanish and English, under the same language rules and with the same header as the legal pages. It says what the app is, how it works in the four steps of the cycle (request, reserve, purchase, ship; PRD §4), that it is free, has no ads, sells nothing, and handles no money, and what it does with the Google account. It also says who can use it (18 or older, BR-01), with a **Get started** button to the app's start, and ends with links to the Privacy Policy and the Terms of Service and the contact address. Its text comes from the translation files and UX §2.10, and it states only what milestone 1 does (decision 7), with no invented users, figures, or partners (PRODUCT.md, Evidence on Hand).
- **Privacy Policy page (`/privacy`).** A public page in Spanish and English, under the same language rules as Welcome (FR-37, UX §2.8). Its text comes from the translation files. It makes the disclosures the California Consumer Privacy Act (as amended by the CPRA) and CalOPPA ask of a privacy policy, and those Google's API Services User Data Policy asks for (design decision 6 lists them). It states only what milestone 1 does today, as the documents define it (decision 7). Three facts depend on decisions recorded below:
  - Account deletion is milestone 2 (BR-05), so until it ships, deletion requests go by email (decision 8).
  - The profile picture is erased on deletion (decision 9).
  - Backups are deleted within 30 days (decision 3).
- **Terms of Service page (`/terms`).** Built the same way. It covers who may use the app (18 or older, BR-01), what the app is and isn't (ComproParaTi holds no money and sells nothing; buyers and families arrange payment between themselves), acceptable use, user content, the free and as-is service, ending accounts, liability, changes, and contact.
- **The address and the date.** Both pages show the contact address from `SUPPORT_EMAIL` and their effective date.
- **Welcome (UX §2.3, screen 1).** Below the card, one sentence on what the app does, then links to the About page, the Privacy Policy, and the Terms of Service. Welcome otherwise stays as designed.
- **One last step (UX §2.3, screen 2).** Under the age and terms checkbox, a line links to the Terms of Service and the Privacy Policy. The links open in a new tab, so the form keeps what the user entered (decision 5). The checkbox's own text doesn't change.
- **The logo (decision 4).** `logo-inverse` (white mark on the green tile) replaces the shopping-bag Product Tile on Welcome and One last step, at the same sizes. It is also the browser tab icon and the home-screen icon. `logo` (green mark on the light tile) is kept as a master file only. DESIGN.md's Product Tile becomes Logo. PRODUCT.md's Brand Commitments point to it instead of saying no logo exists.
- **Setup checklist (`docs/09-SETUP-CHECKLIST.md`).**
  - §1.1 no longer says not to upload a logo.
  - A new section verifies `comproparati.com` in Search Console and fills in Branding: name, support email, logo, the home page `https://app.comproparati.com/about`, privacy and terms links, authorized domain, and developer contact. Then it runs **Verify branding** before publishing.
  - The `SUPPORT_EMAIL` row says the address must receive mail, since the legal pages publish it.

### Decided by the project owner

These decisions came from the conversation that started the ticket.

1. **The Terms of Service are written in this ticket.** *Reason:* One last step already asks users to accept them.
2. **The logo goes in now.** The owner supplied two variants. Each is a 200 × 200 SVG with a PNG export. *Decided:* `logo-inverse` everywhere the app shows it, and `logo` kept as a master. *Reason:* the light tile, `#F8FAFC`, vanishes on white, such as on Google's sign-in screen and light browser tabs. The green tile is visible on any background, and it is DESIGN.md's Product Tile color.
3. **Backups are kept at most 30 days.** The owner said Vercel manages the backups. Checked against the documents and the providers:
   - Vercel keeps no database backups.
   - The database is on Neon's Free plan, whose restore history covers the last 6 hours.
   - The daily encrypted backup in Infrastructure §5 has no workflow in the repository yet, and its storage is open (PRD §10, question 4).

   *Decided:* the policy says backup copies are deleted within 30 days. That is true of Neon's history today, and it bounds the daily backup once it exists. Infrastructure §5 records the 30-day limit, so the backup workflow, when it is built, keeps to it.
4. **No company runs the app.** It is a personal, non-commercial hobby project. *Decided:* the pages describe "ComproParaTi, a personal, non-commercial project run by an individual", name no one, and give the support address as the only contact. *Reason:* the CCPA and CalOPPA need a way to make contact, not a legal name, and Google's developer contact stays in the console.

5. **The contact address is `support@comproparati.com`.** It is the value of `SUPPORT_EMAIL` in production, and the pages read it from there. This answers PRD §10 question 3, which the PRD records. *Reason:* the owner's choice. The address must receive mail, so the setup checklist adds that as a step.
6. **The Terms of Service are governed by the laws of Florida.** *Reason:* the project owner, who runs the app, lives in Florida. The Privacy Policy still makes California's disclosures, as the owner asked.

The proposal review left four more questions. The owner accepted each of the review's recommendations:

7. **The Privacy Policy describes milestone 1 only.** Email (FR-36), link lookup (FR-14), thumbnail storage, account deletion in Profile (FR-04), and the daily database backup aren't built, so the policy doesn't mention sending email, fetching store pages, Resend, Vercel Blob, or backup storage. FR-40 says that the tickets that start those features update the policy and its date. *Reason:* building them changes no document, so without that sentence nothing would trigger the update.
8. **Account deletion by email until it ships in Profile.** The policy says deletion requests are taken by email and completed with the in-app deletion when it ships, within the 45 days the CCPA allows. The Terms say the project "may end access" for breaking them, without implying a suspension feature. *Reason:* no document defines a manual BR-05 procedure or a suspension; milestone 2, with account deletion, is due December 31, 2026 (PRD §8.2).
9. **BR-05 also erases the profile picture.** BR-05's list of erased data gains the profile picture, and the Data model marks `users.image` "null after deletion". *Reason:* the policy lists the picture as collected and says deletion erases personal data; this makes that true when deletion ships.
10. **The desktop sidebar's shopping bag stays.** `src/components/app-shell/tab-nav.tsx` keeps it; changing it is a follow-up. *Reason:* the ticket names Welcome and One last step, and DESIGN.md's Navigation doesn't define the mark.

After the first review, the owner added one more decision:

11. **A public About page at `/about` is the home page given to Google, in this ticket.** Welcome stays as designed and links to it. *Reason:* Google doesn't accept a home page that is only a sign-in page. A separate page describes the app without changing Welcome, whose design is approved, and the brand verification it unblocks is this ticket's goal.

The adversarial review of the pull request found that links inside sentences on the legal and About pages have tap areas under 48 px. Two links on adjacent lines can't each have 48 px unless the lines are 48 px tall. The owner decided:

12. **Links in running text are exempt from the 48 px rule.** DESIGN.md, Touch and Interaction Targets, adds the exception, following WCAG 2.2 success criterion 2.5.8. Links that stand on their own, and One last step's links next to the form, keep 48 px tap areas. *Reason:* making each link a 48 px box would push the punctuation after a long link onto the next line.

### Assumptions

1. **The California laws are met as a standard, not as a legal finding.**
   - The CCPA binds only businesses above its thresholds, and this project is below them.
   - The pages make the disclosures anyway, which is also what Google expects.
   - The pages are a draft for the owner's review, not legal advice. They aren't presented as anything else.
2. **The legal text lives only in the translation files.** UX §2.10 gains the short interface strings (titles, links, Welcome's sentence), not the legal text, so each fact has one source (design decision 2).
3. **No database, endpoint, or service changes.** The pages are static content rendered by the server.

## Capabilities

### New Capabilities

- `legal-pages`: the public pages Google's brand verification needs: the About page, the Privacy Policy, and the Terms of Service, with their language, their contact address and date, what each must contain, and the app icons that carry the logo. The About page isn't a legal document, but it shares the legal pages' header, language rules, and purpose, so it lives in the same capability.

### Modified Capabilities

- `onboarding`: "Users go to the screen that matches their state" exempts `/about`, `/privacy`, and `/terms` from the redirects (modified). Two added requirements: on Welcome, the logo, the sentence on what the app does, and the links to the About page and both legal pages; on One last step, the logo, and the line of links that open in a new tab.

## Non-goals

| Not in this change | Where it is |
| --- | --- |
| Account deletion in Profile | Milestone 2, increment 9 (FR-04, BR-05) |
| "Report a problem" | Milestone 2 (FR-20) |
| The daily database backup workflow | Infrastructure §5, PRD §10 question 4 |
| Asking users to accept changed terms again | Not in the PRD; the pages say how changes are announced |
| A cookie banner | The app sets only necessary cookies (session, language, time zone) and runs no analytics or ads |
| Other places for the logo (the desktop sidebar's mark, emails, social images) | A follow-up (decision 10); not in DESIGN.md |
| Showing the About page instead of Welcome to people who aren't signed in | Not planned; Welcome stays the app's start and links to it (decision 11) |
| Sending email, link lookup, thumbnail storage, in-app deletion, and backup storage in the policy | The tickets that build FR-36, FR-14, thumbnail storage, FR-04, and the daily backup (decision 7) |

## Impact

- **Tables:** none.
- **Endpoints:** none. New public pages `/about`, `/privacy`, and `/terms` (new).
- **Pages and components:**
  - New: `src/app/(public)/about/page.tsx`, `src/app/(public)/privacy/page.tsx`, `src/app/(public)/terms/page.tsx`, `src/components/about/about-page.tsx`, `src/components/brand/public-header.tsx`, `src/components/legal/legal-page.tsx`, `src/components/brand/logo.tsx`, `src/shared/legal.ts`.
  - Existing: `src/app/(public)/page.tsx` (Welcome), `src/app/(public)/onboarding/page.tsx`, `src/app/(public)/onboarding/onboarding-form.tsx`, and `src/components/lists/item-page.tsx` (reads `common.opensInNewTab`).
  - Icons: `src/app/icon.svg` and `src/app/apple-icon.png` (new); `src/proxy.ts` (existing) skips them.
- **Brand files:** `design/brand/logo.svg`, `design/brand/logo-inverse.svg`, `design/brand/google-oauth-logo.png` (new).
- **Translations:** `src/i18n/en.json`, `src/i18n/es.json`, and the generated `src/i18n/en.d.json.ts` (existing): new `about`, `legal`, `privacy`, `terms` namespaces, new keys under `welcome` and `onboarding`, and `item.opensInNewTab` moved to `common`.
- **Docs:**
  - `docs/01-PRD.md`: §10, BR-05 (§12.1), §13.1 (FR-40, FR-41), §17.1, §19.
  - `docs/04-DATA-MODEL.md`: `users.image`, null after deletion.
  - `docs/02-UX-DESIGN.md`: §2.3, §2.8, §2.10.
  - `docs/03-ARCHITECTURE.md`: the source tree's `(public)` line.
  - `PRODUCT.md`: Brand Commitments, Logo.
  - `docs/06-INFRASTRUCTURE.md`: §5 (backups kept at most 30 days) and §7 (`SUPPORT_EMAIL`).
  - `docs/09-SETUP-CHECKLIST.md`.
  - `DESIGN.md`: Product Tile becomes Logo, and new Legal Page and About Page components.
  - `design/screens.md`: new rows for the three pages, and T-41 on the Welcome and One last step rows.
  - `docs/10-ACCEPTANCE-TEST-REPORT.md` (generated).
- **Test setup:** `playwright.config.ts` (existing) sets a test-only `SUPPORT_EMAIL`.
- **Tests:** browser tests in `tests/e2e/legal-pages.spec.ts` and `tests/e2e/about-page.spec.ts` (new), `tests/e2e/welcome.spec.ts` and `tests/e2e/onboarding.spec.ts` (existing); unit tests in `tests/unit/legal-pages.test.ts` (new).
- **Dependencies:** none added.
