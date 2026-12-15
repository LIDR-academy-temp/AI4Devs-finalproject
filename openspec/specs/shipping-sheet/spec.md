# shipping-sheet Specification

## Purpose
The Mark as shipped sheet, where a buyer records one shipment for the items they selected: where it goes, with the address ready to copy, when it left, and by which agency and service (US-19, FR-28, FR-29).

## Requirements

### Requirement: The sheet records one shipment for the chosen items

The sheet SHALL open from **Ship N selected** in My purchases, for the selected items, and from **I shipped it** on the item page, for that item (docs/02-UX-DESIGN.md §2.4). Its title SHALL give the number of items. It SHALL have Ship to, Ship date, Shipping agency, Service (Maritime or Air), and **Done**. **Done** SHALL mark the items as shipped with those details, close the sheet, and show the items' new state: they leave My purchases, and the item page shows its shipping block (FR-29). When the sheet opens, first focus SHALL go to its close button, never to a text field (DESIGN.md, Sheet Focus).

#### Scenario: AC-69 the buyer ships one item from its page

- **GIVEN** a buyer on the page of an item they purchased (docs/01-PRD.md §17, AC-69)
- **WHEN** they tap **I shipped it**, choose the date, type "Express Cargo", choose Maritime, and tap **Done**
- **THEN** the page shows the item as shipped, with that date, agency, and service in its shipping block
- Verified by a browser test.

#### Scenario: AC-72 the buyer ships three items in one step

- **GIVEN** a buyer with three purchased items in the same group, on My purchases (docs/01-PRD.md §17, AC-72)
- **WHEN** they select all three, tap **Ship 3 selected**, fill in the sheet, and tap **Done**
- **THEN** the three items leave My purchases, and each item's page shows the same shipping details and the other two as part of the shipment
- Verified by a browser test.

### Requirement: Ship to offers the group's addresses, with the default chosen and a copy button

Ship to SHALL list the group's addresses by place name, with the default chosen when the sheet opens. Under it the sheet SHALL show the chosen address's receiver, phone, address, and country, and **Copy**, which SHALL copy the receiver's name, phone, and address, ready to paste into the agency's form, and say that it was copied (FR-28, docs/02-UX-DESIGN.md §2.4).

#### Scenario: AC-74 the buyer chooses another address

- **GIVEN** a buyer in the sheet for two items of a group with "Grandma's house" (the default) and "Mom's house" (docs/01-PRD.md §17, AC-74)
- **WHEN** they see Ship to, then choose "Mom's house" and tap **Done**
- **THEN** Ship to started on "Grandma's house"; after Done, both items' pages show "Mom's house" in their shipping block
- Verified by a browser test.

#### Scenario: FR-28 Copy puts the address on the clipboard

- **GIVEN** a buyer in the sheet, with "Grandma's house" chosen
- **WHEN** they tap **Copy**
- **THEN** the clipboard holds the receiver's name, the phone, and the address of "Grandma's house", and the button says it was copied
- Verified by a browser test.

### Requirement: The sheet tells the buyer when the group has no address

When the group has no delivery address, the sheet SHALL say so in place of Ship to, with **Message on WhatsApp**, and **Done** SHALL still mark the items as shipped (FR-28, BR-28, docs/02-UX-DESIGN.md §2.7). **Message on WhatsApp** SHALL open WhatsApp with the message asking for a delivery address, to the group's member, or let the buyer choose among the group's members when there are several (docs/02-UX-DESIGN.md §2.6).

#### Scenario: AC-76 no address, and the items can still be shipped

- **GIVEN** a group with no delivery address, and a buyer with a purchased item there (docs/01-PRD.md §17, AC-76)
- **WHEN** they open the sheet
- **THEN** they see that the group has no delivery address and the **Message on WhatsApp** button, which leads to WhatsApp with the message for a member of the group; and after filling in the other fields and tapping **Done**, the item is shipped with no address
- Verified by a browser test.

### Requirement: The fields start with today and the buyer's last choices, and are validated

Ship date SHALL start with today, in the device's time zone. Shipping agency and Service SHALL start with the agency and service of the buyer's last shipment, in any group, and SHALL start empty when the buyer has none (FR-29, docs/02-UX-DESIGN.md §2.4). Ship date SHALL use the native date picker (docs/02-UX-DESIGN.md §2.8). **Done** with a missing or invalid field SHALL send nothing, point to the first such field, and show each field's message under it; after that, each message SHALL clear as the field is corrected (FR-39). The agency SHALL stop at its limit and show its character count near it (BR-32). A refusal or a failure SHALL show inline in the sheet and keep what the buyer entered; if the items changed meanwhile, the screen SHALL refresh, and if the chosen address was deleted meanwhile, the sheet SHALL say it is no longer available and offer the group's current addresses (docs/02-UX-DESIGN.md §2.7).

#### Scenario: AC-70 Done without a service

- **GIVEN** a buyer with no earlier shipment, in the sheet for a purchased item (docs/01-PRD.md §17, AC-70)
- **WHEN** they type an agency and tap **Done** without choosing a service
- **THEN** nothing is saved, the focus moves to Service, and Service says to choose one
- Verified by a browser test.

#### Scenario: AC-71 Done with a date later than today

- **GIVEN** a buyer in the sheet for a purchased item (docs/01-PRD.md §17, AC-71)
- **WHEN** they enter tomorrow's date and tap **Done**
- **THEN** nothing is saved, and Ship date says the date can't be later than today
- Verified by a browser test.

#### Scenario: FR-29 the form starts with today and the last agency and service

- **GIVEN** the seed buyer Juan, whose last shipment went with "Example Cargo" by maritime
- **WHEN** he opens the sheet for his purchased item
- **THEN** Ship date shows today, Shipping agency "Example Cargo", and Service Maritime
- Verified by a browser test.

#### Scenario: FR-29 a refused shipment refreshes the screen

- **GIVEN** a buyer in the sheet for an item that changed status meanwhile
- **WHEN** they tap **Done**
- **THEN** the sheet says the item changed, keeps what they entered, and the screen shows the item's current state
- Verified by a browser test.

### Requirement: The sheet works in both languages and is accessible

All text in the sheet SHALL come from the translation files in the user's language (FR-37), and the sheet SHALL meet WCAG 2.1 AA from 360 px wide, with every field labeled, Service as a group of two options, and 48 px touch targets (docs/02-UX-DESIGN.md §2.8).

#### Scenario: T-16 the sheet has no accessibility violations

- **WHEN** the sheet, with addresses and with none, is checked in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations, and the texts are those of the chosen language
- Verified by a browser test.

#### Scenario: T-17 the sheet's field errors have no accessibility violations

- **GIVEN** a buyer in the sheet who tapped **Done** with no service and a date later than today (AC-70, AC-71)
- **WHEN** the sheet shows its field errors, in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

#### Scenario: T-17 the sheet after a refused shipment has no accessibility violations

- **GIVEN** a buyer in the sheet whose item changed status while it was open
- **WHEN** **Done** is refused and the sheet says the item changed, in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.
