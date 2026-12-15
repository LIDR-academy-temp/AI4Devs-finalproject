## MODIFIED Requirements

### Requirement: The sheet works in both languages and is accessible

All text in the sheet SHALL come from the translation files in the user's language (FR-37), and the sheet SHALL meet WCAG 2.1 AA from 360 px wide, with every field labeled, Service as a group of two options, and 48 px touch targets (docs/02-UX-DESIGN.md §2.8).

#### Scenario: T-16 the sheet has no accessibility violations

- **WHEN** the sheet, with addresses and with none, is checked in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations, and the texts are those of the chosen language
- Verified by a browser test.

#### Scenario: T-17 the sheet's field errors have no accessibility violations

- **GIVEN** a buyer in the sheet who tapped **Done** with no service and a date later than today (AC-70, AC-71)
- **WHEN** the sheet shows its field errors, in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

#### Scenario: T-17 the sheet after a refused shipment has no accessibility violations

- **GIVEN** a buyer in the sheet whose item changed status while it was open
- **WHEN** **Done** is refused and the sheet says the item changed, in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.
