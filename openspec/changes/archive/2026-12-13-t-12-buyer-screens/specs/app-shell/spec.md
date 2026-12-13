## RENAMED Requirements

- FROM: `### Requirement: Tab screens not built yet show a placeholder`
- TO: `### Requirement: Tab screens open only for users with the tab`

## MODIFIED Requirements

### Requirement: Tab screens open only for users with the tab

Every tab has its screen at its address, inside the shell; with To buy and My purchases (T-12), no tab shows a placeholder any more. A user who opens the address of a tab they don't have SHALL see the "not available" state (BR-13).

#### Scenario: BR-13 a member who doesn't buy opens To buy

- **GIVEN** a new user who has completed onboarding
- **WHEN** they open the To buy address directly
- **THEN** they see the "not available" state, with the header and their navigation
- Verified by a browser test.

#### Scenario: BR-13 a user who is only a buyer opens Lists

- **GIVEN** the seed user who is only a buyer
- **WHEN** they open the Lists address directly
- **THEN** they see the "not available" state
- Verified by a browser test.

#### Scenario: BR-13 a user who is only a buyer opens Group

- **GIVEN** the seed user who is only a buyer
- **WHEN** they open the Group address directly
- **THEN** they see the "not available" state, and nothing about the group's people
- Verified by a browser test.

### Requirement: The shell works in both languages and is accessible

All text in the header and navigation, including accessible names, SHALL come from the translation files in the page's language (FR-37). The shell SHALL meet WCAG 2.1 AA: visible focus, keyboard use of every control, touch targets of at least 48 px, and labeled navigation (docs/02-UX-DESIGN.md §2.8).

#### Scenario: AC-99 the shell in English

- **GIVEN** a user whose language is English
- **WHEN** they open Lists
- **THEN** the header, the tab names, the accessible names, and the page title are the English texts, and the document language is English
- Verified by a browser test.

#### Scenario: FR-37 the shell in Spanish

- **GIVEN** a user whose language is Spanish
- **WHEN** they open Lists
- **THEN** the header and the tab names are the Spanish texts, and the document language is Spanish
- Verified by a browser test.

#### Scenario: T-05 the shell has no accessibility violations

- **WHEN** Lists, People, and the open group selector are checked in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

#### Scenario: T-05 the shell can be used with the keyboard

- **GIVEN** a member of two groups on Lists
- **WHEN** they move through the header and navigation with the keyboard
- **THEN** each control shows a focus ring, and the group selector opens, moves between groups, and selects one with the keyboard
- Verified by a browser test.
