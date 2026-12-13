# T-12 To buy, My purchases, and buyer actions

**Issue:** [#38](https://github.com/ojordan0/AI4Devs-finalproject/issues/38) · **Ticket:** [docs/08-WORK-TICKETS.md, T-12](../../../docs/08-WORK-TICKETS.md#t-12-to-buy-my-purchases-and-buyer-actions) · **Branch:** `feat/t-12-buyer-screens`

**Covers:** Epic E-05. Stories: US-14 (main), US-15. Functional requirements: FR-08, FR-15, FR-21, FR-22, FR-23, FR-24, FR-25. Business rules: BR-12, BR-13, BR-14, BR-16, BR-19, BR-20, BR-22, BR-23, BR-25, BR-32. Acceptance criteria: AC-56, AC-57, AC-58 (interface), AC-67, AC-68.

## Why

The server can reserve, release, and purchase items, and list what a user can buy and what they bought (T-11), but buyers have no screens: To buy and My purchases still show the T-05 placeholders, and the item page has no actions for the item's own buyer. T-12 gives buyers the screens to find what to buy, reserve it, read what the family asked for, and mark it as purchased, so the core cycle works in the interface for D3.

## What Changes

- **To buy (FR-21, AC-58):** replaces the placeholder at `/to-buy` with the pending items of all the user's groups, grouped by person, with items that have no recipient under "No person", and filters by group and list. Each item card opens the item and has **I'll buy it** (flow E, UX §1).
- **My purchases (FR-21):** replaces the placeholder at `/purchases` with the user's reserved items, then their purchased items grouped by group (UX §2.4). Selecting items and shipping them stay with T-16.
- **Buyer's item page (FR-15, FR-22, FR-23, FR-24, FR-25):** the item's notes come first, then the person's details and notes, then **Open in store**. The item's buyer gets **I bought it**, which opens a sheet with an optional note (BR-25, BR-32), and **Release**. A member who reserved the item gets these actions too, together with Edit (FR-08, BR-19). Back leads buyers to To buy or My purchases instead of Lists.
- **Conflicts and Refresh (AC-67, AC-68, BR-20, BR-23):** I'll buy it, I bought it, and Release show the reservation-conflict or item-changed message and refresh the screen when refused. Refresh in the header shows the latest state. The handling built in T-10 is reused.
- **Loading, empty, and error states** for both new screens (UX §2.7).
- **Documents updated first**, because reviewing this ticket found gaps:
  - **What To buy does after I'll buy it.** To buy shows only pending items, so a reserved item leaves the list, and nothing tells the buyer where it went. *Proposed:* the screen refreshes, and a short status message, announced to screen readers like Lists' "Added: {name}", says the item was reserved and links to My purchases (UX §2.4, new To buy entry).
  - **What To buy shows.** UX §2.4 has no To buy entry. *Proposed:* a To buy entry in UX §2.4: one section per person, sorted by name, with "No person" last; each card shows the item's name, quantity, list, and group, and I'll buy it; the group filter appears when the items come from two or more groups, and the list filter offers the lists of the items matching the group filter.
  - **Where the person's details come from.** AC-56 needs the person's details on the item page, which T-13 adds to `GET /items/{itemId}`. *Proposed:* T-12 depends on T-13 too (Work tickets, T-12).

## Capabilities

### New Capabilities

- `to-buy-screen`: the To buy screen: pending items grouped by person, the group and list filters, I'll buy it on each card, and its states.
- `purchases-screen`: the My purchases screen: reserved items, then purchased items by group, and its states.

### Modified Capabilities

- `item-page`: adds the person's details after the item's notes (the section T-13 built, verified here with AC-56), the item buyer's I bought it and Release, buyers' Back destination, and the AC-67 and AC-68 scenarios that T-10 left to this ticket.
- `app-shell`: with To buy and My purchases built, no tab shows a placeholder; the requirement keeps only the "not available" answer for tabs the user doesn't have.
- `screen-states`: the empty state requirement is checked on To buy instead of a placeholder screen.

## Non-goals

| Left out | Owner |
| --- | --- |
| Adding the person's details to `GET /items/{itemId}`, and creating and editing them | T-13 |
| Couldn't buy it, the timeline, and the buyer note shown to members (FR-26, FR-32, AC-62 interface, AC-63) | T-14 |
| Selecting purchased items, I shipped it, and Mark as shipped | T-16 |
| Undo (BR-24) | Milestone 2 (increment 7) |
| The "Updated" marker (BR-19, `POST /items/{itemId}/seen`) | Milestone 2 (increment 6) |
| Message on WhatsApp on items (FR-34) | Not in a milestone 1 ticket |
| Opening a purchased item's page after leaving its group (BR-11) | Milestone 2 (increment 9) |
| Restyling To buy, My purchases, and the item page to their Stitch screens | T-29, T-30, T-26 |

## Impact

- **Routes (existing):** `src/app/(app)/to-buy/page.tsx` and `src/app/(app)/purchases/page.tsx` replace the placeholder; `src/app/(app)/to-buy/loading.tsx` and `src/app/(app)/purchases/loading.tsx` are new. `src/app/(app)/items/[itemId]/page.tsx` and `src/app/(app)/items/item-data.ts` pass the buyer's view.
- **Components (new):** `src/components/buyer/to-buy-view.tsx`, `src/components/buyer/to-buy-card.tsx`, `src/components/buyer/purchases-view.tsx`, `src/components/lists/purchase-dialog.tsx`.
- **Components (existing):** `src/components/lists/item-page.tsx`, `src/components/lists/item-actions.tsx`, `src/components/lists/item-refusals.ts`, `src/components/lists/item-card.tsx`, `src/components/lists/item-filters.tsx`, `src/components/lists/status-chip.tsx`, `src/components/screen-states.tsx`, `src/components/ui/dialog.tsx`, `src/components/ui/textarea.tsx`. `src/app/(app)/placeholder-screen.tsx` (existing) is removed, since no tab shows it any more.
- **Shared code (existing):** `src/shared/items.ts` gains the To buy grouping and filters and the buyer's actions in `itemActions`.
- **Endpoints (existing, unchanged):** `GET /me/to-buy`, `GET /me/purchases`, `POST /items/{itemId}/reservation`, `DELETE /items/{itemId}/reservation`, `POST /items/{itemId}/purchase`, and `GET /items/{itemId}`, with the person's details from T-13. The screens read through `listToBuy`, `listPurchases`, and `getItem` in `src/server/services`.
- **Tables (existing, unchanged):** `items`, `recipients`, `recipient_details`, `lists`, `groups`, `memberships`, read through the services. No migration.
- **Translations (existing):** `src/i18n/es.json` and `src/i18n/en.json` gain the To buy, My purchases, and buyer action texts, and lose the placeholder's text.
- **Tests:** `tests/unit/items.test.ts` (existing), `tests/e2e/to-buy.spec.ts` (new), `tests/e2e/purchases.spec.ts` (new), `tests/e2e/item-page.spec.ts` (existing), `tests/e2e/app-shell.spec.ts` (existing).
- **Changed documents:** `docs/02-UX-DESIGN.md` (§2.4), `docs/08-WORK-TICKETS.md` (T-12), `design/screens.md` (To buy, My purchases, item page, the "I bought it" sheet, and the new loading states).
- **Dependencies:** none added.
