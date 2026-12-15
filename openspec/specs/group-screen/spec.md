# group-screen Specification

## Purpose
The Group screen, where members see who is in the current group with their contact details, invite members and buyers with a link shared on WhatsApp, and keep track of and cancel pending invitations (US-04, FR-06, FR-07, docs/02-UX-DESIGN.md §2.4).

## Requirements

### Requirement: Group shows the current group's people

Group SHALL show the current group (T-05) with its name, the subtitle naming its owner, the members with their emails and the Owner tag on the owner, and the buyers with their WhatsApp numbers, counting only active memberships (FR-07, BR-04, BR-12). It SHALL be built to DESIGN.md and `design/stitch/08-group`, and only members reach it (FR-08).

#### Scenario: FR-07 a member sees the group's members and buyers

- **GIVEN** the seed's owner of the García Group
- **WHEN** they open Group
- **THEN** they see the group's name, the subtitle naming them as the owner, each member with their email and the Owner tag on themselves, each buyer with their WhatsApp number, and not the former buyer
- Verified by a browser test.

#### Scenario: T-08 a group with no buyers invites one

- **GIVEN** a new user who has completed onboarding, whose group has no buyers
- **WHEN** they open Group
- **THEN** the buyers section shows the empty state asking them to invite the person who will buy, with **Invite a buyer** (docs/02-UX-DESIGN.md §2.7)
- Verified by a browser test.

### Requirement: Members create an invitation link from Group

**Invite a member** and **Invite a buyer** SHALL each open a sheet with the optional invitee name field (BR-32) and **Create link**. Once created, the sheet SHALL show the link, **Share on WhatsApp**, **Copy link**, and when the link expires, with no toast (docs/02-UX-DESIGN.md §2.4 and §2.7). When it closes, the new invitation SHALL be among the pending invitations.

#### Scenario: FR-06 a member creates a buyer invitation and shares it on WhatsApp

- **GIVEN** a member on Group, using the app in English
- **WHEN** they tap **Invite a buyer**, type "Carlos", and tap **Create link**
- **THEN** the sheet shows the link, **Copy link**, when it expires, and **Share on WhatsApp**, which opens WhatsApp with the invitation message in English naming Carlos, the member, the group, the type in lowercase, and the link (docs/02-UX-DESIGN.md §2.6)
- Verified by a browser test that checks the WhatsApp address without opening it.

#### Scenario: FR-06 an invitation without a name starts its message without one

- **GIVEN** a member on Group, using the app in Spanish
- **WHEN** they create a member invitation without typing a name
- **THEN** the WhatsApp message is the Spanish invitation message for a member, starting without a name
- Verified by a browser test.

#### Scenario: FR-06 a member copies the link

- **GIVEN** a member who has just created an invitation
- **WHEN** they tap **Copy link**
- **THEN** the link is on the clipboard
- Verified by a browser test.

#### Scenario: BR-32 the invitee name stops at its limit

- **GIVEN** a member in the invite sheet
- **WHEN** they type more than 100 characters as the name
- **THEN** the field shows its character counter and keeps only 100 characters (docs/02-UX-DESIGN.md §2.7)
- Verified by a browser test.

#### Scenario: T-08 a failed invitation keeps what the member typed

- **GIVEN** a member in the invite sheet with a name typed
- **WHEN** creating the link fails because the connection drops
- **THEN** the sheet shows that it couldn't be saved, inline, with the name still filled in
- Verified by a browser test.

### Requirement: Group lists the pending invitations

Group SHALL list the pending invitations that haven't expired, under a heading with their count. Each row SHALL show the invitee's name, or the invitation's type when it has none, the type it invites as, when it expires, and **Cancel invitation** (FR-06, docs/02-UX-DESIGN.md §2.4). The section SHALL not be shown when there are none.

#### Scenario: AC-101 the pending invitation for Carlos

- **GIVEN** a member who creates a buyer invitation named Carlos (docs/01-PRD.md §17.2, AC-101)
- **WHEN** they open Group
- **THEN** the pending invitations show Carlos, invited as a buyer, and when it expires
- Verified by a browser test in Spanish and English.

### Requirement: Members cancel a pending invitation from Group

**Cancel invitation** SHALL cancel the invitation, remove its row, and confirm the cancellation with the success toast (FR-06, docs/02-UX-DESIGN.md §2.7). If cancelling fails, the row SHALL stay and the error SHALL be shown inline, never in a toast.

#### Scenario: FR-06 a member cancels an invitation

- **GIVEN** a member on Group with a pending invitation
- **WHEN** they tap **Cancel invitation** on it
- **THEN** the row is gone, the toast confirming the cancellation appears, and the invitation's link shows the message asking for a new invitation
- Verified by a browser test.

### Requirement: Successful actions are confirmed with a toast

The toast SHALL follow DESIGN.md, Toast, and docs/02-UX-DESIGN.md §2.7: one at a time, above the bottom bar on phones, with a **Close** button, announced politely to screen readers, and closing after about 5 seconds, waiting while the pointer is over it or it has focus.

#### Scenario: T-08 the toast closes by itself or with Close

- **GIVEN** a member who has just cancelled an invitation
- **WHEN** they wait about 5 seconds, and, after cancelling another, tap **Close**
- **THEN** the toast closes each time, and while it was shown it was in a polite live region
- Verified by a browser test.

### Requirement: Group loads, fails, and is accessible like every screen

Group SHALL show skeletons while it loads and the shared error state if loading fails (docs/02-UX-DESIGN.md §2.7). It SHALL be in the user's language, with all its text from the translation files, and pass the automated accessibility checks (docs/02-UX-DESIGN.md §2.8).

#### Scenario: T-08 Group has no accessibility violations

- **WHEN** Group is checked in Spanish and in English on a phone-size screen, with the invite sheet open, a link created, and the toast shown
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

#### Scenario: T-17 the invite sheet after a failed save has no accessibility violations

- **GIVEN** a member in the invite sheet whose **Create link** got no answer
- **WHEN** the sheet shows that the link couldn't be saved, in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

#### Scenario: T-17 a pending invitation after a failed cancel has no accessibility violations

- **GIVEN** a member who tapped Cancel invitation and got no answer
- **WHEN** the invitation shows that the change couldn't be saved, in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

### Requirement: Group shows the delivery addresses

Group SHALL show a delivery addresses section below the people, with a card per address of the current group: its place name, the default tag on the default, the receiver's name, the phone, the address as typed, and the country's name in the user's language (FR-27, docs/02-UX-DESIGN.md §2.4). The default SHALL come first, then the others in the order they were added. It SHALL be built to DESIGN.md and `design/stitch/08-group`.

#### Scenario: FR-27 a member sees the group's addresses

- **GIVEN** the seed member Ana, using the app in English, and Rosa, using it in Spanish
- **WHEN** each opens Group
- **THEN** they see "Grandma's house" first, with the default tag, then "Mom's house", each with its receiver, phone, address, and country, in their language
- Verified by a browser test.

#### Scenario: FR-27 a group with no addresses asks for one

- **GIVEN** a new user who has completed onboarding, whose group has no addresses
- **WHEN** they open Group
- **THEN** the delivery addresses section shows the empty state asking where things should be sent, with **+ Add address** (docs/02-UX-DESIGN.md §2.7)
- Verified by a browser test.

### Requirement: Members add and edit addresses with the address form

**+ Add address** SHALL open a sheet with Place name, Receiver's name, Phone, Address (several lines), and Country, and no default option (FR-27, docs/02-UX-DESIGN.md §2.4). **Edit** on a card SHALL open it with the saved values. Saving SHALL close the sheet, show the address on Group, and confirm with the success toast (docs/02-UX-DESIGN.md §2.7).

#### Scenario: FR-27 a member adds the group's first address

- **GIVEN** a new user on Group, whose group has no addresses
- **WHEN** they tap **+ Add address**, fill in the five fields, and save
- **THEN** the sheet opened with focus on its close button (DESIGN.md, Sheet Focus); after saving, it closes, the toast confirming the address was saved appears, and the address's card shows it as the default
- Verified by a browser test.

#### Scenario: FR-27 a member edits an address

- **GIVEN** a member on Group, whose group has "Grandma's house" (the default) and "Mom's house"; browser tests change no seed data
- **WHEN** they tap **Edit** on "Mom's house"
- **THEN** the form shows its saved place name, receiver, phone, address, and country; after they change the receiver and save, the card shows the new receiver, and the toast confirming the address was saved appears
- Verified by a browser test.

#### Scenario: FR-27 Country offers every country in the user's language

- **GIVEN** a member in the address form, in Spanish and in English
- **WHEN** they open the Country field
- **THEN** it offers every country, named in their language and in that language's order, and the chosen country is shown on the card in their language
- Verified by a browser test.

### Requirement: The address form points out invalid fields and keeps what was typed

The address form SHALL check the fields on save and then as the member types (FR-39): an empty place name, receiver's name, or address, a phone that isn't a valid international number, and no country are each pointed out under the field, and nothing is sent (BR-32, docs/02-UX-DESIGN.md §2.7). Text fields SHALL show their character counter near the limit and stop at it. If saving fails, the sheet SHALL stay open with what was typed and show the error inline.

#### Scenario: BR-32 empty and invalid fields are pointed out

- **GIVEN** a member in the address form
- **WHEN** they save with every field empty, then fill in every field with the phone "123"
- **THEN** each field is pointed out under it with its message; as each is filled in, its message goes away, except the phone's, which says the number isn't valid; and no address is added
- Verified by a browser test.

#### Scenario: BR-32 the place name and the address stop at their limits

- **GIVEN** a member in the address form
- **WHEN** they type more than 100 characters as the place name and more than 500 as the address
- **THEN** each field shows its character counter and keeps only its limit
- Verified by a browser test.

#### Scenario: FR-27 a failed save keeps what the member typed

- **GIVEN** a member in the address form with every field filled in
- **WHEN** saving fails because the connection drops
- **THEN** the sheet shows that it couldn't be saved, inline, with every field still filled in
- Verified by a browser test.

### Requirement: Members make an address the default from its card

**Make default** SHALL appear on every card except the default's. Tapping it SHALL make that address the default, move the default tag and the card to the top, and confirm with the toast naming the place (FR-27, BR-27, docs/02-UX-DESIGN.md §2.7).

#### Scenario: BR-27 a member makes another address the default

- **GIVEN** a member on Group, whose group has "Grandma's house" (the default) and "Mom's house"; browser tests change no seed data
- **WHEN** they tap **Make default** on "Mom's house"
- **THEN** "Mom's house" is first, with the default tag, "Grandma's house" has **Make default**, and the toast says "Mom's house" is now the default address
- Verified by a browser test.

### Requirement: Members delete addresses from their card

**Delete** SHALL ask for confirmation, naming the place, with the first focus on **Cancel**; confirming SHALL remove the card and show the success toast (FR-27, docs/02-UX-DESIGN.md §2.7). On the default while the group has other addresses, **Delete** SHALL instead show inline that another default must be chosen first, and delete nothing (BR-27). A refusal or failure SHALL stay inline, never in a toast.

#### Scenario: FR-27 a member deletes an address

- **GIVEN** a member on Group, whose group has "Grandma's house" (the default) and "Mom's house"; browser tests change no seed data
- **WHEN** they tap **Delete** on "Mom's house" and confirm
- **THEN** the confirmation named "Mom's house" and opened with **Cancel** focused, the card is gone, and the toast confirming the address was deleted appears
- Verified by a browser test.

#### Scenario: AC-79 the default address can't be deleted while another exists

- **GIVEN** a group with two addresses, on Group (docs/01-PRD.md §17.6, AC-79)
- **WHEN** a member taps **Delete** on the default address
- **THEN** Group shows inline the message asking to choose another default address first, and both cards remain; after they tap **Make default** on the other address, deleting the first is allowed
- Verified by a browser test.

### Requirement: Group stops adding addresses at the limit

When the group has 10 addresses, **+ Add address** SHALL be disabled, and a line under it SHALL say that a group can have up to 10 addresses (BR-27, FR-27).

#### Scenario: AC-78 a member can't add an 11th address in Group

- **GIVEN** a group with 10 delivery addresses, on Group (docs/01-PRD.md §17.6, AC-78)
- **WHEN** a member looks at **+ Add address**
- **THEN** it is disabled, and the line about the limit of 10 is shown
- Verified by a browser test.

### Requirement: The delivery addresses section is accessible and in the user's language

The delivery addresses section, the address form, and the delete confirmation SHALL be in the user's language, with all their text from the translation files, and pass the automated accessibility checks (docs/02-UX-DESIGN.md §2.8). While Group loads, the section SHALL show skeletons.

#### Scenario: T-15 the delivery addresses have no accessibility violations

- **WHEN** Group is checked in Spanish and in English on a phone-size screen, with the addresses shown, the address form open with its fields pointed out, the delete confirmation open, and the toast shown
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

#### Scenario: T-17 the address form after a failed save has no accessibility violations

- **GIVEN** a member in the address form whose **Save** got no answer
- **WHEN** the form shows that the address couldn't be saved, in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

#### Scenario: T-17 an address after a failed delete has no accessibility violations

- **GIVEN** a member who confirmed deleting an address and got no answer
- **WHEN** the address card shows that the change couldn't be saved, in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.
