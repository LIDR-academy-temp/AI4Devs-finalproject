# item-page Specification

## Purpose
The page for one item, which shows its status and request details and offers the actions the user can take for that status, with no mode switch (US-07, FR-07, FR-08, FR-23, BR-19). T-10 builds it for members; the buyer's parts come with T-12 to T-16.

## Requirements

### Requirement: The item page shows the item's status and request

The item page SHALL show the item's name, its status with icon, text, and color, naming the buyer when reserved or purchased and saying "you" when it is the user, who it is for, the quantity, and the item's notes (docs/02-UX-DESIGN.md §2.4, §2.5). It SHALL open for members and buyers of the item's group (BR-12).

#### Scenario: T-10 a reserved item names its buyer

- **GIVEN** the seed member Ana, and the seed item reserved by Juan
- **WHEN** they open the item
- **THEN** they see the reserved status naming Juan, who it is for, the quantity, and the notes
- Verified by a browser test.

### Requirement: Notes are shown as plain text

The item's notes SHALL be shown exactly as typed, as plain text with line breaks kept; nothing in them SHALL be interpreted as markup or run (docs/07-SECURITY-AND-TESTING.md §1).

#### Scenario: AC-95 notes with HTML or script tags are shown as text

- **GIVEN** an item whose notes contain HTML and script tags, added by one member (docs/01-PRD.md §17.9, AC-95)
- **WHEN** another member of the group opens the item
- **THEN** the tags appear as text, no element from the notes is created, and no script from them runs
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

### Requirement: Members see the actions their item's status allows

The page SHALL offer the actions in docs/02-UX-DESIGN.md §2.5 for the user and status: **I'll buy it** on pending items, for members and buyers; for members, **Edit** while BR-19 allows editing and **Delete** while it allows deleting, in the item's menu, with Edit as the main button on unavailable items. Both kinds of actions SHALL show together, with no mode switch (FR-07, FR-08).

#### Scenario: AC-23 a member opens a pending item

- **GIVEN** a member of a group with pending items (docs/01-PRD.md §17.2, AC-23)
- **WHEN** they open a pending item
- **THEN** they see I'll buy it and, in the item's menu, Edit and Delete, on the same page
- Verified by a browser test.

#### Scenario: BR-19 actions on reserved, purchased, and unavailable items

- **GIVEN** the seed member Ana
- **WHEN** they open the item reserved by Juan, a purchased item, and the unavailable item
- **THEN** the reserved item offers Edit but not Delete or I'll buy it; the purchased item offers no Edit, Delete, or I'll buy it; the unavailable item has Edit as its main button and offers Delete
- Verified by a browser test.

#### Scenario: BR-19 which actions each status allows

- **WHEN** the actions are decided for a member and for a buyer, for each status, and for an item the user reserved
- **THEN** they match docs/02-UX-DESIGN.md §2.5 within BR-19, and a buyer never gets Edit or Delete
- Verified by a unit test.

### Requirement: Deleting an item is confirmed

Delete SHALL ask for confirmation naming the item, and confirming SHALL delete the item and return to its list (BR-19). Cancelling SHALL change nothing.

#### Scenario: T-10 a member deletes a pending item

- **GIVEN** a member on their pending item's page
- **WHEN** they choose Delete and confirm
- **THEN** they are back on the item's list, and the item is no longer in it
- Verified by a browser test.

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

#### Scenario: T-17 the item page after a failed release has no accessibility violations

- **GIVEN** the buyer of a reserved item whose **Release** got no answer
- **WHEN** the page shows that the change couldn't be saved, in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

#### Scenario: T-17 the I bought it sheet after a failed save has no accessibility violations

- **GIVEN** the buyer of a reserved item in the I bought it sheet whose save got no answer
- **WHEN** the sheet shows that the change couldn't be saved, keeping the note, in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

#### Scenario: T-17 the Couldn't buy it sheet after a failed save has no accessibility violations

- **GIVEN** the buyer of a reserved item in the Couldn't buy it sheet whose save got no answer
- **WHEN** the sheet shows that the change couldn't be saved, in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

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

### Requirement: Back leads buyers to their screens

Back on the item page SHALL lead a member to the item's list, and a user who isn't a member of the item's group to My purchases when the item is reserved or purchased by them, and to To buy otherwise (docs/02-UX-DESIGN.md §2.2).

#### Scenario: T-12 a buyer goes back from their reserved item

- **GIVEN** the seed buyer Juan on the page of the item he reserved, and on a pending item's page
- **WHEN** he taps Back on each
- **THEN** the first leads to My purchases, and the second to To buy
- Verified by a browser test.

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

### Requirement: The item's buyer marks a purchased item as shipped

On a purchased item, the item's buyer SHALL see **I shipped it** as the main button, which SHALL open the Mark as shipped sheet for that item (docs/02-UX-DESIGN.md §2.5, FR-29). Everyone else SHALL see no action on a purchased item. Undo comes in milestone 2 (BR-24).

#### Scenario: US-19 the buyer opens the sheet from a purchased item

- **GIVEN** the seed buyer Juan on the page of the item he purchased
- **WHEN** he taps **I shipped it**
- **THEN** the Mark as shipped sheet opens for that item; the seed member Ana, on the same page, sees no I shipped it
- Verified by a browser test.

#### Scenario: BR-22 which actions a purchased or shipped item has

- **WHEN** the actions are decided for an item purchased by the user, as a buyer and as a member, for an item purchased by someone else, and for a shipped item, including the user's own
- **THEN** the user's own purchased item has I shipped it as its main action and nothing else; someone else's purchased item and every shipped item have no actions
- Verified by a unit test.

### Requirement: A shipped item shows its shipping block

A shipped item SHALL show a shipping block, instead of action buttons, to every member and buyer of the group: the ship date and service, the agency, "To:" with the address's place name when the shipment has an address, and, when the shipment has other items, "Same shipment" with their count, which expands to their names, each opening its page (FR-30, docs/02-UX-DESIGN.md §2.4). The ship date SHALL show the day it was saved with, in every time zone (FR-38). The status chip SHALL read "Shipped" (docs/02-UX-DESIGN.md §2.5), and the timeline SHALL show the shipped entry with the buyer as its author (FR-32).

#### Scenario: AC-72 each item names the rest of its shipment

- **GIVEN** the seed member Ana, and the two items Juan shipped together
- **WHEN** she opens the first one
- **THEN** its shipping block shows the ship date, Maritime, "Example Cargo", "To: Grandma's house", and one more item in the same shipment; expanding it shows the second item's name, which opens its page
- Verified by a browser test.

#### Scenario: AC-75 the block shows the address as shipped

- **GIVEN** an item shipped to an address whose place name a member changed afterwards
- **WHEN** a member opens the item
- **THEN** the shipping block shows the place name as it was when shipped
- Verified by a browser test.

#### Scenario: FR-30 a shipment with no address and no other items

- **GIVEN** an item shipped alone from a group with no address
- **WHEN** its buyer opens it
- **THEN** the shipping block shows the date, service, and agency, with no "To:" line and no "Same shipment"
- Verified by a browser test.

### Requirement: The shipping block works in both languages and is accessible

The shipping block's text SHALL come from the translation files in the user's language, with the ship date and service in that language (FR-37, FR-38), and SHALL meet WCAG 2.1 AA from 360 px wide (docs/02-UX-DESIGN.md §2.8).

#### Scenario: T-16 the shipping block has no accessibility violations

- **WHEN** a shipped item's page, with "Same shipment" collapsed and expanded, is checked in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations, and the texts are those of the chosen language
- Verified by a browser test.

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
