## MODIFIED Requirements

### Requirement: Group loads, fails, and is accessible like every screen

Group SHALL show skeletons while it loads and the shared error state if loading fails (docs/02-UX-DESIGN.md §2.7). It SHALL be in the user's language, with all its text from the translation files, and pass the automated accessibility checks (docs/02-UX-DESIGN.md §2.8).

#### Scenario: T-08 Group has no accessibility violations

- **WHEN** Group is checked in Spanish and in English on a phone-size screen, with the invite sheet open, a link created, and the toast shown
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

#### Scenario: T-17 the invite sheet after a failed save has no accessibility violations

- **GIVEN** a member in the invite sheet whose **Create link** got no answer
- **WHEN** the sheet shows that the link couldn't be saved, in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

#### Scenario: T-17 a pending invitation after a failed cancel has no accessibility violations

- **GIVEN** a member who tapped Cancel invitation and got no answer
- **WHEN** the invitation shows that the change couldn't be saved, in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

### Requirement: The delivery addresses section is accessible and in the user's language

The delivery addresses section, the address form, and the delete confirmation SHALL be in the user's language, with all their text from the translation files, and pass the automated accessibility checks (docs/02-UX-DESIGN.md §2.8). While Group loads, the section SHALL show skeletons.

#### Scenario: T-15 the delivery addresses have no accessibility violations

- **WHEN** Group is checked in Spanish and in English on a phone-size screen, with the addresses shown, the address form open with its fields pointed out, the delete confirmation open, and the toast shown
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

#### Scenario: T-17 the address form after a failed save has no accessibility violations

- **GIVEN** a member in the address form whose **Save** got no answer
- **WHEN** the form shows that the address couldn't be saved, in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

#### Scenario: T-17 an address after a failed delete has no accessibility violations

- **GIVEN** a member who confirmed deleting an address and got no answer
- **WHEN** the address card shows that the change couldn't be saved, in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.
