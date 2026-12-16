# purchases-screen Specification

## Purpose
The My purchases screen, where a user sees the items they reserved and the items they purchased and haven't shipped, across all their groups, and opens each one to continue (US-14, US-15, FR-21).

## Requirements

### Requirement: My purchases shows reserved items, then purchased items by group

My purchases SHALL show the items the user reserved, in a "Reserved" section with its count, then the items they purchased and haven't shipped, in one section per group with the group's name and count (FR-21, docs/02-UX-DESIGN.md §2.4), including purchased items in a group they have left (BR-11). Each card SHALL show the item's name, who it is for, its status naming the user, and its group when the reserved items come from two or more groups, and open the item's page. Only users with the My purchases tab SHALL reach the screen (FR-08, BR-13). Purchased items SHALL be selectable for shipping, as the requirement on selecting purchased items says.

#### Scenario: FR-21 a buyer's reserved and purchased items

- **GIVEN** the seed buyer Juan, who reserved one item, purchased another, and shipped two more in García Group
- **WHEN** he opens My purchases
- **THEN** he sees the reserved item under "Reserved" and the purchased item under García Group's purchased section, and not the shipped items
- Verified by a browser test.

#### Scenario: FR-08 a member who reserves an item gets My purchases

- **GIVEN** a member with no reserved or purchased items, who has no My purchases tab
- **WHEN** they reserve a pending item from its page
- **THEN** the My purchases tab appears, and My purchases lists the item as reserved
- Verified by a browser test.

### Requirement: My purchases has loading, empty, and error states

While My purchases loads, it SHALL show skeletons in place of the cards. With no reserved or purchased items, it SHALL show the My purchases empty state. A failure to load SHALL show the shell's error state with a way to try again (docs/02-UX-DESIGN.md §2.7).

#### Scenario: T-12 a buyer who hasn't reserved anything

- **GIVEN** a new buyer with no reserved or purchased items
- **WHEN** they open My purchases
- **THEN** they see the My purchases empty state
- Verified by a browser test.

### Requirement: My purchases works in both languages and is accessible

All text on My purchases SHALL come from the translation files in the user's language (FR-37), and the screen SHALL meet WCAG 2.1 AA from 360 px wide, with headings for its sections (docs/02-UX-DESIGN.md §2.8).

#### Scenario: T-12 My purchases has no accessibility violations

- **WHEN** My purchases with reserved and purchased items, and empty, is checked in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations, and the texts are those of the chosen language
- Verified by a browser test.

#### Scenario: T-17 My purchases with items selected has no accessibility violations

- **GIVEN** a buyer with purchased items in My purchases
- **WHEN** they select some of them, so the section's **Ship N selected** button is enabled, in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

### Requirement: Purchased items are selected and shipped one group at a time

Each purchased item SHALL have a checkbox, labeled with the item's name, in its card, before the link that opens the item. Each group's purchased section SHALL end with its own **Ship N selected** button, counting that section's selected items and disabled while none is selected. The button SHALL open the Mark as shipped sheet for that section's selected items only, so one shipment never mixes groups (BR-28, docs/02-UX-DESIGN.md §2.4). Reserved items SHALL have no checkbox. After the items are shipped, they SHALL leave My purchases, and when nothing is left the screen SHALL show its empty state, while the user still has the My purchases tab (FR-08).

#### Scenario: AC-73 a selection in two groups gives two separate shipments

- **GIVEN** a buyer with purchased items in two groups, on My purchases (docs/01-PRD.md §17, AC-73)
- **WHEN** they select one item in each group's section
- **THEN** each section's button reads **Ship 1 selected**, and the sheet each one opens is for that section's item only
- Verified by a browser test.

#### Scenario: FR-29 the button counts the section's selection

- **GIVEN** the seed buyer Juan on My purchases
- **WHEN** he looks at García Group's purchased section, then selects his purchased item
- **THEN** the section's button is disabled with nothing selected, then reads **Ship 1 selected**; the reserved item has no checkbox
- Verified by a browser test.

#### Scenario: BR-11 the former buyer ships from My purchases

- **GIVEN** a buyer whose membership in a group with two addresses ended, with one purchased item there; browser tests change no seed data
- **WHEN** they open My purchases, select the item, tap **Ship 1 selected**, choose the address that isn't the default, fill in the sheet, and tap **Done**
- **THEN** Ship to offered both of the group's addresses; after Done, the item is shipped, and with nothing left to ship and no buyer membership, My purchases is no longer one of their tabs (FR-08), so the screen shows that the page isn't available
- Verified by a browser test.
