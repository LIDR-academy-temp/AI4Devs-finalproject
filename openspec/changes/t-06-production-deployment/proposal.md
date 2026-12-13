# T-06 Production deployment

**Issue:** [#32](https://github.com/ojordan0/AI4Devs-finalproject/issues/32) · **Ticket:** [docs/08-WORK-TICKETS.md, T-06](../../../docs/08-WORK-TICKETS.md#t-06-production-deployment) · **Branch:** `chore/t-06-production-deployment`

**Covers:** Epic E-08. Stories: none. Functional requirements: FR-01 (Google sign-in, on the public URL). Business rules: BR-02 (identities from Google, unchanged and checked again on real Google). Acceptance criteria: none; this is foundation work, verified by the ticket's "Done when" statement ([Security and testing §2.6](../../../docs/07-SECURITY-AND-TESTING.md#26-coverage-targets)).

## Why

The app runs only on developer machines, and the final delivery (D3, due December 16, 2026) needs it live on a public URL. Google sign-in has never been tried against real Google: T-04 tests it with Google's replies faked, and no one has created an OAuth client yet. Proving it first on localhost, with a development OAuth client, separates mistakes in the Google setup from mistakes in the production setup, so a failure on the public URL has fewer causes.

## What Changes

- **Real Google sign-in verified locally first.** A development OAuth client in Google Cloud, with the consent screen in testing mode and the developer as a test user, redirecting to `http://localhost:3000/api/auth/callback/google`. Its credentials go in the developer's `.env`, and both a new and a returning Google user sign in through Welcome. Any defect found is fixed in this change before production is set up.
- **Production setup:** a Vercel project linked to the repository that deploys `main` only, a Neon production database, and a production OAuth client for the public URL, with the consent screen published so any Google account can sign in.
- **Build that applies migrations first:** `vercel.json` sets the production build command to run the migrations against the production database and then build the app ([Infrastructure §3](../../../docs/06-INFRASTRUCTURE.md#3-deployment-process)). A failed migration fails the build, and the previous deployment keeps serving.
- **Production variables** set in Vercel from [Infrastructure §7](../../../docs/06-INFRASTRUCTURE.md#7-configuration), with `DEV_SIGN_IN` never set.
- **Setup checklist** in `docs/` for every manual step: the development OAuth client, the production OAuth client and consent screen, Neon, Vercel, the variables, and the check after a deployment. `.env.example` and the readme point to it for local Google sign-in.
- **Documents updated** where this change makes them more precise: the checklist's place in the project structure and in Infrastructure §7, and what `vercel.json` holds.

## Capabilities

### New Capabilities

- `production-deployment`: how the app reaches production: deployments from `main` only, migrations before the build, production configuration, Google sign-in on the public URL, and the setup checklist.

### Modified Capabilities

- `developer-environment`: adds real Google sign-in on localhost with a development OAuth client, next to the development-only sign-in.

## Non-goals

| Left out | Owner |
| --- | --- |
| Custom domain (`comproparati.com` or `.app`) | [PRD §10](../../../docs/01-PRD.md#10-open-questions), question 1. The app uses the address Vercel assigns until it's decided. |
| Resend sending domain, Vercel Blob store, and the daily email cron | Their features, which no milestone 1 ticket builds yet. The checklist lists the steps but they aren't done now. |
| Daily backup workflow and restore test | [Infrastructure §5](../../../docs/06-INFRASTRUCTURE.md#5-backups); storage location is [PRD §10](../../../docs/01-PRD.md#10-open-questions), question 4. Not assigned to a milestone 1 ticket. |
| Preview environment | Not planned ([Architecture §3](../../../docs/03-ARCHITECTURE.md#3-technical-decisions)). |
| Seed data in production | Never loaded there; seed data is for local and test databases only. |
| Deployment evidence for the course | T-18 |
| Any change to sign-in behavior | T-04 owns it. Only defects found by the local check are fixed here. |

## Impact

- **New:** `vercel.json` (build command, branch settings, and function region `cle1`, next to the database in Neon's AWS US East 2), the setup checklist in `docs/`, and a unit test that the production build applies migrations before building.
- **Existing, changed:** `.env.example` (Google comment points to the checklist), `readme.md` (local setup and documentation index), `docs/03-ARCHITECTURE.md` §2 (`vercel.json` and the checklist), `docs/06-INFRASTRUCTURE.md` §3 and §7 (link to the checklist; deployments from `main` only).
- **Existing, unchanged unless the local check finds a defect:** `src/server/auth/index.ts`, `src/server/auth/auth.ts`, `src/instrumentation.ts`, and the Welcome page `src/app/(public)/page.tsx`.
- **Outside the repository:** a Google Cloud project with two OAuth clients, a Neon project, and a Vercel project, all on free plans and all created by the project owner.
- **No effect** on tables, endpoints, or the generated OpenAPI document.
