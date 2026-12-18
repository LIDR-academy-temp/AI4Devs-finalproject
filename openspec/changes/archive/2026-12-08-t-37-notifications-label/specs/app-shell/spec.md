## ADDED Requirements

### Requirement: Every screen formats its text without errors

Every screen, inside and outside the app shell, SHALL format each translated text with every variable it needs, so no screen logs a formatting error, in the browser or on the server, in Spanish or English, and no screen shows a message key instead of its text (FR-37; docs/08-WORK-TICKETS.md, T-37). Formatting a text without its variables SHALL fail the project's checks before it is merged.

#### Scenario: T-37 no screen shows an unformatted text in Spanish or English

- **GIVEN** a user with Spanish and then English as their language: signed out, then signed in before onboarding, then a member of their own group and a buyer in another (docs/08-WORK-TICKETS.md, T-37)
- **WHEN** they open Welcome, an invitation, One last step, Lists, the item form, an item page, People, Group, To buy, My purchases, and Profile, in Chromium and in WebKit
- **THEN** no screen's text or accessible names contain a variable left unfilled, such as `{name}`, or a message key
- Verified by a browser test with the scenario's name. A production build shows a text formatted without its variables as written instead of logging an error, so the test checks what the screen shows.

#### Scenario: T-37 no screen logs a formatting error in development

- **GIVEN** the app running in development, where formatting errors are logged (docs/08-WORK-TICKETS.md, T-37)
- **WHEN** each screen in the scenario above is opened in Spanish and in English
- **THEN** neither the browser console nor the server's output shows a formatting error
- Verified by a documented manual check, recorded in the pull request.

#### Scenario: T-37 a text formatted without its variables fails a test

- **GIVEN** a translated text that has a variable (docs/08-WORK-TICKETS.md, T-37)
- **WHEN** code formats it without a value for that variable
- **THEN** the type check fails on that call, and if it ran, the translation library would report a formatting error
- Verified by a unit test with the scenario's name, which the type check fails if the call compiles, and by the type check in CI.

### Requirement: The notifications region and its announcements are in the page's language

The region that holds the success toast SHALL be named with the translated notifications text, including its keyboard shortcut, and each toast SHALL be announced to screen readers after the translated word for a notification, both in the page's language (FR-37; docs/02-UX-DESIGN.md §2.7 and §2.10; docs/08-WORK-TICKETS.md, T-37).

#### Scenario: T-37 the notifications region is named in the page's language

- **GIVEN** a member, with Spanish and then English as their language (docs/08-WORK-TICKETS.md, T-37)
- **WHEN** they open Group, in Chromium and in WebKit
- **THEN** the notifications region's accessible name is the notifications text in that language, with the F8 shortcut
- Verified by a browser test with the scenario's name.

#### Scenario: T-37 a toast is announced after the translated word for a notification

- **GIVEN** a member in Group with a pending invitation, with Spanish and then English as their language (docs/08-WORK-TICKETS.md, T-37)
- **WHEN** they cancel the invitation and the success toast appears
- **THEN** screen readers are given the word for a notification in that language followed by the toast's message, and never a message key
- Verified by a browser test with the scenario's name.
