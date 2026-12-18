# T-18 Deployment evidence and final documentation

**Issue:** [#44](https://github.com/ojordan0/AI4Devs-finalproject/issues/44) · **Ticket:** [docs/08-WORK-TICKETS.md, T-18](../../../docs/08-WORK-TICKETS.md#t-18-deployment-evidence-and-final-documentation) · **Branch:** `docs/t-18-final-documentation`

**Covers:** Epic E-08. Stories: none (foundation work). Functional requirements, business rules, and acceptance criteria: none of its own. The ticket documents milestone 1 as built: the features [PRD §8.1](../../../docs/01-PRD.md#81-milestone-1-core-cycle-end-to-end) lists as complete at the final delivery, with milestone 2 ([PRD §8.2](../../../docs/01-PRD.md#82-milestone-2-complete-mvp)) marked as planned. Its scenarios are named after the ticket and its conditions, as [Security and testing §2.6](../../../docs/07-SECURITY-AND-TESTING.md#26-coverage-targets) describes for tickets without acceptance criterion IDs.

## Why

Every other D3 ticket is merged: all five features PRD §8.1 names are built and deployed at <https://app.comproparati.com>, and every screen in `design/screens.md` is Restyled. The documentation still describes delivery 2. The README says the app runs only locally and that People, To buy, and My purchases are placeholders. §1.2 lists milestone 2 features as if they were built. §1.3 promises screenshots "after the build". §6 counts 41 tickets, but there are 42. §7 says pull requests are "documented during development". The architecture, API, and infrastructure documents show Blob, Resend, Vercel Cron, the backups, and link lookup as if they existed. A reviewer must be able to understand, run, and verify the project from the repository alone before the final delivery on December 18, 2026.

## What Changes

- **README matches what was built (scope item 1).**
  - Every template section is complete, and §7 describes three merged pull requests: #49 (T-02), #60 (T-11), and #58 (T-10), the PRs of the three tickets that §6 already presents. Where a ticket's OpenSpec change was archived in a follow-up pull request, §7 names that one too: #50 for T-02, and #59 for T-10.
  - §1.2 names the features PRD §8.1 lists as complete at the final delivery and links to it. Milestone 2 features stay listed, marked as planned.
  - Ticket and endpoint counts, URLs, stack, and installation commands match `main`.
- **Milestone 2 marked as planned (scope item 1).** In the README, `docs/03-ARCHITECTURE.md`, `docs/05-API.md`, and `docs/06-INFRASTRUCTURE.md`, including their Mermaid diagrams, every service, component, endpoint, and job that milestone 2 adds is marked as planned:
  - services: Vercel Blob, Resend, Vercel Cron, the backup workflow;
  - components: the adapters for link lookup, file storage, and email, and the daily email job;
  - endpoints: each method whose requirement is in increments 6 to 9 in PRD §19, the milestone 2 increments, marked per method, because some rows mix the two milestones. These are 12 method-and-path pairs, including `POST /items/{itemId}/seen` (FR-16's reserved items, AC-46), plus the cron route. Each one is checked as absent from `src/app/api/v1`.
  - In the README, every section that mentions a milestone 2 part is marked, not only §2.2 and §2.4:
    - §0.3: one tap to WhatsApp from any item;
    - §2.5: the link lookup guard and erasing data when an account is deleted;
    - §3.2: account deletion and archived lists;
    - §4: 45 endpoints, of which 33 are built in milestone 1.
  - WhatsApp itself is not marked: milestone 1 already uses it to share invitations and shipments.
  - `docs/openapi.yaml` is generated from the code, so it is not edited.
- **"How to test this project" rewritten for the final delivery (scope item 2).**
  - Deployed app: sign in with the reviewer's own Google account. One account can verify alone:
    - sign-up and One last step;
    - lists and items;
    - people;
    - delivery addresses;
    - creating and copying an invitation link;
    - reserving, purchasing, and shipping as a member (BR-12).
    Accepting an invitation needs a second Google account, because BR-09 tells a person who already belongs to the group that they do.
  - Local: the seed users, then steps with expected results for the whole core cycle (add, invite, reserve, purchase, ship), and the test commands.
  - The section is written for a reviewer who is a person or an AI agent (decision 5):
    - what to start with: prerequisites and the URL;
    - who to sign in as for each role;
    - numbered suggested flows, each step with the screen, the action, and the expected result;
    - what is planned for milestone 2 and can't be tested yet;
    - how to start over with a fresh database.
  - The flows act on items the reviewer adds, so they can be followed more than once. Reloading the seed keeps earlier changes, by design (`seed-data`, "Seed is safe to load again").
  - The local steps are followed once from a fresh clone.
- **Seed data illustrates the whole workflow (decision 4).** The seed is checked against each suggested flow step and each screenshot. It already has everything each step and screenshot needs:
  - García Group, with members and buyers;
  - people with details;
  - two lists with items in every status;
  - a reserved and a purchased item for Juan;
  - a two-item shipment;
  - two addresses;
  - a pending invitation.
  If the check finds a gap, rows are only added, never changed or removed, so the tests built on the seed still hold. The addition goes through `/opsx:update` as a `seed-data` delta, with Data model §3 updated.
- **Evidence (scope item 3).**
  - Screenshots of Welcome, from the deployed app while signed out, and of the main screens, from the local app with seed data, so they show no real personal data, and embedded in README §1.3. They cover each feature PRD §8.1 lists, including People and the Invitation screen.
  - The project owner checks the public URL with a new Google account.
  - No video (decision 3).
- **Features and tests (scope item 4).**
  - The project owner checks the §1.2 features on the deployed app.
  - CI must pass on the pull request's final head, after the archive and session commit of finishing step 5. CI runs only on pull requests, and pull requests are merged with a merge commit, so with no other pull request open, the delivered merge commit has the same tree as the tested merge.
  - The README already links the acceptance test report, and that link is kept.
- **`prompts.md` (scope item 5).**
  - A summary at the top with 3 to 5 representative prompts or workflows, by phase, each linking to its existing entry.
  - Tools, Models, Rules and skills, How the context was structured, Workflows, and Manual adjustments are checked against the build sessions and completed where they cover only planning.
  - The record describes how the harness works today, and the role each tool plays in the agentic workflow (decision 6). The tools are:
    - Claude Code, with `CLAUDE.md`, the hooks, and the memory;
    - OpenSpec and its skills;
    - the `proposal-reviewer` and `adversarial-reviewer` subagents;
    - the `/commit` skill;
    - Google Stitch, with its MCP server;
    - Impeccable;
    - the Playwright browser tool;
    - the GitHub CLI and MCP tools.
    A diagram shows where each one acts, from a ticket to its merge.
  - This T-18 session is recorded in step 5 of finishing the ticket. Sessions recorded earlier stay as they are, and no missing session is recorded (decision 2).
- **Secrets (scope item 6).**
  - The working tree and the full git history, including `docs/ai-conversations/`, are scanned with gitleaks, run once through Docker, so no package is added (decision 1; design decision 2).
  - Anything it finds is triaged. The pull request records only the file, line, commit, and rule, never the value.
  - `.env.example` is checked against Infrastructure §7 and must contain no real values.
- **Components recorded in DESIGN.md (scope item 7).** T-33 is merged and every screen is Restyled, so `/impeccable document` runs with merge, under the ticket's limits. It is not a course requirement and is the first thing cut if time runs short.

## Decisions

The proposal review left one question for the project owner. The project owner answered it and made five more decisions while reviewing the proposal:

1. **Running gitleaks once from Docker.** The design rule and CLAUDE.md say to stop and ask before using a package that Architecture §1.6 doesn't list. gitleaks isn't listed; Docker is listed as a platform tool. *Decided by the project owner, accepting the review's recommendation:* one run of a pinned gitleaks image from Docker. *Reason:* nothing is added to `package.json`, the lockfile, or CI, the ticket asks for one scan, and a grep-only scan catches fewer token formats.

2. **Sessions without a record.** Scope item 5 asked that every session be recorded, and T-42's session (PR #131) has none. *Decided by the project owner:* missing sessions aren't recorded, and the T-42 session is left out. Scope item 5's "Every session is recorded" is removed from the ticket. *Reason:* the course doesn't require every session, so a few missing ones are fine.

3. **No video.** *Decided by the project owner:* no video of the core cycle is recorded, and the README links none. Scope item 3's video bullet is removed from the ticket. *Reason:* the screenshots and the testing instructions are enough to verify that the project works.

4. **Seed data that illustrates the workflow.** *Decided by the project owner:* the seed data used for the screenshots and the local setup must have enough information to illustrate the end-to-end workflow and the features. Added to scope item 2. *Reason:* the screenshots and the suggested flows depend on it.

5. **Test instructions for any reviewer.** *Decided by the project owner:* "How to test this project" holds everything a reviewer, a person or an AI agent, needs to test the project, with suggested flows to follow. Added to scope item 2. *Reason:* suggested flows avoid confusion about what to try and what to expect.

6. **The agentic workflow in `prompts.md`.** *Decided by the project owner:* the AI usage record describes how the harness works now, and the role of each tool in the project's agentic workflow, including the proposal reviewer, Stitch, and Impeccable. Added to scope item 5. *Reason:* the record still describes the harness as it was during planning.

7. **The test section's name.** *Decided by the project owner:* the README section is named "How to test this project" instead of "How to test this delivery". *Reason:* this is the final delivery, so "this delivery" stops being accurate once it is submitted, while "this project" stays true.

8. **Welcome among the screenshots.** *Decided by the project owner:* the screenshots include Welcome, the first screen every user sees, taken from the deployed app with its Continue with Google button. *Reason:* it is where every reviewer and user starts.

## Capabilities

### New Capabilities

- `final-delivery`: what the repository must contain for a reviewer at the final delivery, covering the README, the planned milestone 2 markers, the test instructions, the evidence, the AI usage record, and the secret scan. Each condition is verified by a CI run or a documented manual check.

### Modified Capabilities

None. `developer-environment`'s "Configuration template" requirement already says that `.env.example` lists every variable with no real secret. This change checks it again, without changing it.

## Non-goals

| Left out | Owner |
| --- | --- |
| Building or changing any feature, screen, endpoint, or rule. A bug found while checking stops the work and becomes its own ticket | — |
| Milestone 2 features | Milestone 2 tickets ([PRD §8.2](../../../docs/01-PRD.md#82-milestone-2-complete-mvp)) |
| Pushing to `final-project-OJE`, the fork's pull request, the Typeform, and closing #44 | The project owner, after the merge (T-18 "Delivery, after the merge") |
| Editing `docs/openapi.yaml` by hand | Generated from the code |
| Marking milestone 2 behavior in documents outside scope item 1, such as the daily job that removes expired `rate_limits` rows (Data model), Security §1, and Setup checklist §7 | Milestone 2 tickets, when they build those parts |
| The usability test with older adults | Launch criteria ([PRD §8.2](../../../docs/01-PRD.md#82-milestone-2-complete-mvp)) |

## Impact

- **Documents (existing):**
  - `readme.md`
  - `prompts.md`
  - `docs/03-ARCHITECTURE.md`, including `docs/screenshots/` on §2's `docs/` line
  - `docs/05-API.md`
  - `docs/06-INFRASTRUCTURE.md`
  - `DESIGN.md` (scope item 7 only)
- **Documents (new):**
  - `docs/ai-conversations/part-59-final-documentation.md` (this session), numbered after part 58.
  - Screenshot files in `docs/screenshots/` (decision 1 in design.md).
- **Specs:** `openspec/specs/final-delivery` (new on archive).
- **Seed data:** `scripts/seed-data.ts` unchanged, unless the seed check finds a gap (decision 4).
- **Application code, tables, endpoints, components, and tests:** none changed.
- **Dependencies:** none added. gitleaks runs once from its Docker image and is not installed in the project.
