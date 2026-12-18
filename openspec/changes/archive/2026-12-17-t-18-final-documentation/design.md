# Design

## Context

- **What's built on `main`.** Every ticket except T-18 is closed. The five features PRD §8.1 lists are built and deployed at <https://app.comproparati.com>. Setup checklist §3.2 describes publishing Google's consent screen so any Google account can sign in, but nothing records that it was done, so the project owner confirms it before the public URL check. All 45 screen and state rows in `design/screens.md` are Restyled.
- **Not built (milestone 2).** None of these exist in the code:
  - `src/app/api/cron` (the daily email job);
  - the Blob, Resend, and link lookup adapters;
  - a backup workflow: `.github/workflows` has only `ci.yml`;
  - a cron entry in `vercel.json`.
  The code reads only the `APP_URL`, `BETTER_AUTH_SECRET`, `DATABASE_URL`, `DEV_SIGN_IN`, `GOOGLE_CLIENT_*`, and `SUPPORT_EMAIL` variables.
- **Where milestone 2 shows today.**
  - docs/03-ARCHITECTURE.md:
    - §1.1: item 5 "Adapters", the Blob and Resend benefits row, and the free-plan jobs and storage trade-off;
    - the C4 diagrams in §1.2 to §1.4, the components table, and the stack table;
    - §2: `adapters/` (`src/server/adapters` doesn't exist), `cron/daily-email`, and "and the cron schedule" on the `vercel.json` line;
    - §3: the "Thumbnail storage" and "Scheduled jobs" rows.
    - §1.6 already marks milestone 2 packages with a Milestone column, so it stays as it is.
  - docs/06-INFRASTRUCTURE.md:
    - the diagram, and the Files and Email columns of the §2 Environments table;
    - "local adapters" in §3, step 2;
    - §4 (scheduled jobs) and §5 (backups);
    - §6's Blob and email volume;
    - §7's milestone 2 variables and the Resend sending domain.
  - docs/05-API.md: §2 is a single endpoint table. Three of its rows mix methods of both milestones (`/groups`, `/groups/{groupId}`, `/recipients/{recipientId}`), and the cron route is in prose. There are 45 method-and-path pairs in all. The 12 milestone 2 pairs in PRD §19 are absent from `src/app/api/v1`, including `POST /items/{itemId}/seen` (FR-16's reserved items, AC-46). The code exports the other 33.
  - The README: §0.3, §1.2, §2.2, §2.4, §2.5, §3.2, and §4 (it says 44 endpoints).
  - PRD §19 gives each requirement's increment, and increments 6 to 9 are milestone 2.
  - WhatsApp is not milestone 2 as a whole: milestone 1 opens `wa.me` links from the invite sheet and the Mark as shipped sheet.
- **README facts that drifted.**
  - The ticket count: 42 tickets on `main`, 19 of them design, but §6 says 41.
  - §1.3 promises screenshots later, and §7 is a placeholder.
  - The README's test section describes delivery 2.
- **Session records.** The Build table ends at part 58 (T-33). T-42's session (PR #131) has no record and, by the project owner's decision, gets none (proposal, Decisions 2). This session becomes part 59.
- **No secret scanner is installed**, and none is listed in Architecture §1.6. Docker is installed for the local Postgres.
- See proposal.md for why, and `specs/final-delivery/spec.md` for each condition and how it is verified.

## Goals / Non-Goals

**Goals:**

- Each fact stays in the document that owns it. The README summarizes and links, and the "planned" markers go where each part is described.
- Every check a person runs is recorded in the pull request, so the review can see what was verified and how.

**Non-Goals:**

- No change to application code, tests, CI, or `docs/openapi.yaml`.
- No rewrite of the documents beyond what makes them match `main` and mark milestone 2.

## Decisions

### 1. Screenshots: local seed data, phone size, English, in `docs/screenshots/`

The screenshots are taken with the Playwright browser tool:

- **Source:** `npm run dev` with seed data, except Welcome, which is taken signed out from the deployed app, since its Continue with Google button is what people see first; locally, Welcome shows the development sign-in instead. Welcome holds no personal data.
- **Viewport:** 360 px wide, the size DESIGN.md designs for first.
- **Language:** English, the README's language.
- **Saved as:** PNG files in a new `docs/screenshots/` folder, named after the screen (for example `lists.png`). Architecture §2's `docs/` line names the folder.
- **Screens:** Welcome, then one or more for each feature PRD §8.1 lists: Lists, the item page, People (the person page), Group, the Invitation screen, To buy, My purchases, and the Mark as shipped sheet.
  - Members' screens use `ana@example.com`, whose language is English.
  - Buyers' screens use `juan@example.com`, whose seed language is Spanish, so his language is switched to English in Profile on the local database first.
  - The Invitation screen is the seeded pending invitation, opened signed out and not accepted.

README §1.3 shows them side by side in a small table, so they don't take the full page width.

*Alternative:* screenshots of the deployed app. Rejected: it holds real accounts, so a screenshot could show real personal data. Seed data shows every status.
*Alternative:* `design/`. Rejected: that folder holds the approved design. Screenshots of the built app are documentation, so they go under `docs/`.

### 2. Secret scan: gitleaks run once from Docker

Approved by the project owner (proposal, Decisions 1).

Two scans run with the official gitleaks image, at a pinned version tag, never `latest`, with the repository mounted read-only and `--redact`:

- `docker run --rm -v "$PWD:/repo:ro" zricethezav/gitleaks:<version> git /repo --redact` scans the full history.
- `... dir /repo --redact` scans the working tree.

Before relying on them, two behaviors are checked:

- Whether `dir` skips git-ignored files. If it doesn't, the scan runs on a clean `git worktree` of the branch, so `.env`, `.claude/settings.local.json`, `node_modules`, `coverage`, and `playwright-report` aren't read. None of them is tracked.
- Whether git inside the container refuses the mounted repository as "dubious ownership". If it does, `safe.directory` is set for the container's git.

Each finding is triaged by hand. The pull request records only the file, line, commit, and rule, never the value. A placeholder or test value (`local-development-only-…`, seed values, `example.com`) is recorded as a false positive in the pull request. A real secret stops the work: the project owner rotates it, then decides whether to rewrite history. History is never rewritten without that decision. A plain `grep` follows as a second pass over `docs/ai-conversations/` for patterns gitleaks doesn't know, such as `BETTER_AUTH_SECRET=` or `CRON_SECRET=` followed by a value that isn't a placeholder, a pasted cookie, or `postgres://` addresses with a host other than `localhost`.

*Alternative:* add gitleaks or `secretlint` as a dev dependency with a CI step. Rejected: neither is in Architecture §1.6, and the ticket asks for one scan, not an ongoing check.
*Alternative:* grep only. Rejected: it misses provider token formats that gitleaks knows.

### 3. Milestone 2 markers: "(planned)" in text, and dashed nodes in diagrams

- **Tables and prose:** each milestone 2 part gets "(planned, milestone 2)" after its name.
- **API endpoints:** only the milestone 2 methods are marked, per method, for example "PATCH (planned, milestone 2)". Rows with only milestone 1 methods stay as they are. A Milestone column for every row is rejected for two reasons. It can't express the three rows that mix milestones. And it would copy PRD §19's increments into a second document, against one source per fact.
- Each marked method is checked as absent from `src/app/api/v1`, and each unmarked one as present.
- **Mermaid:** each planned node and edge is drawn dashed. A `classDef planned stroke-dasharray: 5 5` class applies to nodes, and `-.->` is used for edges. Each diagram gets a one-line legend under it. Each changed diagram is rendered once to check that it parses.

*Alternative:* remove milestone 2 from the documents. Rejected: the ticket asks for them to be marked, and milestone 2 tickets build from these documents.

### 4. README §7: the pull requests of the three tickets in §6

§7 describes #49 (T-02 Database schema), #60 (T-11 Status changes API), and #58 (T-10 Lists screens). For each, it gives the link, the ticket, and what it changed. It also covers how it was reviewed: the OpenSpec change, the adversarial review comment, and CI. T-02's change was archived in #50 and T-10's in #59, so those follow-up pull requests are named too. Each of the three pull requests is checked for its adversarial review comment before the README cites it.

*Alternative:* the three largest or most recent PRs. Rejected: matching §6 lets a reviewer follow one ticket from its description to its merged code.

### 5. Who does each manual check

- **Agent:** the README and documents work, the screenshots, the fresh-clone run, the secret scan, the `prompts.md` work, and the DESIGN.md merge. The fresh clone goes in the session's scratch folder.
  - `docker-compose.yml` fixes the project name (`name: comproparati`). A plain clone would therefore reuse the main checkout's container and `comproparati_db-data` volume: it wouldn't test a fresh database, and it would re-seed the owner's local data.
  - So the main checkout's container is stopped first, since both use port 5432. The clone then runs with `COMPOSE_PROJECT_NAME=comproparati-fresh`, which takes precedence over `name:`.
  - Afterwards, `docker compose -p comproparati-fresh down -v` removes the clone's container and volume, and the main container is restarted.
  - The pull request records the override.
- **Project owner** (the agent can't sign in to Google): the public URL with a new Google account, and the features on the deployed app. There is no video (proposal, Decisions 3). Each check is recorded in the pull request. The delivery steps after the merge are recorded in issue #44.

### 6. "How to test this project": written for a person or an AI agent

The section comes first in the README, before the documentation table, in this order:

1. **What this is:** what the reviewer can test, and the two ways to test it: on the deployed app, or locally.
2. **Deployed app:** the URL; signing in with Google; the suggested flows one account can follow alone (proposal, "How to test" list); and that accepting an invitation needs a second Google account.
3. **Local:**
   - Prerequisites and the setup commands, linking Installation for detail.
   - The development sign-in, and the seed users table, which gains a "Use it for" column.
   - Then the suggested flows, numbered. Each step is one line, "screen → action → expected result":
     - Flow 1: a member adds an item;
     - Flow 2: a member invites a buyer, and the buyer accepts in a private window;
     - Flow 3: the buyer reserves and purchases;
     - Flow 4: the buyer ships to an address, and the member sees each status change;
     - Flow 5: a tour of what the seed shows: people with details, items in every status, the timeline, the shipment.
   - Each flow acts on an item the reviewer adds, so it works again later.
4. **Starting over:** `docker compose down -v` followed by `npm run setup` restores a fresh seeded database, because reloading the seed keeps earlier changes by design.
5. **Tests:** the test commands and what each runs, and the acceptance test report.
6. **Not testable yet:** the milestone 2 features, linking PRD §8.2.

Labels are quoted in English, with a note that Spanish users see Spanish labels and can switch in Profile.

An AI agent with a browser tool can follow the same text. Steps don't depend on reading the clipboard; a step that copies a link also says where the link is shown. The development sign-in uses an email field, so no Google account is needed locally.

*Alternative:* a separate `TESTING.md`. Rejected: the course template puts the test instructions in the README, and one place is easier to find.

### 7. Seed data: check first, add only if a gap is found

The seed already holds data for each step of the suggested flows and each screenshot (proposal, decision 4).

1. Each flow step and each screenshot is mapped to the seed rows it relies on.
2. If a row is missing, it is added to `scripts/seed-data.ts`. Existing rows are never changed or removed, because about 20 test files rely on them.
3. The addition goes through `/opsx:update` with a `seed-data` delta, Data model §3 is updated, and the full test suite runs.

*Alternative:* enrich the seed so the screenshots look fuller. Rejected: it would grow the change and risk the tests a day before the delivery, and the seed already shows every status.

### 8. The agentic workflow in `prompts.md`

`prompts.md` keeps its structure; the how-AI-was-used part is brought up to date:

- **Tools and phases:** rows for the build's tools: Claude Code in VS Code, OpenSpec, Google Stitch through its MCP server, Impeccable, the Playwright browser tool, and the GitHub CLI and MCP tools.
- **Models:** the build's models, from the Build table.
- **Rules and skills:** the project's skills and subagents as configured in `.claude/`:
  - the OpenSpec skills, `commit`, `update-docs`, and `impeccable` with its subagents;
  - the `proposal-reviewer` and `adversarial-reviewer` subagents;
  - the three hooks, and the memory.
- **Workflows:** a new subsection, "The agentic workflow", with a Mermaid flowchart. It runs from a ticket to the branch, the OpenSpec proposal, `proposal-reviewer`, the owner's decisions, `/commit`, `/opsx:apply` with the hooks, `/opsx:verify`, the pull request, `adversarial-reviewer`, `/opsx:archive`, the session record, and the merge by the owner. A design ticket's path is shown as a branch: a screens summary, `proposal-reviewer`, Impeccable with the Stitch screen, and the Playwright checks.
  - A table names each tool, its role, and the step where it acts.
- **Manual adjustments:** the build's main adjustments, taken from the session exports.
- Each tool named is checked against `.claude/settings.json`, `.claude/agents`, `.claude/skills`, `.claude/hooks`, and `openspec/config.yaml`.

*Alternative:* a separate workflow document. Rejected: the course template asks for this in `prompts.md`, and `CLAUDE.md` already owns the rules themselves, which the new section links instead of copying.

## Risks / Trade-offs

- [The deadline is December 18, 2026, one day away] → The scope is ordered so the course requirements come first: README, test steps, secrets, `prompts.md`, and screenshots. DESIGN.md (item 7) is cut first. There is no video (proposal, Decisions 3).
- [The fresh clone shares port 5432 and, by default, the Compose project with the main checkout] → Stop the main container first, run the clone under its own project name, remove it afterwards, and restart the main container (decision 5).
- [A real secret in the history] → The work stops for the project owner's decision. Rewriting history would change every commit hash on `main` and the delivery branches.
- [`/impeccable document` proposes changes beyond components] → Accept only component additions. List every other change, and each contradiction, in the pull request (T-18 scope item 7).
