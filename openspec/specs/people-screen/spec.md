# people-screen Specification

## Purpose
The People screen and the person page, where members keep each person's name, free-form details, and notes, so buyers don't have to ask (US-09, FR-09, FR-10, FR-39; docs/02-UX-DESIGN.md §2.3, §2.4).

## Requirements

### Requirement: People lists the current group's people

People, at `/people`, SHALL show the current group's people sorted by name, each with their details and notes, and an **Add** button that opens the new person form. Opening a person SHALL open their person page (docs/02-UX-DESIGN.md §2.3).

#### Scenario: FR-09 a member sees the group's people

- **GIVEN** the seed member Ana
- **WHEN** they open People
- **THEN** they see Anthony, Grandma, and Mom, with Anthony's details "Shoe: 4" and "Shirt: M"
- Verified by a browser test.

### Requirement: People with no one in it gives guidance

When the current group has no people, People SHALL show the shared empty state with "No people yet. Add the first one." and an action that opens the new person form (docs/02-UX-DESIGN.md §2.7).

#### Scenario: T-13 a new member's People is empty

- **GIVEN** a new user who has completed onboarding
- **WHEN** they open People
- **THEN** they see the empty state with its message, and its action opens the new person form
- Verified by a browser test.

### Requirement: The person page edits a person's name, details, and notes

The person page, at `/people/[recipientId]`, SHALL show the person's name, one row per detail with its name and value and a button to delete the row, **Add detail**, and the notes, filled in from the person. Saving SHALL store the changes and return to People (docs/02-UX-DESIGN.md §2.4).

#### Scenario: AC-35 a member adds a detail on Anthony's page

- **GIVEN** a member on the page of a person named Anthony, who has an item (docs/01-PRD.md §17.3, AC-35)
- **WHEN** they tap **Add detail**, enter "Hair dye" and "brown 5.3", and save
- **THEN** People shows the detail with Anthony's, and Anthony's item page shows it with his details
- Verified by a browser test.

#### Scenario: FR-10 a member deletes a detail and edits the notes

- **GIVEN** a member on the page of a person with two details
- **WHEN** they delete the first row, change the notes, and save
- **THEN** reopening the person shows only the second detail and the new notes
- Verified by a browser test.

### Requirement: A new person starts with suggested details

The new person form, at `/people/new`, SHALL start with two rows named "Clothing" and "Shoe", with empty values, that can be deleted. On save, a suggested row whose value is still empty SHALL be left out. Saving SHALL create the person in the current group and return to People (docs/02-UX-DESIGN.md §2.4).

#### Scenario: T-13 a member adds a person with one suggestion filled in

- **GIVEN** a member on the new person form
- **WHEN** they enter a name, fill in only the "Shoe" value, and save
- **THEN** People shows the new person with "Shoe" and its value, and no "Clothing" detail
- Verified by a browser test.

### Requirement: A person has at most 20 details

**Add detail** SHALL NOT add a row when the person already has 20 detail rows, and the page SHALL say that 20 is the limit (FR-39, BR-32).

#### Scenario: AC-36 a member can't add a 21st detail

- **GIVEN** a member on the page of a person with 20 details (docs/01-PRD.md §17.3, AC-36)
- **WHEN** they try to add another detail
- **THEN** no row is added, they are told 20 is the limit, and the person still has 20 details after saving
- Verified by a browser test.

### Requirement: Person fields are checked as the user types and on save

Each field SHALL be checked against BR-32 on save, and again as the user types once it has been checked (FR-39). A failing field SHALL be indicated under it, and the person SHALL NOT be saved. A detail row with only one of its two parts filled in SHALL be indicated, except a suggested row left empty. Text fields SHALL show a character counter near their limit and stop accepting text at it. A server field error SHALL be shown the same way, and the form SHALL keep what the user typed.

#### Scenario: BR-32 a member saves a person with no name

- **GIVEN** a member on the new person form
- **WHEN** they save without a name
- **THEN** the person is not saved, and the name field is indicated
- Verified by a browser test.

#### Scenario: BR-32 a detail with a name and no value is indicated

- **GIVEN** a member on a person's page
- **WHEN** they add a detail with a name and no value, and save
- **THEN** the person is not saved, and the row's value is indicated
- Verified by a browser test.

### Requirement: Only members reach People and the person page

A user who is only a buyer, and a member opening a person outside their groups, SHALL see the "not available" state on People, the new person form, and the person page (BR-12, BR-13).

#### Scenario: AC-37 a user who is only a buyer opens People and a person page

- **GIVEN** the seed user who is only a buyer, and the address of Anthony's page (docs/01-PRD.md §17.3, AC-37)
- **WHEN** they open People, the new person form, and Anthony's page
- **THEN** each shows the "not available" state, with nothing about Anthony
- Verified by a browser test.

### Requirement: People and the person page load and work in both languages

While People or the person page loads, the shell SHALL stay visible and the content SHALL show skeletons (docs/02-UX-DESIGN.md §2.7). All text SHALL come from the translation files in Spanish and English. Each field SHALL have a visible label, and the row delete buttons SHALL name the detail they delete.

#### Scenario: T-13 the person page in Spanish

- **GIVEN** a member whose language is Spanish
- **WHEN** they open the new person form
- **THEN** its title, labels, suggested rows, and buttons are in Spanish
- Verified by a browser test.

#### Scenario: T-13 People and the person page have no accessibility violations

- **WHEN** People, empty and with people, and the person page, empty, with field errors, and at 20 details, are checked in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

#### Scenario: T-17 the person page after a failed save has no accessibility violations

- **GIVEN** a member on the new person form whose save got no answer
- **WHEN** the form shows that the person couldn't be saved, in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.
