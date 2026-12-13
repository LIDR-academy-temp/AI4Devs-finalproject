# Spec Delta

## ADDED Requirements

### Requirement: Google sign-in locally with a development OAuth client

With a development OAuth client's credentials in `.env`, created by following the setup checklist, Welcome SHALL offer Google sign-in on localhost, and it SHALL complete against real Google (FR-01, docs/06-INFRASTRUCTURE.md §2). Without them, Welcome SHALL NOT offer it.

#### Scenario: T-06 a new Google user signs in locally

- **GIVEN** `.env` has a development OAuth client's ID and secret, and the developer's Google account is a test user of its consent screen
- **WHEN** the developer runs `npm run dev`, chooses Google sign-in on Welcome, and accepts Google's consent screen with an account that has never used the local app
- **THEN** they return to `http://localhost:3000` signed in, and land on One last step
- Verified by a documented manual check, before production is set up.

#### Scenario: T-06 a returning Google user signs in locally

- **GIVEN** the developer completed One last step with Google locally and then signed out
- **WHEN** they sign in with the same Google account
- **THEN** they are signed in as the same user and skip One last step
- Verified by a documented manual check, before production is set up.

#### Scenario: T-06 Welcome offers Google sign-in only with both credentials

- **GIVEN** `.env` is missing the OAuth client's ID or its secret
- **WHEN** Welcome loads
- **THEN** it doesn't offer Google sign-in
- Verified by a unit test.
