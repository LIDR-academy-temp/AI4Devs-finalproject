# T-40 A former buyer's item page

**Issue:** [#112](https://github.com/ojordan0/AI4Devs-finalproject/issues/112) · **Ticket:** [docs/08-WORK-TICKETS.md, T-40](../../../docs/08-WORK-TICKETS.md#t-40-a-former-buyers-item-page) · **Branch:** `fix/t-40-former-buyer-item-page`

**Covers:** Epic E-02. Stories: none. Functional requirements: FR-22, FR-29. Business rules: BR-11, BR-12, BR-13. Acceptance criteria: none; the scenarios are named after the ticket's "Done when" conditions and the rules they verify ([Security and testing §2.6](../../../docs/07-SECURITY-AND-TESTING.md#26-coverage-targets)).

## Why

BR-11 keeps a buyer's access to the items they purchased until they mark them as shipped, and My purchases lists those items after the buyer's membership ends. But `getItem`, which serves `GET /items/{itemId}` and the item page, accepts only an active membership, so each of those cards opens "This page isn't available." The former buyer can ship from My purchases (T-16), but can't read the item's notes and recipient details, or use **I shipped it** on the item page. T-16 left this out to keep its size (T-16 proposal, decision 5).

## What Changes

- **Reading the item (BR-11, BR-13):** `GET /items/{itemId}` also answers a user whose membership in the item's group ended, for an item they purchased and haven't shipped, in a list that isn't archived. The response is the same `ItemWithDetails` an active buyer gets: notes, recipient details and notes (FR-22), and timeline. Any other item of that group, and the same item once shipped, stays `404 NOT_AVAILABLE`, identical to an item that doesn't exist (BR-13).
- **Nothing else opens.** Every other item endpoint (`PATCH`, `DELETE`, reservation, purchase, unavailable) keeps refusing the former buyer as today, with `404 NOT_AVAILABLE`. Shipping keeps going through `POST /groups/{groupId}/shipments`, which T-16 already opened to them.
- **The item page (UX §2.4, §2.5):** a former buyer who opens such an item, from My purchases or by its address, sees the page an active buyer sees for their purchased item: the status, who it is for, the quantity, the notes, the recipient's details and notes, the timeline, and **I shipped it**, which opens the Mark as shipped sheet for that item (FR-29). Back leads to My purchases, as it already does for a buyer's own purchased item. As for any buyer, the item's list isn't shown beside it.
- **The shipping sheet:** unchanged. It offers the group's addresses and, with no address, the message without the WhatsApp button, as T-16 built for a former buyer (BR-04).
- **After shipping from the page (decision 2):** the former buyer goes to their main screen: My purchases while they have items left to ship, and Profile after the last one (UX §2.2, §2.7). The shipped item is no longer theirs to open, so its address answers "This page isn't available." An active buyer's page still refreshes in place.
- **Privacy and authorization docs (decision 1):** PRD §15, the FR-22 row of PRD §19, and the Authorization row of Security §1 name BR-11's exception: a former buyer sees an item's recipient data and the group's delivery addresses for the items they still have to ship.
- **UX §2.4:** under **I shipped it** on the item page, a line says where a former buyer goes after the shipment (decision 2).
- **API docs:** API §2's row for `/items/{itemId}` and the route's summary (and so the generated `docs/openapi.yaml`) say that a former buyer reads their purchased items until they ship them (BR-11).

### Decided by the project owner

The proposal review left two questions open. The project owner decided both while reviewing the proposal, accepting the review's recommendation:

1. **A former buyer sees the recipient's data (PRD §15).** PRD §15 shows recipient data, including data about minors, and delivery addresses only to the group's members and buyers (BR-12), while T-40 shows a former buyer the item's recipient details and notes, and T-16 already showed them the group's addresses. *Decided:* PRD §15 gains BR-11's exception for a former buyer, limited to the items they still have to ship; BR-11 joins the FR-22 row of PRD §19; and the Authorization row of Security §1 says the same. *Reason:* BR-11 keeps the purchased item, FR-22 makes the recipient's details part of every item, and the same edit closes the gap T-16 left for addresses.
2. **Where a former buyer lands after shipping from the item page.** No document said. A refresh would show "This page isn't available." right after a successful action, and lose the "Shipped" announcement. *Decided:* the former buyer goes to their main screen, which is My purchases while items remain and Profile after the last one, and UX §2.4 says so under **I shipped it**. *Reason:* an error screen never follows a success, and the item visibly leaving My purchases confirms the shipment.

### Assumptions

1. **Former members count too.** BR-11 covers a member or a buyer who leaves or is removed. The rule is per item: the user is the item's buyer and the item is purchased. So a removed member who purchased an item gets the same page, without the member's actions, since their membership ended.
2. **Undo** on a purchased item is milestone 2 (BR-24), and PRD §12 already says a person whose access ended doesn't get it. Nothing to build here.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `group-access`: the requirement "Access is decided from the user's membership" names BR-11's two exceptions for a user whose membership ended: shipping, which T-16 added, and reading the item they purchased, which this change adds. A scenario covers the item exception.
- `items`: the requirement "Content outside the user's groups, deleted, or archived is not available" gains BR-11's exception for a former buyer's own purchased item, with scenarios for the item they can read, another item of the group, and the item once shipped.
- `item-page`: the requirement "Items the user can't see show 'not available'" gains the same exception, and a new requirement covers the former buyer's item page: what it shows, **I shipped it**, Back, where the former buyer goes after shipping (decision 2), and the "not available" state for other items and the shipped item.

## Non-goals

| Not in this change | Where it is |
| --- | --- |
| Undo for a former buyer | Milestone 2; not offered to a person whose access ended (BR-24, PRD §12) |
| WhatsApp contacts in `ItemWithDetails` (API §2) | Increment 8 (FR-34); a former buyer must get none (BR-04) |
| Any other screen or endpoint for a former buyer | Not in BR-11 |
| Restyling the item page | T-26 |

## Impact

- **Tables:** none changed. Reads `items`, `lists`, `memberships` (existing).
- **Endpoints:** `GET /items/{itemId}` (existing) also answers a former buyer for their purchased item. No new endpoint.
- **Services:** `src/server/services/access.ts` (existing): new `resolveItemAccess`. `src/server/services/items.ts` (existing): `getItem`, and new `getItemWithGroup` for the page (design decisions 1 and 2).
- **Pages and components:** `src/app/(app)/items/item-data.ts` and `src/app/(app)/items/[itemId]/page.tsx` (existing): the page's group and role come from the service, not from the user's active memberships. `src/components/lists/item-page.tsx`, `src/components/lists/item-actions.tsx`, and `src/components/buyer/ship-sheet.tsx` (existing): where the sheet goes after a former buyer's shipment (design decision 3).
- **Docs:** `docs/01-PRD.md` §15 and the FR-22 row of §19; `docs/07-SECURITY-AND-TESTING.md` §1, the Authorization row; `docs/02-UX-DESIGN.md` §2.4, under **I shipped it**; `docs/05-API.md` §2, the `/items/{itemId}` row; `docs/openapi.yaml` (generated) through `src/app/api/v1/items/[itemId]/definitions.ts`; `design/screens.md`, the Item page row adds T-40.
- **Tests:** integration tests in `tests/integration/items-endpoints.test.ts` and `tests/integration/group-access.test.ts` (existing); browser tests in `tests/e2e/item-page.spec.ts` (existing).
- **Dependencies:** none added.
