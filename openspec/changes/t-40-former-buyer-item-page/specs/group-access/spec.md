## MODIFIED Requirements

### Requirement: Access is decided from the user's membership

Before a domain service reads or changes a group's data, it SHALL resolve the user's active membership in that group and its type, member or buyer, as BR-12 requires. Pages and endpoints SHALL reach group data only through services that do this, as Architecture §1.1 describes. BR-11 leaves a user whose membership ended two exceptions, each resolved by a service in place of the membership: shipping in a group while they have purchased items there to ship, and reading one item they purchased and haven't shipped. Anything else stays refused as not available.

#### Scenario: BR-12 a member's access resolves as member

- **GIVEN** a seed user with an active member membership in a seed group
- **WHEN** a service resolves their access to that group
- **THEN** it gets the type member
- Verified by an integration test against the seed data.

#### Scenario: BR-12 a buyer's access resolves as buyer

- **GIVEN** a seed user with an active buyer membership in a seed group
- **WHEN** a service resolves their access to that group
- **THEN** it gets the type buyer

#### Scenario: BR-12 an ended membership gives no access

- **GIVEN** the seed's former buyer, whose membership has ended
- **WHEN** a service resolves their access to that group
- **THEN** it is refused as not available

#### Scenario: T-40 an ended membership gives access to the item the user purchased

- **GIVEN** the seed's former buyer Pedro, the item he purchased in the García Group, and a pending item of the same group
- **WHEN** a service resolves his access to each item
- **THEN** the first resolves as a former buyer's access to that item, and the second is refused as not available (BR-11, BR-13)
- Verified by an integration test against the seed data.
