## ADDED Requirements

### Requirement: The item's buyer says they couldn't buy it, with a required note

`POST /items/{itemId}/unavailable` SHALL mark the item's buyer's reserved item as unavailable with the note they send, within BR-32's note limit (FR-26, BR-22, BR-25). A missing note, or one that is empty after trimming, SHALL get `VALIDATION_FAILED` with the note field indicated. Any other user SHALL get `FORBIDDEN` (BR-12); an item that isn't reserved SHALL get `ITEM_CHANGED`. The item SHALL keep its buyer and buyer note.

#### Scenario: AC-63 Couldn't buy it requires a note

- **GIVEN** an item reserved by a buyer (docs/01-PRD.md §17.5, AC-63)
- **WHEN** they mark it as unavailable with no note, then with a note of only spaces, then with the note "Out of stock everywhere"
- **THEN** the first two get `VALIDATION_FAILED` with the note field indicated and the item stays reserved; the last makes it unavailable with that note, still with them as its buyer; and a member can then edit it, which returns it to pending, and delete another item made unavailable the same way
- Verified by an integration test.

#### Scenario: BR-32 a note over the limit is refused

- **GIVEN** an item reserved by a buyer
- **WHEN** they mark it as unavailable with a note longer than BR-32 allows
- **THEN** the response is `VALIDATION_FAILED` with the note field indicated, and the item stays reserved
- Verified by an integration test.

#### Scenario: BR-12 only the item's buyer says they couldn't buy it

- **GIVEN** an item reserved by Juan
- **WHEN** a member and another buyer of the group mark it as unavailable with a note
- **THEN** both get `FORBIDDEN`, and the item stays reserved by Juan with no unavailable note
- Verified by an integration test.

#### Scenario: BR-22 an item that isn't reserved can't be marked as unavailable

- **GIVEN** a pending item, an item the user purchased, and an item the user already marked as unavailable
- **WHEN** the user marks each one as unavailable with a note
- **THEN** each gets the changed-item answer, and none changes
- Verified by an integration test.

#### Scenario: BR-13 an item the user can't see can't be marked as unavailable

- **WHEN** a user marks as unavailable a deleted item, an item in an archived list, or an item of a group they don't belong to
- **THEN** each request gets "not available"
- Verified by an integration test.

#### Scenario: BR-25 the buyer note is kept

- **GIVEN** an item reserved by a buyer, with a buyer note
- **WHEN** they mark it as unavailable with a note
- **THEN** the item keeps its buyer note, and has the unavailable note
- Verified by an integration test.

## MODIFIED Requirements

### Requirement: Every status change raises the version and is recorded

Reserving and releasing SHALL clear the item's "Updated" marker (BR-19), and releasing SHALL clear its buyer note; purchasing and marking as unavailable SHALL leave the marker. Reserving, releasing, purchasing, and marking as unavailable SHALL each raise the item's version, so a member's edit or delete based on the earlier version is refused (BR-20), and SHALL each record one status history entry with the previous and new status, the user, and the time (BR-26). A refused request SHALL change nothing and record nothing.

#### Scenario: BR-26 reserving, releasing, and purchasing are recorded

- **GIVEN** a pending item
- **WHEN** a buyer reserves it, releases it, reserves it again, and marks it as purchased
- **THEN** its status history has, after its creation, pending to reserved, reserved to pending, pending to reserved, and reserved to purchased, each with the buyer as author, and its version rose by four
- Verified by an integration test.

#### Scenario: BR-26 marking an item as unavailable is recorded

- **GIVEN** an item reserved by a buyer
- **WHEN** they mark it as unavailable with a note, and a refused request follows for the same item
- **THEN** its status history has one new entry, reserved to unavailable, with the buyer as author; its version rose by one; and the refused request recorded nothing
- Verified by an integration test.

#### Scenario: BR-19 reserving and releasing clear the Updated marker

- **GIVEN** a pending item, and two items reserved by Juan, the first with a buyer note, all three marked as updated
- **WHEN** Luis reserves the pending item, and Juan releases the first of his items and marks the second as purchased
- **THEN** the item Luis reserved and the item Juan released are no longer marked as updated, the released item has no buyer note, and the purchased item is still marked
- Verified by an integration test.

#### Scenario: BR-20 a member's edit from before a reservation is refused

- **GIVEN** a member who loaded a pending item, which a buyer then reserves
- **WHEN** the member saves an edit with the version they loaded
- **THEN** the edit gets the changed-item answer
- Verified by an integration test.

#### Scenario: BR-20 a member's edit from before Couldn't buy it is refused

- **GIVEN** a member who loaded a reserved item, which its buyer then marks as unavailable
- **WHEN** the member saves an edit with the version they loaded
- **THEN** the edit gets the changed-item answer, and the item stays unavailable
- Verified by an integration test.
