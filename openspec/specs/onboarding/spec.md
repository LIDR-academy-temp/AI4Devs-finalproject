# onboarding Specification

## Purpose
Takes a new user from Welcome through One last step, collecting their language, WhatsApp number, and age and terms acceptance, and gives them their group and first list so they can start right away.

## Requirements

### Requirement: Welcome lets a person choose a language and sign in

Welcome SHALL show the product name, a language selector, and Continue with Google (docs/02-UX-DESIGN.md §2.3, screen 1). Its language SHALL follow the browser, Spanish when the browser prefers neither, and changing the selector SHALL switch the screen right away and be remembered until onboarding (docs/02-UX-DESIGN.md §2.8).

#### Scenario: FR-37 Welcome follows the browser's language

- **GIVEN** a browser that prefers English
- **WHEN** a signed-out person opens the app
- **THEN** Welcome is in English, with its text from the English message file, and the document language is English
- Verified by a browser test.

#### Scenario: FR-37 choosing a language on Welcome switches the screen

- **GIVEN** Welcome in English
- **WHEN** the person chooses Spanish
- **THEN** the screen switches to Spanish without signing in

#### Scenario: AC-99 Welcome in English

- **GIVEN** a person who chose English on Welcome, in a browser that prefers Spanish
- **WHEN** they open Welcome
- **THEN** all its text is in English, from the English message file, and the document language is English
- Verified by a browser test.

#### Scenario: T-04 Welcome has no accessibility violations

- **WHEN** Welcome is checked in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

#### Scenario: T-17 Welcome after a failed sign-in has no accessibility violations

- **GIVEN** a person whose sign-in failed and who came back to Welcome
- **WHEN** Welcome shows that the sign-in didn't work, in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

### Requirement: Users go to the screen that matches their state

A signed-out person SHALL see Welcome for any page that needs sign-in. A signed-in user who hasn't completed onboarding SHALL be sent to One last step. A user who has completed it SHALL be sent from Welcome and One last step to their main screen (docs/02-UX-DESIGN.md §1, flows A and C, and §2.2), which is Lists for a member. The public pages `/about`, `/privacy`, and `/terms` are the exception: they SHALL open for everyone, without either redirect (FR-40, FR-41).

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

### Requirement: One last step collects the language, the age and terms acceptance, and the WhatsApp number

One last step SHALL show the language, prefilled with the Welcome choice, the "I am 18 or older and accept the terms" checkbox, and a WhatsApp number field with a country selector and automatic formatting (FR-02, FR-03, docs/02-UX-DESIGN.md §2.3 and §2.8). Changing the language SHALL switch the screen right away.

#### Scenario: AC-99 One last step in English

- **GIVEN** a new user who chose English on Welcome, in a browser that prefers Spanish
- **WHEN** they reach One last step
- **THEN** all its text is in English, country names are in English, and the number is formatted as it is written in English
- Verified by a browser test.

#### Scenario: AC-98 the Welcome language is prefilled and can be changed

- **GIVEN** a new user who chose Spanish on Welcome (docs/01-PRD.md §17.1, AC-98)
- **WHEN** they reach One last step, change the language to English, and continue
- **THEN** the language field showed Spanish, the screen switches to English, and English is saved as their language
- Verified by a browser test.

#### Scenario: AC-02 the user can't continue without the age and terms box

- **GIVEN** a new user on One last step (docs/01-PRD.md §17.1, AC-02)
- **WHEN** they try to continue without checking the 18-or-older box
- **THEN** they can't continue: the box is indicated, and the server refuses the request with 422 `VALIDATION_FAILED` and leaves the user not onboarded
- Verified by a browser test and an integration test of `POST /me/onboarding`.

#### Scenario: AC-03 an invalid WhatsApp number isn't saved

- **GIVEN** a new user on One last step (docs/01-PRD.md §17.1, AC-03)
- **WHEN** they enter a WhatsApp number that isn't a valid international number and continue
- **THEN** it isn't saved, and the field is indicated; the server refuses it with 422 `VALIDATION_FAILED` naming the field
- Verified by a browser test and an integration test of `POST /me/onboarding`.

#### Scenario: T-04 One last step has no accessibility violations

- **WHEN** One last step is checked in Spanish and in English on a phone-size screen, including with its fields indicated
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

#### Scenario: T-04 a failed save keeps what the user entered

- **GIVEN** a new user who filled in One last step
- **WHEN** saving fails because the connection drops
- **THEN** they see that it couldn't be saved, with what they entered still filled in (docs/02-UX-DESIGN.md §2.7)
- Verified by a browser test.

### Requirement: Completing onboarding saves the answers and starts the user's group

`POST /me/onboarding` SHALL save the language, the WhatsApp number in international format, and the time the terms were accepted, mark onboarding complete, and run getting started (BR-06) in the same transaction, then return the current user as `GET /me` does (FR-02, BR-01, BR-04). It SHALL require a signed-in user, not a completed onboarding.

#### Scenario: BR-06 completing onboarding gives a new user their group and first list

- **GIVEN** a signed-in user who hasn't completed onboarding and has no membership
- **WHEN** they send `POST /me/onboarding` with a language, a valid number, and the acceptance
- **THEN** the response is 200 with onboarding complete and one membership as owner of their new group, which has the first list, named in the chosen language
- Verified by an integration test.

#### Scenario: BR-04 the number is saved in international format

- **GIVEN** a new user
- **WHEN** they complete onboarding with a valid number written with spaces or dashes
- **THEN** the saved number is in international format, without spaces or dashes

#### Scenario: T-04 completing onboarding again changes nothing

- **GIVEN** a user who has completed onboarding
- **WHEN** they send `POST /me/onboarding` again with different answers
- **THEN** the response is 200 with their current account unchanged, and no second group is created

#### Scenario: T-04 onboarding without a session is rejected

- **WHEN** `POST /me/onboarding` has no session
- **THEN** the response is 401 `NOT_SIGNED_IN`

#### Scenario: T-04 a new user lands on their first list

- **GIVEN** a new user on One last step
- **WHEN** they complete it
- **THEN** they land on Lists, which shows their first list's name
- Verified by a browser test.

### Requirement: Onboarding through an invitation skips getting started

When `POST /me/onboarding` includes an invitation code that names a pending invitation that hasn't expired, getting started SHALL be skipped, because the user is signing up through that invitation (BR-06). Any other code SHALL be ignored, and getting started runs as usual.

#### Scenario: BR-06 completing onboarding with an invitation creates no group

- **GIVEN** a signed-in user who hasn't completed onboarding and has no membership, and a pending invitation
- **WHEN** they send `POST /me/onboarding` with valid answers and the invitation's code
- **THEN** the response is 200 with onboarding complete and no memberships, no group was created for them, and the invitation is still pending
- Verified by an integration test.

#### Scenario: BR-06 an invitation that no longer works doesn't stop getting started

- **GIVEN** a signed-in user who hasn't completed onboarding, and an invitation code that is expired, cancelled, accepted, declined, or matches none
- **WHEN** they send `POST /me/onboarding` with valid answers and that code
- **THEN** the response is 200, and they own a new group with its first list

### Requirement: One last step returns to the invitation

When a new user reaches One last step from an invitation, One last step SHALL send the invitation's code with the answers and, once completed, return the user to that invitation's screen instead of Lists (docs/02-UX-DESIGN.md §1, flow C, step 3).

#### Scenario: T-08 a new user from an invitation goes back to it

- **GIVEN** a new user who signed in from an invitation's screen
- **WHEN** they complete One last step
- **THEN** they are on that invitation's screen, and they have no group of their own
- Verified by a browser test.

### Requirement: One last step loads without a hydration error

One last step SHALL render the same in the server's HTML as in the browser's first render, so the browser doesn't render the page again when it loads (docs/08-WORK-TICKETS.md, T-36). The phone field's country selector SHALL offer every country once the page has loaded, with names and order from the browser in the page's language (FR-37, DESIGN.md Content Constraints); before that, it SHALL show the "choose a country" placeholder and the selected country, if any.

#### Scenario: T-36 One last step loads without a hydration error in Spanish and English

- **GIVEN** a new user signed in, with Spanish and then English as their language (docs/08-WORK-TICKETS.md, T-36)
- **WHEN** they open One last step, in Chromium and in WebKit
- **THEN** the page reports no hydration error, and the country selector offers every country with its name in that language
- Verified by a browser test with the scenario's name, which fails when the page reports a hydration error.

#### Scenario: T-36 a country chosen on One last step is saved

- **GIVEN** a new user on One last step, in Spanish and in English, whose country selector starts on the browser's region (docs/08-WORK-TICKETS.md, T-36)
- **WHEN** once the page has loaded, they choose a different country, enter a number from that country, accept the terms, and continue
- **THEN** they land on Lists, and the number is saved in international format with that country's calling code (BR-04)
- Verified by a browser test with the scenario's name.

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
