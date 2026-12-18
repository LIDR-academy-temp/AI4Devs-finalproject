# recipients Specification

## Purpose
The people a group buys for, with their free-form details and notes. It covers who may create, list, read, and edit them through the API, and the field limits (US-09, FR-09, FR-10, BR-12, BR-32).

## Requirements

### Requirement: Members create recipients

`POST /groups/{groupId}/recipients` SHALL create a recipient in the group from a name, optional notes, and an optional list of details, each a name and a value, kept in the order sent (FR-09, FR-10). It SHALL answer `201` with the recipient.

#### Scenario: FR-09 a member creates a recipient with a name only

- **GIVEN** a member of a group
- **WHEN** they create a recipient with only a name
- **THEN** the response is 201 with the recipient, which has no notes and no details

#### Scenario: FR-10 a member creates a recipient with details and notes

- **GIVEN** a member of a group
- **WHEN** they create a recipient with notes and the details "Shoe: 4" and "Shirt: M"
- **THEN** the response is 201, and reading the recipient returns the notes and both details in the order sent

### Requirement: Members list the group's recipients

`GET /groups/{groupId}/recipients` SHALL return the group's recipients, each with their notes and details, sorted by name (FR-09). Recipients of other groups SHALL NOT be included.

#### Scenario: FR-09 a member lists the seed group's recipients

- **GIVEN** the seed member Ana
- **WHEN** they list the García Group's recipients
- **THEN** the response has Anthony, Grandma, and Mom in name order, with Anthony's details "Shoe: 4" and "Shirt: M" in order

### Requirement: Members read and edit a recipient

`GET /recipients/{recipientId}` SHALL return one recipient with their notes and details. `PATCH /recipients/{recipientId}` SHALL change the name, the notes, or the details, and return the recipient. Details sent in an edit SHALL replace all the recipient's details, in the order sent (FR-09, FR-10).

#### Scenario: AC-35 a member adds a detail to Anthony

- **GIVEN** the seed member Ana, and Anthony with two details (docs/01-PRD.md §17.3, AC-35)
- **WHEN** they edit Anthony with his two details and "Hair dye: brown 5.3" after them
- **THEN** the response is 200, and reading Anthony and his items returns the three details in that order

#### Scenario: FR-10 an edit removes a detail and clears the notes

- **GIVEN** a recipient with two details and notes
- **WHEN** a member edits them with only the second detail and empty notes
- **THEN** the recipient has only that detail and no notes

#### Scenario: FR-10 two simultaneous edits leave one whole list of details

- **GIVEN** a recipient with three details
- **WHEN** two members save different lists of details for them at the same time
- **THEN** both responses are 200, and the recipient has exactly one of the two lists, never a mix

#### Scenario: FR-09 an edit without details keeps them

- **GIVEN** a recipient with details
- **WHEN** a member edits only their name
- **THEN** the name changes and the details are unchanged

### Requirement: Recipient fields are validated against BR-32

The recipient's name SHALL be 1 to 100 characters and the notes up to 1,000 characters. A recipient SHALL have at most 20 details, each with a name of 1 to 40 characters and a value of 1 to 150 characters (BR-32, Data model §2). Text SHALL be trimmed first. A request breaking a limit SHALL get `422 VALIDATION_FAILED` naming each failing field, and nothing SHALL be saved (FR-39).

#### Scenario: AC-36 a 21st detail is refused

- **GIVEN** a recipient with 20 details (docs/01-PRD.md §17.3, AC-36)
- **WHEN** a member edits them with those 20 details and one more
- **THEN** the response is 422 `VALIDATION_FAILED` naming the details, and the recipient still has the 20 details

#### Scenario: BR-32 an empty name is refused

- **WHEN** a member creates a recipient with a name of only spaces
- **THEN** the response is 422 `VALIDATION_FAILED` naming the name, and no recipient is created

#### Scenario: BR-32 a detail outside its limits is refused

- **WHEN** a member saves a detail with an empty value, and another with a 41-character name
- **THEN** each response is 422 `VALIDATION_FAILED` naming that detail's field, and nothing is saved

#### Scenario: BR-32 notes over 1,000 characters are refused

- **WHEN** a member saves a recipient with 1,001 characters of notes
- **THEN** the response is 422 `VALIDATION_FAILED` naming the notes

### Requirement: Only members browse and manage recipients

All four recipient endpoints SHALL answer a buyer of the group with `403 FORBIDDEN`, and SHALL leave recipients unchanged (BR-12). The 403 response SHALL contain no recipient data. Buyers SHALL see recipient details only inside items (FR-22).

#### Scenario: AC-37 a buyer can't view or edit the group's recipients

- **GIVEN** the seed buyer Juan, and the García Group's recipient Anthony (docs/01-PRD.md §17.3, AC-37)
- **WHEN** they list the group's recipients, create one, read Anthony, and edit Anthony
- **THEN** each response is 403 `FORBIDDEN` with no recipient's name, notes, or details, Anthony is unchanged, and no recipient is created; Anthony's details are returned to Juan in Anthony's items

### Requirement: Recipients outside the user's groups are not available

A request for a recipient, or for the recipients of a group, where the user has no active membership, SHALL get the same `404 NOT_AVAILABLE` as for one that doesn't exist (BR-13).

#### Scenario: BR-13 a recipient of another group is not available

- **GIVEN** a member of one seed group, and a recipient of the other seed group
- **WHEN** they read and edit that recipient, and list and create recipients in the other group
- **THEN** each response is 404 `NOT_AVAILABLE`, identical to the response for a recipient or group that doesn't exist
