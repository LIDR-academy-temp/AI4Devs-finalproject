## Context

`InvitationDetails` in `src/app/(public)/invitations/[code]/invitation-screen.tsx` renders the invitation card for both states that show it, signed out and ready to accept. Its role block is a `bg-muted` row with the "You're invited as" label on the left and the role pill (icon and `common.membershipTypes.<type>`) on the right, wrapping on narrow screens. The component already receives the invitation's `type`, so the line needs no new data.

The Stitch role row (`design/stitch/03-invitation`) keeps the label and pill on the first row and puts the description below them, in body text on the same muted surface.

Translations are type-checked through the generated `src/i18n/en.d.json.ts` (T-37), and the unit tests in `tests/unit/translations.test.ts` check that every message formats in both languages and that the Spanish and English files have the same keys and variables.

## Goals / Non-Goals

**Goals:**

- The line appears in the role block in both states, from the translation files, matching the Stitch role row with DESIGN.md's tokens.
- Browser tests find the line by its translated text, so a wrong role or a missing translation fails them.

**Non-Goals:**

- Restyling anything else on the screen; T-23 already checked it against DESIGN.md and the Stitch screen.

## Decisions

### 1. Two messages, `invitation.roleDescription.member` and `invitation.roleDescription.buyer`

Each role's line is its own message under the existing `invitation` namespace, picked with the invitation's type, as `common.membershipTypes.<type>` already is.

- *Alternative: one message with `{type, select, ...}`.* Two whole sentences inside a select are harder for a translator to read and edit, and the select's `other` branch would silently give any future type the buyer's line.

### 2. The role block becomes a column: the existing row, then the line

The block keeps `bg-muted`, its padding and radius, and the current row with the label and pill unchanged, and adds a paragraph below it in `text-body-lg` with `text-muted-foreground`, the body style the screen already uses for "Sign in to accept the invitation." The text wraps; nothing is truncated (DESIGN.md, Content Constraints).

- *Alternative: put the line under the whole card or next to the buttons.* UX §2.3 and the Stitch screen put it with the role, which is what it explains.

### 3. Plain reading order, no extra ARIA

The line is a paragraph that follows the role in the DOM, so screen readers read the label, the role, then what it means. No `aria-describedby` is added: the role pill isn't an interactive element that a description could attach to.

### 4. Tests

- In `tests/e2e/invitations.spec.ts`, the line is located on the whole page with `page.getByText(t.invitation.roleDescription.<type>)` from the loaded message files, and the other role's line is expected to have a count of 0. Looking on the whole page, rather than only in `main`, keeps each check that a line is absent from passing just because the line sits in another landmark (adversarial review, finding 1). The signed-out buyer case uses the seed's pending invitation with `chooseLanguage`. The signed-in member case uses `inviteFromNewMember`, then `signUpOnboarded(page, { language })` and `page.goto(path)`, as the existing accessibility test does: the signed-in user's own language wins over the language cookie, and `onboardThrough` always onboards in English. Each runs in Spanish and English.
- The message-state case reuses the seed's expired invitation and the seed member opening the pending buyer invitation, as AC-11 and AC-15 do. Both render in English, so the absence check looks for both languages' lines, which can't pass by looking in the wrong language.
- The browser tests read their texts from the message files, so the translations are added before the tests' first run. The run then fails on the missing line, not on an undefined message.
- The two new messages are covered by the existing translation unit tests without changes.

## Risks / Trade-offs

- [The longer card pushes **Accept** and **Decline** lower at 360 px] → The line is one or two short sentences; the manual check at 360 px confirms the buttons stay reachable by scrolling and the touch targets keep 48 px.
- [Spanish lines are longer and may wrap to three lines] → Wrapping is expected; the check at 360 px in Spanish covers it.
