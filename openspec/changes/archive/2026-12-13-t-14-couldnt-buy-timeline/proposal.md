# T-14 Couldn't buy it and the item timeline

**Issue:** [#40](https://github.com/ojordan0/AI4Devs-finalproject/issues/40) · **Ticket:** [docs/08-WORK-TICKETS.md, T-14](../../../docs/08-WORK-TICKETS.md#t-14-couldnt-buy-it-and-the-item-timeline) · **Branch:** `feat/t-14-couldnt-buy-timeline`

**Covers:** Epic E-05. Stories: US-16 (main), US-13. Functional requirements: FR-16, FR-25, FR-26, FR-31, FR-32, FR-38. Business rules: BR-12, BR-13, BR-19, BR-20, BR-22, BR-25, BR-26, BR-32. Acceptance criteria: AC-50, AC-62 (interface), AC-63.

## Why

A buyer who can't find an item has no way to say so: the item stays reserved, and the family doesn't know they need to decide something. The item page also shows only the current status, so nobody can see who added an item, who reserved it, or when it was bought. T-14 lets the buyer report what they couldn't buy, with a reason, and shows every item's history, so the family knows what happened (US-16) and members can correct the request (US-13).

## What Changes

- **Couldn't buy it, in the API (FR-26, BR-22, BR-25, AC-63):** `POST /items/{itemId}/unavailable` marks the item's buyer's reserved item as unavailable, with a required note within BR-32's note limit, records the change in the status history (BR-26), and raises the version (BR-20). Anyone else gets `FORBIDDEN`; an item that isn't reserved gets `ITEM_CHANGED`; a missing or blank note gets `VALIDATION_FAILED`.
- **Couldn't buy it, on the item page (FR-26, AC-63):** the item's buyer gets **Couldn't buy it** beside **Release** on their reserved item. It opens a sheet with a required note and **Done**. A note that is empty is pointed out under the field and nothing is sent. After saving, the item is unavailable, and members see Edit as the main button and Delete in the menu, as T-10 built (BR-19).
- **Notes from the buyer on the item page (FR-25, FR-26, AC-62):** the page shows the buyer note when the item has one, and why the buyer couldn't buy it while it is unavailable, to everyone in the group (BR-12). Both are plain text, as typed.
- **Timeline (FR-32, BR-26, AC-62):** `GET /items/{itemId}` returns the item's timeline: each status history row, oldest first, with the status before and after, whether it was an undo, the author, and the time. The item page shows it last, one line per entry: "Added" for the creation, the new status with its icon for each change, then the author's name and the date and time.
- **Saving an unavailable item returns it to pending, even with no changes (AC-50, BR-19, FR-16):** saving the edit form of an unavailable item is the member's decision to try again. The form sends the edit even when no field changed, and `PATCH /items/{itemId}` accepts an edit with only the version for an unavailable item; for any other status it keeps refusing it with `VALIDATION_FAILED`. The page then shows the item as pending, and the timeline shows the change.
- **Times in the device's time zone (FR-32, FR-38):** dates with a time of day, such as timeline entries, are shown in the device's time zone. The browser sends its time zone in a cookie, which the server uses to format pages; until it arrives, and if it isn't a valid time zone, UTC is used. Calendar dates, such as a ship date, keep showing the day they were saved with.
- **Index for the item's history:** `status_history.item_id` gets an index, in a new migration, since every item page reads an item's history and deleting items cascades to it.
- **The unavailable note in item responses:** the `Item` schema gains `unavailableNote`, so the page can show it. `docs/05-API.md` §3 is updated.
- **Documents updated first**, because reviewing this ticket found gaps:
  - **The timeline's shape.** API §2 says `GET /items/{itemId}` returns the item "with timeline", but no document defines it. *Proposed:* `timeline` in `ItemWithDetails`, as above (design decision 2). The generated `docs/openapi.yaml` carries the schema.
  - **What the page shows for the notes and the timeline, and their wording.** UX §2.4 says Couldn't buy it requires a note, but doesn't describe the sheet, where the notes appear, or how timeline entries read. *Proposed:* UX §2.4 gains the sheet, the two notes under the status, and the timeline at the end of the page; UX §2.10 gains their Spanish texts.
  - **Tapping Edit versus saving.** UX flow G says tapping Edit returns the item to pending, while BR-19 says editing does, and saving with no changes did nothing. *Decided:* saving the edit form returns an unavailable item to pending, even with no changes. UX flow G step 3 and the `PATCH /items/{itemId}` row in API §2 say so.
  - **Date and time in the device's time zone.** FR-32 asks for the date only, and no document says which time zone dates follow. *Decided:* the timeline shows the date and time (PRD FR-32), and times of day follow the device's time zone (PRD FR-38, UX §2.8, Architecture §1.4 and §3).
  - **The new index.** *Decided:* Data model §2 lists the `status_history.item_id` index.
  - **Where the sheet is built.** `design/screens.md` lists the "No lo pude comprar" sheet as not built. *Proposed:* its row names T-14 and the component, and the item page row adds T-14.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `item-status`: adds Couldn't buy it (`POST /items/{itemId}/unavailable`), and includes it in the requirement that every status change raises the version and is recorded.
- `items`: `GET /items/{itemId}` returns the timeline, item responses include the unavailable note, and an edit with only the version returns an unavailable item to pending.
- `item-page`: adds Couldn't buy it and its sheet for the item's buyer, the buyer note and the unavailable note, the timeline with date and time, and the AC-50, AC-62, and AC-63 interface scenarios; the accessibility check covers the sheet and the timeline.
- `item-form`: saving the edit form of an unavailable item sends the edit even when no field changed.
- `developer-environment`: the formatting requirement adds times of day in the device's time zone, with UTC until the browser has sent it.

## Non-goals

| Left out | Owner |
| --- | --- |
| Undo, including on an unavailable item, and undo entries written to the timeline (BR-24, AC-64 to AC-66) | Milestone 2 (increment 7). The timeline already shows an entry marked as an undo. |
| The email to members after Couldn't buy it (flow G step 2, FR-36) | Daily email, not in a milestone 1 ticket |
| "See note" on the item card in Lists | Not asked by this ticket; the note is on the item page |
| The shipping block and shipped entries' details | T-16 |
| Message on WhatsApp on items (FR-34) | Not in a milestone 1 ticket |
| Restyling the item page and the sheet | T-26, T-33 |

## Impact

- **Endpoints:** `POST /items/{itemId}/unavailable` (new); `GET /items/{itemId}` (existing) gains `timeline`; `PATCH /items/{itemId}` (existing) accepts an edit with only the version for an unavailable item; every item response (existing) gains `unavailableNote`.
- **Services (existing):** `src/server/services/item-status.ts` gains `markUnavailable`; `src/server/services/items.ts` gains the timeline in `getItem`, `unavailableNote` in `ItemView`, and the version-only edit in `updateItem`.
- **Routes (new):** `src/app/api/v1/items/[itemId]/unavailable/route.ts` and `definitions.ts`.
- **HTTP schemas (existing):** `src/server/http/schemas.ts` (`Item`, `ItemWithDetails`, `UpdateItemRequest`, and a new `UnavailableRequest` and `TimelineEntry`); `src/shared/requests.ts` gains the unavailable request shape and lets an edit name no field.
- **Tables (existing):** `items` (`unavailable_note`, `status`, `version`) and `status_history`, read and written through the services; `users`, read for authors' names. `status_history` gains the `status_history_item_id_index` index in `src/server/db/schema.ts` and a new migration in `src/server/db/migrations` (new).
- **Time zone (existing):** `src/i18n/request.ts` and `src/i18n/formats.ts` read the time zone cookie; `src/shared/time-zone.ts` (new) names the cookie and checks its value; `src/components/time-zone-sync.tsx` (new) writes it from the browser and is rendered by `src/app/layout.tsx` (existing).
- **Components:** `src/components/lists/item-page.tsx`, `src/components/lists/item-actions.tsx`, `src/components/lists/item-refusals.ts`, `src/components/lists/item-form.tsx`, and `src/components/lists/purchase-dialog.tsx` (existing); `src/components/lists/item-timeline.tsx` (new). The purchase sheet becomes a note sheet that both I bought it and Couldn't buy it use.
- **Shared code (existing):** `src/shared/items.ts` gains Couldn't buy it in `itemActions` and the timeline entry labels.
- **Translations (existing):** `src/i18n/es.json`, `src/i18n/en.json`, and `src/i18n/en.d.json.ts`; the formats gain a date-and-time format.
- **Tests:** `tests/integration/item-status-endpoints.test.ts`, `tests/integration/items-endpoints.test.ts`, `tests/unit/items.test.ts`, `tests/unit/formats.test.ts`, `tests/e2e/item-page.spec.ts`, and `tests/e2e/item-form.spec.ts` (existing); `tests/unit/time-zone.test.ts` (new).
- **Changed documents:** `docs/01-PRD.md` (FR-32, FR-38), `docs/02-UX-DESIGN.md` (flow G, §2.4, §2.8, §2.10), `docs/03-ARCHITECTURE.md` (§1.4, §3), `docs/04-DATA-MODEL.md` (§2, `status_history`), `docs/05-API.md` (§2, the `PATCH /items/{itemId}` row; §3, the `Item` schema), `docs/openapi.yaml` (generated), and `design/screens.md` (item page, the "No lo pude comprar" sheet).
- **Dependencies:** none added.
