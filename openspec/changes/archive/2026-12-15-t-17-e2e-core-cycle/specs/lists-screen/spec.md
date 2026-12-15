## MODIFIED Requirements

### Requirement: Lists works in both languages and is accessible

All text on Lists SHALL come from the translation files in the user's language (FR-37), and Lists SHALL meet WCAG 2.1 AA, including 48 px touch targets, labeled fields, and keyboard use of the list menu and filters (docs/02-UX-DESIGN.md §2.8).

#### Scenario: AC-99 Lists in English

- **GIVEN** a user whose language is English
- **WHEN** they open Lists
- **THEN** the list menu, quick field, filters, status labels, and + Add are the English texts
- Verified by a browser test.

#### Scenario: T-10 Lists has no accessibility violations

- **WHEN** Lists with items, with the shipped section open, and with the New list dialog open are checked in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

#### Scenario: T-17 the New list sheet after a failed save has no accessibility violations

- **GIVEN** a member in the New list sheet whose save got no answer
- **WHEN** the sheet shows that the list couldn't be saved, in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.
