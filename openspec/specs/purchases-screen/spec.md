# purchases-screen Specification

## Purpose
The My purchases screen, where a user sees the items they reserved and the items they purchased and haven't shipped, across all their groups, and opens each one to continue (US-14, US-15, FR-21).

## Requirements

### Requirement: My purchases shows reserved items, then purchased items by group

My purchases SHALL show the items the user reserved, in a "Reserved" section with its count, then the items they purchased and haven't shipped, in one section per group with the group's name and count (FR-21, docs/02-UX-DESIGN.md §2.4), including purchased items in a group they have left (BR-11). Each card SHALL show the item's name, who it is for, its status naming the user, and its group when the reserved items come from two or more groups, and open the item's page. Only users with the My purchases tab SHALL reach the screen (FR-08, BR-13). Selecting items to ship is added by T-16.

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
