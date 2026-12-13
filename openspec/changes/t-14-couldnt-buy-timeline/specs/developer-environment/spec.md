## MODIFIED Requirements

### Requirement: Pages take their text from the translation files

Every page SHALL take all its visible text and its title from the translation files, in the language chosen for the request, following FR-37, and SHALL format dates and numbers in that language, following FR-38. Times of day SHALL be shown in the device's time zone, which the browser sends with each request; until it has, or when its value isn't a valid time zone, UTC SHALL be used. Calendar dates, which have no time of day, SHALL show the day they were saved with in every time zone. Text written by users SHALL be shown as written.

#### Scenario: Page text comes from the message files

- **WHEN** Welcome is rendered for a browser that prefers Spanish
- **THEN** its visible text and title match the entries in the Spanish message file, and the document language is Spanish

#### Scenario: T-04 the message files have the same keys

- **WHEN** the Spanish and English message files are compared
- **THEN** they have the same keys and no empty message
- Verified by the existing unit test.

#### Scenario: AC-99 dates and numbers use the English format

- **GIVEN** the language English
- **WHEN** the calendar date October 18, 2026 and the numbers 8 and 1,250 are formatted with the app's formats
- **THEN** the short date is 10/18/2026, the long date is October 18, 2026, and the numbers are 8 and 1,250
- Verified by a unit test.

#### Scenario: FR-38 dates and numbers use the Spanish format

- **GIVEN** the language Spanish
- **WHEN** the same date and numbers are formatted
- **THEN** the short date is 18/10/2026, the long date is 18 de octubre de 2026 (DESIGN.md, Content Constraints), and the numbers follow Spanish grouping
- Verified by a unit test.

#### Scenario: FR-38 a calendar date shows the same day everywhere

- **GIVEN** a calendar date with no time, such as a ship date
- **WHEN** it is formatted on the server and in the browser, with the page in any time zone
- **THEN** it shows the same day it was saved with
- Verified by a unit test.

#### Scenario: FR-38 a time of day follows the device's time zone

- **GIVEN** the moment 2026-12-14T01:30:00Z
- **WHEN** it is formatted with the date-and-time format for a device in America/Havana, in English and in Spanish
- **THEN** it shows December 13, 2026 at 8:30 PM in English, and the same day and time in Spanish order and words
- Verified by a unit test.

#### Scenario: FR-38 the server uses the time zone the browser sent

- **WHEN** the time zone sent by the browser is America/Havana, missing, or a value that isn't a time zone, such as "Mars/Base"
- **THEN** the page's time zone is America/Havana in the first case and UTC in the other two
- Verified by a unit test.

#### Scenario: FR-38 the browser sends its time zone

- **GIVEN** a browser whose time zone is America/Havana, with no time zone sent yet
- **WHEN** it opens a page in the app
- **THEN** the app's time zone cookie holds America/Havana, and the page shows times of day in that zone after it refreshes
- Verified by a browser test, with the browser's time zone set by the test.
