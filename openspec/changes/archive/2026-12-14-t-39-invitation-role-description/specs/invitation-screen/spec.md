## ADDED Requirements

### Requirement: The Invitation screen says what the role lets the person do

Wherever the Invitation screen shows the invitation, signed out and signed in, it SHALL show, under "You're invited as" and the role, one line on what that role does in the group: the member's line for a member invitation and the buyer's line for a buyer invitation, with their text from the translation files (docs/02-UX-DESIGN.md §2.3, screen 3, and §2.10; FR-06). The line SHALL sit in the role block, as in the role row of `design/stitch/03-invitation`, built to DESIGN.md. The screens that show only a message, no longer valid and already in the group, SHALL show no line.

#### Scenario: T-39 a signed-out person sees what a buyer does

- **GIVEN** the seed's pending buyer invitation, and a signed-out person, in Spanish and in English
- **WHEN** they open its link
- **THEN** under the role they see the buyer's line, in their language, and not the member's line
- Verified by a browser test.

#### Scenario: T-39 a signed-in user sees what a member does

- **GIVEN** a member invitation, and a new, onboarded user, in Spanish and in English
- **WHEN** they open its link and the screen offers **Accept** and **Decline**
- **THEN** under the role they see the member's line, in their language, and not the buyer's line
- Verified by a browser test.

#### Scenario: T-39 a message screen shows no role line

- **WHEN** someone opens the seed's expired invitation, and a seed member of the García Group opens the seed's pending buyer invitation to it
- **THEN** each sees only its message, with neither role's line
- Verified by a browser test.

#### Scenario: T-39 the screen with the line at 360 px and 1280 px

- **WHEN** the Invitation screen is checked signed out and ready to accept, for a member and a buyer invitation, in Spanish and in English, at 360 px and 1280 px
- **THEN** the line follows DESIGN.md and the role row of `design/stitch/03-invitation`, wraps without overflowing, and the existing accessibility checks report no violations
- Verified by a manual check recorded in the pull request, and by the existing accessibility browser test for the screen's states.
