## ADDED Requirements

### Requirement: The item's buyer marks it as purchased or releases it

On a reserved item, the item's buyer SHALL see **I bought it** as the main button and **Release** as a secondary action (docs/02-UX-DESIGN.md §2.5, FR-24, FR-25). I bought it SHALL open a sheet with an optional note, validated against BR-32 as the user types, and **Done**, which marks the item as purchased with the note (BR-25). Release SHALL return the item to pending at once, with no confirmation. After either, the page SHALL show the item's new status. A member who reserved the item SHALL get these actions together with Edit in the item's menu, with no mode switch (FR-08, BR-19). Everyone else SHALL see who reserved the item and no buyer actions (BR-14).

#### Scenario: US-16 a buyer marks their item as purchased with a note

- **GIVEN** a buyer on the page of an item they reserved
- **WHEN** they tap I bought it, write a note, and tap Done
- **THEN** the page shows the item as purchased by them, with no I bought it or Release
- Verified by a browser test.

#### Scenario: US-15 a buyer releases their reservation

- **GIVEN** a buyer on the page of an item they reserved
- **WHEN** they tap Release
- **THEN** the page shows the item as pending, with I'll buy it
- Verified by a browser test.

#### Scenario: BR-32 a buyer note over the limit isn't sent

- **GIVEN** a buyer in the I bought it sheet
- **WHEN** they type past the buyer note's limit
- **THEN** the field stops at the limit and shows its character count
- Verified by a browser test.

#### Scenario: BR-19 which actions the item's buyer has

- **WHEN** the actions are decided for an item reserved by the user, as a buyer and as a member, and for an item reserved by someone else
- **THEN** the user's own reserved item has I bought it as the main action and Release as secondary, plus Edit in the menu for a member, and someone else's reserved item has no buyer actions
- Verified by a unit test.

### Requirement: Back leads buyers to their screens

Back on the item page SHALL lead a member to the item's list, and a user who isn't a member of the item's group to My purchases when the item is reserved or purchased by them, and to To buy otherwise (docs/02-UX-DESIGN.md §2.2).

#### Scenario: T-12 a buyer goes back from their reserved item

- **GIVEN** the seed buyer Juan on the page of the item he reserved, and on a pending item's page
- **WHEN** he taps Back on each
- **THEN** the first leads to My purchases, and the second to To buy
- Verified by a browser test.

## MODIFIED Requirements

### Requirement: The item page shows the recipient's details after the notes

When an item has a recipient with details or notes, the item page SHALL show a section titled with the recipient's name. The section SHALL list each detail as its name and value, in order, then the recipient's notes. It SHALL come after the item's notes (FR-15, FR-22, BR-16), for members and buyers. The details and notes SHALL be shown as plain text, as typed.

#### Scenario: FR-22 a member sees Anthony's details on his item

- **GIVEN** the seed member Ana, and a García Group item for Anthony with notes
- **WHEN** they open the item
- **THEN** they see the item's notes, then a section for Anthony with "Shoe: 4" and "Shirt: M"
- Verified by a browser test.

#### Scenario: FR-22 a buyer sees the recipient's details inside the item

- **GIVEN** the seed buyer Juan, and a García Group item for Anthony
- **WHEN** they open the item
- **THEN** they see Anthony's details on the item page
- Verified by a browser test.

#### Scenario: FR-22 a recipient with no details or notes has no section

- **GIVEN** an item for a recipient who has no details and no notes
- **WHEN** a member opens the item
- **THEN** the page shows who the item is for, and no details section
- Verified by a browser test.

#### Scenario: AC-56 a buyer sees the item's notes, then the person's details

- **GIVEN** Anthony with the detail "Shoe: 4", and an item for him whose notes say "in white" (docs/01-PRD.md §17.5, AC-56)
- **WHEN** a buyer of the group opens the item
- **THEN** they see the item's notes, and after them Anthony's details with "Shoe: 4"
- Verified by a browser test.

### Requirement: Open in store opens the item's link

An item with a link SHALL show **Open in store**, which opens the link in a new tab without giving the store access to the app's page (FR-23). An item with no link SHALL NOT show it.

#### Scenario: T-10 Open in store opens the link in a new tab

- **GIVEN** a member, and an item with a link
- **WHEN** they open the item
- **THEN** Open in store points to the link and opens in a new tab, and an item with no link has no Open in store
- Verified by a browser test.

#### Scenario: AC-57 a buyer taps Open in store

- **GIVEN** a buyer of the group, and an item with a link (docs/01-PRD.md §17.5, AC-57)
- **WHEN** they tap Open in store on the item's page
- **THEN** the store page opens in a new tab
- Verified by a browser test.

### Requirement: An action refused because the item changed refreshes the page

When Delete, I'll buy it, I bought it, or Release is refused because the item changed or no longer exists, the page SHALL show the item-changed message and refresh; when I'll buy it is refused because someone else reserved the item, it SHALL show the reservation-conflict message and refresh (BR-20, BR-23, docs/02-UX-DESIGN.md §2.7). An item that no longer exists SHALL then show the "not available" state (BR-13). When the request never got an answer, the page SHALL show the couldn't-save message and change nothing, keeping the note typed in the I bought it sheet. Refresh in the header SHALL show the item's latest state (docs/01-PRD.md §15).

#### Scenario: BR-20 a member deletes an item that was reserved meanwhile

- **GIVEN** a member on a pending item's page, and the item reserved by another request after the page loaded
- **WHEN** they choose Delete and confirm
- **THEN** they see the item-changed message, and the page shows the item as reserved, with no Delete
- Verified by a browser test, with the reservation written to the test database.

#### Scenario: AC-67 Refresh shows a reservation made by another buyer

- **GIVEN** a buyer on a pending item's page, and the item reserved by Juan after the page loaded (docs/01-PRD.md §17.5, AC-67)
- **WHEN** they tap Refresh
- **THEN** the item shows "Reserved by Juan", with no I'll buy it
- Verified by a browser test, with the reservation written to the test database.

#### Scenario: BR-13 I'll buy it on an item a member has since deleted

- **GIVEN** a buyer on a pending item's page, and the item deleted by a member after the page loaded
- **WHEN** they tap I'll buy it
- **THEN** the page refreshes to the "not available" state, since the item is gone
- Verified by a browser test, with the item deleted in the test database. AC-68 is verified on To buy, where the screen stays and shows the item-changed message.

#### Scenario: BR-12 an item reserved by someone else after the buyer's reservation was taken

- **GIVEN** a buyer on the page of an item they reserved, and the item released and then reserved by another user after the page loaded
- **WHEN** they tap I bought it and Done
- **THEN** they see the item-changed message, and the page shows who reserved the item, with no buyer actions
- Verified by a browser test, with the status written to the test database.

#### Scenario: BR-23 I'll buy it on an item someone else has since reserved

- **GIVEN** a buyer on a pending item's page, and the item reserved by another user after the page loaded
- **WHEN** they tap I'll buy it
- **THEN** they see the reservation-conflict message, and the page shows who reserved the item
- Verified by a browser test, with the reservation written to the test database.

#### Scenario: BR-20 Release on an item that changed meanwhile

- **GIVEN** a buyer on the page of an item they reserved, and the item released by another request after the page loaded
- **WHEN** they tap Release
- **THEN** they see the item-changed message, and the page shows the item as pending
- Verified by a browser test, with the status written to the test database.
