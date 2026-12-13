## REMOVED Requirements

### Requirement: Empty states give guidance

**Reason**: Its scenario checks a placeholder screen, and T-12 builds the last tab screens that showed one. The rule itself stays, in "Screens with nothing to show use the shared empty state".
**Migration**: None. The placeholder screen and its text are removed; empty screens keep the shared empty state.

## ADDED Requirements

### Requirement: Screens with nothing to show use the shared empty state

Screens with nothing to show SHALL use one shared empty state: an icon, the message from the translation files that says what to do next, and an optional action (docs/02-UX-DESIGN.md §2.7).

#### Scenario: T-12 an empty screen uses the empty state

- **GIVEN** a new buyer whose group has no pending items
- **WHEN** they open To buy
- **THEN** they see the shared empty state with To buy's message from the translation files
- Verified by a browser test.
