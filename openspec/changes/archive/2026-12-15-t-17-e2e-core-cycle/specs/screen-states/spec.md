## ADDED Requirements

### Requirement: Every loading state passes the accessibility checks

Each loading state in the shell SHALL pass the automated WCAG 2.1 AA checks in Spanish and in English (docs/02-UX-DESIGN.md §2.7, §2.8; docs/07-SECURITY-AND-TESTING.md §2.1): the shell's own, used by screens without one, and those of Lists, the item page, Group, People, the person page, To buy, and My purchases.

#### Scenario: T-17 every loading state has no accessibility violations

- **GIVEN** a user whose next screen's data is slow to arrive
- **WHEN** each loading state is on screen, in Spanish and in English, on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test. Lists, the item page, and People are checked by `T-19 the "not available" and loading states have no accessibility violations`; T-17 adds the shell's own loading state, through Profile, and those of Group, the person page, To buy, and My purchases.

### Requirement: The error screens pass the accessibility checks

The error screens, in the shell and outside it, SHALL pass the WCAG 2.1 AA checks that the browser tests run, in Spanish and in English (docs/02-UX-DESIGN.md §2.7, §2.8; docs/07-SECURITY-AND-TESTING.md §2.1).

#### Scenario: T-17 the error screens have no accessibility violations

- **GIVEN** a local run where a screen in the shell, and a screen outside it, are made to fail
- **WHEN** each error screen is checked with the axe WCAG 2.1 AA rules, in Spanish and in English on a phone-size screen
- **THEN** the checks report no violations
- Verified by a documented manual check, recorded in the pull request: the screens are made to fail on a local run, checked, then restored. The browser tests have no way to make a screen fail without adding code that exists only for tests.
