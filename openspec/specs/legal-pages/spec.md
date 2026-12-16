# legal-pages Specification

## Purpose
Lets anyone, signed in or not, read what ComproParaTi is, its Privacy Policy, and its Terms of Service, in their language: the public pages Google's brand verification needs. It covers what the About page says, what the Privacy Policy must disclose, and the app icons that carry the logo.

## Requirements

### Requirement: Anyone reads the Privacy Policy and the Terms of Service

The app SHALL serve the Privacy Policy at `/privacy` and the Terms of Service at `/terms` to anyone, signed in or not, onboarded or not, without redirecting them (FR-40). Each page's language SHALL follow the page language rules (FR-37, docs/02-UX-DESIGN.md §2.8). A person who isn't signed in SHALL see the language selector, as on Welcome. All text SHALL come from the translation files.

#### Scenario: AC-103 a person who isn't signed in reads the Privacy Policy

- **GIVEN** a person who isn't signed in, in a browser that prefers English (docs/01-PRD.md §17.1, AC-103)
- **WHEN** they open `/privacy`
- **THEN** the Privacy Policy is shown in English, with the effective date and the contact address, and the document language is English
- Verified by a browser test.

#### Scenario: AC-104 a person who isn't signed in reads the Terms of Service

- **GIVEN** a person who isn't signed in, in a browser that prefers English (docs/01-PRD.md §17.1, AC-104)
- **WHEN** they open `/terms`
- **THEN** the Terms of Service are shown in English, with the effective date and the contact address, and the document language is English
- Verified by a browser test.

#### Scenario: AC-99 the Privacy Policy in English

- **GIVEN** a person who chose English on Welcome, in a browser that prefers Spanish (docs/01-PRD.md §17.1, AC-99)
- **WHEN** they open `/privacy`
- **THEN** all its text is in English, from the English message file, with the date formatted in English, and the document language is English
- Verified by a browser test.

#### Scenario: AC-99 the Terms of Service in English

- **GIVEN** a person who chose English on Welcome, in a browser that prefers Spanish (docs/01-PRD.md §17.1, AC-99)
- **WHEN** they open `/terms`
- **THEN** all its text is in English, from the English message file, with the date formatted in English, and the document language is English
- Verified by a browser test.

#### Scenario: T-41 a signed-in user reads the public pages in their own language

- **GIVEN** a user who hasn't finished onboarding, and an onboarded user whose language is Spanish, both in a browser that prefers English
- **WHEN** each opens `/about`, `/privacy`, and `/terms`
- **THEN** each page is shown without a redirect, in Spanish for the onboarded user, and without the language selector
- Verified by a browser test.

#### Scenario: T-41 choosing a language on a legal page switches it

- **GIVEN** a person who isn't signed in, on `/privacy` in English
- **WHEN** they choose Spanish
- **THEN** the page switches to Spanish, and Welcome then opens in Spanish
- Verified by a browser test.

#### Scenario: T-41 the public pages have no accessibility violations

- **WHEN** `/about`, `/privacy`, and `/terms` are checked in Spanish and in English on a phone-size screen
- **THEN** the automated accessibility checks report no violations
- Verified by a browser test.

### Requirement: Anyone reads the About page

The app SHALL serve the About page at `/about` to anyone, signed in or not, onboarded or not, without redirecting them (FR-41). It SHALL follow the same language rules as the legal pages, with the language selector for a person who isn't signed in. It is the home page given to Google.

#### Scenario: AC-99 the About page in English

- **GIVEN** a person who chose English on Welcome, in a browser that prefers Spanish (docs/01-PRD.md §17.1, AC-99)
- **WHEN** they open `/about`
- **THEN** all its text is in English, from the English message file, and the document language is English
- Verified by a browser test.

### Requirement: The About page says what ComproParaTi is and does

The About page SHALL have the contents of docs/02-UX-DESIGN.md §2.3, screen 15, with the strings of §2.10: what the app is; the four steps of the cycle; that it is free, has no ads, sells nothing, and handles no money; what it receives from the Google account and why; who can use it (BR-01) and a **Get started** link to `/`; links to both legal pages; and the contact address from `SUPPORT_EMAIL`.

#### Scenario: AC-107 a person who isn't signed in reads what ComproParaTi is

- **GIVEN** a person who isn't signed in, in a browser that prefers English (docs/01-PRD.md §17.1, AC-107)
- **WHEN** they open `/about`, then follow **Get started**
- **THEN** the page is shown in English with the language selector, says what the app does, lists the four steps, says how it uses the Google account, links to the Privacy Policy and the Terms of Service, and shows the contact address; **Get started** opens Welcome
- Verified by a browser test.

#### Scenario: T-41 the About page links to the legal pages

- **GIVEN** a person who isn't signed in, on `/about` in Spanish
- **WHEN** they follow the Privacy Policy link, go back, and follow the Terms of Service link
- **THEN** each link opens its page in Spanish
- Verified by a browser test.

#### Scenario: T-41 the About page claims nothing the app doesn't do

- **WHEN** the About page's messages are read in Spanish and in English
- **THEN** they state only what milestone 1 does, and show no users, figures, prices, partners, or delivery times (DESIGN.md, Content Constraints; PRODUCT.md, Evidence on Hand)
- Verified by a documented manual check recorded in the pull request.

### Requirement: The legal pages show their date, their contact, and a way back

Each legal page SHALL show its effective date, formatted in the page's language, and the contact address set in `SUPPORT_EMAIL`. It SHALL link back to the app's start, which takes each person to the screen that matches their state.

#### Scenario: T-41 the legal pages show their date, contact, and a way back

- **GIVEN** a person who isn't signed in, on `/privacy` in Spanish
- **WHEN** they read the page and follow the link back
- **THEN** the page showed its effective date formatted in Spanish and the contact address as an email link, and the link back opened Welcome
- Verified by a browser test.

### Requirement: The Privacy Policy makes the required disclosures

The Privacy Policy SHALL include every disclosure in the checklist of design decision 6, in both languages, and SHALL describe only what the app does as docs/01-PRD.md, docs/04-DATA-MODEL.md, docs/06-INFRASTRUCTURE.md, and docs/07-SECURITY-AND-TESTING.md define it. The checklist covers the California Consumer Privacy Act as amended by the CPRA, CalOPPA, and Google's API Services User Data Policy.

#### Scenario: T-41 the Privacy Policy has every required section in both languages

- **GIVEN** the checklist of required disclosures (design decision 6)
- **WHEN** the Privacy Policy's messages are read in Spanish and in English
- **THEN** each checklist item has its section, and both languages have the same sections in the same order
- Verified by a unit test over the translation files, and by a documented manual check of each section's content against the checklist, recorded in the pull request.

#### Scenario: T-41 the Privacy Policy states what it doesn't do

- **WHEN** a person reads the Privacy Policy
- **THEN** it says that personal information isn't sold or shared, isn't used for ads, and that no analytics run. It also says how Global Privacy Control and Do Not Track signals are treated.
- Verified by the manual check of the checklist, recorded in the pull request.

### Requirement: The Terms of Service set the conditions of use

The Terms of Service SHALL cover the sections in design decision 7, in both languages. Among them:

- only people 18 or older may have an account (BR-01);
- the app holds no money and sells nothing;
- the members and buyers of a group arrange purchases and payments among themselves.

#### Scenario: T-41 the Terms of Service have every required section in both languages

- **WHEN** the Terms of Service's messages are read in Spanish and in English
- **THEN** each section in design decision 7 is present, and both languages have the same sections in the same order
- Verified by a unit test over the translation files, and by a documented manual check recorded in the pull request.

### Requirement: The app's icons are the ComproParaTi logo

The browser tab icon and the home-screen icon SHALL be the ComproParaTi logo, white mark on the green tile (DESIGN.md, Logo).

#### Scenario: T-41 the page declares the logo as its icons

- **WHEN** any page is opened
- **THEN** it links a browser icon and an Apple touch icon, and both addresses answer with the logo image
- Verified by a browser test.
