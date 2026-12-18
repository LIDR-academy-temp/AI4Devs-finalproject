# AI usage record (prompts)

**Assisted Shopping Platform: ComproParaTi** · Project Manager and Product owner: Odalys Jordan Enriquez

> [!NOTE]
> **Instructions from the course template**, kept as provided:
>
> *In this file, record the main prompts used while building the project, showing that coding assistants were used in every phase of the development lifecycle. We expect a maximum of 3 per section, mainly the ones used for initial creation, or for fixes or additions of functionality that you consider most relevant.*
> *You can also add the full conversation as a link or attachment if you wish.*

**How to read this file.** The first part describes how AI was used: tools, models, rules and skills, context, workflows, and the manual adjustments the AI's output needed. The second part follows the template's sections, with up to 3 representative prompts each. Prompts are shown as quotes, labeled with their session ("Part 3", listed in [Sessions](#sessions)), turn, ticket for build sessions, and model, and copied as written, including typos. Prompts from the early sessions in Spanish are translated into English and marked as such.

## Summary

The project was planned and built with Claude across 59 recorded sessions: four planning conversations in a Claude Project, then 55 build sessions in Claude Code, one per ticket or per piece of work outside a ticket. These five prompts and workflows show how AI was used in each phase.

| Phase | Prompt or workflow | Why it is representative |
| --- | --- | --- |
| Planning | **Specification by questions.** "Take this information and generate a software specification…" ([§1, prompt 1](#1-product-overview)) | The idea became a specification through drafts, listed assumptions, and the product owner's answers, and then the PRD and its rules, IDs, and acceptance criteria ([Workflows](#workflows), 1 to 3). |
| Design | **Stitch screens to a design system.** "I added the files to the folder design/stitch. Review them only and let me know what to do next." ([§1.3, prompt 1](#13-design-and-user-experience)) | Google Stitch drew the screens; Claude checked them against the PRD and the UX design and consolidated [`DESIGN.md`](DESIGN.md). Design tickets later restyled each screen to them with Impeccable. |
| Build | **A ticket as an OpenSpec change.** "/opsx:propose Work on T-03" ([§2.5, prompt 2](#25-security)) | Every ticket ran the same loop: proposal, independent review, the owner's decisions, implementation, verification, pull request, and adversarial review ([The agentic workflow](#the-agentic-workflow)). |
| Guardrails | **Rules enforced by hooks.** "Create a Claude Code hook that enforces the branch rules in CLAUDE.md, so they don't depend on Claude remembering them." ([§7, prompt 2](#7-pull-requests)) | Hooks block commits to protected branches and pull requests while checks fail, so the rules hold without relying on the model. |
| Review | **A reviewer with a fresh context.** "Now I have a subagent reviewer, and also a skill reviewer. They seem redundant to me…" ([§7, prompt 3](#7-pull-requests)) | Reviews run in subagents that see only the code and the documents, not the conversation that wrote them: the `proposal-reviewer` before implementation, and the `adversarial-reviewer` on each pull request. |

## Index

- [Summary](#summary)

**How AI was used**

- [Sessions](#sessions)
- [Tools and phases](#tools-and-phases)
- [Models](#models)
- [Rules and skills](#rules-and-skills)
- [How the context was structured](#how-the-context-was-structured)
- [Workflows](#workflows)
- [Manual adjustments](#manual-adjustments)

**Prompts by template section**

1. [Product overview](#1-product-overview)
2. [System architecture](#2-system-architecture)
3. [Data model](#3-data-model)
4. [API specification](#4-api-specification)
5. [User stories](#5-user-stories)
6. [Work tickets](#6-work-tickets)
7. [Pull requests](#7-pull-requests)

---

## Sessions

The project is planned and built in conversations with Claude, called parts, numbered in order across both phases. Prompt labels such as "Part 3, turn 12" refer to these tables.

### Planning

The documentation was planned in four conversations.

| Part | Name | Model | Full conversation |
| --- | --- | --- | --- |
| Part 1 | Initial discovery: from the idea to a first specification | Claude Sonnet 5.5 | [part-1-initial-discovery.md](docs/ai-conversations/part-1-initial-discovery.md) (in Spanish) |
| Part 2 | Final refinements: second opinion, simplified MVP, and stack | Claude Fable 5.1, then Claude Opus 5.5 from turn 10 | [part-2-final-refinements.md](docs/ai-conversations/part-2-final-refinements.md) |
| Part 3 | Specification to PRD: rules, acceptance criteria, name, documentation structure, and work tickets | Claude Opus 5.5 | [part-3-specification-to-prd.md](docs/ai-conversations/part-3-specification-to-prd.md) |
| Part 4 | Decisions and planning: authentication, dependencies, epics, GitHub Issues, and OpenSpec | Claude Opus 5.5 | [part-4-decisions-and-planning.md](docs/ai-conversations/part-4-decisions-and-planning.md) |

### Build

Build sessions start with delivery 2. Each one lists the work tickets it covers, or "—" for work outside a ticket.

<details>
<summary><b>Build sessions</b>: one row per session, from part 5 on</summary>

| Part | Ticket | Name | Tool | Model | Full conversation |
| --- | --- | --- | --- | --- | --- |
| Part 5 | — | OpenSpec setup: configuration, the verify workflow, and the pull request into `main` | Claude Code | Claude Opus 5.5 | [part-5-openspec-setup.md](docs/ai-conversations/part-5-openspec-setup.md) |
| Part 6 | — | UI design setup: review of the Stitch screens, the design system, and the GitHub CLI | Claude Code | Claude Opus 5.5 | [part-6-ui-design-setup.md](docs/ai-conversations/part-6-ui-design-setup.md) |
| Part 7 | — | Branch protection and review: the product brief, the branch-protection hook, the reviewer subagent, and pull request #46 | Claude Code | Claude Opus 5.5 | [part-7-branch-protection-and-review.md](docs/ai-conversations/part-7-branch-protection-and-review.md) |
| Part 8 | — | Design review fixes: resolving the adversarial review of pull request #47, and where new and invited users land | Claude Code | Claude Opus 5.5 | [part-8-design-review-fixes.md](docs/ai-conversations/part-8-design-review-fixes.md) |
| Part 9 | T-01 | Project scaffold: the application, local setup, CI, quality hooks, and pull request #48 | Claude Code | Claude Opus 5.5 | [part-9-project-scaffold.md](docs/ai-conversations/part-9-project-scaffold.md) |
| Part 10 | T-02 | Database schema: the tables and their rules, the first migration, seed data, constraint tests, the CI migration check, and pull request #49 | Claude Code | Claude Opus 5.5 | [part-10-database-schema.md](docs/ai-conversations/part-10-database-schema.md) |
| Part 11 | — | Ticket workflow: the steps to start and finish a ticket, work outside a ticket, branch names, and pull request #51 | Claude Code | Claude Opus 5.5 | [part-11-ticket-workflow.md](docs/ai-conversations/part-11-ticket-workflow.md) |
| Part 12 | — | D2 scope: removing the launch-country access risk, fitting D2 and D3 to the available hours, and pull request #52 | Claude Code | Claude Opus 5.5 | [part-12-d2-scope.md](docs/ai-conversations/part-12-d2-scope.md) |
| Part 13 | T-03 | API foundation: the route wrapper, field limits, membership check, rate limits, security headers, the generated OpenAPI document, and pull request #53 | Claude Code | Claude Opus 5.5 | [part-13-api-foundation.md](docs/ai-conversations/part-13-api-foundation.md) |
| Part 14 | T-07 | Groups API: getting started, the current user and their tabs, the group endpoints, permission tests across groups, and pull request #54, built end to end from one prompt | Claude Code | Claude Opus 5.5 | [part-14-groups-api.md](docs/ai-conversations/part-14-groups-api.md) |
| Part 15 | T-09 | Lists and items API: lists, quick add and the item form's fields, editing within the status rules, moving and deleting items, and pull request #55, continuing part 14's session | Claude Code | Claude Opus 5.5 | [part-15-lists-items-api.md](docs/ai-conversations/part-15-lists-items-api.md) |
| Part 16 | T-04 | Sign-in and onboarding: Google sign-in and sessions, the development sign-in, One last step and Profile, the interface foundation, sign-in methods for later providers, and pull request #56 | Claude Code | Claude Fable 5.2 for turn 1, then Claude Opus 5.5 | [part-16-sign-in-onboarding.md](docs/ai-conversations/part-16-sign-in-onboarding.md) |
| Part 17 | T-05 | App shell: tab navigation and the header, the current group, the main screen, shared screen states, date and number formats, and pull request #57 | Claude Code | Claude Opus 5.5 | [part-17-app-shell.md](docs/ai-conversations/part-17-app-shell.md) |
| Part 18 | T-10 | Lists screens: the Lists screen with quick add, filters, and New list, the item form, the item page, the side-by-side desktop layout, and pull request #58 | Claude Code | Claude Opus 5.5 | [part-18-lists-screens.md](docs/ai-conversations/part-18-lists-screens.md) |
| Part 19 | T-11 | Status changes API: reserving, releasing, and purchasing items, To buy and My purchases, and pull request #60, continuing part 18's session | Claude Code | Claude Opus 5.5 | [part-19-status-changes-api.md](docs/ai-conversations/part-19-status-changes-api.md) |
| Part 20 | — | Design tickets: the design-ticket exception to the OpenSpec steps, tickets T-19 to T-33 and their issues, the OpenSpec configuration during the restyle, and pull request #77 | Claude Code | Claude Opus 5.5 | [part-20-design-tickets.md](docs/ai-conversations/part-20-design-tickets.md) |
| Part 21 | T-19 | Tests that survive a restyle: browser tests that find elements by role and text, accessibility checks in every main state, the local sign-in instructions in the readme, and pull request #78 | Claude Code | Claude Opus 5.5 | [part-21-restyle-safe-tests.md](docs/ai-conversations/part-21-restyle-safe-tests.md) |
| Part 22 | — | Screen map: each screen and state mapped to its route, components, Stitch folder, tickets, and fit; the T-10 states assigned to T-24 and T-26; T-21, T-22, T-24, and T-32 moved to delivery D2; and pull request #82 | Claude Code | Claude Opus 5.5 | [part-22-screen-map.md](docs/ai-conversations/part-22-screen-map.md) |
| Part 23 | T-24 | Lists design: the D2 delivery before T-24; the Lists screen, its loading and empty states, and the New list sheet restyled to DESIGN.md and the Stitch screen; the sheet's first browser test; T-34 and issue #83; and pull request #84 | Claude Code | Claude Opus 5.5 | [part-23-lists-design.md](docs/ai-conversations/part-23-lists-design.md) |
| Part 24 | T-34 | Bottom bar height: + Agregar placed from the bottom bar's real height, before and after JavaScript runs; tabs sized from their labels so no word breaks; the tailwind-merge text-size issue recorded as T-35 and issue #86; a CI failure in Linux Chromium; and pull request #87 | Claude Code | Claude Opus 5.5 | [part-24-bottom-bar-height.md](docs/ai-conversations/part-24-bottom-bar-height.md) |
| Part 25 | — | Group design scope: member invitations moved to milestone 1 with T-08 Invitations; the Group screen's content, invitee name, and success toast; the address form from the `08-group` Stitch screen; Group and Invitation built to Stitch and checked by T-28 and T-23; AC-100 to AC-102; and pull request #89 | Claude Code | Claude Opus 5.5 | [part-25-group-design-scope.md](docs/ai-conversations/part-25-group-design-scope.md) |
| Part 26 | T-35 | Custom text sizes in cn(): the theme's text sizes, spacing, and shadows registered in tailwind-merge; every merge that changed, checked against DESIGN.md; the rendered classes compared with `main` on every built screen; and pull request #88. Recorded after the merge, in the T-21 session | Claude Code | Claude Opus 5.5 | [part-26-text-size-classes.md](docs/ai-conversations/part-26-text-size-classes.md) |
| Part 27 | T-21 | Welcome design: Welcome restyled to DESIGN.md and the Stitch screen, with a compact language switch used only on Welcome; the T-35 session recorded as part 26; the D2 delivery held while D2 tickets are open; a merge check with the states the tests don't reach; and pull request #90 | Claude Code | Claude Opus 5.5 | [part-27-welcome-design.md](docs/ai-conversations/part-27-welcome-design.md) |
| Part 28 | T-08 | Invitations: decline as a new invitation status and the invitation code on onboarding, decided before the proposal; invitations API with row-locked accept and decline; contact details in the group; the Invitation and Group screens and the success toast; a deterministic test for a double accept; new users left without a group accepted until milestone 2; and pull request #91 | Claude Code | Claude Opus 5.5 | [part-28-invitations.md](docs/ai-conversations/part-28-invitations.md) |
| Part 29 | T-22 | One last step design: One last step restyled to DESIGN.md and the Stitch screen, with the whole terms tile as the checkbox's label; the hydration error in the phone field traced to Node's and the browser's country names and recorded as T-36; a rebase on T-08, whose delivery moves to D2; T-08's notifications label error recorded as T-37; merge checks against `main` and `origin/main`; and pull request #94 | Claude Code | Claude Opus 5.5 | [part-29-one-last-step-design.md](docs/ai-conversations/part-29-one-last-step-design.md) |
| Part 30 | T-36 | Phone field hydration: the country list built only after hydration, with the selected country's option replaced by the browser's; tests seen failing with React's hydration error before the fix, including a saved Hong Kong number; country-and-save tests on One last step and Profile; a CI failure in Linux WebKit, whose country names match Node's; and pull request #95 | Claude Code | Claude Opus 5.5 | [part-30-phone-field-hydration.md](docs/ai-conversations/part-30-phone-field-hydration.md) |
| Part 31 | T-37 | Notifications label: the toast's two labels translated; message variables checked by TypeScript through next-intl's message declaration; the change revised when a production build turned out not to log formatting errors; a scan of every screen for unformatted text, and a check in a visible browser against the development server; the `cross-spawn` security update; and pull request #97 | Claude Code | Claude Opus 5.5 | [part-31-notifications-label.md](docs/ai-conversations/part-31-notifications-label.md) |
| Part 32 | T-32 | Profile design: Profile restyled to DESIGN.md and the Stitch screen, with an account card, icons beside the section headings, and the WhatsApp help in a callout; the inline number form kept instead of the Stitch screen's edit sheet, which would change behavior; and pull request #98 | Claude Code | Claude Opus 5.5 | [part-32-profile-design.md](docs/ai-conversations/part-32-profile-design.md) |
| Part 33 | — | Design components: the components Welcome, One last step, Lists, and Profile built recorded in DESIGN.md with the Impeccable skill in merge mode; card radius, the Google logo, and icon-only controls resolved in DESIGN.md; required-field marks and the One last step help callout recorded as T-38 and issue #99; Back and More actions with text added to T-25 and T-26; and pull request #100 | Claude Code | Claude Opus 5.5 | [part-33-design-components.md](docs/ai-conversations/part-33-design-components.md) |
| Part 34 | T-06 | Production deployment: real Google sign-in checked on localhost with a development OAuth client before production; `vercel.json` with migrations before the build, deployments from `main` only, and functions in `cle1` next to Neon in AWS US East 2; Node.js pinned to 26.x; `.vercelignore` after finding the Vercel CLI would upload `.env`; a 500 traced to a deployment of `main` without migrations; `sslmode=verify-full`; the setup checklist; the app live at `app.comproparati.com`; CI that started only after reopening; and pull request #101 | Claude Code | Claude Opus 5.5 | [part-34-production-deployment.md](docs/ai-conversations/part-34-production-deployment.md) |
| Part 35 | T-38 | Required marks and the help callout: `*` after the labels of the age and terms checkbox, the quick-add name, the New list name, and the item form's name and quantity, hidden from screen readers, with `required` on the three inputs that lacked it; quantity kept marked because emptying it shows the required error; One last step's WhatsApp help moved to the information callout; browser tests in place of a unit test, since the unit suite can't render components; a corrected claim about which screenshots were reviewed; and pull request #102 | Claude Code | Claude Opus 5.5 | [part-35-required-marks-help-callout.md](docs/ai-conversations/part-35-required-marks-help-callout.md) |
| Part 36 | T-13 | People and their details: the recipients API for members only, with each edit replacing the whole list of details; the recipient's notes and details in `GET /items/{itemId}` only; People, the person page, and the new person form at `/people/new`, with suggested Clothing and Shoe rows after dropping Allergies; "Who is it for?" on the item form; the details section on the item page; T-12 made to depend on T-13; a simultaneous-edit test that showed the reviewer's race was already prevented by the row lock; and pull request #103 | Claude Code | Claude Opus 5.5 | [part-36-people.md](docs/ai-conversations/part-36-people.md) |
| Part 37 | T-12 | To buy, My purchases, and buyer actions: pending items from every group grouped by person, with group and list filters and I'll buy it on each card; My purchases with the reserved items, then the purchased items by group; I bought it with an optional note and Release on the item page, and Back to the buyer's screens; the person's details from T-13 verified with AC-56; the placeholder screen removed; a WebKit race fixed in AC-39; focus, announcements, and requests with no answer fixed after the review; and pull request #104 | Claude Code | Claude Opus 5.5 | [part-37-buyer-screens.md](docs/ai-conversations/part-37-buyer-screens.md) |
| Part 38 | — | The onboarding test race: a WebKit failure on pull request #104 traced to the sign-up step, not to T-12, and the failed job re-run; the onboarding sign-up helper and three One last step tests made to wait for the form to hydrate; the other unguarded form tests left as a follow-up; and pull request #105 | Claude Code | Claude Opus 5.5 | [part-38-onboarding-test-race.md](docs/ai-conversations/part-38-onboarding-test-race.md) |
| Part 39 | T-14 | Couldn't buy it and the item timeline: Couldn't buy it with a required note, through a note sheet shared with I bought it; the buyer's note and the reason under the status; the timeline from the status history, with date and time in the device's time zone through a cookie; saving an unavailable item with no changes returns it to pending; an index on `status_history.item_id`; the review's fixes to the note sheet and the order of the edit checks; and pull request #107 | Claude Code | Claude Opus 5.5 | [part-39-couldnt-buy-timeline.md](docs/ai-conversations/part-39-couldnt-buy-timeline.md) |
| Part 40 | — | The proposal reviewer: a read-only subagent that reviews a ticket's change or screens summary against the code and the documents that own each fact, with each finding resolved by the agent or the user; Starting a ticket stopping only for the user's decisions, and recording them in the proposal; `/opsx:verify` before the pull request; how design tickets split, restyle with Impeccable, and check before finishing; T-18 depending on T-06 and recording components in DESIGN.md; the reviewer tested on three past plans, missing the T-38 quantity question and a planted BR-32 limit on sonnet and catching both on opus; plain Bash in its tools, since Claude Code ignores command patterns there; and pull request #106 | Claude Code | Claude Opus 5.5 | [part-40-proposal-review-agent.md](docs/ai-conversations/part-40-proposal-review-agent.md) |
| Part 41 | T-15 | Delivery addresses: four endpoints for a group's addresses, with at most 10, exactly one default, and the default kept while others exist; the Group section with its empty state, the add and edit sheet, the delete confirmation with Cancel focused, and the limit line; country names from the browser, shared with the phone field; the proposal review run through a general-purpose agent with the reviewer's instructions; two adversarial review passes and the stale message they found; and pull request #108 | Claude Code | Claude Opus 5.5 | [part-41-delivery-addresses.md](docs/ai-conversations/part-41-delivery-addresses.md) |
| Part 42 | T-23 | Invitation design: T-16 held until T-15 is built; the screens summary reviewed twice, narrowed from a restyle to fixing the gaps, with the owner keeping accent on the "already in the group" icon; the Invitation page split into data loading and a presentational component; the spacing tokens and the secondary surface on the group block; the role description from the Stitch screen defined in UX §2.3 and §2.10 as work outside a ticket, with T-39 and issue #109 to build it; `main` merged after T-15, with the document versions it had also taken moved on; and pull requests #110 and #111 | Claude Code | Claude Opus 5.5 | [part-42-invitation-design.md](docs/ai-conversations/part-42-invitation-design.md) |
| Part 43 | T-16 | Shipments: marking one or more purchased items as shipped in one step, with a copy of the delivery address kept on the shipment; the Mark as shipped sheet from My purchases and from I shipped it, with its address Copy button, WhatsApp link when the group has no address, and last agency and service; one Ship button per group section; the shipping block on the item page; a former buyer still shipping what they bought, and T-40 (issue #112) for their item page; a missing choice reported as required; the adversarial review's stale items after a refusal and address fallback; and pull request #113 | Claude Code | Claude Opus 5.5 | [part-43-shipments.md](docs/ai-conversations/part-43-shipments.md) |
| Part 44 | T-39 | Invitation role description: one line under "You're invited as" on what a member or a buyer does, from UX §2.10, signed out and signed in, inside the role block of the Stitch screen; the proposal review's three test-plan fixes (onboarding in the test's language, translations before the failing run, and checking both languages for an absent line); browser tests run red first; the screen checked at 360 px and 1280 px in both languages; the adversarial review's page-wide check for an absent line; and pull request #114 | Claude Code | Claude Opus 5.5 | [part-44-invitation-role-description.md](docs/ai-conversations/part-44-invitation-role-description.md) |
| Part 45 | — | The D3 deadline moved to Friday, December 18, 2026: PRD §8.1 and version 1.15, and the D3 due date in the issue setup script; the archived T-08 proposal and past prompts left as records; the adversarial review's question on the script, which only sets due dates when it creates a milestone; and pull request #115 | Claude Code | Claude Opus 5.5 | [part-45-d3-deadline.md](docs/ai-conversations/part-45-d3-deadline.md) |
| Part 46 | T-17 | E2E core cycle: one browser test where a new member and a new buyer go through sign-up, an item, an address, an invitation, a reservation, a purchase and a shipment in Spanish and English; the acceptance test report at docs/10-ACCEPTANCE-TEST-REPORT.md, generated by `npm run report:acceptance` and kept current by a unit test; accessibility checks for the remaining loading and failed-save states, six of them found in the work's own audit; a documented manual check of the error screens; the proposal review's two decisions; the adversarial review's stricter core-cycle checks and report rules; and pull request #116 | Claude Code | Claude Opus 5.5 | [part-46-e2e-core-cycle.md](docs/ai-conversations/part-46-e2e-core-cycle.md) |
| Part 47 | T-40 | Former buyer's item page: a buyer whose membership ended opens the items they purchased and haven't shipped, through a per-item access check, and goes to their main screen after shipping from the page; the proposal review's two decisions, which add BR-11's exception to PRD §15, the FR-22 row and Security §1, and a line to UX §2.4; integration and browser tests for each scenario; the adversarial review's shared access type; and pull request #117 | Claude Code | Claude Opus 5.5 | [part-47-former-buyer-item-page.md](docs/ai-conversations/part-47-former-buyer-item-page.md) |
| Part 48 | T-26, — | Item page design and the person page loading test: the T-26 screens summary and its two proposal reviews; Liberar and No lo pude comprar as secondary buttons and the person's details as tiles, decided by the user; the item page split into a header, a summary card, action buttons and a delete dialog, then restyled to DESIGN.md and the Stitch screen in every status and role, with its loading state; "Historial" and the Spanish time format left as they are; pull request #118 and the merge with T-40; and, outside a ticket, the intermittent loading state test traced to the person link's prefetch, fixed with `prefetched()`, the adversarial review's clearer failure, and pull request #119 | Claude Code | Claude Opus 5.5 | [part-48-item-page-design.md](docs/ai-conversations/part-48-item-page-design.md) |
| Part 49 | T-26 | Item page design, before the merge: the order of the two pull requests, so their rows in this table don't conflict; `main` merged into the T-26 branch after the loading state test fix; the checks run again with no failures; and the record for pull request #118 | Claude Code | Claude Opus 5.5 | [part-49-item-page-design-merge.md](docs/ai-conversations/part-49-item-page-design-merge.md) |
| Part 50 | T-29 | To buy design: the T-29 screens summary and its proposal review, which left no decisions; To buy split into its view and presentational filters, section and reservation message, then restyled to DESIGN.md and the Stitch screen with its loading and empty states; how the Stitch items that UX and the PRD don't define could be added later; and pull request #120, opened with CI skipped, with its adversarial review | Claude Code | Claude Opus 5.5 | [part-50-to-buy-design.md](docs/ai-conversations/part-50-to-buy-design.md) |
| Part 51 | T-30 | My purchases design: the T-30 screens summary and its proposal review, which left one decision, the checkbox inside the card, accepted by the project owner; My purchases split into its view and presentational sections and card, then restyled to DESIGN.md and the Stitch screen with its loading and empty states, and the purchases-screen spec's checkbox wording updated; and pull request #122, opened with CI running, with its adversarial review and the loading card heights it led to | Claude Code | Claude Opus 5.5 | [part-51-my-purchases-design.md](docs/ai-conversations/part-51-my-purchases-design.md) |
| Part 52 | T-31 | Mark as shipped design: the T-31 screens summary and its proposal review, which left no decisions; the Mark as shipped sheet restyled to DESIGN.md and the Stitch screen, with its no-address state as an information callout and T-24's sheet test for it; a follow-up ticket for the dropdowns' open list, added as T-41 with issue #123 and renumbered T-42 at the project owner's request; and pull request #124, opened with CI running, with its adversarial review and the fixes it led to | Claude Code | Claude Opus 5.5 | [part-52-mark-as-shipped-design.md](docs/ai-conversations/part-52-mark-as-shipped-design.md) |
| Part 53 | — | T-18 scope: the final delivery's ticket rewritten from the project owner's scope, with its size, dependencies and "Done when" on issue #44; the adversarial review's four decisions, accepted by the owner: the D3 cutoff defined once in the work tickets, `Refs #44` so the issue stays open until the delivery, the features PRD §8.1 lists as complete instead of a fixed five, and the README's "How to test this delivery" section in scope; and pull request #126 | Claude Code | Claude Opus 5.5 | [part-53-t-18-scope.md](docs/ai-conversations/part-53-t-18-scope.md) |
| Part 54 | T-41 | Privacy Policy, Terms of Service, and app logo: the plan for Google's brand verification and California's privacy requirements; the project owner's decisions (Terms written now, a hobby project with no company, backups within 30 days, `support@comproparati.com`, Florida law, the inverse logo); the proposal and its review, whose four recommendations the owner accepted; the Privacy Policy, the Terms of Service, the logo and icons, and links from Welcome and One last step; a public About page at `/about` as the home page given to Google, added to the ticket at the owner's request with a second review; pull request #125, the merge with T-31 and T-42, the adversarial review's fixes, and DESIGN.md's exception for links in running text | Claude Code | Claude Opus 5.5 | [part-54-privacy-terms.md](docs/ai-conversations/part-54-privacy-terms.md) |
| Part 55 | T-25 | Item form design: the T-25 screens summary and its proposal review, which left one decision, the edit route's loading skeleton, accepted by the project owner; Add item and Edit item restyled to DESIGN.md and the Stitch screen, with Back's text on its own row, a card per field, and label icons moved outside the label to keep the `*` in line; the owner's change to T-18's delivery steps and issue #44's "Done when"; pull request #127, with its adversarial review and the measured skeleton heights it led to; and the CI audit failure from a new critical vite advisory, fixed in the lockfile at the owner's request | Claude Code | Claude Opus 5.5 | [part-55-item-form-design.md](docs/ai-conversations/part-55-item-form-design.md) |
| Part 56 | T-28 | Group design: the T-28 screens summary and its proposal review, whose eight agent fixes left no decisions; the Group screen checked against DESIGN.md and the Stitch screen and its gaps fixed, with People and Delivery addresses in section cards, the invite buttons as Stitch rows, the Owner tag beside the name, the dashed empty states, the Country chevron, and the busy Save; pull request #128, with its adversarial review and four minor fixes; and the merge of `main`'s vite fix for the CI audit check | Claude Code | Claude Opus 5.5 | [part-56-group-design.md](docs/ai-conversations/part-56-group-design.md) |
| Part 57 | T-27 | People design: the T-27 screens summary and its proposal review, whose six agent fixes left no decisions; People and the person page restyled to DESIGN.md and the Stitch screens, with Back's text on its own row, the name, details and notes in section cards, Detail and Value side by side with a labeled destructive Delete under them, and the loading skeletons in the new shapes; the merge of `main` after T-28 and the `design/screens.md` conflict; and pull request #129, whose adversarial review found no blockers and five minor findings, answered without a code change | Claude Code | Claude Opus 5.5 | [part-57-people-design.md](docs/ai-conversations/part-57-people-design.md) |
| Part 58 | T-33 | Design for screens and states without a Stitch screen: the T-33 screens summary and its proposal review, whose six agent fixes left no decisions; the shell's loading state in Profile's shapes at Profile's measured heights, the item form's skeleton for `/items/new`, and the 32px margin on the error page outside the shell; the "No lo pude comprar" sheet, the error states, Not available, and the No group notice checked in the browser with no change; and pull request #130, whose adversarial review found no blockers, with two comments and a `design/screens.md` cell fixed; and the merge of `main` after T-42, whose phone field made Profile's contact card 2px taller, so the skeleton follows it | Claude Code | Claude Opus 5.5 | [part-58-unstitched-states-design.md](docs/ai-conversations/part-58-unstitched-states-design.md) |
| Part 59 | T-18 | Deployment evidence and final documentation: the T-18 proposal and its review, with the owner's decisions (one pinned gitleaks scan, no T-42 record, no video, seed data and test flows any reviewer can follow); the documents brought in line with what was built and milestone 2 marked as planned; "How to test this project", checked from a fresh clone and on the deployed app, with nine screenshots and the sign-out steps; the secret scan; `prompts.md` and its agentic workflow; DESIGN.md's component sections; pull request #132, its adversarial review and fixes; and the archived change | Claude Code | Claude Opus 5.5 | [part-59-final-documentation.md](docs/ai-conversations/part-59-final-documentation.md) |

</details>

## Tools and phases

| Phase | Tool | Use |
| --- | --- | --- |
| Discovery and specification | Claude Desktop for Mac, in a Claude Project | The Project keeps every planning session and its context (documents, session summaries, and conversation exports) together. Claude turned the initial idea into a specification, answered open questions, and simplified the scope to an MVP (parts 1 and 2). |
| Second opinion | ChatGPT | Wrote an alternative specification, used only as a reference to find features Claude's specification had missed. |
| Product requirements, architecture, and planning | Claude Desktop for Mac, in a Claude Project | Wrote and refined the PRD and the technical documents, checked current facts on the web, proposed options for each decision, and kept the documents consistent (parts 3 and 4). |
| Product's name screening | Claude in Chrome | Searched US trademarks at tmsearch.uspto.gov for the name finalists. |
| Work tracking | Claude, with the GitHub CLI | Wrote [`scripts/setup-github-issues.py`](scripts/setup-github-issues.py), which creates the GitHub issues for every user story and ticket from the documents. |
| Interface design | Google Stitch, reviewed with Claude Code | Stitch generated the screen mockups and a first design system. Claude compared them with the PRD and the UX design, wrote feedback for Stitch screen by screen, and consolidated the design system into [`DESIGN.md`](DESIGN.md), with the mockups kept as a visual reference in `design/stitch/` (part 6). |
| Build | Claude Code, in the VS Code extension and the terminal, with OpenSpec | Spec-driven development, one OpenSpec change per work ticket ([Architecture §3](docs/03-ARCHITECTURE.md#3-technical-decisions)), from delivery 2 on. Claude Code reads [`CLAUDE.md`](CLAUDE.md), writes the change, implements it, runs the checks, and opens the pull request, following [The agentic workflow](#the-agentic-workflow). |
| Plan and pull request review | Claude Code subagents | The `proposal-reviewer` reviews each change before implementation, and the `adversarial-reviewer` reviews each pull request, each in a fresh context ([Rules and skills](#rules-and-skills)). |
| Interface build and restyle | Google Stitch, the Impeccable skill, and the Playwright browser tool | Stitch's exported screens in `design/stitch/` are the approved look; the screen map in [`design/screens.md`](design/screens.md) ties each screen to its Stitch folder. Impeccable restyles one screen at a time to [`DESIGN.md`](DESIGN.md), and the Playwright browser tool opens the running app to compare it with the Stitch screenshot at 360, 768, 1024, and 1280 pixels. The Stitch MCP server is connected to Claude Code for reading the Stitch project. |
| Work tracking and pull requests | GitHub CLI (`gh`) and the GitHub MCP tools | Moving issues on the project board, opening pull requests, posting the reviews as comments, and reading pull requests for the reviewer subagent. |
| Secret scan | gitleaks, run once from Docker | Scanned the files and the history before the final delivery (T-18). |

## Models

| Model | Where | Why |
| --- | --- | --- |
| Claude Sonnet 5.5 | Part 1. Discovery and initial project definition. | Fast iteration while the idea was still taking shape and the specification was rewritten often. |
| ChatGPT GPT-5.6 Sol | Parts 1 and 2. Generate alternative specification. | Contrast results with a completely different model. Get a different perspective on the solution. |
| Claude Fable 5.1 | Part 2, first half. Specification refinements. | Comparing two specifications and simplifying the MVP. |
| Claude Opus 5.5 | End of part 2, parts 3 and 4. Specification to PRD. | Complex reasoning across many linked documents: keeping rules, IDs, and decisions consistent, and catching gaps, such as an authentication library entering maintenance mode. |
| Claude Opus 5.5 | Parts 5 to 59, the build in Claude Code, and the `proposal-reviewer` subagent (`model: opus`). | Long tickets that touch the documents, the specs, and the code at once, and a plan review that must find what the documents leave open. |
| Claude Fable 5.2 | Part 16, turn 1. | Tried for the first turn of a build session; the session continued with Claude Opus 5.5. |
| Claude Sonnet | The `adversarial-reviewer` subagent (`model: sonnet`). | A different model from the one that wrote the code, reading only the pull request and the documents. |

## Rules and skills

**Rules** created during planning. They live in the repository, so they apply to every session and to Claude Code:

| Rule set | Where it lives | What it covers |
| --- | --- | --- |
| Documentation rules | [PRD, "How to read this document"](docs/01-PRD.md#how-to-read-this-document) and [`CLAUDE.md`](CLAUDE.md) | Each rule, number, and limit appears once, and other places refer to it by ID or link. IDs are defined only in the PRD. Documents are in English, contain no notes to the author or references to earlier versions, and carry their version in the header, not the file name. |
| Documentation checks | [`CLAUDE.md`](CLAUDE.md), and in CI ([Infrastructure §3](docs/06-INFRASTRUCTURE.md#3-deployment-process)) | After every change, every link, anchor, and ID must resolve, the Mermaid diagrams must parse, and the OpenAPI definition must validate. |
| Naming conventions | [Work tickets §1 and §2](docs/08-WORK-TICKETS.md#1-how-tickets-work), [PRD](docs/01-PRD.md#how-to-read-this-document) for IDs, [`CLAUDE.md`](CLAUDE.md) for tests | ID prefixes (`BR`, `FR`, `E`, `US`, `AC`, `T`); numbered documents (`01-PRD.md` to `08-WORK-TICKETS.md`); ticket branches named after the ticket with a type prefix (`feat/t-07-groups-api`); course delivery branches (`feature/entrega-1-OJE`, `feature/entrega-2-OJE`, `final-project-OJE`); OpenSpec changes named like their branch without the prefix (`t-07-groups-api`); GitHub issues titled with their ID; tests named after their acceptance criterion (`AC-59`). |
| Agent rules | [`CLAUDE.md`](CLAUDE.md) | Which document to read for each kind of task, the documents as the source of truth, layering, text only from translation files, only listed dependencies, and recording prompts here. |
| Spec first | [Work tickets §1](docs/08-WORK-TICKETS.md#1-how-tickets-work) and [`CLAUDE.md`](CLAUDE.md), applied to every OpenSpec artifact by [`openspec/config.yaml`](openspec/config.yaml) | Each work ticket becomes one OpenSpec change, reviewed before implementation; requirements cite PRD IDs, and scenarios are named after acceptance criteria. |
| Definition of done | [Work tickets §1](docs/08-WORK-TICKETS.md#1-how-tickets-work) | What every ticket needs before it is merged. |
| Branches, commits, and pull requests | [`CLAUDE.md`](CLAUDE.md), enforced by [`.claude/hooks/protect-branches.py`](.claude/hooks/protect-branches.py) | One branch and pull request per ticket, a commit per request, the pull request and review steps, and course deliveries. The hook blocks commits on protected branches, pushes to `main`, force pushes, and GitHub writes that bypass a pull request (part 7). |
| Quality checks | [`.claude/hooks/check-before-pr.py`](.claude/hooks/check-before-pr.py) and [`.claude/hooks/lint-edited-file.py`](.claude/hooks/lint-edited-file.py), configured in [`.claude/settings.json`](.claude/settings.json) | Claude Code can't open a pull request while linting, type checks, or tests fail, and sees ESLint errors after each edit (T-01). |
| Ticket workflow | [`CLAUDE.md`](CLAUDE.md#branches-commits-and-prs), "Starting a ticket" and "Finishing a ticket" | The steps of [The agentic workflow](#the-agentic-workflow): the review of each proposal, which findings the agent resolves and which wait for the project owner, `/opsx:verify` before the pull request, and the archive and session record before the merge (part 40). |
| Design tickets | [`CLAUDE.md`](CLAUDE.md#rules), "Design tickets", and [`design/screens.md`](design/screens.md) | Restyle with Impeccable to DESIGN.md and the Stitch screen, changing markup and styling only; split a screen first when it loads data and renders in one file; and check each screen at 360 and 1280 pixels, in Spanish and English, before finishing (parts 20 and 40). |
| OpenSpec rules | [`openspec/config.yaml`](openspec/config.yaml) | Context and rules for each OpenSpec artifact: name the change after the branch, cite PRD IDs instead of copying rules, name each scenario after its acceptance criterion, and stop and ask when the documents leave a question open. |

**Skills and subagents** used in Claude:

| Skill | Source | Parts | Usage |
| --- | --- | --- | --- |
| engineering:system-design | Engineering plugin, by Anthropic | 1 to 3 | Designs systems, services, and architectures, including API design, data modeling, and service boundaries. Used to shape the architecture, the data model, and the API. |
| engineering:architecture | Engineering plugin, by Anthropic | 1 to 3 | Creates and evaluates architecture decision records: technology choices with their trade-offs and consequences. Used for the stack and the technical decisions in [Architecture §3](docs/03-ARCHITECTURE.md#3-technical-decisions). |
| file-reading | Built into claude.ai, by Anthropic | 4 | Chooses how to read an uploaded file by its type. Used to list and open the documentation archive. |
| engineering:testing-strategy | Engineering plugin, by Anthropic | 4 | Designs test strategies and plans: the testing pyramid, coverage targets, and example test cases. Used to review the testing approach, find its gaps (sign-in in tests, test data isolation, outside services and time, local commands, coverage targets), and write the testing strategy in [Security and testing §2](docs/07-SECURITY-AND-TESTING.md#2-testing-strategy). |
| engineering:documentation | Engineering plugin, by Anthropic | 4 | Technical writing guidance: write for the reader, put the most useful information first, and link instead of duplicating. Applied while restructuring the architecture document and updating the others. |
| impeccable | Project skill in `.claude/skills/impeccable`, from Impeccable | 7 | Interface design: critique, audit, polish, and new screens from the project's product and design context. Its `init` command wrote [`PRODUCT.md`](PRODUCT.md). |
| commit | Project skill in `.claude/skills/commit` | 7 | Creates one descriptive commit per finished request, as `CLAUDE.md` asks. |
| adversarial-reviewer | Project subagent in `.claude/agents` | 7 | Reviews a finished pull request in a fresh context, with read-only tools, against its ticket and OpenSpec change, and tries to break it. Pull request #46 was its first use. |
| OpenSpec skills and `/opsx` commands | Project skills in `.claude/skills/openspec-*` and commands in `.claude/commands/opsx`, from OpenSpec | 5 onward | `/opsx:propose` writes a ticket's change (proposal, delta specs, design, and tasks); `/opsx:update` revises it; `/opsx:apply` implements the tasks; `/opsx:verify` checks the code against the change before the pull request; `/opsx:archive` merges the delta specs into `openspec/specs/`; `/opsx:explore` thinks a question through before a change. |
| proposal-reviewer | Project subagent in `.claude/agents` | 40 onward | Reviews a ticket's OpenSpec change, or a design ticket's screens summary, against the code on `main` and the documents that own each fact, before implementation. Each finding is marked for the agent, which applies it, or for the project owner, who decides. Its review is posted on the ticket's issue. |
| Impeccable subagents | Project subagents in `.claude/agents`, installed with Impeccable | 7 | `impeccable-documenter`, `impeccable-finish-reviewer`, `impeccable-asset-producer`, and `impeccable-manual-edit-applier` came with the skill. Impeccable's commands hand work to them, such as recording a finished build in DESIGN.md or reviewing it; the design tickets ran the skill itself. |
| Plugins | Enabled in [`.claude/settings.json`](.claude/settings.json), from Anthropic's plugin directory | 5 onward | `playwright` gives Claude Code a browser to drive the running app and take screenshots; `claude-md-management` keeps `CLAUDE.md` current; `skill-creator` writes and tests skills. |
| Memory | Claude Code's memory for the project, outside the repository | Build | Keeps a few facts between sessions that aren't in the repository, such as a change to the branch protection rules on GitHub. Rules and decisions stay in the repository, where every session reads them. |

## How the context was structured

- **Carrying context between sessions.** Each session ended with a full export of the conversation and a session summary: what was decided, the state of each document, the documentation rules, and the next steps. The next session started from the documents, the summary, and the exports.
- **Rules in every session.** The documentation rules and checks in [Rules and skills](#rules-and-skills) were restated at the start of each session through the summary.
- **Decisions stay with the product owner.** Claude proposes options with a recommendation; the product owner accepts, adjusts, or rejects each one. Decisions are recorded in the [PRD](docs/01-PRD.md#16-product-decisions) and the [architecture document](docs/03-ARCHITECTURE.md#3-technical-decisions).
- **For the build.** Claude Code gets its context from `CLAUDE.md` and, for each ticket, from an OpenSpec change generated from the ticket and the documents it references, reviewed before implementation.
- **One table says what to read.** `CLAUDE.md` starts with a table of which document to read for each kind of task, so each session loads only the documents the task needs, and the documents stay the source of truth.
- **The change carries the plan.** `openspec/config.yaml` adds the project's context and rules to every artifact the OpenSpec skills write, and the change itself holds the decisions made while reviewing it, so a later session or a reviewer reads them from the change instead of the conversation.
- **Reviewers get a brief, not the conversation.** The `proposal-reviewer` and `adversarial-reviewer` subagents start with a fresh context: the brief names the change or the pull request, the documents, and what was already checked, and they read the rest themselves. Their reports go on the issue or the pull request.
- **Screens are mapped.** [`design/screens.md`](design/screens.md) ties each screen and state to its route, components, Stitch folder, tickets, and status, so a design ticket finds its references without searching.
- **Sessions are recorded at the end.** Each session is exported to `docs/ai-conversations/` and listed in [Sessions](#sessions), as `CLAUDE.md` requires, so the record doesn't depend on the conversation surviving.

## Workflows

1. **Specification by questions.** Claude drafts, lists its assumptions and open questions, and the product owner answers them one by one ([§1, prompt 1](#1-product-overview) and [§5, prompt 2](#5-user-stories)).
2. **Second opinion.** A specification from another model is used only to find missing features, and Claude assesses each one before anything is added.
3. **Review and decide.** For each decision, Claude researches the current facts, proposes options with a recommendation, and updates every affected document in one pass once the product owner decides, followed by the automated checks.
4. **Documents to tracked work.** Epics, user stories, and work tickets are defined in the documents, and a script creates the GitHub issues from them, keeping each ticket linked to its stories ([§6, prompt 3](#6-work-tickets)).
5. **Spec-driven build (from delivery 2).** Work ticket → OpenSpec change → review → implementation with Claude Code → pull request that closes the ticket's issue. [The agentic workflow](#the-agentic-workflow) shows each step and the tool that runs it.
6. **Design tickets.** A screens summary instead of an OpenSpec change → review → Impeccable restyles one screen at a time to DESIGN.md and its Stitch screen → the browser checks at four widths and in two languages → pull request with the differences from the Stitch screen.

### The agentic workflow

How a ticket goes from its issue to the merge. The rules for each step are in [`CLAUDE.md`](CLAUDE.md#branches-commits-and-prs); this section shows who acts at each step. Solid boxes are Claude Code in the main session; rounded boxes are subagents; hexagons are the project owner's decisions; diamonds are where a design ticket takes its own path.

```mermaid
flowchart TB
    T["Ticket and its issue<br/>docs/08-WORK-TICKETS.md, GitHub Issues"] --> B["Branch and board<br/>git, gh: In Progress"]
    B --> K{"Design ticket?"}
    K -->|no| P["/opsx:propose<br/>OpenSpec change"]
    K -->|yes| S["Screens summary<br/>design/screens.md, Stitch folder"]
    P --> R("proposal-reviewer<br/>subagent, read-only")
    S --> R
    R -->|"agent findings"| U["/opsx:update, or the summary"]
    U --> D{{"Owner's decisions"}}
    R -->|"owner findings"| D
    D --> C["/commit the proposal"]
    C --> K2{"Design ticket?"}
    K2 -->|no| A["/opsx:apply<br/>code, tests, documents"]
    K2 -->|yes| I["Impeccable restyle<br/>Stitch screenshot, DESIGN.md"]
    I --> W["Playwright browser tool<br/>360 to 1280 px, Spanish and English"]
    A --> H["Hooks on every edit and command<br/>lint, protected branches"]
    W --> H
    H --> K3{"Design ticket?"}
    K3 -->|no| V["/opsx:verify<br/>change against the code"]
    K3 -->|yes| CH["Checks<br/>lint, types, tests"]
    V --> CH
    CH --> PR["Pull request<br/>gh; the check hook blocks it while checks fail"]
    PR --> AR("adversarial-reviewer<br/>subagent, read-only")
    AR --> F["Fixes, CI, one re-review"]
    F --> RM{{"Owner: ready to merge"}}
    RM --> K4{"Design ticket?"}
    K4 -->|no| AX["/opsx:archive<br/>specs updated"]
    K4 -->|yes| REC
    AX --> REC["Session export<br/>docs/ai-conversations, prompts.md"]
    REC --> M{{"Owner merges"}}
```

Design tickets skip `/opsx:apply`, `/opsx:verify`, and `/opsx:archive`, since they have no OpenSpec change.

| Tool | Role | Where it acts |
| --- | --- | --- |
| Claude Code | The agent that does the work in the main session: reads the documents, writes the change and the code, runs the commands, and reports | Every step |
| [`CLAUDE.md`](CLAUDE.md) | The project's rules: what to read, the ticket workflow, branches and commits, and the AI usage record | Loaded in every session |
| Hooks in [`.claude/hooks`](.claude/hooks) | Enforce the rules that must not depend on the model: no commits to protected branches, no pull request while checks fail, ESLint errors after each edit | Every edit, command, and GitHub tool call |
| OpenSpec and the `/opsx` skills | The plan as files: proposal, delta specs, design, and tasks, checked against the code and archived into `openspec/specs/` | Proposal, update, apply, verify, archive |
| `proposal-reviewer` | An independent review of the plan before any code, marking each finding for the agent or the owner | After the proposal or summary |
| `/commit` | One descriptive commit per finished request | After each request |
| Claude Code memory | A few facts that carry over between sessions and aren't in the repository, such as a change to the branch protection rules on GitHub; rules and decisions stay in the repository | Loaded at the start of each session |
| Google Stitch and its MCP server | The approved screen designs, exported to `design/stitch/` as HTML and PNG; the MCP server reads the Stitch project from Claude Code | Design tickets and screens built to Stitch |
| Impeccable and its subagents | Restyles a screen to DESIGN.md and the Stitch screen, and records built components in DESIGN.md | Design tickets |
| Playwright browser tool | Drives the running app to compare screens, check states, and take screenshots | Design tickets, and checks before a pull request |
| `adversarial-reviewer` | Tries to break the finished pull request against its ticket and change, in a fresh context, on Sonnet, while the main session and `proposal-reviewer` run on Opus | After the pull request opens |
| GitHub CLI and MCP tools | The project board, pull requests, and review comments | Start, pull request, review |
| The project owner | Decides what the documents leave open, accepts or rejects recommendations, says when a ticket is ready, and merges | Decisions and merge |

## Manual adjustments

Examples of the AI's output that the product owner corrected or redirected:

- **Scope.** Replaced separate size and color fields with one Notes field, because they don't apply to medicine or food, and kept the first version focused on families and friends.
- **Terminology.** Replaced "household" with "group", because relatives who share a list may live in different homes.
- **Document hygiene.** Removed notes to the author and references to earlier versions, which became a standing rule.
- **Order of work.** Required a complete PRD, independent of any build framework, before anything was prepared for OpenSpec.
- **Release plan.** Reworked a plan built toward the full product into milestone 1, which delivers one workflow end to end, as the course requires.
- **Permissions.** Corrected a screen that offered buyers "Create a group", which buyers cannot do.
- **Architecture diagrams.** Asked for "mobile device" instead of "phone", a consistent rule for naming Next.js and React, and a subtitle for each C4 level.
- **Onboarding.** Questioned how the language was saved at sign-up, which led to showing the language on the last onboarding step, prefilled with the Welcome choice.
- **Planning.** Added the missing epic layer, the user stories each ticket implements, and the corrected course deadlines.
- **Readability.** Asked to split the data model diagram, which rendered too small to read, and to introduce and organize the data model and API sections of the readme.
- **Product description.** Rewrote the product summary, and chose one brand, ComproParaTi, over a separate English name.
- **Interface design.** Kept one responsive layout that reuses the mobile screens on desktop, instead of the desktop mockup Claude suggested, and renamed the People screen folders to `07-person-list` and `07-person-detail`.
- **Workflow tooling.** Kept the Impeccable engine binary and the Python cache out of git instead of using Git LFS. Extended the branch-protection hook to the GitHub MCP tools. Removed Bash from the reviewer subagent so it can only read. Replaced the adversarial-review skill with the subagent instead of keeping two reviewers. Required the type prefix from `CLAUDE.md` in ticket branch names.
- **Seed data and migrations.** Chose to add a former buyer and a cancelled invitation so the seed covers what the data model claims. Questioned the downside of a seed that never overwrites, which led to limiting its conflict handling to the primary key. Asked what a schema drift check would involve and added it to the ticket, and testing that plan showed that the first version of the check would have passed on a renamed column.
- **Invitations.** Instead of either option offered for Decline, added a declined invitation status, so declining uses up the link, and gave a new user who declines their own group. Kept Create a group in milestone 2 after weighing the cost of moving it forward.
- **Delivery scope.** Fitted D2 and D3 to the hours available (part 12), moved member invitations into milestone 1 (part 25), and moved the D3 deadline when the course changed it (part 45).
- **Design work.** Separated design from behavior: design tickets that change only markup and styling, a screen map before any restyle, and a split of each screen that loads data and renders in one file (parts 20, 22, and 40).
- **Review before code.** Added the `proposal-reviewer`, so each plan is checked against the code and the documents before implementation, and the agent stops only for decisions that are the owner's (part 40).
- **Test failures.** Traced a WebKit failure to a race in the sign-up step instead of accepting a re-run as the fix (part 38).
- **The final delivery.** Rewrote T-18's scope (part 53), then decided during its review: no video, since screenshots and test instructions are enough; sessions without a record stay unrecorded; the test instructions written for a person or an AI agent; and this section brought up to date with the harness.

---

## 1. Product overview

**Prompt 1** (Part 1, message 1 · Claude Sonnet 5.5 · translated from Spanish)

> Take this information and generate a software specification:
>
> I want to build a web application that lets people who don't have access to online shopping find the products they want on websites and add those products to a list. Having the product URL is not required. People can also describe what they want to buy, for example sports shoes for Anthony. Sandals for Emily without a very high heel.
> Products can also be food or personal care items. The minimum required would be a name that identifies the item to buy.
>
> There can also be several lists, which can be organized into categories.
>
> The people who want to buy a product connect with people who have access to the products' websites and a credit card to buy and receive the products.
>
> The person who buys the products receives them and then, outside the platform, sends them to the person who requested them.
>
> On the platform it would be possible to track when the products have been shipped, and photos of the shipped products could also be documented.
>
> There are two profiles, the customer and the buyer.
>
> The customer is the one who wants to buy the products.
>
> The buyer is the one in charge of buying, receiving, and sending the products to the customer.
>
> It would be a web platform.
> Authentication would be with social accounts such as Gmail, Apple, Facebook, etc.
>
> It should support several languages, initially Spanish and English.
>
> Ideas of how it could work:
> The customer finds the product they want to add to their shopping list and copies the URL. The buyer clicks the link and adds the product to the shopping cart.
> Then the buyer would have to update the list to indicate that the products were already bought.
> This serves to communicate the status to the customer, and also so the buyer knows they don't need to buy it again.
>
> Customers must be able to define several people they want to buy products for, and customers can also invite other family members or friends to manage together the list of products they want to buy and who they are for.
>
> For example:
> A grandmother and her daughter can share the same shopping lists if they wish. Together they can define the list of people they want to buy for. It could be the grandfather, the grandson, the granddaughter, an aunt, a friend.
>
> For each of these people it should be possible to save preferences,
> such as clothing size, shoe size, preferred hair dye color.
>
> Buyers would associate products with these people they want to buy things for.
>
> When looking for products, the buyer will have access to the notes the customer wrote about each person, and so know what kind of product to look for.
> If the customer defined that they want sports shoes for Anthony, and the customer already defined that Anthony wears shoe size four, then the platform would automatically show that information to the buyer.

**Prompt 2** (Part 2, turn 3 · Claude Fable 5.1 · translated from Spanish)

> Now create a version of the documents for a simplified MVP. For example, size and color don't seem really necessary to me. Those attributes apply to clothing but not to other items such as medicine and food. A single Notes field per product could be enough.
>
> The first version of the product will be used by family and friends who know each other, and the goal is to make it simpler to buy things and ship them.

**Prompt 3** (Part 4, turn 9 · Claude Opus 5.5)

> Starting fro m the bottom:
>
> On the project name: IBuy4U vs ComproParaTi.  I agree to one brand, written as ComproParaTi (“I buy for you”).
>
> OpenSpec: Yes, record the build approach now as a decision in Architecture §3. I was thinking on giving the work tickets you generated to OpenSpec as the starting point to generate the spec and plan the actual implementation. Is this the right approach?
>
> The numbers you picked are fine with me. I agree with the 3 suggested changes .
>
> I'm in agreement with the technical decisions recommendations.
>
> I have feedback on the Product Summary section in the PRD. I think it should be more elaborated for a solid and professional project description. Here's an updated version below. What are your thoughts?
>
> Problem. Many people, often immigrants, buy products for relatives in countries where those products are hard to find or cannot be bought online. Requests arrive scattered across emails, phone calls, WhatsApp messages: sizes and preferences get lost, two relatives buy the same product, and nobody is sure what was bought, what was shipped, or how it was sent.
> Solution. A web application where a family keeps shared lists of what they need, along with each person’s sizes and preferences. The buyers they invite reserve items, buy them, and record each shipment, so everyone can see where each item stands, from the request to the shipment. Conversations stay on WhatsApp, one tap away from any item, while the vital information lives in one place. Payment and shipping happen outside the platform.
> Goal of the MVP: make simpler to buy products and ship them with custom lists and workflow for tracking.

### 1.3. Design and user experience

**Prompt 1** (Part 6, turn 2 · — · Claude Opus 5.5)

> I added the files to the folder design/stitch. Review them only and let me know what to do next.
> The folder `warm_utilitarian_care` contains the file DESIGN.md (Should the folder warm_utilitarian_care  be moved out of the stitch folder or renamed?)

**Prompt 2** (Part 6, turn 4 · — · Claude Opus 5.5)

> In the folder design/stitch you can find the folders exported from Stitch.
> The screenshots show mobile but on desktop the same concept will apply using a responsive design with the goal of reusing the same code and layouts.
>
> There are three folders that contain a design.md file, evaluate the content of those files against design/DESIGN.md and identify any updates from the files that need to be applied to design/DESIGN.md  in order to match the discrepancies you founde earlier.

**Prompt 3** (Part 6, turn 10 · — · Claude Opus 5.5)

> i restored the folder guided_setup_comproparati
>
> Explain how The docs contradict each other here.
> What are your recommendations to resolve the contradictions?

---

## 2. System architecture

### 2.1. Architecture diagram

**Prompt 1** (Part 4, turn 2 · Claude Opus 5.5)

> I accept your recommendation to switch to Better Auth.
> In regards the libraries, I agree with all your suggestions. Incorporate the libraries to the documentation so it is clear what are all the dependencies in the project.
>  sharp for thumbnails generation, ipaddr.js for the SSRF guard, ESLint and Prettier, shadcn/ui
>
> Update the docs to v1.4 in one pass and run the link, ID, Mermaid, and OpenAPI checks.
>
> Other Observations:
> In the Architecture.md file:
>
> 1.1 System context (C4 level 1)
>
> * In the diagram: "(phone and computer browser)". It is better to use mobile devices to reference all the devices variations that is not limited to phones.
> * When you reference the presentation layer "Pages, components", sometimes you mention Next.js and exclude React, and sometimes the other way around. Revise the criteria you used to select one way or the other and make sure they are used properly in the C4 diagrams.
> * The first subtitle in this section refers to C4 Level 1, but none of the other subtitles mentions the other levels. This is not consistent for the reader.

### 2.2. Description of main components

**Prompt 1** (Part 2, turn 8 · Claude Fable 5.1)

> *Attached: `ui-ux-design-simplified-mvp-v0.5.md`, `software-spec-simplified-mvp-v0.9.md`*
>
> Based on these specs and ui/ux documents, propose the technologies for Frontend, backend, database, hosting, email provider and login taking into account the solution must meet these criteria:
>
> * Other developers must be able to checkout the Github repo and be able to fully run it locally. Seed data will be needed.
> * Ease of deployment from Github. Managing infrastructure and ci/cd pipelines should not become a burden for the developers. Example: Vercel vs custom AWS infrastructure.
> * Operate infrastructure at the lowest cost possible

**Prompt 2** (Part 3, turn 4 · Claude Opus 5.5)

> Ok. Moving to Step 2: Approve the stack.
> We agree with the Proposed stack: Next.js with TypeScript, Postgres on Neon with Drizzle, Auth.js, Vercel for hosting and cron, and Resend for email.
> Decisions left open:
> Where thumbnails are stored (Vercel Blob or Postgres) <- What is your recommendation?
>
> Whether Neon's free-tier cold starts are acceptable. <- Yes, acceptable.
>
> I'd add one more to check. The 15-minute email batch (FR-36) needs a scheduler that runs every 15 minutes, and Vercel's free tier has historically limited cron frequency and commercial use. <- Verify this. We can change the 15 min spec if needed.

**Prompt 3** (Part 3, turn 5 · Claude Opus 5.5)

> I agree with the recommendation of storing thumbnails in Vercel Blob.
> Make sure you document the decision and why in the doc.
>
> No, the project is not commercial, through paid development, and we don't expect revenue at least initially.

### 2.3. High-level project description and file structure

**Prompt 1** (Part 3, turn 12 · Claude Opus 5.5)

> *Attached: `readme_en.md` (the project documentation deliverable template, with sections 0. Project sheet, 1. Product overview, 2. System architecture, 3. Data model, 4. API specification, 5. User stories, 6. Work tickets, and 7. Pull requests)*
>
> The PRD should also cover Business Rules, System architecture, Data Model, API specification.
> With the PRD document, we should be able to fill the majority of the sections in the attached .md file that serves as the first deliverable for the project corresponding to its documentation.
>
> Output: I want to keep the doc as a .md file.
>
> Decision needed: one document or three? I agree having multiple docs doesn't work well. I want the alternative that you proposed but keeping a single document. This is: we will have a single document with a short high level content for the main sections so whoever reads it gets a clear idea of what the project is without reading many pages -- what a Product person will actually deliver -- and then a detailed specifications section of the document that gets into the details of each of the sections.
>
> Thoughts on this approach?

**Prompt 2** (Part 3, turn 25 · Claude Opus 5.5)

> *Attached: screenshot of a repository with numbered documentation files, `example_PRD.md`, `example_readme.md`, `example-C4.drawio`*
>
> I was looking at examples of projects and how they organize the product and technical documentation. I see different trends:
> - separating the different sections we included in a single document, into single .md files. See image attached.
> - keep the information related to product in a PRD.md document, keeping a summary of the more technical sections there, like Architecture Summary, Data Model summary; and referencing their details to be found in separate related document(s). See the examples documents .md attached
>
> Your task: Analyze these approaches and provide your recommendations. I want to make any changes in the docs structure now before we get to the next steps.

**Prompt 3** (Part 3, turn 26 · Claude Opus 5.5)

> *Attached: two screenshots of an example README, `example_2_readme.md`*
>
> I approve this structure. The README can link into `docs/` but it has to cover all the sections requested in the project's template. The full text and the details doesn't have to live in the README itself, but it has to have enough information to satisfy the requested content. Here is an example attached.

### 2.4. Infrastructure and deployment

**Prompt 1** (Part 3, turn 6 · Claude Opus 5.5)

> before we move on, I have some questions:
>
> Would you consider using Make or Just in this project for easy setup and maintenance?
>
> Can the platforms you recommended also have Terraform providers that could be used to automate the configuration of the hosting and services?

**Prompt 2** (Part 3, turn 7 · Claude Opus 5.5)

> Yes. And I want to document these additional considerations and decisions made, for reference as things that were taken into account.

**Prompt 3** (Part 4, turn 8 · Claude Opus 5.5)

> I already enabled Issues for the repo.
> Use readme.md as the name in lowercase instead of uppercase.
>
> Let's finish the pending technical decisions to finalize the documentation before copying the content to my local repo and pushing to the upstream repo. Also, I will be pushing my local branch feature/entrega-1-OJE for the delivery, as indicated in the course:
>
> * D 1: `feature/entrega-1-OJE`
> * D 2: `feature/entrega-2-OJE`
> * D 3 final : `final-project-OJE`

### 2.5. Security

**Prompt 1** (Part 3, turn 9 · Claude Opus 5.5)

> I accept everything but these:
>
> 4 - A user's last group access ends, for example a buyer removed from their only group - They see "You're not in any group yet." with Create a group and a note to ask for an invitation.
> Buyers can't create a group, correct? In this case, they can't see the "create a group" option.
>
> 5- Field limits adjusted: Names of items, lists, groups, and people: 100 characters. Notes, buyer note, and "Couldn't buy it" note: 1,000. Quantity: 1 to 99. Up to 20 details per person, each with a name up to 40 characters and a value up to 150. Agency: 80. Address: 500. WhatsApp: a valid international number.

**Prompt 2** (Part 13, turn 1 · T-03 · Claude Opus 5.5)

> /opsx:propose Work on T-03

**Prompt 3** (Part 16, turn 7 · T-04 · Claude Opus 5.5)

> if in the future we have multiple login providers and a user signs in with google, then sign in with Apple hiding the email, how can the platform know it is the same user?

### 2.6. Tests

**Prompt 1** (Part 4, turn 13 · Claude Opus 5.5)

> Do we have a testing strategy for this project as part of the documentation?
> If not, utilize the skill below to define one based on the project documentation we have so far. Remember this project needs to be able to run locally.
> If there is a strategy somewhere in the document, tell me where to review it, and also review it yourself using the skill below.
>
> engineering:testing-strategy
> by Anthropic · in Engineering · updated Sep 22
> Design test strategies and test plans.

**Prompt 2** (Part 7, turn 24 · — · Claude Opus 5.5)

> you mentioned to run lint after the  ticket is done, and the review commands ran. Is that done manually? Can it be automated? If so how?

**Prompt 3** (Part 10, turn 4 · T-02 · Claude Opus 5.5)

> You mentioned: 
> No CI check for schema drift: nothing automatically confirms the schema and migrations still match, since the ticket doesn't ask for it. If you want one, it's a small addition.
>
> Explain this addition

---

## 3. Data model

**Prompt 1** (Part 2, turn 12 · Claude Opus 5.5)

> Is there an address associated to groups? How would the buyer know who and where to ship the products that were bought?

**Prompt 2** (Part 2, turn 13 · Claude Opus 5.5)

> Add a short list of delivery addresses to each group.
> OK to leave the ID out.
>
> *Files updated: `software-spec-mvp-v1.0.md`, `ui-ux-design-mvp-v1.0.md`*

**Prompt 3** (Part 4, turn 3 · Claude Opus 5.5)

> Another observation:
> Better Auth settings
> `users.language` is set at sign-up from the language chosen on the Welcome screen. The column requires a value, but onboarding happens after the account exists.
>
> What do you mean by "but onboarding happens after the account exists."
>
> If you are telling me that the user has to chose a language during sing-up, that sets the property value. I don't understand your point.

---

## 4. API specification

**Prompt 1** (Part 3, turn 13 · Claude Opus 5.5)

> I agree with you. Each piece of information should be in the document once, and be referenced in other sections as needed. This reinforced the idea of one source of truth, that is also easier to maintain.
>
> Keep rules out of the overview. -- Agree.
> Some sections go beyond a typical PRD. -- Agree.
> Give business rules their own section. -- Agree.
>
> Decisions needed:
>
> 1. Yes, I agree with your recommendation.
> 2. yes, as I mentioned above.
> 3. I agree with your proposal for Success metrics

**Prompt 2** (Part 13, turn 2 · T-03 · Claude Opus 5.5)

> 1)  moving AC-95 to T-10
> 2) install it
> 3) Follow your recommendation

**Prompt 3** (Part 14, turn 1 · T-07 · Claude Opus 5.5)

> Work on T-07 and then T-09 end to end while I sleep, without waiting for me at
> any point. For these two tickets I explicitly authorize these overrides of
> CLAUDE.md and openspec/config.yaml:
>
> 1. Proposal approval: after /opsx:propose, review the proposal yourself and
>    continue to /commit and /opsx:apply without waiting.
> 2. Gaps or conflicts in the docs: don't ask me. Choose the option you would
>    recommend and update the document that owns the fact first, in the same PR,
>    following the documentation rules. Technical choices go in design.md as
>    usual.
> 3. Dependencies: if a package outside Architecture §1.6 is really required,
>    install it and add it to Architecture §1.6 in the same PR. Prefer existing
>    dependencies whenever they are enough.
> 4. Opening the PR: when every task is done and lint, tsc and tests pass, open
>    the PR, run the adversarial-reviewer, post its findings, fix what's
>    warranted, and re-review once.
> 5. Merge readiness: assume each PR is ready to merge once step 4 is done, and
>    run step 5 (archive, point the OpenSpec link to the archived change, AI usage
>    record, commit, push) without waiting for me. Record T-07 as one part and
>    T-09 as the next part, noting that it continues the same session.
> 6. T-09 branching: after T-07's step 5, create feat/t-09-lists-items-api from
>    feat/t-07-groups-api (not from main) and open its PR with
>    --base feat/t-07-groups-api. Follow the same flow for T-09.
>
> Don't record the decisions you made on my behalf anywhere in the repository.
> Still never merge, force-push, or commit to protected branches. If something
> truly blocks a ticket, stop and explain.
>
> When you finish, reply with: both PR URLs, the merge order, one line per
> unresolved review finding, and a summary of every decision you made under
> items 1–3 for each ticket (what was open, what you chose, why, and which
> document you changed), so I can check them before merging.

---

## 5. User stories

**Prompt 1** (Part 3, turn 8 · Claude Opus 5.5)

> ok, let's move to Step 3.
>
> Add acceptance criteria for errors and permissions. There are 24 criteria for 38 requirements, and nearly all of them cover the happy path. Missing cases include a removed buyer trying to reserve, an already-used invitation, editing a reserved item, emails that should skip the user's own changes, and account deletion.
>
> What do you need from me to complete this step?

**Prompt 2** (Part 3, turn 2 · Claude Opus 5.5)

> ok. Let's take care of Next steps 1: Answer the questions.
>
> 1. Agree with your suggestion : edits keep the reservation and show the buyer an "Updated" marker. Deleting is blocked while the item is reserved.
> 2. Agree: the item's buyer can undo the last step and edit shipment details.
> 3. Archived lists: yes, all items from archived lists disappear from everywhere. Yes, lists can be renamed or deleted.
> 4. Agree with your suggestion: block it while the recipient has unshipped items. Otherwise, the items keep the recipient's name.
> 5. I accept both suggestions: same rule applies to members and buyers. the owner transfers ownership before they leaves, and if they're the only member, the group is deleted.
> 6. single use.
> 7. confirmed.
> 8. Any member can invite buyers.
> 9. Yes, the WhatsApp number is required and the empty state is dropped.
> 10. Accept Suggestion: reservations are released, unshipped purchases return to Pending, and history shows "Former user."
> 11. Countries will members and buyers be in: Cuba, US, Central and South America. Keep the requirement for now. We will find alternatives and investigate further if these access restrictions apply.
> 12. Go with the Suggestion: refresh-based. Adding an explicit refresh button to the UI would be my recommendation for better UX.
> 13. Go with the Suggestion: stay signed in for 30 days

**Prompt 3** (Part 4, turn 6 · Claude Opus 5.5)

> Before we continue with the technical decisions, let's correct the deadlines for Milestone 1 the project: Core cycle end to end.
>
> D1 Oct 22
> D2 Nov 19
> D3 Dec 6
>
> Also, we need a tool for User-Story/Task tracking. I decided we are going to use GitHub Issues. Document this in the project. You can check out more details here: [GitHub Issues Feature Page](https://github.com/features/issues),  [GitHub About Issues Documentation](https://docs.github.com/articles/about-issues). An important requirement for the project is that the tickets exist and are referenced in the documentation. Using this tool has the advantage that the Kanban board lives in the same repository.
>
> ```
> User stories vs. work tickets: the difference
> It is a common point of confusion. The distinction is simple:
>
> User story → a description in business language of what the user needs to do. Example: "As a fleet manager, I want to see the status of all my vehicles on a dashboard to make quick operational decisions." It is for everyone, including the client.
>
> Work ticket → a technical definition of the task to be executed. What needs to be done, how it is implemented, and acceptance criteria. It is for the developer.
>
> A single user story can generate multiple tickets. Tickets are what actually go into  the Kanban board.
> ```
>
> You  have already created the user stories(US)  and Work Tickets(T) for milestone 1, based on the delivery plan we've been working on. A missing element we have in the planning phase is we are missing the Epics. Identify the Epics based on the US and T you already created. This is important because it gives an additional layer of abstraction in the PRD and inform also the decisions made as far as prioritization of the functionalities selected for the MVP and each milestone.
>
> An issue I found in the documentation we have so far: I do not see the reference to the US numbers in the Tickets table.  We will be setting up Github Issues for this project, and putting together and creating the stories and tasks within this tool. It is important that we keep the reference between US and T.
>
> Ask me any questions you may have to continue

---

## 6. Work tickets

**Prompt 1** (Part 3, turn 33 · Claude Opus 5.5)

> The product increments in the release plan make sense. However, the final deliverable for the course requires a fully functional workflow end-to-end in the application. This means that we have to have at least one of the workflows completed. This release plan is towards a fully functional product.

**Prompt 2** (Part 3, turn 34 · Claude Opus 5.5 · translated from Spanish)

> Delivery 1: Technical documentation
> Deadline: Thursday, October 22, end of day.
> Includes:
> * Project sheet: name, description, repository URL or ZIP
> * Product overview: objective, features, functionality
> * System architecture and data model
> * User stories and work tickets
> * Chosen technology stack
> Does NOT include code yet. This delivery is 100% documentation.
>
> Delivery 2: Working code
> Deadline: Friday, November 20, end of day.
> Includes:
> * Scaffolds of your architecture (front end, back end, and database already connected)
> * The main flow almost complete
> * First working features
>
> Delivery 3: Final delivery
> Deadline: Wednesday, December 9, end of day.
> Includes:
> * Deliveries 1 and 2 combined
> * Between 3 and 5 complete, working product features
> * Test suite (unit, integration, at least one end-to-end test of the main flow)
> * Deployment evidence: public URL, screenshots, or video of the system working
> * A complete `prompts.md` file (or equivalent record of AI usage)

**Prompt 3** (Part 4, turn 7 · Claude Opus 5.5)

> We don't really have to track the Epics in Github Issues. We can keep it simple so we use what is available out of the box. Adjust your plan based on that.
>
> Q1. What is the scenario for a ticket that serve several stories? Work Tickets typically don't span several user stories. Is the other way around because stories are created first: A single user story can generate multiple work tickets. I will go with your recommendation here.
>
> Q2. Yes. I agree
>
> Q3. I will go with your recommendation: create all 26 US, with tasks only for milestone 1.
>
> Q4. ok. I agree
>
> Q5. This is the repo: https://github.com/ojordan0/AI4Devs-finalproject. There is no Github Projects created for it. We can setup the GitHub connector for this session.
>
> Q6. Epics are fine.
>
> We can define Milestone 2: Complete MVP  deadline for Dec 31 to show the complete plan.
>
> After the plan and documentation is complete, the next step will be to put all the files in the repo, complete the first delivery: technical documentation, and then incorporate OpnSpec to the project. Then, using the SDD workflow, for each work ticket: generate the specs and proceed with the implementation.

---

## 7. Pull requests

**Prompt 1** (Part 5, turn 11 · — · Claude Opus 5.5)

> push the changes to the repo, create a PR to merge this branch to main, and then it can be deleoted. Then, let's end this session so you can write the export and update the prompts.md

**Prompt 2** (Part 7, turn 11 · — · Claude Opus 5.5)

> Create a Claude Code hook that enforces the branch rules in CLAUDE.md, so they don't depend on Claude remembering them.
>
> **What it must block** (PreToolUse hook on the Bash tool):
> 1. `git commit` when the current branch is protected. Protected branches: `main`, `feature/entrega-1-OJE`, `feature/entrega-2-OJE`, `final-project-OJE`.
> 2. `git push` that targets `main` directly (e.g. `git push`, `git push origin main`, `git push origin HEAD:main` while on main). Changes reach `main` only through merged PRs.
> 3. Any force push (`--force`, `-f`, `--force-with-lease`, `+refspec`) to any branch.
>
> **What it must allow:**
> - Commits and pushes on ticket branches (`t-NN-*`).
> - The delivery push: `git push origin main:<delivery-branch>` for the three delivery branches, without force. CLAUDE.md governs when that happens; the hook only makes sure it's a fast-forward push.
>
> **Requirements:**
> - First, check the Claude Code documentation for the current hook configuration format, the JSON the hook receives on stdin, and how a hook blocks a tool call and returns a reason to Claude. Follow that, not assumptions.
> - Put the configuration in the project's `.claude/settings.json` (shared, committed) and the script in `.claude/hooks/`. Keep the list of protected branches in one place at the top of the script.
> - Handle realistic command shapes: chained commands (`git add . && git commit -m ...`), `git -C <path> commit`, leading `cd <dir> &&`, and commit messages that merely contain the word "main" or "push" (those must not trigger a block).
> - When blocking, give a clear reason that tells Claude what to do instead (e.g. "You're on main; create a ticket branch first, see CLAUDE.md").
> - Use only tools that are already available in this environment; check before depending on `jq` or similar.
> - If the hook itself fails unexpectedly (e.g. can't determine the branch), it should block with an explanation rather than silently allow.
>
> **Testing:** before finishing, test the script directly by piping sample hook input JSON into it, covering each block and allow case above, including the edge cases. Show me a table of test case → expected → actual.
>
> **Git:** this isn't tied to a ticket. Follow the CLAUDE.md rules otherwise: branch off an updated `main` as `chore/branch-protection-hook`, commit with `/commit`, and wait for me before opening the PR.
>
> Finally, list any cases the hook can't reliably catch.

**Prompt 3** (Part 7, turn 20 · — · Claude Opus 5.5)

> Now I have a subagent reviewer, and also a skill reviewer. They seem redundant to me. The subagent looks like the right choice for a reviewer. A subagent runs in its own fresh context. It sees only the PR and the code, which is what we want for the final review.
>
> Compare both, based on what they do and where the review runs.
> Evaluate these aproaches and tell me which one is better in this case to avoid redundancy:
>
> 1- Make the skill the checklist the subagent uses. Keep what to check in the skill and have the subagent load it through the skills field in its frontmatter (skills: \<skill-name>). The agent file then shrinks to role, rules and output format. This is worth it if we’d also run that checklist by hand, outside the PR flow.
>
> 2- Give it a different job. For example, a quick self-check you run with /\<skill-name> before committing, to catch obvious problems early. It complements the final adversarial review rather than duplicating it. If you go this way, give it a description that makes clear when to use it, so Claude doesn’t pick it instead of the subagent at PR time.
