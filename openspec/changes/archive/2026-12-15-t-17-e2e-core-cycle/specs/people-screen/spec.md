## MODIFIED Requirements

### Requirement: People and the person page load and work in both languages

While People or the person page loads, the shell SHALL stay visible and the content SHALL show skeletons (docs/02-UX-DESIGN.md §2.7). All text SHALL come from the translation files in Spanish and English. Each field SHALL have a visible label, and the row delete buttons SHALL name the detail they delete.

#### Scenario: T-13 the person page in Spanish

- **GIVEN** a member whose language is Spanish
- **WHEN** they open the new person form
- **THEN** its title, labels, suggested rows, and buttons are in Spanish
- Verified by a browser test.

#### Scenario: T-13 People and the person page have no accessibility violations

- **WHEN** People, empty and with people, and the person page, empty, with field errors, and at 20 details, are checked in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

#### Scenario: T-17 the person page after a failed save has no accessibility violations

- **GIVEN** a member on the new person form whose save got no answer
- **WHEN** the form shows that the person couldn't be saved, in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.
