# Spec Delta

## ADDED Requirements

### Requirement: One item includes its recipient's details

`GET /items/{itemId}` SHALL return the item's recipient with their name, notes, and details in order, to members and buyers of the item's group (FR-22, BR-12). An item with no recipient SHALL have none. Item collections, To buy, My purchases, and responses to item changes SHALL return only the recipient's ID and name.

#### Scenario: FR-22 a buyer reads an item with its recipient's details

- **GIVEN** the seed buyer Juan, and a García Group item for Anthony
- **WHEN** they request the item
- **THEN** the response has Anthony's notes and his details "Shoe: 4" and "Shirt: M" in order

#### Scenario: BR-12 item collections carry no recipient details

- **GIVEN** the seed buyer Juan
- **WHEN** they request a García Group list's items and To buy
- **THEN** each item's recipient has only an ID and a name

#### Scenario: FR-22 an item with no recipient

- **GIVEN** the seed item with no recipient
- **WHEN** a member requests it
- **THEN** its recipient is null
