# Spec Delta

## ADDED Requirements

### Requirement: The item page shows the recipient's details after the notes

When an item has a recipient with details or notes, the item page SHALL show a section titled with the recipient's name. The section SHALL list each detail as its name and value, in order, then the recipient's notes. It SHALL come after the item's notes (FR-15, FR-22, BR-16), for members and buyers. The details and notes SHALL be shown as plain text, as typed.

#### Scenario: FR-22 a member sees Anthony's details on his item

- **GIVEN** the seed member Ana, and a García Group item for Anthony with notes
- **WHEN** they open the item
- **THEN** they see the item's notes, then a section for Anthony with "Shoe: 4" and "Shirt: M"
- Verified by a browser test.

#### Scenario: FR-22 a buyer sees the recipient's details inside the item

- **GIVEN** the seed buyer Juan, and a García Group item for Anthony
- **WHEN** they open the item
- **THEN** they see Anthony's details on the item page
- Verified by a browser test.

#### Scenario: FR-22 a recipient with no details or notes has no section

- **GIVEN** an item for a recipient who has no details and no notes
- **WHEN** a member opens the item
- **THEN** the page shows who the item is for, and no details section
- Verified by a browser test.
