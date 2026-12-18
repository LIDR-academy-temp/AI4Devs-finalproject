# delivery-addresses Specification

## Purpose
A group's delivery addresses, where its items can be sent: who may list, add, edit, make default, and delete them through the API, the limit per group, the single default, and the field limits (US-18, FR-27, BR-12, BR-27, BR-32).

## Requirements

### Requirement: Members and buyers list the group's addresses

`GET /groups/{groupId}/delivery-addresses` SHALL return the group's addresses to its members and buyers (FR-27, BR-12), each with its ID, label, receiver's name, phone, address, country, and whether it is the default. The default SHALL come first, then the others in the order they were added. Addresses of other groups SHALL NOT be included. A user whose membership in the group ended SHALL get the same list while they still have purchased items there to ship, since shipping them needs the address (BR-11, BR-28).

#### Scenario: FR-27 a member lists the seed group's addresses

- **GIVEN** the seed member Ana
- **WHEN** they list the García Group's addresses
- **THEN** the response has "Grandma's house", marked as the default, then "Mom's house", each with its receiver's name, phone, address, and country
- Verified by an integration test.

#### Scenario: FR-27 a buyer lists the group's addresses

- **GIVEN** the seed buyer Juan
- **WHEN** they list the García Group's addresses
- **THEN** the response is the same as for a member
- Verified by an integration test.

#### Scenario: BR-11 a former buyer with items to ship lists the group's addresses

- **GIVEN** the seed former buyer Pedro, who still has a purchased item in the García Group
- **WHEN** he lists the García Group's addresses
- **THEN** the response is the same as for a member
- Verified by an integration test.

#### Scenario: BR-13 a user outside the group can't list its addresses

- **GIVEN** a user who isn't in the García Group, and a former buyer of it with no purchased items left there
- **WHEN** each lists the García Group's addresses
- **THEN** each response is `404 NOT_AVAILABLE`
- Verified by an integration test.

### Requirement: Members add addresses

`POST /groups/{groupId}/delivery-addresses` SHALL add an address from a label, a receiver's name, a phone, an address, and a country, and answer `201` with it (FR-27). The group's first address SHALL become its default; later addresses SHALL NOT. A buyer SHALL get `403 FORBIDDEN` (BR-12).

#### Scenario: BR-27 a group's first address becomes its default

- **GIVEN** a member of a group with no addresses
- **WHEN** they add an address, and then a second one
- **THEN** both responses are 201, the first address is the default, and the second isn't
- Verified by an integration test.

#### Scenario: BR-12 a buyer can't add an address

- **GIVEN** the seed buyer Juan
- **WHEN** they add an address to the García Group
- **THEN** the response is `403 FORBIDDEN`, and the group still has two addresses
- Verified by an integration test.

### Requirement: A group has at most 10 addresses

Adding an address to a group that already has 10 SHALL be refused with `409 RULE_VIOLATION` and the reason `ADDRESS_LIMIT_REACHED`, and nothing SHALL be saved (BR-27). Two additions sent at the same time to a group with 9 SHALL leave it with 10.

#### Scenario: AC-78 a member can't add an 11th address

- **GIVEN** a group with 10 delivery addresses (docs/01-PRD.md §17.6, AC-78)
- **WHEN** a member tries to add another
- **THEN** the response is `409 RULE_VIOLATION` with the reason `ADDRESS_LIMIT_REACHED`, and the group still has 10
- Verified by an integration test.

#### Scenario: BR-27 two additions at once don't pass the limit

- **GIVEN** a group with 9 addresses
- **WHEN** a member sends two additions at the same time
- **THEN** one is 201 and the other is `409 RULE_VIOLATION` with the reason `ADDRESS_LIMIT_REACHED`, and the group has 10
- Verified by an integration test.

### Requirement: Address fields follow the field limits

Adding or editing an address SHALL accept a label and a receiver's name of 1 to 100 characters, an address of 1 to 500 characters, a valid international phone number, stored in E.164, and the ISO 3166-1 alpha-2 code of a country with a phone numbering plan (BR-32, FR-27, docs/04-DATA-MODEL.md §2). Text SHALL be trimmed. A value outside these SHALL be refused with `422 VALIDATION_FAILED`, naming each field, and nothing SHALL be saved.

#### Scenario: BR-32 invalid address fields are named

- **GIVEN** a member of a group
- **WHEN** they add an address with an empty label, a receiver's name of 101 characters, an address of 501 characters, the phone "123", and the country "XK"
- **THEN** the response is `422 VALIDATION_FAILED` naming the label as required, the receiver's name and the address as too long, and the phone and the country as invalid, and nothing is saved
- Verified by an integration test.

#### Scenario: BR-32 a phone typed with spaces is stored in E.164

- **GIVEN** a member of a group
- **WHEN** they add an address with the phone "+53 5 123 4567" and the country "CU"
- **THEN** the response has the phone "+5351234567" and the country "CU"
- Verified by an integration test.

### Requirement: Members edit addresses

`PATCH /delivery-addresses/{addressId}` SHALL change any of the address's label, receiver's name, phone, address, and country, and return the address (FR-27). An edit that sends no field SHALL be refused with `422 VALIDATION_FAILED`. Editing SHALL NOT change which address is the default.

#### Scenario: FR-27 a member edits an address

- **GIVEN** the seed member Ana
- **WHEN** they change the receiver's name and the address of "Mom's house"
- **THEN** the response has the new values, the other fields are unchanged, and "Grandma's house" is still the default
- Verified by an integration test.

#### Scenario: AC-77 a buyer can't edit an address

- **GIVEN** a buyer of the group (docs/01-PRD.md §17.6, AC-77)
- **WHEN** they send a request to edit a delivery address
- **THEN** the response is `403 FORBIDDEN`, and the address is unchanged
- Verified by an integration test.

### Requirement: Members choose the default address

`PATCH /delivery-addresses/{addressId}` with `isDefault: true` SHALL make the address the group's default and the previous default no longer one, in one step, so the group always has exactly one default (BR-27). `isDefault: false` SHALL be refused with `422 VALIDATION_FAILED`: the default changes only by choosing another. Making the default the default again SHALL change nothing.

#### Scenario: BR-27 a member makes another address the default

- **GIVEN** the seed member Ana
- **WHEN** they make "Mom's house" the default
- **THEN** the response has "Mom's house" as the default, and listing the addresses shows it first, as the only default
- Verified by an integration test.

#### Scenario: BR-27 making the default the default again changes nothing

- **GIVEN** the seed member Ana
- **WHEN** they make "Grandma's house", already the default, the default
- **THEN** the response is 200 with "Grandma's house" as the default, and the address is unchanged
- Verified by an integration test.

#### Scenario: BR-27 the default can't be unset

- **GIVEN** the seed member Ana
- **WHEN** they send `isDefault: false` for "Grandma's house"
- **THEN** the response is `422 VALIDATION_FAILED`, and "Grandma's house" is still the default
- Verified by an integration test.

#### Scenario: BR-12 a buyer can't choose the default

- **GIVEN** the seed buyer Juan
- **WHEN** they make "Mom's house" the default
- **THEN** the response is `403 FORBIDDEN`, and "Grandma's house" is still the default
- Verified by an integration test.

### Requirement: Members delete addresses, except the default while others exist

`DELETE /delivery-addresses/{addressId}` SHALL delete the address and answer `204` (FR-27). Deleting the default while the group has other addresses SHALL be refused with `409 RULE_VIOLATION` and the reason `DEFAULT_ADDRESS_NOT_DELETABLE` (BR-27). The group's only address SHALL be deletable. A buyer SHALL get `403 FORBIDDEN` (BR-12).

#### Scenario: AC-79 a member can't delete the default while another address exists

- **GIVEN** a group with two addresses (docs/01-PRD.md §17.6, AC-79)
- **WHEN** a member tries to delete the default address, then makes the other one the default and deletes the first again
- **THEN** the first response is `409 RULE_VIOLATION` with the reason `DEFAULT_ADDRESS_NOT_DELETABLE` and both addresses remain; the last is 204, and the group has one address, the default
- Verified by an integration test.

#### Scenario: BR-27 a member deletes an address that isn't the default

- **GIVEN** the seed member Ana
- **WHEN** they delete "Mom's house"
- **THEN** the response is 204, and the group has only "Grandma's house", the default
- Verified by an integration test.

#### Scenario: BR-27 a member deletes the group's only address

- **GIVEN** a group whose only address is its default
- **WHEN** a member deletes it
- **THEN** the response is 204, and the group has no addresses
- Verified by an integration test.

#### Scenario: BR-12 a buyer can't delete an address

- **GIVEN** the seed buyer Juan
- **WHEN** they delete "Mom's house"
- **THEN** the response is `403 FORBIDDEN`, and the address remains
- Verified by an integration test.

### Requirement: An address outside the user's groups isn't available

Editing or deleting an address that doesn't exist, whose ID is malformed, or that belongs to a group the user isn't in SHALL answer `404 NOT_AVAILABLE`, the same in each case (BR-13).

#### Scenario: BR-13 a user outside the group can't edit or delete an address

- **GIVEN** a user who isn't in the García Group, and the seed member Ana
- **WHEN** the user edits and deletes "Mom's house", and Ana edits and deletes a malformed address ID and an unknown one
- **THEN** each response is `404 NOT_AVAILABLE`, and the address is unchanged
- Verified by an integration test.
