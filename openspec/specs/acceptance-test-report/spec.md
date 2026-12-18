# acceptance-test-report Specification

## Purpose
TBD - created by archiving change t-17-e2e-core-cycle. Update Purpose after archive.

## Requirements

### Requirement: Every M1 acceptance criterion has a named test

Every acceptance criterion tagged M1 in docs/01-PRD.md §17 SHALL have at least one automated test whose name starts with its ID (docs/07-SECURITY-AND-TESTING.md §2.6). A unit test SHALL fail, naming the criteria, when one has none. A test declared as skipped, to do, or expected to fail doesn't count; a test that skips itself in one browser and runs in the other does.

#### Scenario: T-17 every acceptance criterion tagged M1 has a test

- **GIVEN** the acceptance criteria tagged M1 in docs/01-PRD.md §17, and the unit, integration, and browser tests in `tests/`
- **WHEN** the unit tests run
- **THEN** each M1 criterion has at least one test whose name starts with its ID, or the test fails and lists the criteria without one
- Verified by a unit test.

#### Scenario: T-17 every acceptance criterion tagged M1 has a passing test

- **GIVEN** the tests named after the M1 criteria
- **WHEN** CI runs the pull request's checks
- **THEN** the unit, integration, and browser test checks pass
- Verified by the pull request's CI run.

### Requirement: A report lists each M1 criterion and its tests

The repository SHALL keep a document that lists every acceptance criterion tagged M1, grouped as in docs/01-PRD.md §17, with each test that covers it: its level (unit, integration, or browser), its file, and its name. The document SHALL be generated from the PRD and the tests by one command, refer to criteria by ID without copying their text, and say how it is produced. A unit test SHALL fail when the committed list differs from what the command produces.

#### Scenario: T-17 the report lists each criterion and its test

- **GIVEN** the generated report
- **WHEN** it is read
- **THEN** it has one entry for each of the M1 criteria, in the PRD's order, and each entry names at least one test by level, file, and name
- Verified by a unit test.

#### Scenario: T-17 the report is up to date

- **GIVEN** a change that adds, renames, or removes a test named after an M1 criterion, or changes a criterion's milestone, without generating the report again
- **WHEN** the unit tests run
- **THEN** the test fails and says to run the command that generates the report
- Verified by a unit test.

### Requirement: The domain services meet the coverage target

The domain services (`src/server/services`) SHALL keep at least 80% line coverage over the unit and integration tests, and CI SHALL fail below it (docs/07-SECURITY-AND-TESTING.md §2.6).

#### Scenario: T-17 the domain services meet the coverage target

- **GIVEN** the unit and integration tests
- **WHEN** CI runs them with coverage
- **THEN** line coverage of `src/server/services` is at least 80%, and the check fails below it
- Verified by the pull request's CI run.
