## MODIFIED Requirements

### Requirement: The Invitation screen works in both languages and is accessible

The Invitation screen SHALL be in the person's language, with all its text from the translation files, and SHALL pass the automated accessibility checks in each of its states (docs/02-UX-DESIGN.md §2.8).

#### Scenario: T-08 the Invitation screen has no accessibility violations

- **WHEN** the screen is checked in Spanish and in English on a phone-size screen, signed out, ready to accept, already in the group, and no longer valid
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

#### Scenario: T-17 the Invitation screen after a failed accept has no accessibility violations

- **GIVEN** a signed-in person on an invitation whose **Accept** got no answer
- **WHEN** the screen shows that the change couldn't be saved, in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.
