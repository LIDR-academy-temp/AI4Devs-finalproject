# ComproParaTi: Assisted Shopping Platform

A web application where families keep shared lists of the products they need, and the relatives they invite reserve, buy, and ship those items.

## How to test this project

This section is written so that a reviewer, a person or an AI agent driving a browser, can test the project with nothing but this repository. You can test it in two ways:

- **[On the deployed app](#on-the-deployed-app)**, at <https://app.comproparati.com>, with your own Google account. Nothing to install.
- **[Locally](#locally)**, with seed data and a development sign-in that needs no Google account. This is the only way to try the invitation as two different people without two Google accounts, and to run the tests.

Milestone 1 is what is built: one family's cycle from **request → reserve → purchase → ship**, in Spanish and English. A few features are planned for milestone 2 and [can't be tested yet](#not-testable-yet).

**Use a phone.** The interface is designed mobile first ([UX §2.1](docs/02-UX-DESIGN.md#21-design-principles)), so it works best on a phone. It also works on tablets and computers: from 768 px wide the tabs move to a sidebar, and from 1024 px Lists shows the list and the selected item side by side. For the experience most users will have, test on a phone, or in a desktop browser's device mode at about 360 to 400 px wide. An AI agent driving a browser can set a viewport of 360 × 800.

**Labels.** The steps quote the English labels. A user whose language is Spanish sees Spanish labels, for example "Acceso de desarrollo", "Aceptar", and "Yo lo compro". You can switch the language in **Profile**; a signed-out visitor can switch it on Welcome and on the Invitation screen.

### On the deployed app

1. Open <https://app.comproparati.com> and tap **Continue with Google**. Sign in with your Google account.
2. **One last step:** choose your language, enter a WhatsApp number with its country, check **I am 18 or older and accept the terms**, and tap **Continue**. The app creates your own group and a first list, and opens **Lists**.

With one account you can then follow the [suggested flows](#suggested-flows) as the member of your own group:

- **Flow 1:** add a person with details in **People**, add an item for them, filter the list by that person, and see their details on the item page.
- **Flow 2, up to the link:** add a delivery address in **Group**, then create and copy an invitation link.
- **Flows 3 and 4 as a member:** a member can reserve, purchase, and ship too (BR-12). Open one of your items and tap **I'll buy it**; the **My purchases** tab appears, and from there you buy and ship it.

Accepting an invitation needs a second Google account: opening the invitation link with your current Google account tells you that you already belong to the group (BR-09). To see the buyer's side, open the link in a private window and sign in with another Google account, or follow the flows [locally](#locally), where any email works.

Your data on the deployed app is real data under the [Privacy Policy](https://app.comproparati.com/privacy). Don't enter anyone's personal data without their consent.

### Locally

**Prerequisites:** Node.js 26 (the version in [`.nvmrc`](.nvmrc)), Docker running, and port 5432 free.

```bash
git clone https://github.com/ojordan0/AI4Devs-finalproject.git
cd AI4Devs-finalproject
npm run setup   # .env, dependencies, Postgres in Docker, migrations, seed data, test browsers
npm run dev     # http://localhost:3000
```

[Installation instructions](#14-installation-instructions) explain each step.

**Signing in.** On Welcome, use **Development sign-in**: type an email and tap **Sign in**. A seed user's email signs in as that user; any other email signs up as a new user, who then completes One last step. There are no passwords. To act as two people at once, use a normal window and a private window (or two browser contexts). Otherwise, sign out and sign in with another email: tap your initial at the top right to open **Profile**, scroll to the bottom, and tap **Sign out**.

**Seed users** (García Group; full detail in [Data model §3](docs/04-DATA-MODEL.md#3-seed-data)):

| Email | Role | Language | Tabs | Use it for |
| --- | --- | --- | --- | --- |
| `ana@example.com` | Member and group owner | English | Lists, People, Group | The family's side: adding items, inviting, addresses, and watching each status change |
| `rosa@example.com` | Member | Spanish | Lists, People, Group | The family's side in Spanish |
| `juan@example.com` | Buyer | Spanish | To buy, My purchases | The buyer's side, with a reserved and a purchased item ready to ship |
| `luis@example.com` | Buyer in García Group, owner of Pérez Group | Spanish | Lists, People, Group, To buy, My purchases | Someone in two groups, as a member and as a buyer |
| `pedro@example.com` | Former buyer with a purchased item | Spanish | My purchases | A buyer whose access ended, who can still ship what they bought (BR-11) |

### Suggested flows

Follow them in order; flows 2 to 4 continue from flow 1. Each step reads **screen → action → expected result**. Every flow acts on an item you add, so you can follow the flows again later: either [start over](#starting-over) first, or use a new person's name in flow 1 and a new buyer email in flow 2, such as `elena2@example.com`, because Lucía and Elena already exist after the first time.

<details>
<summary><b>Flow 1: a member adds a person and items</b> (as <code>ana@example.com</code>)</summary>

1. **Lists** → the list "Anthony's birthday" is open (tap **List** at the top to switch lists) → its items appear with their statuses: pending, reserved, purchased, and a **Shipped** section at the end.
2. **Lists** → type "Rain boots" in **Type what you want…** and press Enter → "Rain boots" appears at the top as **Pending**.
3. **People** → tap **Add** → type "Lucía" in **Name**, fill in the suggested details, **Clothing** "S" and **Shoe** "6", and tap **Save** → People lists Lucía with her details. A person keeps the sizes and preferences of someone the family buys for, so nobody has to ask again.
4. **Lists** → tap the round **+ Add** button at the bottom right (not the **Add** beside the text field) → the **Add item** form opens. Type "Swim goggles" in **Name**, choose **Lucía** in **Who is it for?**, and tap **Save** → Lists opens again, and "Swim goggles" shows **For: Lucía**.
5. **Lists** → under **Person**, tap **Lucía** → only her items show. Tap **All** to see every item again. The **Status** filters work the same way.
6. **Lists** → open "Swim goggles" → the item page shows **Lucía's details**: Clothing S, Shoe 6. Every item for Lucía shows them, and this is where a buyer reads her sizes while shopping (FR-22).
7. **Lists** → open "Rain boots" → the item page shows **Pending** and a **Timeline** with "Added". Under **More actions** (**⋯**) you can edit or delete it.

</details>

<details>
<summary><b>Flow 2: a member invites a buyer, who accepts</b> (Ana, then a new buyer in a private window)</summary>

1. As Ana, **Group** → tap **Invite a buyer** → type "Elena" in **Who are you inviting? (optional)** → tap **Create link** → the link appears under **Invitation link**. Tap **Copy link**, or select the link's text. (**Share on WhatsApp** opens WhatsApp with the link in a message.)
2. In a private window, open the link → the **Invitation** screen shows "Ana invites you" to García Group as a **Buyer**.
3. **Invitation** → under **Development sign-in**, type `elena@example.com` in **Email** and tap **Sign in** → **One last step**.
4. **One last step** → under **WhatsApp number**, choose **United States (+1)** in **Country** and type `202 555 0199` in **Number**; check **I am 18 or older and accept the terms**, and tap **Continue** → the Invitation screen opens again, now with **Accept** and **Decline**.
5. **Invitation** → tap **Accept** → Elena lands on **To buy**, which lists García Group's pending items, "Rain boots" among them.
6. As Ana, **Group** → tap **Refresh** → Elena is under **Buyers**, shown as "elena" (a user created with the development sign-in is named after the email), with her WhatsApp number; her invitation has left **Pending invitations**.

</details>

<details>
<summary><b>Flow 3: the buyer reserves and buys</b> (Elena, with Ana watching)</summary>

1. As Elena, **To buy** → the items are grouped by the person they're for: "Swim goggles" under **Lucía**, "Rain boots" under **No person**. Open "Swim goggles" to see Lucía's sizes, as a buyer would before buying, and go back. Then, on "Rain boots", tap **I'll buy it** → a message confirms the reservation, with **See in My purchases**.
2. As Ana, **Lists** → tap **Refresh** → "Rain boots" shows **Reserved by elena**.
3. As Elena, **My purchases** → open "Rain boots" → tap **I bought it** → the **I bought it** sheet opens; optionally write in **Want to leave a note?**, and tap **Done** → the item shows **Purchased by you**.
4. As Ana, **Lists** → tap **Refresh** → "Rain boots" shows **Purchased by elena**.

</details>

<details>
<summary><b>Flow 4: the buyer ships, and the member sees it</b> (Elena, then Ana)</summary>

1. As Elena, **My purchases** → check **Select Rain boots** → tap **Ship 1 selected** → the **Mark as shipped** sheet opens, with **Ship to** set to the default address, "Grandma's house", and a **Copy** button for it.
2. **Mark as shipped** → set the **Ship date** to today, type a **Shipping agency**, choose **Maritime** or **Air**, and tap **Done** → a **Shipped** message appears and "Rain boots" leaves the purchased items. (For a buyer who has shipped before, such as Juan, the agency and service from the last shipment are filled in.)
3. As Ana, **Lists** → tap **Refresh** → "Rain boots" moves to the **Shipped** section. Open it → the item page shows **Shipped**, with the date, agency, service, and address, and the timeline lists each step with who made it.

</details>

<details>
<summary><b>Flow 5: what the seed data shows</b> (any seed user)</summary>

- As Ana, **People** → "Anthony" → his details: Shoe 4, Shirt M.
- As Ana, **Lists** → "Medicine" → "Ibuprofen" is **Unavailable**, with the buyer's note on why it couldn't be bought.
- As Ana, **Lists** → "Anthony's birthday" → open the **Shipped** section → "T-shirt" → its shipment to Grandma's house, with **Same shipment: 1 more item** ("Socks").
- As Juan, **To buy** and **My purchases** → a reserved item ("Running shoes") and a purchased one ("Backpack") ready to ship. On the item page, **Release** and **Couldn't buy it** are the other actions.
- As Pedro, **My purchases** → only the item he bought before his access ended.
- A seeded invitation for Carlos, as a buyer, opens at <http://localhost:3000/invitations/seed-pending-000000000000000000000000000000>. It can be accepted only once.

</details>

### Starting over

The seed never overwrites data, so loading it again keeps your changes. To get a fresh database with only the seed data, stop `npm run dev`, then run:

```bash
docker compose down -v   # removes the local Postgres container and its data
npm run setup
```

### Tests

```bash
npm test                # unit and integration tests (needs Docker running)
npm run test:coverage   # the same, with the 80% line coverage target for the domain services
npm run test:e2e        # browser and accessibility tests, in Chromium and WebKit
npm run lint            # ESLint
npx tsc --noEmit        # type check
```

The [acceptance test report](docs/10-ACCEPTANCE-TEST-REPORT.md) lists each milestone 1 acceptance criterion and the tests that cover it. CI runs all of these on every pull request.

### Not testable yet

These features are planned for milestone 2 ([PRD §8.2](docs/01-PRD.md#82-milestone-2-complete-mvp)), so the app doesn't offer them: filling in a title and image from a store link, renaming, archiving, and deleting lists, several groups and **Create a group**, transferring ownership, editing reserved items, deleting people, undo, editing a shipment, the WhatsApp buttons on items and **Notify buyer**, the daily email, leaving or removing someone, deleting an account, and **Report a problem**.

---

## About this documentation

**Documentation:** this README answers each section of the project documentation template and links to the full detail in [`docs/`](docs/). Every rule and requirement lives in one place: the [PRD](docs/01-PRD.md) for the product, and the technical documents for how it is built.

| Document | Contents |
| --- | --- |
| [01-PRD.md](docs/01-PRD.md) | Product overview, business rules, requirements, user stories, acceptance criteria, traceability |
| [02-UX-DESIGN.md](docs/02-UX-DESIGN.md) | User flows, screens, wireframes, messages, Spanish strings |
| [PRODUCT.md](PRODUCT.md) | Product brief for design work: users and role priority, positioning, product principles |
| [DESIGN.md](DESIGN.md) | Design system: colors, typography, components, and the Stitch screen mockups |
| [03-ARCHITECTURE.md](docs/03-ARCHITECTURE.md) | C4 diagrams, components, technology stack, project structure, technical decisions |
| [04-DATA-MODEL.md](docs/04-DATA-MODEL.md) | Entity diagram, entities, seed data |
| [05-API.md](docs/05-API.md) | API conventions, endpoints, errors, OpenAPI definitions |
| [06-INFRASTRUCTURE.md](docs/06-INFRASTRUCTURE.md) | Environments, deployment, scheduled jobs, backups, configuration |
| [07-SECURITY-AND-TESTING.md](docs/07-SECURITY-AND-TESTING.md) | Security practices, rate limits, testing strategy |
| [08-WORK-TICKETS.md](docs/08-WORK-TICKETS.md) | Work tickets for milestone 1 and their tracking in GitHub Issues |
| [09-SETUP-CHECKLIST.md](docs/09-SETUP-CHECKLIST.md) | Manual setup steps: Google OAuth clients, Neon, Vercel, production variables, and the check after a deployment |
| [10-ACCEPTANCE-TEST-REPORT.md](docs/10-ACCEPTANCE-TEST-REPORT.md) | Each milestone 1 acceptance criterion and the tests that cover it, generated from the PRD and the tests |
| [prompts.md](prompts.md) | Record of AI usage: prompts and full conversations |

## Index

0. [Project sheet](#0-project-sheet)
1. [Product overview](#1-product-overview)
2. [System architecture](#2-system-architecture)
3. [Data model](#3-data-model)
4. [API specification](#4-api-specification)
5. [User stories](#5-user-stories)
6. [Work tickets](#6-work-tickets)
7. [Pull requests](#7-pull-requests)

---

## 0. Project sheet

### 0.1. Full name

Odalys Jordan Enriquez

### 0.2. Project name

**ComproParaTi** ("I buy for you"), an assisted shopping platform.

### 0.3. Brief project description

Families keep shared lists of what they need, with each person's sizes and preferences. The relatives they invite as buyers reserve items, buy them, and record each shipment, so everyone sees where each item stands, from the request to the shipment. Conversations stay on WhatsApp: invitations and shipping questions are shared there today, and a one-tap WhatsApp button on every item is planned for milestone 2. Payment and shipping happen outside the platform.

### 0.4. Project URL

<https://app.comproparati.com>

### 0.5. Repository URL or compressed file

[github.com/ojordan0/AI4Devs-finalproject](https://github.com/ojordan0/AI4Devs-finalproject)

---

## 1. Product overview

### 1.1. Objective

Many people, often immigrants, buy products for relatives in countries where those products are hard to find or cannot be bought online. Today the requests are scattered across emails, phone calls, and WhatsApp messages: sizes get lost, two relatives buy the same thing, and nobody is sure what was shipped. The platform gives each family one shared list, prevents duplicate purchases through reservations, and records when, how, and where each item was shipped. It is designed for members and buyers in the United States, Cuba, and Central and South America, including older adults with little digital experience.

**Full documentation:** [PRD §1 Product summary](docs/01-PRD.md#1-product-summary) and [§2 Users](docs/01-PRD.md#2-users)

### 1.2. Main features and functionality

**Built in milestone 1** ([PRD §8.1](docs/01-PRD.md#81-milestone-1-core-cycle-end-to-end), "Features complete at the final course delivery"):

- **Groups and invitations:** a shared space for a family, which members and buyers join through a single-use link shared on WhatsApp.
- **Lists and items:** a name is enough to request something; an item can also have a link, a quantity, the person it's for, and notes.
- **People with their details:** each recipient's sizes and preferences as free-form details, shown on the items for them.
- **Reservation and purchase:** "I'll buy it" claims an item so nobody else buys it; the buyer then marks it as purchased, or as couldn't buy it with a note. Every item shows its status and a timeline of who changed it.
- **Shipping with delivery addresses:** a group's addresses, and one shipment record for several items: when, how, and where they were sent.
- **Spanish and English** throughout, and a mobile-first interface.

**Planned for milestone 2** ([PRD §8.2](docs/01-PRD.md#82-milestone-2-complete-mvp)): a title and image filled in from a pasted store link; managing lists, groups, and ownership; undo and editing shipments; WhatsApp buttons on items and Notify buyer; a daily summary email; and leaving a group or deleting an account.

**Full documentation:** [PRD §3 Main features](docs/01-PRD.md#3-main-features) and [§13 Functional requirements](docs/01-PRD.md#13-functional-requirements)

### 1.3. Design and user experience

The product is built around one cycle: **request → reserve → purchase → ship**. There is one interface for everyone, with no modes: each person sees only the screens and buttons their role allows. Screens are mobile first, with large text and buttons and short flows. The UX design includes the user flows, wireframes of the key screens, the item statuses and actions, and every message in Spanish and English.

The screens below are on a 360 px phone screen in English. Welcome is the first screen of the [deployed app](https://app.comproparati.com), where people sign in with Google; locally, it shows the development sign-in instead. The others come from the local app with the [seed data](docs/04-DATA-MODEL.md#3-seed-data): what a family member (Ana) sees, what a new buyer sees when opening an invitation, and then the buyer's side (Juan). The [suggested flows](#suggested-flows) walk through each one.

<details>
<summary><b>Screenshots</b> (9 screens)</summary>

| Welcome | Lists | Item page |
| --- | --- | --- |
| <img src="docs/screenshots/welcome.png" width="180" alt="Welcome: the ComproParaTi logo and tagline, the language switch, and Continue with Google"> | <img src="docs/screenshots/lists.png" width="180" alt="Lists: the list Anthony's birthday with a pending, a reserved, and a purchased item, the status filters, and the Shipped section"> | <img src="docs/screenshots/item-page.png" width="180" alt="Item page: Running shoes, reserved by Juan, with its notes, Anthony's details, and a timeline of who added and reserved it"> |
| **Person** | **Group** | **Invitation** |
| <img src="docs/screenshots/person.png" width="180" alt="Person: Anthony with his shoe and shirt sizes as details"> | <img src="docs/screenshots/group.png" width="180" alt="Group: invite a member or a buyer, a pending invitation for Carlos, and the group's members and buyers"> | <img src="docs/screenshots/invitation.png" width="180" alt="Invitation: Ana invites you to García Group as a buyer, with the sign-in form to accept it"> |
| **To buy** | **My purchases** | **Mark as shipped** |
| <img src="docs/screenshots/to-buy.png" width="180" alt="To buy: the group's pending items grouped by person, each with an I'll buy it button"> | <img src="docs/screenshots/my-purchases.png" width="180" alt="My purchases: a reserved item and a purchased item that can be selected to ship"> | <img src="docs/screenshots/mark-as-shipped.png" width="180" alt="Mark as shipped: the delivery address with a Copy button, the ship date, the shipping agency, and the service"> |

</details>

**Full documentation:** [UX design](docs/02-UX-DESIGN.md)

### 1.4. Installation instructions

Local setup:

1. Install Node.js 26, the version in [`.nvmrc`](.nvmrc), and Docker. Start Docker.
2. Clone the repository.
3. Run `npm run setup`. It creates `.env` from `.env.example`, installs dependencies, starts a local Postgres in Docker, creates the test database, applies the migrations, loads the seed data, and installs the browsers for the browser tests. It can be run again safely.
4. Run `npm run dev` and open <http://localhost:3000>.
5. Sign in with the development-only sign-in on Welcome ("Acceso de desarrollo" in Spanish, "Development sign-in" in English), which needs no Google credentials. Enter a seed user's email, such as `ana@example.com`, or any other email to sign up as a new user and go through One last step. The seed users and what each one can do are in [Data model §3](docs/04-DATA-MODEL.md#3-seed-data).

The development sign-in shows only when `.env` has `DEV_SIGN_IN=true`, as `.env.example` does. `npm run setup` doesn't change an existing `.env`, so a `.env` created before that setting was added needs the line added by hand, followed by a restart of `npm run dev`. With the setting off and no Google credentials, Welcome says sign-in isn't available ("El acceso no está disponible ahora").

To sign in with a real Google account locally, create a development OAuth client and put its ID and secret in `.env`, following [Setup checklist §1](docs/09-SETUP-CHECKLIST.md#1-google-sign-in-on-localhost).

Run the tests with `npm test` (unit and integration) and `npm run test:e2e` (browser and accessibility); [Tests](#tests) lists every check. To get a fresh database with only the seed data, see [Starting over](#starting-over).

**Full documentation:** [Infrastructure §2 Environments](docs/06-INFRASTRUCTURE.md#2-environments), [§7 Configuration](docs/06-INFRASTRUCTURE.md#7-configuration), [Data model §3 Seed data](docs/04-DATA-MODEL.md#3-seed-data), and the [Setup checklist](docs/09-SETUP-CHECKLIST.md)

---

## 2. System architecture

### 2.1. Architecture diagram

A **modular monolith** with a **layered architecture**: one Next.js application serves the interface and a REST API, with domain services that enforce the business rules and a data access layer; adapters for outside services such as email and file storage are planned for milestone 2. It was chosen because one codebase and one deployment suit a small team and AI-assisted development, it runs on free hosting plans, and it keeps the business rules testable without the interface. The trade-offs are that the interface and the API scale together, and that the layering needs discipline. The architecture is documented with C4 diagrams: system context (level 1), containers (level 2), and components (level 3).

**Full documentation:** [Architecture §1.1 Architecture and pattern](docs/03-ARCHITECTURE.md#11-architecture-and-pattern), with the diagrams in [§1.2 System context](docs/03-ARCHITECTURE.md#12-system-context-c4-level-1), [§1.3 Containers](docs/03-ARCHITECTURE.md#13-containers-c4-level-2), and [§1.4 Components](docs/03-ARCHITECTURE.md#14-components-c4-level-3)

### 2.2. Description of main components

Web interface (Next.js, React, TypeScript), REST API (Next.js route handlers), authentication (Better Auth with Google), domain services, data access (Drizzle with Postgres on Neon), translations, and the rate limiter. Planned for milestone 2: link lookup, file storage (Vercel Blob), email (Resend), and the daily email job (Vercel Cron).

**Full documentation:** [Architecture §1.4 Components](docs/03-ARCHITECTURE.md#14-components-c4-level-3), [§1.5 Technology stack](docs/03-ARCHITECTURE.md#15-technology-stack), and [§1.6 Dependencies](docs/03-ARCHITECTURE.md#16-dependencies), the full list of packages

### 2.3. High-level project description and file structure

The code is grouped by layer first and by capability second: pages and API routes under `src/app`, server-only code (services, database, and authentication; adapters for outside services are planned for milestone 2) under `src/server`, shared validation schemas under `src/shared`, translations under `src/i18n`, and tests under `tests/`.

**Full documentation:** [Architecture §2 Project structure](docs/03-ARCHITECTURE.md#2-project-structure)

### 2.4. Infrastructure and deployment

The app runs on Vercel at <https://app.comproparati.com>, with Postgres on Neon and Google sign-in, all on free plans. Every pull request runs linting, type checks, all tests, the OpenAPI and documentation checks, and a dependency audit in GitHub Actions; merging to `main` deploys to production after applying database migrations. Planned for milestone 2: thumbnails on Vercel Blob, email through Resend, a daily job that sends the summary emails, and a daily backup stored outside the database provider.

**Full documentation:** [Infrastructure and deployment](docs/06-INFRASTRUCTURE.md)

### 2.5. Security

Google sign-in with no passwords, secure session cookies, authorization checked per group on every request, request validation, protection against cross-site request forgery, rate limits, security headers, and minimal personal data. Planned for milestone 2: protection against server-side request forgery in link lookups, and erasing personal data when an account is deleted.

**Full documentation:** [Security and testing §1 Security](docs/07-SECURITY-AND-TESTING.md#1-security)

### 2.6. Tests

Unit tests for the business rules, integration tests for every API endpoint against a separate test database, browser tests of the main flows in Spanish and English in Chromium and WebKit, including one test of the whole core cycle, and automated accessibility checks on every screen. A usability test with older adults is planned before launch. The whole suite runs locally with Docker and no outside services. Every acceptance criterion has at least one automated test named with its ID, and the domain services have at least 80% line coverage.

**Full documentation:** [Security and testing §2 Testing strategy](docs/07-SECURITY-AND-TESTING.md#2-testing-strategy), and the [acceptance test report](docs/10-ACCEPTANCE-TEST-REPORT.md), which lists each milestone 1 acceptance criterion and its tests

---

## 3. Data model

The data is relational and lives in Postgres. Everything a family shares belongs to a group: its members and buyers, the people they buy for, their lists and items, and the shipments that carry those items. Every status change is recorded, so each item keeps its full history from request to shipment.

### 3.1. Data model diagram

The model is drawn as four Mermaid entity diagrams. An overview shows how the data is owned, from users to groups to items. Then one diagram per area (accounts, groups, and access; requests and buying; shipping) shows each entity's attributes, primary keys, foreign keys, unique keys, and relationships.

**Full documentation:** [Data model §1 Data model diagram](docs/04-DATA-MODEL.md#1-data-model-diagram)

### 3.2. Description of main entities

The 14 entities fall into the same three areas as the diagrams:

| Area | Entity | What it holds |
| --- | --- | --- |
| Accounts, groups, and access | `users` | A person with an account: name, email, language, WhatsApp number, and email setting. Kept after account deletion (planned, milestone 2), with the personal data erased, so the history stays intact. |
| | `accounts`, `sessions`, `verifications` | Google sign-in identities, active sessions, and the short-lived values used while signing in. |
| | `groups` | A family's shared space, with one owner. |
| | `memberships` | Who belongs to each group, as a member or a buyer. |
| | `invitations` | Single-use links to join a group as a member or a buyer. |
| Requests and buying | `recipients`, `recipient_details` | The people a group buys for, with their sizes and preferences. |
| | `lists` | A group's lists of what it needs; archiving lists is planned for milestone 2. |
| | `items` | One requested product: name, notes, link, quantity, recipient, status, and buyer. |
| | `status_history` | Each item's timeline: its creation and every status change, with who made it and when. |
| Shipping | `delivery_addresses` | Where a group's items can be sent, with one default address. |
| | `shipments` | A buyer's shipment: date, agency, maritime or air service, the items it includes, and a copy of the address as shipped. |

**Full documentation:** [Data model §2 Entities](docs/04-DATA-MODEL.md#2-entities), with every attribute, its type, and its constraints

---

## 4. API specification

The web interface works through a REST API, which a native app could reuse later. All endpoints share the same conventions: they live under `/api/v1`, exchange JSON, authenticate with the session cookie, and return errors in one format, with a code the interface acts on and a message in the user's language.

**All endpoints:** [API §2 Endpoints](docs/05-API.md#2-endpoints) lists all 45 endpoints, grouped by resource, with the business rules each one applies. Milestone 1 built 33 of them; the other 12 are marked as planned for milestone 2. The conventions and error codes are in [API §1](docs/05-API.md#1-conventions).

The three endpoints of the core cycle are also defined in OpenAPI 3.1, with request and response examples:

- `POST /lists/{listId}/items`: request an item.
- `POST /items/{itemId}/reservation`: reserve an item ("I'll buy it").
- `POST /groups/{groupId}/shipments`: mark one or more items as shipped.

**OpenAPI definition:** [API §3 OpenAPI definition of the main endpoints](docs/05-API.md#3-openapi-definition-of-the-main-endpoints)

---

## 5. User stories

**User story 1 (US-10, [#10](https://github.com/ojordan0/AI4Devs-finalproject/issues/10)):** As a member, I want to add an item by typing only its name, so that requesting something takes seconds.

**User story 2 (US-15, [#15](https://github.com/ojordan0/AI4Devs-finalproject/issues/15)):** As a buyer, I want to reserve an item, so that nobody else buys it too.

**User story 3 (US-19, [#19](https://github.com/ojordan0/AI4Devs-finalproject/issues/19)):** As a buyer, I want to record one shipment for several items, with the address ready to copy, so that shipping a box takes one step.

The 26 stories are grouped into 8 epics, which also show what each milestone delivers. Each story is linked to its requirements and acceptance criteria, and is tracked as an issue in GitHub.

**Full documentation:** [PRD §14.1 Epics](docs/01-PRD.md#141-epics) and [§14.2 User stories](docs/01-PRD.md#142-user-stories)

---

## 6. Work tickets

Milestone 1 is split into 42 tickets, 19 of them design tickets that restyle or check the built screens, each with its epic, user stories, type, increment, course delivery, size, dependencies, scope, and the acceptance criteria it must pass. Stories and tickets are tracked in [GitHub Issues](https://github.com/ojordan0/AI4Devs-finalproject/issues), with a [board](https://github.com/users/ojordan0/projects/1) in a GitHub Project linked to the repository. Three representative tickets:

**Ticket 1 (database), T-02 Database schema, migrations, and seed data ([#28](https://github.com/ojordan0/AI4Devs-finalproject/issues/28)):** the complete data model in Postgres with Drizzle, including every constraint and index, the first migration, and a seed script that covers every status and permission case. Done when `npm run setup` builds the database from scratch with seed data and the constraint tests pass in CI.

**Ticket 2 (backend), T-11 Status changes: reserve, release, purchase ([#37](https://github.com/ojordan0/AI4Devs-finalproject/issues/37)):** reservation as a single conditional update so the first of two buyers wins, release, and purchase with an optional note, each recorded in the item's history, plus the To buy and My purchases endpoints. Verified by AC-58 to AC-62.

**Ticket 3 (frontend), T-10 Lists screen, item form, and item page ([#36](https://github.com/ojordan0/AI4Devs-finalproject/issues/36)):** quick add, the list switcher and filters, the item form validated as the user types, and the member's item page with the actions for each status.

**Full documentation:** [Work tickets](docs/08-WORK-TICKETS.md), including [tracking in GitHub](docs/08-WORK-TICKETS.md#2-tracking-in-github)

---

## 7. Pull requests

Every ticket was built on its own branch and merged into `main` through one pull request; with the work outside tickets, such as workflow and documentation changes, more than 60 pull requests were merged. From the scaffold ticket, T-01 ([#48](https://github.com/ojordan0/AI4Devs-finalproject/pull/48)), on, CI checked each pull request; by the end of milestone 1 it ran linting, type checks, unit, integration, and browser tests, the coverage target, the migration, OpenAPI, and link checks, and a dependency audit. From [#46](https://github.com/ojordan0/AI4Devs-finalproject/pull/46) on, the `adversarial-reviewer` subagent reviewed each pull request, and its findings were posted as a comment and fixed before the merge ([`CLAUDE.md`](CLAUDE.md#branches-commits-and-prs)); the exceptions were two follow-ups that only archived an OpenSpec change and one small README fix. These are the pull requests of the three tickets in [section 6](#6-work-tickets).

**Pull request 1: [#49](https://github.com/ojordan0/AI4Devs-finalproject/pull/49), T-02 Database schema, migrations, and seed data.** The 16 tables, enumerations, and constraints of the [data model](docs/04-DATA-MODEL.md), the first migration, and the seed data every later ticket starts from. Ten named database checks enforce the single-row rules, and the tests prove each one by its constraint name. A CI step fails when the schema changes without a migration. The adversarial review found that the safeguard around emptying the test database had no test; it was fixed in the same pull request. The OpenSpec change was archived in the follow-up pull request [#50](https://github.com/ojordan0/AI4Devs-finalproject/pull/50).

**Pull request 2: [#58](https://github.com/ojordan0/AI4Devs-finalproject/pull/58), T-10 Lists screen, item form, and item page.** The member's screens: Lists with quick add, the list menu, filters by person and status, the item form validated as the user types, the item page with the actions for each status, and the side-by-side desktop layout. The adversarial review found that an edit could overwrite another member's change to fields the user hadn't touched (BR-20); the form now sends only the edited fields, and a re-review approved it. The OpenSpec change was archived, and the session recorded, in the follow-up pull request [#59](https://github.com/ojordan0/AI4Devs-finalproject/pull/59).

**Pull request 3: [#60](https://github.com/ojordan0/AI4Devs-finalproject/pull/60), T-11 Status changes: reserve, release, purchase.** The buying half of the core cycle on the server: reserving, releasing, and purchasing items, each as one conditional update, so of two buyers reserving at once exactly one succeeds (AC-59), each recorded in the item's history, plus the To buy and My purchases endpoints. The adversarial review asked for stronger tests of the buyer note and the "Updated" marker, which were added before a re-review approved it.

**All pull requests:** [merged pull requests](https://github.com/ojordan0/AI4Devs-finalproject/pulls?q=is%3Apr+is%3Amerged)
