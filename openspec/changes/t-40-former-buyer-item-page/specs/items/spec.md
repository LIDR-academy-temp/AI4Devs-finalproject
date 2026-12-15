## MODIFIED Requirements

### Requirement: Content outside the user's groups, deleted, or archived is not available

Requests for an item or list in a group the user has no active membership in, an item that doesn't exist or was deleted, and an item or list in an archived list SHALL get the same `404 NOT_AVAILABLE` (BR-13). The one exception is BR-11's: a user whose membership in the group ended SHALL still read, with `GET /items/{itemId}`, an item they purchased there and haven't shipped, in a list that isn't archived, and get the same response an active buyer gets. Any other item of that group, and the same item once shipped, SHALL get the `404 NOT_AVAILABLE` of an item that doesn't exist, and every other item request SHALL stay refused for them.

#### Scenario: AC-25 a buyer of one group opens an item from another group

- **GIVEN** a buyer of one seed group, and an item of the other seed group (docs/01-PRD.md §17.2, AC-25)
- **WHEN** they request that item
- **THEN** the response is 404 `NOT_AVAILABLE`, identical to the response for an item that doesn't exist

#### Scenario: AC-26 a request for another group's list items or items is rejected

- **GIVEN** a user in two groups, and a third group they don't belong to with a list and an item (docs/01-PRD.md §17.2, AC-26)
- **WHEN** they request that list's items and that item
- **THEN** both responses are 404 `NOT_AVAILABLE`, identical to the responses for a list and an item that don't exist

#### Scenario: AC-27 a deleted item isn't available

- **GIVEN** an item that a member of the group deleted (docs/01-PRD.md §17.2, AC-27)
- **WHEN** a member of the group requests it
- **THEN** the response is 404 `NOT_AVAILABLE`

#### Scenario: BR-13 an archived list and its items aren't available

- **GIVEN** the seed's archived list, with an item in it
- **WHEN** a member of the group requests the list's items, the item, or creates an item in the list
- **THEN** each response is 404 `NOT_AVAILABLE`

#### Scenario: T-40 a former buyer reads the item they purchased

- **GIVEN** a buyer who purchased an item for a recipient with details and notes, whose membership in the group then ended (docs/08-WORK-TICKETS.md, T-40)
- **WHEN** they request that item
- **THEN** the response is `200` with the same item an active buyer of the group gets: its notes, the recipient's details and notes (FR-22), and its timeline
- Verified by an integration test.

#### Scenario: T-40 a former buyer can't read any other item of the group

- **GIVEN** the seed former buyer Pedro, a pending item and the item Juan purchased in the García Group, and an item ID that doesn't exist
- **WHEN** Pedro requests each of them
- **THEN** each response is 404 `NOT_AVAILABLE`, with identical bodies (BR-13)
- Verified by an integration test.

#### Scenario: T-40 the item is no longer available to the former buyer once shipped

- **GIVEN** a group of its own with a list and an item purchased by a buyer whose membership then ended, who reads that item
- **WHEN** they mark it as shipped and request it again
- **THEN** the second response is 404 `NOT_AVAILABLE`, identical to the response for an item that doesn't exist (BR-11, BR-13)
- Verified by an integration test.

#### Scenario: T-40 a former buyer changes nothing else on the item

- **GIVEN** the seed former buyer Pedro, and the item he purchased in the García Group
- **WHEN** he edits it, deletes it, reserves it, releases it, marks it as purchased, or says he couldn't buy it
- **THEN** each response is 404 `NOT_AVAILABLE`, and the item is unchanged
- Verified by an integration test.
