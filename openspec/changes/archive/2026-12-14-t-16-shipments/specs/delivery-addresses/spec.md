## MODIFIED Requirements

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
