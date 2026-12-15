## MODIFIED Requirements

### Requirement: Items the user can't see show "not available"

Opening the page of an item that doesn't exist, was deleted, is in an archived list, or is in a group the user doesn't belong to SHALL show the same "not available" state (BR-13). The one exception is the page of an item a former buyer purchased and hasn't shipped (BR-11), which opens as the requirement "A buyer whose access ended opens the items they purchased" describes.

#### Scenario: AC-27 a member opens a deleted item

- **GIVEN** a member, and the address of an item they deleted (docs/01-PRD.md §17.2, AC-27)
- **WHEN** they open it
- **THEN** they see the "not available" state with the button to their main screen
- Verified by a browser test.

#### Scenario: AC-25 a buyer opens another group's item

- **GIVEN** the seed user who is only a buyer in García Group, and the Pérez Group item (docs/01-PRD.md §17.2, AC-25)
- **WHEN** they open its address
- **THEN** they see the "not available" state
- Verified by a browser test.

## ADDED Requirements

### Requirement: A buyer whose access ended opens the items they purchased

A user whose membership ended SHALL open, from My purchases or its address, the page of an item they purchased in that group and haven't shipped, and see it as an active buyer sees their purchased item, with **I shipped it** opening the Mark as shipped sheet (FR-22, FR-29). Back SHALL lead to My purchases. Any other item of the group, and the item once shipped, SHALL show "not available" (BR-11, BR-13).

#### Scenario: T-40 the former buyer opens their purchased item from My purchases

- **GIVEN** a buyer who purchased an item with notes for a recipient with details and notes, whose membership in the group then ended (docs/08-WORK-TICKETS.md, T-40)
- **WHEN** they open the item's card in My purchases
- **THEN** the item page shows its status, who it is for, its quantity, its notes, the recipient's details and notes, and its timeline, with **I shipped it** as its only action and no list beside it
- Verified by a browser test.

#### Scenario: T-40 I shipped it opens the sheet for the former buyer

- **GIVEN** the former buyer on the page of the item they purchased
- **WHEN** they tap **I shipped it**
- **THEN** the Mark as shipped sheet opens for that item, with the group's addresses
- Verified by a browser test.

#### Scenario: T-40 Back leads the former buyer to My purchases

- **GIVEN** the former buyer on the page of the item they purchased
- **WHEN** they tap Back
- **THEN** they are on My purchases
- Verified by a browser test.

#### Scenario: T-40 another item of the group is not available to the former buyer

- **GIVEN** the seed former buyer Pedro, and a pending item of the García Group
- **WHEN** he opens its address
- **THEN** he sees the "not available" state with the button to his main screen
- Verified by a browser test.

#### Scenario: T-40 the item is not available to the former buyer once shipped

- **GIVEN** the former buyer on the page of the item they purchased
- **WHEN** they open its address again after shipping it
- **THEN** they see the "not available" state with the button to their main screen (BR-11, BR-13)
- Verified by a browser test.

### Requirement: A former buyer's shipment from the item page leads to their main screen

After a user whose membership ended marks an item as shipped from its page, the app SHALL take them to their main screen, as computed after the shipment, instead of refreshing the page (docs/02-UX-DESIGN.md §2.2, §2.4, §2.7). An active member or buyer SHALL stay on the page, which refreshes to show the shipped item.

#### Scenario: T-40 the former buyer goes to My purchases while items remain

- **GIVEN** a former buyer with two purchased items in the group, in no other group, on the page of one of them
- **WHEN** they mark it as shipped from the sheet
- **THEN** they are on My purchases, which lists the other item and not the shipped one
- Verified by a browser test.

#### Scenario: T-40 the former buyer goes to Profile after the last item

- **GIVEN** the same former buyer on the page of their last purchased item
- **WHEN** they mark it as shipped from the sheet
- **THEN** they are on Profile, their main screen with no group and nothing left to ship
- Verified by a browser test.
