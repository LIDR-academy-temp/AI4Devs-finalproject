# Design

## Context

- Google sign-in is wired in Better Auth (`src/server/auth/auth.ts`) and turns on only when `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are both set (`src/server/auth/index.ts`). Its callback is `/api/auth/callback/google` under `APP_URL`. It has only been tested with Google's replies faked.
- The development-only sign-in is refused at startup outside localhost (`src/instrumentation.ts`), so production can't expose it by mistake.
- The database client is `pg` with one `DATABASE_URL`, which in production is Neon's pooled connection ([Architecture §3](../../../docs/03-ARCHITECTURE.md#3-technical-decisions)). `drizzle.config.ts` reads `DATABASE_URL` from the environment when there is no `.env`, as on Vercel.
- Building the app needs no environment variables: the auth instance is built on first use.
- No code reads `BLOB_READ_WRITE_TOKEN`, `RESEND_API_KEY`, `EMAIL_FROM`, `CRON_SECRET`, or `SUPPORT_EMAIL` yet, and no route exists for the daily email cron.
- The project requires Node.js 26 (`.nvmrc`, `package.json` engines).

## Goals / Non-Goals

**Goals:**

- Prove real Google sign-in on localhost before any production setup, and fix whatever it uncovers in this change.
- A production that can be rebuilt from the checklist alone.
- The repository, not the Vercel dashboard, holds every deployment setting that can live in a file.

**Non-Goals:**

- Automating the outside setup (Terraform is rejected in [Architecture §3](../../../docs/03-ARCHITECTURE.md#3-technical-decisions)).
- A deployment smoke test in CI: Google, Vercel, and Resend themselves aren't tested ([Security and testing §2.8](../../../docs/07-SECURITY-AND-TESTING.md#28-out-of-scope-for-the-mvp)); the check after a deployment stays manual.

## Decisions

**1. Order of work: local Google first, then production.** The checklist's first section, and the first task, creates the development OAuth client and signs in on localhost with a new and a returning account. Only then are Neon, the production client, and Vercel set up. A failure on localhost can only be the OAuth client or the code; a failure on the public URL after that can only be the production setup. *Alternative:* set up production and debug there. Rejected: every attempt costs a deployment, and logs on the Hobby plan are short-lived.

**2. Two OAuth clients in one Google Cloud project.** A development client with only localhost addresses, and a production client with only the public URL, so a leaked development secret can't be used against production and neither client lists the other's addresses. They share the project's consent screen. It starts in testing mode, with the developer as a test user, for the local check; it's published when production is set up, so any Google account can sign in. The scopes Better Auth asks for (`openid`, `email`, `profile`) are non-sensitive, so publishing needs no Google verification as long as no logo is uploaded. *Alternative:* one client listing both addresses. Rejected for the reason above. *Alternative:* two Cloud projects. Rejected: two consent screens to maintain for no gain.

**3. Build command in `vercel.json`, not in `package.json` or the dashboard.** `vercel.json` sets `buildCommand` to `npm run db:migrate && npm run build`. Keeping `npm run build` free of migrations means CI's production build for the browser tests and local builds never touch a database they shouldn't. Keeping it in the file rather than the dashboard puts it under review. The `&&` means a failed migration fails the build, and Vercel keeps serving the previous deployment ([Infrastructure §3](../../../docs/06-INFRASTRUCTURE.md#3-deployment-process)). *Alternative:* a `vercel-build` script in `package.json`. Rejected: a second build script is easier to run by mistake than a setting only Vercel reads.

**4. Deploy `main` only.** `vercel.json` turns off Git deployments for every branch except `main` (`git.deploymentEnabled`). Without it, every pushed branch would build a preview, and the preview build would run migrations against whatever database its variables point to. Production variables are set for the Production environment only, as a second guard. *Alternative:* an ignored-build-step command. Kept as the fallback if the branch setting doesn't behave as documented.

**5. One `DATABASE_URL`, the pooled Neon connection, for migrations and the app.** [Architecture §3](../../../docs/03-ARCHITECTURE.md#3-technical-decisions) names the pooled connection and §7 has a single variable. Drizzle's migrator runs plain SQL in a transaction and keeps its journal in a table, which works through Neon's pooler. If it doesn't, the fix is a second variable for a direct connection used only by the build, which is a documentation change made first.

**6. Variables set now are those the code reads.** `DATABASE_URL`, `BETTER_AUTH_SECRET` (a new random value, never the local one), `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `APP_URL` (the public URL, with no trailing slash). The checklist lists every variable in §7 with where its value comes from, and marks those for features not yet built (Blob, Resend, the cron secret, the support address) as set when those features ship. `DEV_SIGN_IN` is never set.

**7. The public URL is `https://app.comproparati.com`.** The project owner registered `comproparati.com`, which settles [PRD §10](../../../docs/01-PRD.md#10-open-questions), question 1, and added the `app` subdomain to the Vercel project. The bare domain stays free for a future site, and a subdomain such as `mail` for the Resend sending domain. The checklist names the three places to update if the address changes: `APP_URL`, the production OAuth client's addresses, and the Vercel domain. *Alternative:* the address Vercel assigns (`<project>.vercel.app`), planned while the domain was undecided.

**8. The checklist is `docs/09-SETUP-CHECKLIST.md`.** [Architecture §2](../../../docs/03-ARCHITECTURE.md#2-project-structure) already places it in `docs/`. It follows the numbered documents' header (version and date), is linked from Infrastructure §7 and the readme's documentation index, and refers to §7 for variable meanings instead of repeating them. Each step says what to click or run and how to tell it worked.

**9. Functions in Cleveland, database in Ohio.** `vercel.json` sets `regions` to `["cle1"]`, Vercel's Cleveland region, and the Neon production database is in AWS US East 2 (Ohio), next to it, so each query stays within one area. The Hobby plan allows one function region. Setting it in the file, rather than relying on Vercel's default (`iad1`), keeps the functions from drifting away from the database, and a unit test checks it. The database region is recorded in the checklist. *Alternative:* Vercel's default `iad1` with Neon in AWS US East 1 (N. Virginia), equally close; the project owner chose Cleveland.

**10. Verification.** Following [Security and testing §2.6](../../../docs/07-SECURITY-AND-TESTING.md#26-coverage-targets): a unit test reads `vercel.json` and checks the build command (migrations, then build, no seed), that only `main` deploys, and that the functions run in `cle1`; a unit test checks Welcome offers Google only with both credentials; every other scenario is a manual check whose result goes in the pull request description, and "merging to `main` deploys" is recorded on the pull request after the merge.

## Risks / Trade-offs

- [Vercel builds with a Node.js major other than the project's] → Vercel offers 26.x and picks the version from `engines.node` in `package.json`. An open range such as `>=26` would let it move to the next major on its own, so `engines.node` is `26.x`, matching `.nvmrc`. A new major is adopted on purpose, in `.nvmrc` and `engines` together.
- [Neon's free database pauses when idle, so the first request after a pause is slow] → Accepted in [Architecture §1.5](../../../docs/03-ARCHITECTURE.md#15-technology-stack). The build's migration step also wakes it.
- [A migration that breaks the running version] → Migrations must be backward compatible ([Infrastructure §3](../../../docs/06-INFRASTRUCTURE.md#3-deployment-process)); this change adds none.
- [The local check uncovers a sign-in defect that needs a behavior change] → Fix it here only if the sign-in spec already requires the behavior; otherwise stop and ask, since T-04 owns sign-in.
- ["Merging to `main` deploys" can only be seen after this pull request merges] → The first production deployment is made by hand from the ticket branch with the Vercel CLI (`vercel deploy --prod`), run through `npx` and not added to `package.json`, to check the public URL before the merge; the merge then confirms the automatic deployment, recorded on the pull request.
- [The CLI uploads the local folder and doesn't read `.gitignore`, so a local `.env` would be uploaded, and its `DEV_SIGN_IN=true` would stop the app from starting] → `.vercelignore` lists the local secret files, and a unit test checks it.
- [Secrets typed into the wrong place] → The checklist says where each value goes, and `.env` stays ignored by Git; no secret is pasted into the repository, the pull request, or the session record.

## Migration Plan

1. Local: development OAuth client, `.env`, sign-in checks.
2. Repository: `vercel.json`, tests, checklist, documents; pull request opened.
3. Outside: Neon project and database; production OAuth client; Vercel project linked, Node.js version checked, variables set for Production.
4. First production deployment from the ticket branch; sign-in checks on the public URL.
5. Merge; confirm the automatic deployment.

Rollback: Vercel's "Instant Rollback" to the previous deployment for app problems. The first deployment has nothing to roll back to; turning off the Vercel project's Git connection stops further deployments.
