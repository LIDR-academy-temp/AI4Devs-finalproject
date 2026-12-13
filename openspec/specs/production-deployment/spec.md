# production-deployment Specification

## Purpose

Puts the app on a public URL, deploying every merge to `main` with its migrations applied first, with Google sign-in working there and every manual setup step written down.

## Requirements

### Requirement: Merging to main deploys to production

Every merge to `main` SHALL deploy the app to production on its public URL. Pushes to other branches SHALL NOT deploy, since there is no preview environment (docs/06-INFRASTRUCTURE.md §2 and §3, docs/03-ARCHITECTURE.md §3).

#### Scenario: T-06 merging to main deploys

- **GIVEN** the Vercel project is linked to the repository
- **WHEN** a pull request is merged into `main`
- **THEN** a production deployment starts for that commit, and when it finishes the public URL serves it
- Verified by a documented manual check after this change's pull request is merged, recorded on the pull request.

#### Scenario: T-06 a push to another branch doesn't deploy

- **WHEN** a commit is pushed to a branch other than `main`
- **THEN** no deployment is built for it
- Verified by a unit test of the deployment configuration, and by a documented manual check that the ticket branch's pushes created no deployment.

### Requirement: The production build applies migrations first

The production build SHALL apply every pending migration to the production database before building the app, and SHALL fail without deploying when a migration fails, so the previous deployment keeps serving (docs/06-INFRASTRUCTURE.md §3). Seed data SHALL never be loaded in production.

#### Scenario: T-06 the build runs migrations before building

- **WHEN** the production build command is read from the deployment configuration
- **THEN** it applies the migrations, and builds the app only if they succeed
- **AND** it doesn't load seed data
- Verified by a unit test of the deployment configuration.

#### Scenario: T-06 the first deployment creates the production schema

- **GIVEN** an empty Neon production database
- **WHEN** the first production deployment builds
- **THEN** the database has every table from the migrations, and no seed users
- Verified by a documented manual check.

### Requirement: Production configuration

Production SHALL take every setting from environment variables in Vercel, following docs/06-INFRASTRUCTURE.md §7, with `APP_URL` set to the public URL. The development-only sign-in SHALL NOT be available there.

#### Scenario: T-06 production has no development sign-in

- **WHEN** Welcome loads on the public URL
- **THEN** it offers Google sign-in and not the development sign-in, and the development sign-in's address answers as an unknown address
- Verified by a documented manual check. The startup check that refuses the setting outside localhost is already covered by the sign-in spec.

#### Scenario: T-06 the session cookie is secure on the public URL

- **GIVEN** a person signed in on the public URL
- **WHEN** the session cookie is inspected in the browser
- **THEN** it is `httpOnly`, `Secure`, and `SameSite=Lax` (docs/07-SECURITY-AND-TESTING.md §1)
- Verified by a documented manual check.

### Requirement: Google sign-in on the public URL

A person SHALL be able to sign in with any Google account on the public URL, through a production OAuth client whose consent screen is published (FR-01, BR-02).

#### Scenario: T-06 a new person signs in with Google on the public URL

- **GIVEN** a Google account that has never used the app
- **WHEN** the person chooses Google sign-in on Welcome at the public URL and accepts Google's consent screen
- **THEN** they return to the app signed in, and land on One last step
- Verified by a documented manual check.

#### Scenario: T-06 a returning person signs in with Google on the public URL

- **GIVEN** a person who completed One last step on the public URL and then signed out
- **WHEN** they sign in with the same Google account
- **THEN** they are signed in as the same user and skip One last step
- Verified by a documented manual check.

### Requirement: Setup checklist

The repository SHALL include a setup checklist for every step that can't be automated (docs/06-INFRASTRUCTURE.md §7, docs/01-PRD.md §15), detailed enough that someone other than the author could rebuild production from it.

#### Scenario: T-06 the checklist covers each manual step

- **WHEN** the checklist is compared with the steps in docs/06-INFRASTRUCTURE.md §7 and the production services in §2
- **THEN** it covers the Google OAuth consent screen, the development and production OAuth clients, the Neon database, the Vercel project, each variable in §7 with where its value comes from, the Resend sending domain, and the check after a deployment
- Verified in review of the pull request, and by the documentation link check.
