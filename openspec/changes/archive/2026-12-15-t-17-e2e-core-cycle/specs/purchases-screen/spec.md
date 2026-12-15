## MODIFIED Requirements

### Requirement: My purchases works in both languages and is accessible

All text on My purchases SHALL come from the translation files in the user's language (FR-37), and the screen SHALL meet WCAG 2.1 AA from 360 px wide, with headings for its sections (docs/02-UX-DESIGN.md §2.8).

#### Scenario: T-12 My purchases has no accessibility violations

- **WHEN** My purchases with reserved and purchased items, and empty, is checked in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations, and the texts are those of the chosen language
- Verified by a browser test.

#### Scenario: T-17 My purchases with items selected has no accessibility violations

- **GIVEN** a buyer with purchased items in My purchases
- **WHEN** they select some of them, so the section's **Ship N selected** button is enabled, in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.
