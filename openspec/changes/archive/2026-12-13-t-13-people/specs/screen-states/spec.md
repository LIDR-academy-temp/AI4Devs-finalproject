# Spec Delta

## MODIFIED Requirements

### Requirement: Empty states give guidance

Screens with nothing to show SHALL use one shared empty state: an icon, the message from the translation files that says what to do next, and an optional action (docs/02-UX-DESIGN.md §2.7). The shell's placeholder screens SHALL use it.

#### Scenario: T-05 a placeholder screen uses the empty state

- **GIVEN** the seed user who is only a buyer
- **WHEN** they open To buy
- **THEN** they see the shared empty state with the placeholder message from the translation files
- Verified by a browser test.
