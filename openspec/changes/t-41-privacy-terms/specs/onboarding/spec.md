# Spec Delta

## MODIFIED Requirements

### Requirement: Users go to the screen that matches their state

A signed-out person SHALL see Welcome for any page that needs sign-in. A signed-in user who hasn't completed onboarding SHALL be sent to One last step. A user who has completed it SHALL be sent from Welcome and One last step to their main screen (docs/02-UX-DESIGN.md §1, flows A and C, and §2.2), which is Lists for a member. The About page, the Privacy Policy, and the Terms of Service (`/about`, `/privacy`, and `/terms`) are the exception: they SHALL open for everyone, without either redirect (FR-40, FR-41).

#### Scenario: T-04 a signed-out person is sent to Welcome

- **GIVEN** a signed-out person
- **WHEN** they open Profile or Lists
- **THEN** they see Welcome
- Verified by a browser test.

#### Scenario: T-04 a new user is sent to One last step

- **GIVEN** a user who signed in for the first time
- **WHEN** they open Welcome, Lists, or Profile
- **THEN** they see One last step
- Verified by a browser test.

#### Scenario: T-04 an onboarded user skips onboarding

- **GIVEN** a user who has completed onboarding
- **WHEN** they open Welcome or One last step
- **THEN** they see Lists

#### Scenario: FR-08 a user who is only a buyer lands on To buy

- **GIVEN** the seed user who is only a buyer
- **WHEN** they open Welcome
- **THEN** they see To buy
- Verified by a browser test.

#### Scenario: T-41 a new user reads the public pages without being sent to One last step

- **GIVEN** a user who signed in for the first time
- **WHEN** they open `/about`, `/privacy`, or `/terms`
- **THEN** they see that page, not One last step
- Verified by a browser test (legal-pages, "T-41 a signed-in user reads the public pages in their own language").

## ADDED Requirements

### Requirement: Welcome shows the logo, says what the app does, and links to the public pages

Welcome SHALL open with the ComproParaTi logo in place of the shopping-bag tile (DESIGN.md, Logo). Below its card, it SHALL show one sentence on what the app does, followed by links to the About page, the Privacy Policy, and the Terms of Service (FR-40, FR-41, docs/02-UX-DESIGN.md §2.3, screen 1).

#### Scenario: AC-105 Welcome links to the Privacy Policy and the Terms of Service

- **GIVEN** a person who isn't signed in, on Welcome (docs/01-PRD.md §17.1, AC-105)
- **WHEN** they read below the card and follow the Privacy Policy link, then go back and follow the Terms of Service link
- **THEN** Welcome says what the app does, and each link opens its page
- Verified by a browser test.

#### Scenario: T-41 Welcome links to the About page

- **GIVEN** a person who isn't signed in, on Welcome
- **WHEN** they follow the About ComproParaTi link
- **THEN** the About page opens
- Verified by a browser test.

#### Scenario: T-41 Welcome shows the logo

- **WHEN** a person who isn't signed in opens Welcome
- **THEN** the logo is shown above the product name, hidden from screen readers since the heading names the product, and the shopping-bag tile is gone
- Verified by a browser test.

### Requirement: One last step links to the legal pages it asks the user to accept

One last step SHALL open with the ComproParaTi logo in place of the shopping-bag tile (DESIGN.md, Logo). Under the age and terms checkbox, it SHALL show a line that links to the Terms of Service and the Privacy Policy (FR-40, FR-03). The links SHALL open in a new tab and say so to screen readers, so the form keeps what the user entered. The checkbox's text and behavior SHALL NOT change (BR-01).

#### Scenario: AC-106 opening the Terms of Service from One last step keeps the answers

- **GIVEN** a new user who chose a language, checked the box, and entered a WhatsApp number on One last step (docs/01-PRD.md §17.1, AC-106)
- **WHEN** they follow the Terms of Service link
- **THEN** the Terms of Service open in a new tab, and One last step still shows what they entered
- Verified by a browser test.

#### Scenario: T-41 One last step links to the Privacy Policy

- **GIVEN** a new user on One last step
- **WHEN** they follow the Privacy Policy link
- **THEN** the Privacy Policy opens in a new tab
- Verified by a browser test.

#### Scenario: T-41 One last step's legal links have a 48 px tap area

- **GIVEN** a new user on One last step
- **WHEN** they tap just above or below the middle of either link
- **THEN** the tap lands on that link, since each has a tap area at least 48 px tall (DESIGN.md, Touch and Interaction Targets)
- Verified by a browser test.

#### Scenario: T-41 One last step shows the logo

- **WHEN** a new user reaches One last step
- **THEN** the logo is shown above the title, hidden from screen readers, and the shopping-bag tile is gone
- Verified by a browser test.
