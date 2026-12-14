## MODIFIED Requirements

### Requirement: Editing an item uses the same form

Members SHALL open the form from the item page to edit an item while BR-19 allows it, with the fields filled in from the item; saving SHALL return to the item page with the changes (FR-16). Saving the form of an unavailable item SHALL send the edit even when no field changed, so the item returns to pending (BR-19, docs/02-UX-DESIGN.md flow G); for an item in any other status, saving with no changes SHALL return to the item page without sending anything. Opening the edit address of an item that can't be edited SHALL show its item page, and of an item the user can't see, the "not available" state (BR-13).

#### Scenario: T-10 a member edits an item

- **GIVEN** a member on the edit form of their pending item
- **WHEN** they change its name and notes and save
- **THEN** the item page shows the new name and notes
- Verified by a browser test.

#### Scenario: AC-50 a member saves an unavailable item without changing it

- **GIVEN** a member on the edit form of an unavailable item (docs/01-PRD.md §17.4, AC-50)
- **WHEN** they save without changing any field
- **THEN** the item page shows the item as pending, with I'll buy it and no unavailable note
- Verified by a browser test.

#### Scenario: BR-19 the edit address of a purchased item shows its page

- **GIVEN** the seed member Ana, and the seed's purchased item
- **WHEN** they open its edit address
- **THEN** they see the item page, with no Edit action
- Verified by a browser test.
