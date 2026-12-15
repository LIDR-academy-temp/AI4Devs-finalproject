## MODIFIED Requirements

### Requirement: To buy works in both languages and is accessible

All text on To buy SHALL come from the translation files in the user's language (FR-37), and the screen SHALL meet WCAG 2.1 AA from 360 px wide, with section headings for the people and buttons named after their item (docs/02-UX-DESIGN.md §2.8).

#### Scenario: T-12 To buy has no accessibility violations

- **WHEN** To buy with items, with a filter chosen, and empty is checked in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations, and the texts are those of the chosen language
- Verified by a browser test.

#### Scenario: T-17 To buy after a failed reservation has no accessibility violations

- **GIVEN** a buyer on To buy whose **I'll buy it** got no answer
- **WHEN** the screen shows that the change couldn't be saved, in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.
