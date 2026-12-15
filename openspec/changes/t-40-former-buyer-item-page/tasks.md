# Tasks

## 1. Reading the item (service and endpoint)

- [ ] 1.1 Add `resolveItemAccess` and the `ItemAccess` type to `src/server/services/access.ts` (design decision 1): the active membership, or `former` access for the user's own purchased item, or `NotAvailableError`. Add `T-40 an ended membership gives access to the item the user purchased` to `tests/integration/group-access.test.ts`: for the seed's Pedro, his purchased García item resolves as `former`, and a pending García item is refused as not available. Verify with `npm test -- group-access`.
- [ ] 1.2 Add `getItemWithGroup` to `src/server/services/items.ts`, returning `{ item, group, role }`, and make `getItem` return its `item` (design decision 2), so `GET /items/{itemId}` keeps the `ItemWithDetails` shape. Verify that the existing tests in `tests/integration/items-endpoints.test.ts` and `tests/integration/shipments-endpoints.test.ts` still pass.
- [ ] 1.3 Add `T-40 a former buyer reads the item they purchased` to `tests/integration/items-endpoints.test.ts`: with factories, a recipient with details and notes, an item with notes purchased by a buyer whose membership is then ended; `GET /items/{itemId}` answers `200` with the notes, the recipient's details and notes, and the timeline, equal to what the buyer got while active. Verify with `npm test -- items-endpoints`.
- [ ] 1.4 Add `T-40 a former buyer can't read any other item of the group`: Pedro requests a pending García item, Juan's purchased item, and an ID that doesn't exist; each is `404 NOT_AVAILABLE` with identical bodies. Verify with `npm test -- items-endpoints`.
- [ ] 1.5 Add `T-40 the item is no longer available to the former buyer once shipped`: with factories (`createGroup`, `createList`, `createItem` purchased with its `buyerId`, `createMembership` with status `ended`), so the seed's Pedro item stays purchased for the file's other tests (design decision 5); the former buyer reads the item (`200`), ships it with `POST /groups/{groupId}/shipments`, and reads it again (`404 NOT_AVAILABLE`, identical to an item that doesn't exist). Verify with `npm test -- items-endpoints`.
- [ ] 1.6 Add `T-40 a former buyer changes nothing else on the item`: Pedro's `PATCH` and `DELETE /items/{itemId}`, `POST` and `DELETE /items/{itemId}/reservation`, `POST /items/{itemId}/purchase`, and `POST /items/{itemId}/unavailable` on his purchased item are each `404 NOT_AVAILABLE`, and the item's status and version are unchanged. Verify with `npm test -- items-endpoints`.
- [ ] 1.7 Update the `GET` summary in `src/app/api/v1/items/[itemId]/definitions.ts` (BR-11), regenerate `docs/openapi.yaml` with `npm run openapi:generate`, and update the `/items/{itemId}` row of `docs/05-API.md` §2 with BR-11 (design decision 4), raising the document's version and date. Verify that `tests/integration/openapi-document.test.ts` passes and `npm run check:links` is clean.
- [ ] 1.8 Verify that `npm run test:coverage` keeps `src/server/services` at 80% line coverage or more.

## 2. The item page

- [ ] 2.1 Change `loadItemPage` in `src/app/(app)/items/item-data.ts` to use `getItemWithGroup` for the item, group ID, group name, and `isMember` (`role === "member"`), in place of `getItem`, `loadList`, and the `user.memberships` lookup (design decision 2). Also return `former` (`role === "former"`). The loading state (`loading.tsx`) and the not-available state (`not-found.tsx`) stay as they are. Verify with `npx tsc --noEmit` and the existing `tests/e2e/item-page.spec.ts`.
- [ ] 2.2 Add `T-40 the former buyer opens their purchased item from My purchases` to `tests/e2e/item-page.spec.ts`: a new group with a recipient with details and notes, an item with notes and a quantity above 1 purchased by a new buyer whose membership is ended (`signUpOnboarded`, `addMember`, `setItemStatus`, `endMembership`); from My purchases, the card opens the page with status, recipient, quantity, notes, the recipient's details and notes, and timeline, **I shipped it** as the only action, and no list beside it at 1280 px. Verify with `npx playwright test item-page`.
- [ ] 2.3 Add `T-40 I shipped it opens the sheet for the former buyer`: on the same setup, **I shipped it** opens the Mark as shipped sheet for that item with the group's addresses. Verify with `npx playwright test item-page`.
- [ ] 2.4 Add `T-40 Back leads the former buyer to My purchases`. Verify with `npx playwright test item-page`.
- [ ] 2.5 Add `T-40 another item of the group is not available to the former buyer`: signed in as the seed's Pedro, a pending García item's address shows the "not available" state with the button to his main screen. Verify with `npx playwright test item-page`.
- [ ] 2.6 Add `afterShipping` to `ShipSheet` in `src/components/buyer/ship-sheet.tsx` (`router.replace` after a successful shipment when set, `router.refresh()` otherwise), and pass `former` from `src/app/(app)/items/[itemId]/page.tsx` through `ItemPage` (`src/components/lists/item-page.tsx`) to `ItemActions` (`src/components/lists/item-actions.tsx`), which sets `afterShipping: "/"` and skips the "Shipped" announcement for a former buyer (design decision 3). My purchases passes nothing. Verify with `npx tsc --noEmit` and that the existing `tests/e2e/shipping.spec.ts`, `tests/e2e/purchases.spec.ts`, and `tests/e2e/item-page.spec.ts` pass, including the active buyer's shipment from the item page.
- [ ] 2.7 Add `T-40 the former buyer goes to My purchases while items remain` to `tests/e2e/item-page.spec.ts`: a new group with two items purchased by a new buyer whose membership is ended; shipping one from its page lands on My purchases, which lists the other and not the shipped one. Verify with `npx playwright test item-page`.
- [ ] 2.8 Add `T-40 the former buyer goes to Profile after the last item`: continuing 2.7's setup, shipping the last item from its page lands on Profile. Verify with `npx playwright test item-page`.
- [ ] 2.9 Add `T-40 the item is not available to the former buyer once shipped`: after 2.7's shipment, opening the shipped item's address shows the "not available" state with the button to the main screen. Verify with `npx playwright test item-page`.
- [ ] 2.10 In `docs/02-UX-DESIGN.md` §2.4, under **I shipped it** on the item page, add that a buyer whose access to the group ended goes to their main screen after the shipment (BR-11; design decision 4), raising the document's version and date. Verify with `npm run check:links`.
- [ ] 2.11 In `design/screens.md`, add T-40 to the Item page row's tickets (design decision 4), raising the document's version and date. Verify with `npm run check:links`.

## 3. Privacy and authorization docs

- [ ] 3.1 In `docs/01-PRD.md`, amend §15 Privacy with BR-11's exception (a former buyer sees recipient data and delivery addresses for the items they still have to ship), and add BR-11 to the FR-22 row of §19, raising the document's version and date (proposal, decision 1). Verify with `npm run check:links`.
- [ ] 3.2 In `docs/07-SECURITY-AND-TESTING.md` §1, amend the Authorization row the same way, raising the document's version and date. Verify with `npm run check:links`.

## 4. Integration checks

- [ ] 4.1 Verify that `npm run lint`, `npx tsc --noEmit`, `npm test`, and `npm run test:e2e` pass, and that `npm run report:acceptance` changes nothing (no test named after an M1 criterion was added or renamed).

## Workflow follow-up

- Run `/opsx:verify` before the pull request, and `/opsx:archive` as the last commit before the merge (CLAUDE.md, finishing a ticket).
