# Tasks

T-06 has no acceptance criteria, so no task or test carries an `AC-` ID. Tests are named `T-06 <condition>`, and manual checks are recorded in the pull request description ([Security and testing §2.6](../../../docs/07-SECURITY-AND-TESTING.md#26-coverage-targets)). Steps in Google Cloud, Neon, and Vercel are done by the project owner, following the checklist; secrets never pass through the repository, the pull request, or the session record.

## 1. Real Google sign-in locally

- [x] 1.1 Write the checklist's development section in `docs/09-SETUP-CHECKLIST.md`, with the numbered documents' header: the Google Cloud project, the consent screen in testing mode with the developer as a test user, and the development OAuth client of type Web application with redirect address `http://localhost:3000/api/auth/callback/google` (design decisions 1, 2, and 8). Verify that `npm run check:links` passes.
- [x] 1.2 Project owner: follow that section and put the client's ID and secret in `.env`. Verify that after restarting `npm run dev`, Welcome offers Google sign-in.
- [x] 1.3 Manual check `T-06 a new Google user signs in locally` (`developer-environment`). Fix any defect found in `src/server/auth/` or the Welcome page, with a test for it, or stop and ask if the fix needs a behavior change (design, Risks). Verify by the check passing, recorded for the pull request. Passed on December 13, 2026, with no defect found.
- [x] 1.4 Manual check `T-06 a returning Google user signs in locally` (`developer-environment`). Verify by the check passing, recorded for the pull request. Passed on December 13, 2026.
- [x] 1.5 Add a unit test `T-06 Welcome offers Google sign-in only with both credentials` for `googleSignInAvailable` in `src/server/auth/index.ts`, covering neither, one, and both variables set. Verify that `npm run test:unit` passes and the test fails if the function checks only one variable.
- [x] 1.6 Point the Google comment in `.env.example` and the local setup steps in `readme.md` to the checklist's development section. Verify that `npm run check:links` passes.

## 2. Deployment configuration in the repository

- [x] 2.1 Add `vercel.json` with `buildCommand` set to `npm run db:migrate && npm run build`, Git deployments turned off for every branch but `main`, and `regions` set to `["cle1"]` (design decisions 3, 4, and 9). Verify against Vercel's current `vercel.json` reference that the keys are valid.
- [x] 2.2 Add unit tests `T-06 the build runs migrations before building` and `T-06 a push to another branch doesn't deploy`, reading `vercel.json`: migrations come before the build and are joined so a failure stops it, no seed command is present, and only `main` deploys. Add a unit test `T-06 functions run in the database's region`: `regions` is exactly `["cle1"]`. Verify that `npm run test:unit` passes and each test fails when its setting is changed.
- [x] 2.3 Update `docs/03-ARCHITECTURE.md` §2: `vercel.json` holds the build command, branch settings, function region, and later the cron schedule; `docs/` names the checklist file. Update the header's version and date. Verify that `npm run check:links` passes.
- [x] 2.4 Update `docs/06-INFRASTRUCTURE.md`: §3 says only `main` deploys and where the build command lives; §7 links to the checklist. Update the header's version and date. Verify that the Mermaid diagram still parses and `npm run check:links` passes.
- [x] 2.5 Add `docs/09-SETUP-CHECKLIST.md` to the documentation index in `readme.md`. Verify that `npm run check:links` passes.

## 3. Production setup

- [x] 3.1 Write the checklist's production sections: Neon project and database in AWS US East 2 (Ohio), next to the `cle1` function region, with the pooled connection string (design decisions 5 and 9); production OAuth client with the public URL's redirect address, and publishing the consent screen with no logo (design decision 2); Vercel project linked to the repository, its Node.js version, and production branch `main`; each variable in Infrastructure §7, with where its value comes from and which are set now (design decision 6); the Resend sending domain, marked for when email ships; changing to a custom domain (design decision 7); and the check after a deployment (Infrastructure §3, step 5). Verify against the `T-06 the checklist covers each manual step` scenario and that `npm run check:links` passes.
- [x] 3.2 Project owner: create the Neon project and database. Verify that the pooled connection string connects (for example with `psql`) and the database has no tables.
- [x] 3.3 Pin `engines.node` in `package.json` and `package-lock.json` to `26.x`, matching `.nvmrc`, and ignore the Vercel CLI's `.vercel/` folder in `.gitignore` (design, Risks). Verify that `npm ci` passes and `git check-ignore .vercel` matches.
- [x] 3.4 Add `.vercelignore` listing `.env`, the other local secret files, and local test output, with a unit test `T-06 local secrets aren't uploaded by the Vercel CLI`, and describe deploying a branch with the CLI in checklist §6 (design, Risks). Verify that the test passes and fails when `.env` is removed from the list.
- [x] 3.5 Project owner: create the Vercel project from the repository, without deploying yet, and check that Node.js 26 is offered. If it isn't, stop and ask (design, Risks). Verify in the project's settings.
- [x] 3.6 Project owner: create the production OAuth client for the Vercel address, publish the consent screen, and set the variables for the Production environment only, with a new `BETTER_AUTH_SECRET` and without `DEV_SIGN_IN`. Verify in Vercel's environment variable list, without showing values.

## 4. Verification on the public URL

- [x] 4.1 Run `npm run lint`, `npx tsc --noEmit`, and `npm test`. Verify that all pass. Passed on December 13, 2026: lint, type check, and 642 tests in 37 files.
- [x] 4.2 Project owner: make the first production deployment from the ticket branch with `npx vercel@latest deploy --prod` (checklist §6). Manual check `T-06 the first deployment creates the production schema`: the build log shows the migrations before the build, and the database has every table and no seed users. Record the result for the pull request. Build log checked on December 13, 2026: `npm run db:migrate && npm run build` ran, the migrations were applied, then `next build` ran. A second deployment, after `DATABASE_URL` moved to `sslmode=verify-full`, connected and applied the migrations with no SSL warning. The database has every table and no seed users.
- [x] 4.3 Manual checks on the public URL: `T-06 production has no development sign-in`, `T-06 a new person signs in with Google on the public URL`, `T-06 a returning person signs in with Google on the public URL`, and `T-06 the session cookie is secure on the public URL`, the new person using an account that isn't a test user. Record each result for the pull request. Results so far, December 13, 2026: a new account signed in and landed on One last step; the session cookie `__Secure-better-auth.session_token` is `HttpOnly`, `Secure`, and `SameSite=Lax`; after signing out, the same account signed in again and skipped One last step; Welcome offers Google and not the development sign-in; and the functions run in `cle1`. All passed. The development sign-in's address, `/api/auth/dev/sign-in`, answers 404 to GET and POST on the public URL, while `/api/auth/get-session` answers 200.
- [x] 4.4 Manual check of the branch half of `T-06 a push to another branch doesn't deploy`: the Vercel project lists no deployment from the ticket branch's pushes after `vercel.json` landed. Record the result for the pull request. Passed on December 13, 2026: the pushes of this branch, which has `vercel.json`, created no deployment.
- [x] 4.5 Record the public URL `https://app.comproparati.com` in `readme.md` §0.4, answer the domain question in `docs/01-PRD.md` §10 with the header's version and date updated, and use the domain in the checklist (design decision 7). Verify that `npm run check:links` passes.

## Workflow follow-up

- After the merge, check `T-06 merging to main deploys`: a production deployment started for the merge commit and the public URL serves it. Record it on the pull request.
- Archive the change and record the session, as described in `CLAUDE.md`.
