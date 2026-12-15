# T-39 Role description on the Invitation screen

**Issue:** [#109](https://github.com/ojordan0/AI4Devs-finalproject/issues/109) · **Ticket:** [docs/08-WORK-TICKETS.md, T-39](../../../docs/08-WORK-TICKETS.md#t-39-role-description-on-the-invitation-screen) · **Branch:** `feat/t-39-invitation-role-description`

**Covers:** Epic E-02. Stories: none. Functional requirements: FR-06 (the Invitation screen it extends). Business rules: none. Acceptance criteria: none; the scenarios are named after the ticket ([Security and testing §2.6](../../../docs/07-SECURITY-AND-TESTING.md#26-coverage-targets)).

## Why

The Invitation screen names the role, member or buyer, but not what it means, so a person with little digital experience accepts without knowing what they will do in the group. [UX §2.3](../../../docs/02-UX-DESIGN.md#23-screens), screen 3, now gives the screen one line on what the role does, and [UX §2.10](../../../docs/02-UX-DESIGN.md#210-spanish-interface-strings) has its text in both languages. T-23 left the line out because a design ticket changes no content; T-39 adds it.

## What Changes

- **The role line (UX §2.3, screen 3):** under "You're invited as" and the role, the screen shows one line for the invitation's role, with the text from UX §2.10:
  - member: "You'll request products, keep each person's details, and manage the group's lists."
  - buyer: "You'll see what the family needs, reserve items, buy them, and record shipments."
- **Where it shows:** in both states that show the invitation, signed out (with **Continue with Google**) and signed in, ready to accept. The "no longer valid" and "already in this group" messages don't show the invitation, so they get no line.
- **Look:** the role row of `design/stitch/03-invitation`: the line sits inside the role block, below the label and the role pill, styled with DESIGN.md's tokens. The Stitch screen's "Tu rol asignado:" and its draft text are ignored; the label stays "You're invited as" and the line comes from the translation files.
- **Translations:** two new messages in `src/i18n/en.json` and `src/i18n/es.json`, one per role, and the regenerated `src/i18n/en.d.json.ts`.
- **Documents:** `design/screens.md`'s Invitation row lists T-39 among the tickets that build the screen. UX §2.3 and §2.10 already describe the line, so no other document changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `invitation-screen`: the screen also shows what the invitation's role lets the person do, signed out and signed in.

## Non-goals

| Left out | Owner |
| --- | --- |
| Any other text from the Stitch screen not in UX §2.10 ("Te invita personalmente", "Tu rol asignado:", "Compras familiares sin enredos", the inviter's photo) | Not defined by UX; DESIGN.md says the Stitch text is a draft |
| A role description anywhere else, for example the Invite sheet in Group or "Invited as {type}" in pending invitations | Not asked for by UX §2.3 or the ticket |
| Changes to the invitation API, `InvitationPreview`, or the page's loading | Not needed: the screen already has the invitation's type |

## Impact

- **Components (existing):** `src/app/(public)/invitations/[code]/invitation-screen.tsx` (`InvitationDetails`, which both the signed-out and the ready state use). The page (`page.tsx`) and `invitation-actions.tsx` don't change.
- **Translations (existing files):** `src/i18n/en.json`, `src/i18n/es.json`, and the generated `src/i18n/en.d.json.ts`, under the existing `invitation` namespace.
- **Tests (existing file):** `tests/e2e/invitations.spec.ts` gains the browser tests for the line; the existing accessibility test covers the screen's states with the line in them.
- **Documents (existing):** `design/screens.md`, Invitation row.
- **Endpoints, tables, services:** none.
