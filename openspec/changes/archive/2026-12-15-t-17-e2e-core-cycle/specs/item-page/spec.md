## MODIFIED Requirements

### Requirement: The item page works in both languages and is accessible

All text on the item page SHALL come from the translation files in the user's language (FR-37), status labels and timeline entries included, and the page SHALL meet WCAG 2.1 AA, including keyboard use of the item's menu, the delete confirmation, and the I bought it and Couldn't buy it sheets (docs/02-UX-DESIGN.md §2.8).

#### Scenario: AC-99 the item page in English

- **GIVEN** a user whose language is English
- **WHEN** they open a pending item
- **THEN** the status, labels, and actions are the English texts
- Verified by a browser test.

#### Scenario: T-10 the item page has no accessibility violations

- **WHEN** a pending item, an unavailable item, the open item menu, and the delete confirmation are checked in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

#### Scenario: T-14 the Couldn't buy it sheet and the timeline have no accessibility violations

- **WHEN** the Couldn't buy it sheet, with the required-note message showing, and a purchased item with a buyer note and its timeline are checked in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

#### Scenario: T-17 the item page after a failed release has no accessibility violations

- **GIVEN** the buyer of a reserved item whose **Release** got no answer
- **WHEN** the page shows that the change couldn't be saved, in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

#### Scenario: T-17 the I bought it sheet after a failed save has no accessibility violations

- **GIVEN** the buyer of a reserved item in the I bought it sheet whose save got no answer
- **WHEN** the sheet shows that the change couldn't be saved, keeping the note, in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

#### Scenario: T-17 the Couldn't buy it sheet after a failed save has no accessibility violations

- **GIVEN** the buyer of a reserved item in the Couldn't buy it sheet whose save got no answer
- **WHEN** the sheet shows that the change couldn't be saved, in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.
