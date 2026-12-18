# to-buy-screen Specification

## Purpose
The To buy screen, where a user who buys finds the pending items of all their groups, grouped by the person they are for, filters them by group and list, and reserves one in a tap (US-14, US-15, FR-21, FR-24).

## Requirements

### Requirement: To buy shows the pending items grouped by person

To buy SHALL show the pending items of every group where the user's membership is active, as a member or a buyer (FR-21, docs/02-UX-DESIGN.md §2.2), in one section per person, sorted by name in the user's language, with the items that have no recipient in a last "No person" section (docs/02-UX-DESIGN.md §2.4). Each card SHALL show the item's name, its quantity, and its list and group, and open the item's page. Only users with the To buy tab SHALL reach the screen (FR-08, BR-13).

#### Scenario: AC-58 a buyer's pending items grouped by person

- **GIVEN** the seed user Luis, a buyer in García Group with pending items for Anthony and one with no recipient, and a member of Pérez Group with a pending item (docs/01-PRD.md §17.5, AC-58)
- **WHEN** he opens To buy
- **THEN** he sees Anthony's items in Anthony's section, the item with no recipient under "No person", after the people, and each card names its list and group
- Verified by a browser test.

#### Scenario: FR-08 a user without the To buy tab

- **GIVEN** a member who isn't a buyer in any group
- **WHEN** they open the To buy address
- **THEN** they see the "not available" state
- Verified by a browser test.

### Requirement: To buy filters by group and by list

To buy SHALL offer a group filter when its items come from two or more groups, and a list filter with the lists of the items that match the group filter, each with an "All" choice; both SHALL apply together (FR-21). Changing the group SHALL reset the list to "All". The filters SHALL be toggle buttons that say which one is chosen, usable with the keyboard (docs/02-UX-DESIGN.md §2.8).

#### Scenario: AC-58 a buyer filters To buy by group and by list

- **GIVEN** the seed user Luis on To buy (docs/01-PRD.md §17.5, AC-58)
- **WHEN** he chooses Pérez Group, then García Group and its Medicine list
- **THEN** he first sees only Pérez Group's pending item, then only the Medicine list's pending items, still grouped by person
- Verified by a browser test.

#### Scenario: FR-21 one group shows no group filter

- **GIVEN** the seed buyer Juan, whose pending items are all in García Group
- **WHEN** he opens To buy
- **THEN** there is no group filter, and the list filter offers García Group's lists with pending items
- Verified by a browser test.

### Requirement: I'll buy it on a card reserves the item

Each card SHALL have **I'll buy it**, which reserves the item for the user (FR-24, BR-23). After the reservation, the screen SHALL refresh, the item SHALL no longer be listed, and a short status message, announced to screen readers, SHALL name the item and link to My purchases (docs/02-UX-DESIGN.md §2.4). When the reservation is refused because someone else reserved the item, the screen SHALL show the reservation-conflict message and refresh; when the item changed or no longer exists, it SHALL show the item-changed message and refresh; when the request never got an answer, it SHALL show the couldn't-save message and change nothing (BR-20, BR-23, docs/02-UX-DESIGN.md §2.7).

#### Scenario: US-15 a buyer reserves an item from To buy

- **GIVEN** a buyer on To buy with a pending item
- **WHEN** they tap I'll buy it on its card
- **THEN** the item leaves To buy, the status message names it with a link to My purchases, and My purchases lists it as reserved
- Verified by a browser test.

#### Scenario: AC-68 a buyer taps I'll buy it on an item a member has since deleted

- **GIVEN** a buyer on To buy, and one of its items deleted by a member after the screen loaded (docs/01-PRD.md §17.5, AC-68)
- **WHEN** they tap I'll buy it on that item
- **THEN** they see the item-changed message, and the screen refreshes without the item
- Verified by a browser test, with the item deleted in the test database.

#### Scenario: BR-23 a buyer taps I'll buy it on an item someone else has since reserved

- **GIVEN** a buyer on To buy, and one of its items reserved by another user after the screen loaded
- **WHEN** they tap I'll buy it on that item
- **THEN** they see the reservation-conflict message, and the screen refreshes without the item
- Verified by a browser test, with the reservation written to the test database.

### Requirement: To buy has loading, empty, and error states

While To buy loads, it SHALL show skeletons in place of the cards. With no pending items, it SHALL show the To buy empty state; when filters match no item, it SHALL say no items match them. A failure to load SHALL show the shell's error state with a way to try again (docs/02-UX-DESIGN.md §2.7).

#### Scenario: T-12 a buyer with nothing to buy

- **GIVEN** a buyer whose groups have no pending items
- **WHEN** they open To buy
- **THEN** they see the To buy empty state and no filters
- Verified by a browser test.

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
