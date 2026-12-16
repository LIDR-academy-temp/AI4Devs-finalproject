# Design

## Context

Welcome (`src/app/(public)/page.tsx`) and One last step (`src/app/(public)/onboarding/page.tsx`) are public pages. Both have been restyled (design/screens.md), and each opens with DESIGN.md's Product Tile: a green square holding lucide's shopping bag.

The page language comes from `pageLanguage()` in `src/i18n/request.ts`, in this order: the signed-in user's language, the language cookie, the browser, then Spanish. The language selector on Welcome (`WelcomeLanguage`) writes the cookie and refreshes the page.

`src/proxy.ts` runs on every page request except `_next` assets and `favicon.ico`, and reads the session for each one. The app has no favicon yet.

`SUPPORT_EMAIL` is defined in `.env.example` and Infrastructure §7, but nothing reads it.

## Goals / Non-Goals

**Goals:**
- Static, server-rendered legal pages. Their text comes from the translation files and renders with the app's tokens, with no new package.
- One structure for both documents, so the unit test can compare the Spanish and English sections and a later edit is a translation change only.

**Non-Goals:**
- No content management, no versioned history of the documents, and no record of which version a user accepted. The PRD asks for none.

## Decisions

### 1. Two server pages in the `(public)` route group

`src/app/(public)/privacy/page.tsx` and `src/app/(public)/terms/page.tsx` are server components with the following behavior:

- **No redirect.** They read the session only to decide whether to show the language selector. Unlike Welcome, they don't redirect a signed-in user. The `(app)` layout, which sends users without onboarding away, doesn't wrap them.
- **Title.** Each sets its title through `generateMetadata`, from the same translation key as its heading.
- **Shared layout.** Both render `LegalPage` from `src/components/legal/legal-page.tsx`, a presentational component with typed props: the document's sections, the effective date, the contact address, and whether to show the selector. The pages only load data.
- **Back to the start.** The page header holds the logo and the product name, as a link to `/`. That address already takes each person where they belong: Welcome, One last step, or their main screen.

*Alternative considered:* placing the pages under `(app)`. Rejected, because Google's reviewer and people who aren't signed in must reach them.

### 2. The legal text lives only in the translation files

New namespaces `privacy` and `terms` in `src/i18n/en.json` and `src/i18n/es.json`:

- each namespace's keys are stable section IDs, in reading order;
- each section has `heading` first, then its messages, whose key prefix sets their form: `p…` is a paragraph, and consecutive `li…` messages make one bulleted list.

`src/app/(public)/legal-document.tsx` reads the structure from the English file (both files have the same keys, which the tests check) and renders each message with `t.rich`. A key built at run time can't be checked against the messages' argument types, so that file uses one loosely typed translator for these keys, and the unit tests check the messages instead. Messages use a fixed set of tags:

- `<strong>`;
- `<mail>`, a `mailto:` link around `{email}`, the contact address (a tag can't share its name with a variable);
- `<privacy>` and `<terms>`, links between the two pages;
- `<google>`, a link to Google's API Services User Data Policy;
- `<googlePermissions>`, a link to the Google account permissions page.

The `legal` namespace holds the strings the pages and their links share: "Privacy Policy" and "Terms of Service" (page titles and link labels), "Effective {date}", and "Back to ComproParaTi". "Opens in a new tab" already exists as `item.opensInNewTab`, with its UX §2.10 row; it moves to `common.opensInNewTab`, and the item page reads it from there, so both screens share one string. UX §2.10 lists the short interface strings (page titles, the Welcome sentence, link labels), not the legal text. This follows the rule that interface text comes from the translation files, with one source per fact.

The existing `tests/unit/translations.test.ts` already checks that both languages have the same keys and variables. The new `tests/unit/legal-pages.test.ts` adds three checks:

- the sections appear in the same order;
- every checklist item in decisions 6 and 7 maps to a section;
- each `<mail>` tag holds the `{email}` variable, and no other message uses it.

*Alternative considered:* Markdown files per language. Rejected: CLAUDE.md keeps interface text in the translation files, and Markdown would need a renderer the architecture doesn't list.

### 3. The date and the address

- **The date.** `src/shared/legal.ts` exports `PRIVACY_EFFECTIVE_DATE` and `TERMS_EFFECTIVE_DATE` as ISO dates, set when the text is final. They are formatted with the `long` date format in `src/i18n/formats.ts`, which is a calendar date in UTC (FR-38), so the date doesn't shift by a day in other time zones.
- **The address.** `supportEmail()` in `src/server/support-email.ts` reads `SUPPORT_EMAIL`. When the variable is missing, it throws, so a misconfigured deployment shows the error screen rather than a policy with no contact address. The setup checklist and Infrastructure §7 say the variable is needed from this ticket on, and that it must be a mailbox that receives mail.

### 4. The logo is an inline SVG component; the icons are Next.js metadata files

- **The component.** `src/components/brand/logo.tsx` draws `logo-inverse` inline. It takes a `size` (96 on Welcome, 80 on One last step, 40 in the legal pages' header) and adds the Level 1 shadow. It is marked `data-slot="logo"` and `aria-hidden`, since a heading next to it always names the product. Inline avoids an extra request and needs no image configuration. The tile's corner radius comes from the logo itself.
- **Master files.** `design/brand/logo.svg` and `design/brand/logo-inverse.svg` are the owner's files, unchanged. They are the source for every other form.
- **Browser icon.** `src/app/icon.svg` is a copy of `logo-inverse.svg`.
- **Generated PNGs.** `src/app/apple-icon.png` (180 × 180) and `design/brand/google-oauth-logo.png` (120 × 120) are `logo-inverse` drawn edge to edge, without the rounded corners or transparency. iOS and Google crop and round the image themselves. The whole mark lies inside the image's inscribed circle, so a round crop keeps it. Both are generated once from the SVG with the `sharp` copy Next.js already installs, run from a scratch script. `sharp` is listed in Architecture §1.6 for milestone 2 (link lookup) but isn't a direct dependency yet, so no repository file imports it. DESIGN.md's Logo entry records how they are made.
- **Proxy.** `src/proxy.ts`'s matcher also skips `icon.svg` and `apple-icon.png`, so icon requests don't query the session.

*Alternative considered:* serving the logo through `next/image` from `public/`. Rejected: SVG through `next/image` needs `dangerouslyAllowSVG` or `unoptimized`, and the logo is small enough to inline.

### 5. Links on One last step open in a new tab

Following a link in the same tab would lose the answers on One last step, which are held in the form's state. A new tab keeps them. Each link has two cues:

- an `ExternalLink` icon, which DESIGN.md's icon-plus-text rule allows;
- screen-reader text from `common.opensInNewTab`, in parentheses, as on the item page (`src/components/lists/item-page.tsx`).

The links sit in a sentence, so each is an inline box at least 48 px tall in the `Button` `link` style, which keeps its whole tap area its own. Both links are short, so the sentence wraps at most once. Welcome's links open in the same tab, since Welcome holds nothing to lose. The browser's Back returns to it.

*Alternative considered:* making "the terms" inside the checkbox label a link. Rejected: an interactive element inside a `<label>` is ambiguous to tap and to screen readers, and the checkbox text is in FR-03.

### 6. Privacy Policy checklist

Each item is one section, or a named part of one. The content states only what the documents define.

1. **Who we are.**
   - ComproParaTi is a personal, non-commercial hobby project, with no company behind it.
   - The contact is the support address.
   - The policy is a notice at collection.
2. **What we collect, and where it comes from (CCPA categories, CalOPPA).**
   - *Identifiers:* name, email, profile picture, and Google account ID, from Google; WhatsApp number, from the user.
   - *Customer records:* what members enter about other people: recipients' names, details and notes, receivers' names, phone numbers, and delivery addresses, and the names of people they invite.
   - *Commercial information:* the items requested, reserved, purchased, and shipped, with their notes, buyer notes, and history.
   - *Sensitive information:* recipients' details may include health information or data about minors, entered by members.
   - *Internet activity:* the browser's user agent, stored with each session, and hosting logs. The app's database doesn't record IP addresses (Data model, sessions).
   - *Preferences:* language, time zone, and notification settings.
   - *Not collected:* precise location, payment card data, government ID numbers.
3. **How we use it (purposes per category).** To provide the service, show members and buyers what they need (BR-04, BR-11, BR-12), keep the service secure, and calculate the PRD's success metrics from the app's own data. No ads, no profiling, and no automated decisions.
4. **Who sees it.**
   - Inside a group: BR-04, BR-12, and BR-11's exception for a former buyer.
   - WhatsApp: receives a number and a message only when the user taps a WhatsApp button.
5. **Service providers (categories of recipients).** Google (sign-in), Vercel (hosting and logs), and Neon (database, in the US). Email delivery, thumbnail storage, and backup storage are added to this list by the tickets that start them (proposal, decision 7). Each processes data only to provide its service. Selling, sharing, and targeted ads: none in the last 12 months, including for minors under 16.
6. **Google user data.**
   - The scopes `openid`, `email`, and `profile`, and what each gives.
   - Its use for the account and for what group members see.
   - What is stored: the profile data above, and the tokens Google returns at sign-in, which Better Auth keeps with the account (Data model, accounts). The app doesn't use the tokens to call Google, and they are deleted with the account's sign-in identity (BR-05).
   - No transfer except as described.
   - The Limited Use statement, with a link to Google's API Services User Data Policy.
   - How to revoke access in the Google account.
7. **Cookies and tracking signals.**
   - The app sets only necessary cookies: the session, Better Auth's short-lived sign-in cookies, the language, the time zone, and the current group.
   - No analytics, no ads, and no third parties collecting data over time across sites.
   - Do Not Track and Global Privacy Control: the app neither sells nor shares data, so there is nothing to opt out of, and the signals change nothing. The policy says so, without claiming the app reads them.
8. **Retention.**
   - Account data is kept until the account is deleted. Then the personal data (name, email, profile picture, WhatsApp number, sign-in identities) is erased, and the user shows as "Former user" (BR-05, with the profile picture per proposal decision 9).
   - Content a user added to a group stays with the group. Groups where the user is the only member are deleted (BR-05).
   - Hosting logs are kept briefly.
   - Backup copies are deleted within 30 days.
9. **California rights.**
   - Know or access, delete, correct, opt out of sale or sharing (none happens), limit the use of sensitive information (used only to provide the service), and no discrimination.
   - How to ask: by email to the support address. Profile covers language, WhatsApp number, and notifications. Account deletion: requests by email are taken now and completed with the in-app deletion when it ships, within 45 days (proposal, decision 8).
   - Requests are verified through the account's email. Authorized agents may ask.
   - Receipt is confirmed within 10 business days, with an answer within 45 days.
   - "Shine the Light": no disclosure to third parties for their direct marketing.
10. **Children.** Only people 18 or older have accounts (BR-01). Data about minors is entered by adults as recipient details, and is visible only inside the group.
11. **Security.** HTTPS, signed session cookies, access checks on every request, and no government ID numbers (Security §1). No method is perfect.
12. **Where data is stored.** In the United States. Users in other countries agree to that transfer.
13. **Changes.**
    - Changes are posted on this page with a new effective date at the top. The app sends no notice of them (DESIGN.md, Content Constraints).
    - A review at least once a year.
14. **Accessibility and contact.** The page meets the app's accessibility checks. The contact is the support address.

### 7. Terms of Service sections

1. Who we are, and how to accept the terms: the One last step checkbox (FR-03).
2. Eligibility: 18 or older (BR-01).
3. What the service is and isn't.
   - A tool for shared lists and coordination.
   - It isn't a store, a payment service, or a shipping company, and it handles no money.
   - Members and buyers agree on purchases, payments, and shipping among themselves, at their own risk.
4. Your account: sign-in with Google, an accurate WhatsApp number, and responsibility for activity on the account.
5. Acceptable use.
   - Use the service lawfully.
   - Don't harass anyone, and don't request illegal or restricted goods.
   - Enter other people's data only with the right to do so, such as a parent or guardian for a minor.
   - Don't try to access other groups' data.
   - Don't overload the service.
6. Your content: the user keeps it and grants the right to store and show it to their groups. Removing content follows the app's rules.
7. Privacy: a link to the Privacy Policy.
8. A free service: provided as is, with no guarantee it will always be available. It may change or stop, with no promise of notice.
9. Disclaimers and limitation of liability, to the extent the law allows.
10. Ending: the user may stop at any time and ask for deletion. The project may end access for anyone who breaks these terms (proposal, decision 8).
11. Changes to the terms: posted on the page with a new effective date; using the app after that means accepting them.
12. Governing law: the laws of the State of Florida, United States (proposal, decision 6).
13. Contact: the support address.

### 8. The About page

`src/app/(public)/about/page.tsx` is a server page built like the legal pages (decision 1): no redirect, the session read only to decide whether to show `WelcomeLanguage`, and a title and description set through `generateMetadata`. The description is Welcome's sentence on what the app does (`welcome.about`), so search results and Google's reviewer see the same summary. It renders `AboutPage` from `src/components/about/about-page.tsx`, a presentational component with typed props.

- **Shared header.** The legal pages' header (the 40 px logo and the product name as a link to `/`, and the language selector) moves from `LegalPage` to `PublicHeader` in `src/components/brand/public-header.tsx`. `LegalPage` and `AboutPage` both use it, and the legal pages render as before.
- **Layout** (DESIGN.md's new About Page entry, on the Legal Page's canvas and width):
  - the header;
  - the title in `headline-xl-mobile`, and `headline-xl` from 768 px, as on the legal pages, then the lead paragraph in `body-lg`;
  - **How it works**: an ordered list of the four steps, each a numbered `primary` circle, the step's name in `headline-md`, and one sentence in `body-lg`;
  - **Free, and not a store** and **Your Google account**: one card each, a `headline-md` heading and a paragraph;
  - **Who can use it**: one sentence, then the primary **Get started** `Button` linking to `/`, full width on phones;
  - a footer with the links to both legal pages (`Button` `link` variant) and the contact line with a `mailto:` link. The Google section also links the Privacy Policy inline, so the page has two links with that name; tests find the footer's inside the `contentinfo` landmark.
- **Text.** A new `about` namespace. Its strings are added to UX §2.10, since they are interface text, not a legal document. Spanish addresses the user as *tú* and says "aplicación", as the other strings do. The links reuse `legal.privacyPolicy` and `legal.termsOfService`, and the contact line uses the `<mail>` tag (decision 2). The draft, for review against the documents each sentence cites:

  | Key | English | Spanish | Source |
  | --- | --- | --- | --- |
  | `title` | About ComproParaTi | Qué es ComproParaTi | |
  | `lead` | Many people buy products for relatives in countries where those products are hard to find. ComproParaTi keeps what the family needs in shared lists, with each person's sizes and preferences, so everyone can see where each item stands, from the request to the shipment. | Muchas personas compran productos para familiares que viven en países donde es difícil conseguirlos. ComproParaTi reúne lo que la familia necesita en listas compartidas, con las tallas y preferencias de cada persona, para que todos vean en qué punto está cada artículo, desde el pedido hasta el envío. | PRD §1 |
  | `howItWorks` | How it works | Cómo funciona | PRD §4 |
  | `requestTitle`, `request` | Request. A member of the family adds an item to a shared list, with notes for whoever buys it. | Pedir. Un miembro de la familia agrega un artículo a una lista compartida, con notas para quien lo compre. | FR-13 |
  | `reserveTitle`, `reserve` | Reserve. A buyer the family invited reserves it, so no one buys it twice. | Reservar. Un comprador invitado por la familia lo reserva, para que nadie lo compre dos veces. | FR-24, BR-23 |
  | `purchaseTitle`, `purchase` | Purchase. The buyer buys it in a store, outside the app, and marks it as purchased. | Comprar. El comprador lo compra en una tienda, fuera de la aplicación, y lo marca como comprado. | FR-31, PRD §1 |
  | `shipTitle`, `ship` | Ship. The buyer records when, how, and to which address it was sent, and the family sees it. | Enviar. El comprador anota cuándo, cómo y a qué dirección lo envió, y la familia lo ve. | FR-29 |
  | `notAStoreTitle`, `notAStore` | Free, and not a store. ComproParaTi is a free, personal project with no ads. It sells nothing and handles no money: the family and its buyers agree on payments and shipping among themselves, and talk on WhatsApp. | Gratis, y no es una tienda. ComproParaTi es un proyecto personal y gratuito, sin anuncios. No vende nada ni maneja dinero: la familia y sus compradores acuerdan entre ellos los pagos y el envío, y conversan por WhatsApp. | PRD §1, §16 (Money); decisions 6 (item 3) and 7 (item 8); proposal decision 4 |
  | `googleTitle`, `google` | Your Google account. You sign in with Google. ComproParaTi receives your basic profile from Google: your name, email address, profile picture, and Google account ID. It uses them only to create your account and sign you in, and to show your name to the people in your groups. The `<privacy>`Privacy Policy`</privacy>` explains what the app keeps and why. | Tu cuenta de Google. Entras con Google. ComproParaTi recibe de Google tu perfil básico: tu nombre, tu correo, tu foto de perfil y el identificador de tu cuenta de Google. Los usa solo para crear tu cuenta e iniciar tu sesión, y para mostrar tu nombre a las personas de tus grupos. La `<privacy>`Política de privacidad`</privacy>` explica qué guarda la aplicación y por qué. | FR-01; decision 6, item 6 (`privacy.googleData`) |
  | `whoCanUseTitle`, `whoCanUse`, `getStarted` | Who can use it. To use it, you need to be 18 or older and have a Google account. Get started | Quién puede usarla. Para usarla, necesitas tener 18 años o más y una cuenta de Google. Comenzar | BR-01, FR-01 |
  | `contact` | Questions? Write to `<mail>{email}</mail>`. | ¿Tienes preguntas? Escribe a `<mail>{email}</mail>`. | proposal decision 5 |

  The step names follow the cycle in PRD §4, not the status labels, since they name actions.
- **Why a separate page.** Google needs a home page that describes the app and isn't only a sign-in page (proposal, decision 11). Welcome's card stays as designed, and its footer gains a link to the About page, labeled with `about.title`.

*Alternative considered:* a longer Welcome for people who aren't signed in. Rejected by the owner: Welcome's design is approved, and the extra text would push "Continue with Google" down for members on small phones.

## Risks / Trade-offs

- [The text reads as legal advice] → The project owner reviews it before publishing. The pull request says the pages are a draft to review, not legal advice. The pages don't claim compliance; they describe practices.
- [The text drifts from what the app does] → Each section cites the document that defines the practice. A change to those documents that affects collection, sharing, or retention updates the policy and its date in the same pull request.
- [Google's review rejects the home page] → The home page given to Google is the About page, which describes the app, explains its use of Google data, and links to the Privacy Policy. If Google asks for changes, the checklist says to record them in a ticket before changing the app.
- [Google's check sees the pages in Spanish] → A request with no language preference gets Spanish (`pageLanguage()`). The addresses don't depend on the language, and both languages describe the app and link to the policy. If Google asks for English, record it in a ticket, as the setup checklist says.
- [`SUPPORT_EMAIL` isn't a working mailbox] → The setup checklist makes a mailbox, or forwarding on `comproparati.com`, a step before publishing.
- [Long text in the translation files] → The parity test and the section-order test keep the two languages aligned.

## Migration Plan

1. Merge and deploy, with `SUPPORT_EMAIL` set in Vercel.
2. The owner follows the setup checklist's new section: verify `comproparati.com` in Search Console, fill in Branding with `https://app.comproparati.com/about` as the home page, upload `design/brand/google-oauth-logo.png`, and select **Verify branding**. Then publish the app.

Rollback is a revert. No data changes.
