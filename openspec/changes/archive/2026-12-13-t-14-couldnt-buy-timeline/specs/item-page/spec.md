## ADDED Requirements

### Requirement: The item's buyer says they couldn't buy it in a sheet with a required note

**Couldn't buy it** SHALL open a sheet with a required note, validated against BR-32 as the user types, and **Done** (FR-26, BR-25). Done with an empty note SHALL point to the field and send nothing. Saving SHALL make the item unavailable and show its new status, with no buyer actions, since Undo is not built (BR-24). A request with no answer SHALL keep the sheet open with the note, and the sheet SHALL stay open while the note is being sent.

#### Scenario: AC-63 Couldn't buy it without a note isn't saved, and with one the item is unavailable

- **GIVEN** a buyer on the page of an item they reserved (docs/01-PRD.md §17.5, AC-63)
- **WHEN** they tap Couldn't buy it and Done with no note, then write "Out of stock everywhere" and tap Done
- **THEN** the first time the field says the note is required and the item is still reserved; the second time the page shows the item as unavailable, with the note and no buyer actions; and a member who opens it sees Edit as the main button and Delete in the menu
- Verified by a browser test.

#### Scenario: BR-32 a note over the limit isn't sent

- **GIVEN** a buyer in the Couldn't buy it sheet
- **WHEN** they type past the note's limit
- **THEN** the field stops at the limit and shows its character count
- Verified by a browser test.

#### Scenario: T-14 the note sheet stays open while its note is being sent

- **GIVEN** a buyer who tapped Done in the Couldn't buy it sheet, with the answer still on its way
- **WHEN** they press Esc
- **THEN** the sheet stays open, and when the answer arrives it closes and the page announces the item as unavailable
- Verified by a browser test.

### Requirement: The page shows the buyer's notes under the status

Under the status, the page SHALL show the buyer note when the item has one, and, while the item is unavailable, why the buyer couldn't buy it, each under its own heading, to members and buyers (FR-25, FR-26, BR-12). Both SHALL be shown as plain text, as typed, with line breaks kept.

#### Scenario: AC-62 the buyer marks the item as purchased with a note, and a member sees it

- **GIVEN** a buyer on the page of an item they reserved (docs/01-PRD.md §17.5, AC-62)
- **WHEN** they tap I bought it, write "Bought the generic brand", and tap Done
- **THEN** the page shows the item as purchased by them, the buyer note, and a timeline entry for the purchase by them; and a member who opens the item sees the buyer note
- Verified by a browser test.

#### Scenario: FR-26 a member reads why the buyer couldn't buy the item

- **GIVEN** the seed member Ana, and the seed's unavailable item
- **WHEN** they open it
- **THEN** they see the unavailable status and, under it, the note the buyer wrote
- Verified by a browser test.

#### Scenario: AC-95 the buyer's notes with HTML or script tags are shown as text

- **GIVEN** an item with a buyer note, and an unavailable item, whose notes contain HTML and script tags
- **WHEN** a member opens each item
- **THEN** the tags appear as text, no element from the notes is created, and no script from them runs
- Verified by a browser test.

### Requirement: The page shows the item's timeline

The page SHALL end with the item's timeline, oldest first, one entry per line (FR-32, BR-26): "added" for the creation, and the new status with its icon and text for each change, marked when it was an undo; then the author's name, or "you" for the user, and the date and time in the user's language and the device's time zone (FR-38).

#### Scenario: FR-32 a member sees who added the item and who changed it

- **GIVEN** the seed member Ana, and the seed item purchased by Juan
- **WHEN** they open it
- **THEN** the timeline shows, in order, the item added by its creator, reserved by Juan, and purchased by Juan, each with its date and time
- Verified by a browser test.

#### Scenario: FR-32 timeline entries are labeled for each kind of change

- **WHEN** the label is decided for a creation, a change to each status, and an undo
- **THEN** the creation is "added", each change is its new status, and an undo is marked as one with the status it returned to
- Verified by a unit test.

### Requirement: A member's edit returns an unavailable item to pending

Saving an edit of an unavailable item from the item form SHALL return the member to the item page, showing the item as pending, with no buyer, no unavailable note, and a timeline entry for the change by the member (BR-19, FR-31).

#### Scenario: AC-50 a member edits an unavailable item

- **GIVEN** a member, and an unavailable item in their group (docs/01-PRD.md §17.4, AC-50)
- **WHEN** they tap Edit on its page, change its notes, and save
- **THEN** the item page shows it as pending, with I'll buy it, no unavailable note, and, last in the timeline, the change to pending by them
- Verified by a browser test.

## MODIFIED Requirements

### Requirement: The item's buyer marks it as purchased or releases it

On a reserved item, the item's buyer SHALL see **I bought it** as the main button and **Release** and **Couldn't buy it** as secondary actions (docs/02-UX-DESIGN.md §2.5, FR-24, FR-25, FR-26). I bought it SHALL open a sheet with an optional note, validated against BR-32 as the user types, and **Done**, which marks the item as purchased with the note (BR-25). Release SHALL return the item to pending at once, with no confirmation. After either, the page SHALL show the item's new status. A member who reserved the item SHALL get these actions together with Edit in the item's menu, with no mode switch (FR-08, BR-19). Everyone else SHALL see who reserved the item and no buyer actions (BR-14).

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

- **WHEN** the actions are decided for an item reserved by the user, as a buyer and as a member, for an item reserved by someone else, and for an item the user marked as unavailable, as a buyer and as a member
- **THEN** the user's own reserved item has I bought it as the main action and Release and Couldn't buy it as secondary, plus Edit in the menu for a member; someone else's reserved item has no buyer actions; and the user's own unavailable item has no actions for a buyer, and Edit as the main action with Delete in the menu for a member
- Verified by a unit test.

### Requirement: An action refused because the item changed refreshes the page

When Delete, I'll buy it, I bought it, Release, or Couldn't buy it is refused because the item changed or no longer exists, the page SHALL show the item-changed message and refresh; when I'll buy it is refused because someone else reserved the item, it SHALL show the reservation-conflict message and refresh (BR-20, BR-23, docs/02-UX-DESIGN.md §2.7). An item that no longer exists SHALL then show the "not available" state (BR-13). When the request never got an answer, the page SHALL show the couldn't-save message and change nothing, keeping the note typed in the I bought it or Couldn't buy it sheet. Refresh in the header SHALL show the item's latest state (docs/01-PRD.md §15).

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

#### Scenario: BR-20 Couldn't buy it on an item that changed meanwhile

- **GIVEN** a buyer on the page of an item they reserved, and the item released by another request after the page loaded
- **WHEN** they tap Couldn't buy it, write a note, and tap Done
- **THEN** they see the item-changed message, and the page shows the item as pending
- Verified by a browser test, with the status written to the test database.

### Requirement: The item page works in both languages and is accessible

All text on the item page SHALL come from the translation files in the user's language (FR-37), status labels and timeline entries included, and the page SHALL meet WCAG 2.1 AA, including keyboard use of the item's menu, the delete confirmation, and the I bought it and Couldn't buy it sheets (docs/02-UX-DESIGN.md §2.8).

#### Scenario: AC-99 the item page in English

- **GIVEN** a user whose language is English
- **WHEN** they open a pending item
- **THEN** the status, labels, and actions are the English texts
- Verified by a browser test.

#### Scenario: T-10 the item page has no accessibility violations

- **WHEN** a pending item, an unavailable item, the open item menu, and the delete confirmation are checked in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

#### Scenario: T-14 the Couldn't buy it sheet and the timeline have no accessibility violations

- **WHEN** the Couldn't buy it sheet, with the required-note message showing, and a purchased item with a buyer note and its timeline are checked in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.
