# Spec Delta

## MODIFIED Requirements

### Requirement: The form has the item's fields on one screen

The item form SHALL show, on one screen with no "More options", a link (optional), the name (required), who it is for (optional), the list, the quantity (1 by default), and the notes with their help text (FR-13, docs/02-UX-DESIGN.md §2.4). Only members SHALL reach the form (BR-12).

#### Scenario: T-10 a member adds an item with every field

- **GIVEN** a member on the form for their list
- **WHEN** they enter a link, a name, a quantity of 2, and notes, and save
- **THEN** they are back on that list, and the item shows its name and quantity as `Pending`; its page shows the notes and Open in store
- Verified by a browser test.

#### Scenario: BR-13 a buyer opens the add form

- **GIVEN** the seed user who is only a buyer
- **WHEN** they open the add form's address
- **THEN** they see the "not available" state
- Verified by a browser test.

## ADDED Requirements

### Requirement: The form chooses who the item is for

The "Who is it for?" field SHALL offer "No person" and each of the group's people, sorted by name (FR-13). Adding an item SHALL start with "No person". Editing SHALL start with the item's recipient, and SHALL send the recipient only when the member changed it (BR-20).

#### Scenario: FR-13 a member adds an item for a person

- **GIVEN** a member whose group has a person named Anthony
- **WHEN** they add an item, choose Anthony as who it is for, and save
- **THEN** the item shows Anthony on Lists and on its page
- Verified by a browser test.

#### Scenario: FR-13 a member changes and clears an item's recipient

- **GIVEN** a member editing an item for Anthony, in a group that also has Grandma
- **WHEN** they choose Grandma and save, then edit again, choose "No person", and save
- **THEN** the item is first for Grandma, then for no one
- Verified by a browser test.
