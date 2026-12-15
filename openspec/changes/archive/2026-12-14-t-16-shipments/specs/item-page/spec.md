## ADDED Requirements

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
