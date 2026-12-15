# shipments Specification

## Purpose
Recording that a buyer shipped one or more purchased items: who may mark items as shipped through the API, the rules each shipment follows, the copy of the delivery address it keeps, and the shipping details every item in it carries (US-19, US-21, FR-28, FR-29, FR-30, BR-28).

## Requirements

### Requirement: The buyer marks purchased items as shipped in one shipment

`POST /groups/{groupId}/shipments` SHALL record one shipment for the items in `itemIds`, with a ship date, an agency, a service (maritime or air), and a delivery address, and answer `201` with the shipment: its ID, group, buyer, ship date, agency, service, the copied address, and its item IDs (FR-29, docs/05-API.md §3). Every item SHALL change from `Purchased` to `Shipped` and carry the shipment, and each change SHALL be recorded in the item's status history with the buyer as its author, raising the item's version (BR-22, BR-26). The items SHALL change together: if any of them can't be shipped, none SHALL change and no shipment SHALL be recorded.

#### Scenario: AC-69 a purchased item is marked as shipped

- **GIVEN** the seed buyer Juan and the item he purchased in the García Group (docs/01-PRD.md §17, AC-69)
- **WHEN** he marks it as shipped on October 10 with agency "Express Cargo" and service maritime, to "Grandma's house", with the clock on October 10
- **THEN** the response is `201` with that date, agency, and service; the item is shipped and carries the shipment; and a member who requests the item gets the same date, agency, and service in its shipping details
- Verified by an integration test.

#### Scenario: AC-72 three purchased items are shipped together

- **GIVEN** a buyer with three purchased items in the same group (docs/01-PRD.md §17, AC-72)
- **WHEN** they mark all three as shipped with one set of details
- **THEN** the response lists the three item IDs; all three are shipped with the same date, agency, and service; and each item's shipping details name the other two as part of the shipment
- Verified by an integration test.

#### Scenario: BR-26 shipping is recorded in each item's timeline

- **GIVEN** a buyer with two purchased items
- **WHEN** they ship both
- **THEN** each item's timeline ends with an entry from purchased to shipped by the buyer, not marked as an undo, and each item's version rose by one
- Verified by an integration test.

### Requirement: Ship date, agency, and service are required and valid

The ship date, agency, and service SHALL be required, and the ship date SHALL NOT be later than today in the buyer's time zone, the one their browser reports (BR-28, FR-38). The agency SHALL be 1 to 80 characters after trimming (BR-32), and the service SHALL be maritime or air. `itemIds` SHALL list at least one item, each once. A request that breaks any of these SHALL get `422 VALIDATION_FAILED` naming each field, and nothing SHALL change.

#### Scenario: AC-70 a shipment without a service isn't saved

- **GIVEN** a buyer with a purchased item (docs/01-PRD.md §17, AC-70)
- **WHEN** they mark it as shipped without a service
- **THEN** the response is `422 VALIDATION_FAILED` naming the service, and the item is still purchased
- Verified by an integration test.

#### Scenario: AC-71 a ship date later than today isn't saved

- **GIVEN** a buyer with a purchased item, with the clock on October 10 (docs/01-PRD.md §17, AC-71)
- **WHEN** they mark it as shipped on October 11
- **THEN** the response is `422 VALIDATION_FAILED` naming the ship date, and the item is still purchased; the same request dated October 10 succeeds
- Verified by an integration test.

#### Scenario: BR-28 today is the buyer's own day

- **GIVEN** a buyer whose browser reports a time zone where it is already October 11 while it is October 10 in UTC
- **WHEN** they mark a purchased item as shipped on October 11
- **THEN** the shipment is recorded
- Verified by an integration test.

#### Scenario: BR-32 missing and invalid fields are named

- **WHEN** a buyer sends an empty agency, an agency over 80 characters, a service that isn't maritime or air, a date that isn't a calendar date, no items, the same item twice, and an item ID that doesn't exist, each in its own request
- **THEN** each response is `422 VALIDATION_FAILED` naming the field, and nothing changes
- Verified by an integration test.

### Requirement: Only the buyer's own purchased items in this group can be shipped

Every item SHALL be purchased by the current user, and in a list of the group of the request that isn't archived (BR-28, BR-12). For a user with access to the group, an `itemIds` entry that isn't such an item of the group, because it doesn't exist, belongs to another group, or is in an archived list, SHALL be a field error on `itemIds`, `422 VALIDATION_FAILED`, the same in every case, so a request never reveals whether an item exists in another group (BR-13). An item of the group that isn't purchased, or is someone else's, SHALL get `409 ITEM_CHANGED`. A request for a group the user can't see SHALL get `404 NOT_AVAILABLE`. In every case nothing SHALL change.

#### Scenario: AC-73 items from two groups can't be shipped together

- **GIVEN** a buyer with purchased items in two groups (docs/01-PRD.md §17, AC-73)
- **WHEN** they send one shipment for an item from each group
- **THEN** the response is `422 VALIDATION_FAILED` naming `itemIds`, and both items are still purchased
- Verified by an integration test.

#### Scenario: BR-28 an item that isn't purchased can't be shipped

- **GIVEN** the seed buyer Juan, with the item he reserved and the item he purchased
- **WHEN** he ships both together
- **THEN** the response is `409 ITEM_CHANGED`, and the purchased item is still purchased
- Verified by an integration test.

#### Scenario: BR-12 another buyer's purchased item can't be shipped

- **GIVEN** the seed buyer Luis, and the item Juan purchased
- **WHEN** Luis ships it
- **THEN** the response is `409 ITEM_CHANGED`, and the item is still purchased by Juan
- Verified by an integration test.

#### Scenario: BR-13 a group the user can't see

- **GIVEN** a user who isn't in the García Group
- **WHEN** they send a shipment to the García Group with one of its items
- **THEN** the response is `404 NOT_AVAILABLE`
- Verified by an integration test.

#### Scenario: BR-22 two shipments for the same item

- **GIVEN** a buyer with a purchased item
- **WHEN** two shipments for it arrive at the same time
- **THEN** one is recorded and the other gets `409 ITEM_CHANGED`, and the item belongs to one shipment
- Verified by an integration test.

### Requirement: A buyer whose access ended ships what they purchased

A user whose membership in the group ended SHALL still mark the items they purchased there as shipped, under the same rules (BR-11). Any other item SHALL get `404 NOT_AVAILABLE` for them, whether it exists or not, since they keep access only to their own purchased items. Once those items are shipped, the user SHALL have no access left to the group.

#### Scenario: BR-11 the former buyer ships their purchased item

- **GIVEN** the seed former buyer Pedro, and the item he purchased in the García Group
- **WHEN** he marks it as shipped to "Mom's house"
- **THEN** the response is `201`, and the item is shipped by Pedro; his next request for the García Group's addresses is `404 NOT_AVAILABLE`
- Verified by an integration test.

#### Scenario: BR-11 a former buyer can't ship someone else's item

- **GIVEN** the seed former buyer Pedro, the item Juan purchased, and an item ID that doesn't exist
- **WHEN** Pedro ships each of them, together with his own purchased item
- **THEN** each response is `404 NOT_AVAILABLE`, and the items are unchanged
- Verified by an integration test.

### Requirement: The shipment keeps a copy of the delivery address

The delivery address SHALL be one of the group's addresses, and required when the group has any. An address of another group, or one that no longer exists, SHALL be a field error on `deliveryAddressId`. The shipment SHALL keep a copy of the address's label, receiver's name, phone, address, and country as they were when shipped, and later edits or deletion of the address SHALL NOT change it (BR-28, FR-28). A group with no addresses SHALL ship with no address, and its shipment SHALL have none.

#### Scenario: AC-74 the buyer chooses an address that isn't the default

- **GIVEN** a group with "Grandma's house" (the default) and "Mom's house", and a buyer with two purchased items there (docs/01-PRD.md §17, AC-74)
- **WHEN** they ship both to "Mom's house"
- **THEN** both items' shipping details show "Mom's house" as the address
- Verified by an integration test.

#### Scenario: AC-75 a later edit doesn't change the shipment

- **GIVEN** a shipment sent to "Grandma's house" (docs/01-PRD.md §17, AC-75)
- **WHEN** a member then changes that address's place name, receiver, and address, then makes "Mom's house" the default and deletes "Grandma's house"
- **THEN** the shipment's items still show the place name, receiver, phone, address, and country as they were when shipped
- Verified by an integration test.

#### Scenario: AC-76 a group with no address ships without one

- **GIVEN** a group with no delivery address, and a buyer with a purchased item there (docs/01-PRD.md §17, AC-76)
- **WHEN** they mark it as shipped with no address
- **THEN** the response is `201` with no address, and the item's shipping details have none
- Verified by an integration test.

#### Scenario: BR-28 a group with addresses needs one

- **GIVEN** a group with addresses, and a buyer with a purchased item there
- **WHEN** they mark it as shipped with no address, and then with another group's address
- **THEN** each response is `422 VALIDATION_FAILED` naming `deliveryAddressId`, and the item is still purchased
- Verified by an integration test.

### Requirement: A shipped item carries its shipping details

`GET /items/{itemId}` SHALL return, for a shipped item, its shipment: the ship date, agency, service, the copied address (or none), and the other items in the same shipment, each with its ID and name, leaving out items in archived lists (FR-30, BR-13). Members and buyers of the group SHALL see it. An item that isn't shipped SHALL have no shipment.

#### Scenario: FR-30 a member reads the seed shipment

- **GIVEN** the seed member Ana, and the two items Juan shipped together to "Grandma's house"
- **WHEN** she requests the first item
- **THEN** its shipment has the ship date, agency "Example Cargo", service maritime, the copy of "Grandma's house", and the second item as the other item in the shipment
- Verified by an integration test.

#### Scenario: FR-30 an item that isn't shipped has no shipment

- **WHEN** a member requests a purchased item
- **THEN** its shipment is null
- Verified by an integration test.
