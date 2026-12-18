# final-delivery Specification

## Purpose

Defines what the repository holds at the final course delivery, so a reviewer can understand, run, and verify the project from the repository alone: a README that matches what was built, test instructions, evidence that it works, a complete AI usage record, no secrets, and the formal submission.

## Requirements

### Requirement: The README matches what was built

The README SHALL answer every section of the course template, describing milestone 1 as built on `main`. §1.2 SHALL name the features PRD §8.1 lists as complete at the final delivery and link to it. §7 SHALL describe three merged pull requests. Ticket and endpoint counts, URLs, the stack, and the installation commands SHALL match `main` (docs/08-WORK-TICKETS.md, T-18 scope item 1).

#### Scenario: T-18 every template section is complete

- **WHEN** the README is read section by section against the template's sections 0 to 7
- **THEN** no section is empty, says the content comes later, or describes the project as of an earlier delivery
- **AND** §7 describes three merged pull requests, each linked, with what it changed
- Verified by a documented manual check recorded in the pull request.

#### Scenario: T-18 §1.2 names the features complete at the final delivery

- **WHEN** README §1.2 is compared with PRD §8.1, "Features complete at the final course delivery"
- **THEN** each feature listed there is named in §1.2, and §1.2 links to PRD §8.1
- **AND** every other feature §1.2 mentions is marked as planned
- Verified by a documented manual check recorded in the pull request.

#### Scenario: T-18 counts, URLs, stack, and commands match main

- **WHEN** the README's ticket count, design ticket count, endpoint count, entity count, URLs, stack, and installation and test commands are compared with `docs/08-WORK-TICKETS.md` §3, `docs/05-API.md` §2, `docs/04-DATA-MODEL.md`, `package.json`, and the deployed app
- **THEN** each one matches
- **AND** `npm run check:links` passes
- Verified by CI (the link check) and by a documented manual check of the counts recorded in the pull request.

### Requirement: Milestone 2 is marked as planned

Every feature, service, component, endpoint, and scheduled job that belongs to a milestone 2 increment (PRD §8.2, and increments 6 to 9 in PRD §19) SHALL be marked as planned wherever the README, docs/03-ARCHITECTURE.md, docs/05-API.md, or docs/06-INFRASTRUCTURE.md describe it, including in their diagrams. What milestone 1 built SHALL NOT be marked (docs/08-WORK-TICKETS.md, T-18 scope item 1).

#### Scenario: T-18 milestone 2 parts are marked in text and diagrams

- **WHEN** the four documents are read for the parts that milestone 2 adds: Vercel Blob, Resend, Vercel Cron, the backup workflow, the adapters for link lookup, file storage, and email, the daily email job, the features of increments 6 to 9, and each endpoint method of those increments
- **THEN** each mention, table row, method, and diagram node of those parts is marked as planned
- **AND** each part marked as planned is absent from the code on `main`, and each part not marked is present
- Verified by a documented manual check recorded in the pull request, listing each marked part and the route or file checked.

#### Scenario: T-18 the diagrams still parse

- **WHEN** the Mermaid diagrams in the changed documents are rendered
- **THEN** each one parses without errors
- Verified by rendering each changed diagram once, recorded in the pull request.

### Requirement: Test credentials and verification steps

The README's "How to test this project" section SHALL describe the final delivery. It SHALL give everything a reviewer needs to test the project, whether the reviewer is a person or an AI agent: prerequisites, accounts, and numbered suggested flows whose steps name the screen, the action, and the expected result. For the deployed app, it SHALL say how to sign in with the reviewer's own Google account and what one account can verify. For local runs, it SHALL list the seed users, give the suggested flows for the whole core cycle (add, invite, reserve, purchase, ship), say how to start over with a fresh database, and list the test commands. It SHALL say which features are planned for milestone 2 and can't be tested yet. The section SHALL NOT describe an earlier delivery. The seed data SHALL hold enough to illustrate each flow and each screenshot (docs/08-WORK-TICKETS.md, T-18 scope item 2).

#### Scenario: T-18 the deployed app can be tested with a reviewer's own account

- **GIVEN** a Google account that has never used the app
- **WHEN** the deployed app's steps in the section are followed
- **THEN** the account signs up, completes One last step, and each result the section says one account can verify appears as described
- **AND** the section says that accepting an invitation needs a second Google account (BR-09)
- Verified by the project owner's documented manual check on the public URL, recorded in the pull request.

#### Scenario: T-18 the local steps work from a fresh clone

- **GIVEN** a fresh clone of the branch in an empty folder, with Docker running, no other local Postgres on its port, and a Compose project and volume of its own
- **WHEN** the installation steps and the core cycle steps in the section are followed, as a seed user and as a newly invited buyer
- **THEN** each step's expected result appears, through to the shipment, and the member sees each status change
- **AND** the test commands the section lists run and pass
- Verified by a documented manual check recorded in the pull request.

#### Scenario: T-18 the suggested flows need no outside knowledge

- **GIVEN** a reviewer who has only the repository, a person or an AI agent
- **WHEN** the reviewer reads "How to test this project"
- **THEN** each flow names who to sign in as, and each step names the screen, the action, and the expected result, with the labels in English and a pointer to the language switch
- **AND** the section says what is planned for milestone 2, so the reviewer doesn't look for it
- Verified by a documented manual check recorded in the pull request. The check follows the local flows from the fresh clone using only the section's text.

#### Scenario: T-18 the flows can be followed again

- **GIVEN** a local database where the flows were already followed once
- **WHEN** the reviewer follows them again, or follows the section's steps to start over with a fresh database
- **THEN** each flow still works, because it acts on items the reviewer adds, once the reviewer uses a new person's name and a new buyer email as the section says, and starting over restores the seed data
- Verified by a documented manual check recorded in the pull request.

#### Scenario: T-18 the seed data illustrates the workflow

- **WHEN** the seed data is compared with each step of the suggested flows and each screenshot
- **THEN** each step and screenshot has the data it needs: the group with members and buyers, people with details, lists with items in every status, a buyer's reserved and purchased items, a shipment, delivery addresses, and a pending invitation
- **AND** any data added for it is added only, with Data model §3 updated, and the existing tests still pass
- Verified by a documented manual check recorded in the pull request, and by CI when the seed changes.

### Requirement: Evidence that it works

The repository SHALL show that the deployed app works: the public URL checked with a new Google account, and screenshots of the main screens in README §1.3 that show no real personal data. There is no video: the screenshots and the test instructions are the evidence (docs/08-WORK-TICKETS.md, T-18 scope item 3).

#### Scenario: T-18 the public URL works with a new Google account

- **WHEN** a Google account that has never used the app signs in on the public URL
- **THEN** the account signs in and lands on One last step, then Lists
- Verified by the project owner's documented manual check, recorded in the pull request, after confirming that the Google consent screen's Audience shows In production. Whether Google's screen shows the app's name and logo depends on brand verification (Setup checklist §3.4), and is recorded separately.

#### Scenario: T-18 screenshots of the main screens are in the README

- **WHEN** README §1.3 is read on GitHub
- **THEN** it shows the Welcome screen and screenshots of the main screens of each feature PRD §8.1 lists: Lists, the item page, People (the person page), Group, the Invitation screen, To buy, My purchases, and the Mark as shipped sheet
- **AND** each image shows seed data only, or no data at all in the case of Welcome, taken signed out from the deployed app, and loads from the repository
- Verified by a documented manual check recorded in the pull request.

### Requirement: Features and tests are checked on the delivered commit

The features README §1.2 names SHALL be checked on the deployed app, and the unit, integration, and browser tests SHALL pass in CI on the delivered commit. The README SHALL link the acceptance test report (docs/08-WORK-TICKETS.md, T-18 scope item 4).

#### Scenario: T-18 the named features work on the deployed app

- **WHEN** each feature named in README §1.2 is used on the public URL
- **THEN** it works as the README describes
- Verified by the project owner's documented manual check, recorded in the pull request.

#### Scenario: T-18 the tests pass in CI on the delivered commit

- **WHEN** CI runs on the pull request's final head, after the archive and session commit
- **THEN** linting, type checks, the unit and integration tests with the coverage target, the browser tests, and the link check pass
- **AND** the README links docs/10-ACCEPTANCE-TEST-REPORT.md
- Verified by the CI run on the pull request's final head. CI runs only on pull requests, so with no other pull request open, the merge commit delivered has the same tree as the merge CI tested.

### Requirement: The AI usage record is complete

`prompts.md` SHALL open with a summary of the project's 3 to 5 most representative prompts or workflows, by phase, each linking to its entry. Its sections on tools, models, rules and skills, context, workflows, and manual adjustments SHALL cover the build as well as the planning, and SHALL describe how the harness works now and the role each tool plays in the project's agentic workflow. (docs/08-WORK-TICKETS.md, T-18 scope item 5).

#### Scenario: T-18 the summary opens the record

- **WHEN** `prompts.md` is opened
- **THEN** before the Sessions section, a summary lists 3 to 5 prompts or workflows grouped by phase, each linking to an existing entry in the file
- Verified by a documented manual check recorded in the pull request, and by `npm run check:links` in CI.

#### Scenario: T-18 the how-AI-was-used sections cover the build

- **WHEN** Tools and phases, Models, Rules and skills, How the context was structured, Workflows, and Manual adjustments are compared with the build sessions in the Build table
- **THEN** each tool, model, rule or skill, and workflow the build sessions used appears in its section
- **AND** Manual adjustments includes adjustments from the build
- Verified by a documented manual check recorded in the pull request.

#### Scenario: T-18 the agentic workflow is described as it works now

- **WHEN** `prompts.md` is read for how a ticket goes from start to merge
- **THEN** it names each tool in the harness and its role at each step:
  - Claude Code with `CLAUDE.md`, its hooks, and its memory;
  - OpenSpec and its skills;
  - the `proposal-reviewer` and `adversarial-reviewer` subagents;
  - the `/commit` skill;
  - Google Stitch and its MCP server;
  - Impeccable;
  - the Playwright browser tool;
  - the GitHub CLI and MCP tools.
- **AND** a diagram shows the workflow, and it parses
- **AND** each tool named is configured in the repository (`.claude/`, `openspec/`, `design/stitch/`) or used in a recorded session
- Verified by a documented manual check recorded in the pull request, against `.claude/settings.json`, `.claude/agents`, `.claude/skills`, `.claude/hooks`, and `openspec/config.yaml`.

### Requirement: No secrets in the repository

The files and the full git history, including `docs/ai-conversations/`, SHALL contain no secrets or real credentials. `.env.example` SHALL list every variable in Infrastructure §7 with no real value (docs/08-WORK-TICKETS.md, T-18 scope item 6).

#### Scenario: T-18 the files and the history have no secrets

- **WHEN** the working tree and every commit in the history are scanned for secrets
- **THEN** each finding is either a known placeholder or test value, recorded as such in the pull request, or a real secret, which stops the work until the project owner rotates it and decides how to remove it
- Verified by a documented scan recorded in the pull request, with the tool and its exact version, the commit scanned, and each finding's file, line, commit, rule, and outcome. A value is never recorded.

#### Scenario: T-18 the configuration template has no real values

- **WHEN** `.env.example` is compared with Infrastructure §7
- **THEN** every variable there is listed, and each value is empty, a local-only value, or a placeholder
- Verified by a documented manual check recorded in the pull request.

### Requirement: Components recorded in DESIGN.md

When every screen in design/screens.md is Restyled, DESIGN.md SHALL record the components the restyled screens built, merged into the existing document, and SHALL keep its front matter tokens, Content Constraints, and Using the Stitch Screens as they are (docs/08-WORK-TICKETS.md, T-18 scope item 7).

#### Scenario: T-18 DESIGN.md gains only the built components

- **GIVEN** every screen in design/screens.md is Restyled
- **WHEN** DESIGN.md is compared with `main` after the merge of the documented components
- **THEN** the front matter tokens, Content Constraints, and Using the Stitch Screens are unchanged
- **AND** each addition describes a component in the restyled screens' code, and the version and date in the header are updated
- **AND** the pull request lists every rejected addition and every contradiction between DESIGN.md and the code
- Verified by a documented manual check of the diff, recorded in the pull request.

### Requirement: The final delivery is submitted

After the pull request is merged, the project owner SHALL deliver `main` as T-18's "Delivery, after the merge" describes, and the pull request SHALL use `Refs #44` so the issue stays open until then (docs/08-WORK-TICKETS.md, T-18).

#### Scenario: T-18 the pull request leaves the issue open

- **WHEN** the T-18 pull request is opened
- **THEN** its description contains `Refs #44` and not `Closes #44`
- Verified by reading the pull request description.

#### Scenario: T-18 the delivery is submitted and recorded

- **GIVEN** the T-18 pull request is merged
- **WHEN** the project owner completes the delivery steps
- **THEN** `final-project-OJE` matches `main` in this repository and in the fork, and the fork's pull request is open
- **AND** the README and its links work from a signed-out browser
- **AND** the Typeform is submitted, and issue #44 records the submission date and the pull request link and is closed
- Verified by the project owner, recorded in issue #44.
