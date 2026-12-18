# core-cycle Specification

## Purpose
TBD - created by archiving change t-17-e2e-core-cycle. Update Purpose after archive.

## Requirements

### Requirement: The core cycle works end to end in the app

A new member and a new buyer SHALL be able to go through flows A, B, C, E, and F using only the app's screens, and the member SHALL see each status change the buyer makes (docs/02-UX-DESIGN.md §1, docs/01-PRD.md §8.1). The cycle SHALL work in Spanish and in English, in Chromium and in WebKit on phone-size screens (docs/07-SECURITY-AND-TESTING.md §2.1).

#### Scenario: T-17 the core cycle works end to end

- **GIVEN** a freshly seeded app, in Spanish, then in English, on the Chromium phone screen and on the WebKit iPhone screen
- **WHEN** a new user signs up on Welcome and completes One last step
- **THEN** they land on Lists with their group's first list (flow A, FR-05)
- **WHEN** they add an item by typing its name in the quick field, and add a delivery address in Group
- **THEN** the item is in the list as pending (flow B), and the address is the group's default (FR-27)
- **WHEN** they invite a buyer in Group and create the link
- **THEN** the link is shown, ready to share (flow C)
- **WHEN** a second new user opens the link in their own browser session, signs up, completes One last step, and accepts
- **THEN** they land on To buy as a buyer of the group, and the item is there (flow C, FR-05)
- **WHEN** the buyer reserves the item
- **THEN** the member sees it as reserved by the buyer
- **WHEN** the buyer opens the item and marks it as purchased
- **THEN** the member sees it as purchased
- **WHEN** the buyer selects it in My purchases and ships it, with the default address preselected and a date, agency, and service
- **THEN** the item leaves the buyer's My purchases, and the item's page shows it as shipped with its date, agency, service, and address, to the buyer and to the member (flow F, FR-30)
- Verified by a browser test, which also checks that every screen it passes through is in the chosen language.
