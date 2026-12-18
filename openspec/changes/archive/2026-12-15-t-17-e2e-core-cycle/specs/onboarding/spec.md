## MODIFIED Requirements

### Requirement: Welcome lets a person choose a language and sign in

Welcome SHALL show the product name, a language selector, and Continue with Google (docs/02-UX-DESIGN.md §2.3, screen 1). Its language SHALL follow the browser, Spanish when the browser prefers neither, and changing the selector SHALL switch the screen right away and be remembered until onboarding (docs/02-UX-DESIGN.md §2.8).

#### Scenario: FR-37 Welcome follows the browser's language

- **GIVEN** a browser that prefers English
- **WHEN** a signed-out person opens the app
- **THEN** Welcome is in English, with its text from the English message file, and the document language is English
- Verified by a browser test.

#### Scenario: FR-37 choosing a language on Welcome switches the screen

- **GIVEN** Welcome in English
- **WHEN** the person chooses Spanish
- **THEN** the screen switches to Spanish without signing in

#### Scenario: AC-99 Welcome in English

- **GIVEN** a person who chose English on Welcome, in a browser that prefers Spanish
- **WHEN** they open Welcome
- **THEN** all its text is in English, from the English message file, and the document language is English
- Verified by a browser test.

#### Scenario: T-04 Welcome has no accessibility violations

- **WHEN** Welcome is checked in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

#### Scenario: T-17 Welcome after a failed sign-in has no accessibility violations

- **GIVEN** a person whose sign-in failed and who came back to Welcome
- **WHEN** Welcome shows that the sign-in didn't work, in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.
