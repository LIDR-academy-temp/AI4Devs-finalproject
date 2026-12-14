## ADDED Requirements

### Requirement: One item includes its timeline

`GET /items/{itemId}` SHALL return the item's timeline to members and buyers of its group (FR-32, BR-12): one entry per status history row, oldest first, each with the status before (none for the creation), the status after, whether it was an undo, the author's ID and name, and the time (BR-26). A deleted author SHALL be named as a former user. Item collections, To buy, My purchases, and responses to item changes SHALL NOT include the timeline.

#### Scenario: BR-26 an item's timeline lists its creation and status changes in order

- **GIVEN** an item a member created, which a buyer then reserved and marked as purchased
- **WHEN** a member of the group requests the item
- **THEN** its timeline has three entries, oldest first: the creation, from no status to pending, by the member; pending to reserved by the buyer; and reserved to purchased by the buyer; each with its time, and none marked as an undo
- Verified by an integration test.

#### Scenario: FR-32 a buyer reads the timeline

- **GIVEN** the seed buyer Juan, and the seed item purchased by Juan
- **WHEN** he requests the item
- **THEN** its timeline matches the item's status history, with Juan as the author of each status change
- Verified by an integration test.

#### Scenario: BR-26 an entry by a deleted user names a former user

- **GIVEN** an item whose status history has an entry by a user whose account was deleted
- **WHEN** a member requests the item
- **THEN** that entry's author is named as a former user, in the member's language
- Verified by an integration test.

#### Scenario: FR-32 item collections carry no timeline

- **WHEN** a member requests a list's items, and a buyer requests To buy and My purchases
- **THEN** no item in those responses has a timeline
- Verified by an integration test.

### Requirement: Item responses include why the buyer couldn't buy the item

Every item response SHALL include the item's unavailable note: the note the buyer wrote with Couldn't buy it while the item is unavailable, and none in any other status (FR-26, BR-25).

#### Scenario: FR-26 the unavailable item carries its note

- **GIVEN** the seed's unavailable item, and a pending item
- **WHEN** a member requests the list's items and each item
- **THEN** the unavailable item has its note in both responses, and the pending item has none
- Verified by an integration test.

#### Scenario: BR-19 editing an unavailable item clears its note

- **GIVEN** an unavailable item with a note
- **WHEN** a member edits it
- **THEN** the item is pending, and has no unavailable note and no buyer
- Verified by an integration test.

## MODIFIED Requirements

### Requirement: Members edit items only in the statuses BR-19 allows

Members SHALL be able to edit an item while it is pending, reserved, or unavailable (BR-19). Editing a reserved item SHALL keep its reservation and mark it as updated for its buyer. Editing an unavailable item SHALL return it to pending and clear its buyer, recording the change; an edit of an unavailable item that sends only the version SHALL do the same, since saving is the member's decision to try again. An edit that sends only the version for an item in any other status SHALL be refused with `422 VALIDATION_FAILED`, before its version is compared. Editing a purchased or shipped item SHALL be refused with `409 ITEM_CHANGED`.

#### Scenario: AC-50 a member edits an unavailable item

- **GIVEN** the seed's unavailable item (docs/01-PRD.md §17.4, AC-50)
- **WHEN** a member edits it
- **THEN** it returns to `pending` with no buyer, and its status history records the change from `unavailable` to `pending` by that member

#### Scenario: AC-50 a member saves an unavailable item with no changes

- **GIVEN** an unavailable item with a note (docs/01-PRD.md §17.4, AC-50)
- **WHEN** a member sends an edit with only the version they loaded
- **THEN** it returns to `pending` with no buyer and no unavailable note, its other fields are unchanged, its version rose by one, and its status history records the change from `unavailable` to `pending` by that member
- Verified by an integration test.

#### Scenario: BR-19 an edit with only the version is refused for other statuses

- **GIVEN** a pending item, an item reserved by Juan, and an item purchased by Juan
- **WHEN** a member sends an edit with only the version for each, and one with only an older version for the pending item
- **THEN** every response is 422 `VALIDATION_FAILED`, and the items are unchanged
- Verified by an integration test.

#### Scenario: BR-19 editing a reserved item keeps the reservation

- **GIVEN** the seed's item reserved by Juan
- **WHEN** a member edits its notes
- **THEN** it stays reserved by Juan and is marked as updated after the reservation

#### Scenario: BR-19 a purchased or shipped item can't be edited

- **WHEN** a member edits a purchased item, and a shipped item
- **THEN** both responses are 409 `ITEM_CHANGED`, and the items are unchanged
