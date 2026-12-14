## ADDED Requirements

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
