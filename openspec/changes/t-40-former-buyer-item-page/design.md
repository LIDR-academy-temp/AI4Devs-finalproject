# Design

## Context

- **Access today.** `getItem` (`src/server/services/items.ts`) loads the item with `loadItem`, which already leaves out items in archived lists and malformed IDs, then calls `resolveGroupAccess`, which accepts only an active membership. T-16 added `resolveShippingAccess` to `access.ts`: an active membership, or a `former` access when the user still has a purchased item in a non-archived list of the group (T-16 design decision 4). That check is per group, for shipping; the item page needs it per item.
- **The page.** `loadItemPage` (`src/app/(app)/items/item-data.ts`) calls `getItem`, then finds the group and the role in `user.memberships` from the shell. Those memberships are active ones only, so for a former buyer it calls `notFound()` even if `getItem` let them through. It already reads `shippingChoices` for the user's own purchased item, and `shippingChoices` accepts a former buyer.
- **The component.** `ItemPage` takes `isMember`, `groupId`, and `groupName`. With `isMember` false, `itemActions` gives the buyer's own purchased item `ship` alone, and `backHref` leads to `/purchases`. Nothing in it depends on an active membership.
- **After a shipment,** `ShipSheet` calls `router.refresh()`. A page that then calls `notFound()` renders `src/app/(app)/not-found.tsx`, "not available" with the button to the main screen; T-16's test `BR-11 the former buyer ships from My purchases` relies on the same path.
- **Tests.** `tests/e2e/support.ts` has `signUpOnboarded`, `addMember`, `setItemStatus`, and `endMembership`, which T-16's former-buyer browser test uses. `tests/support/factories.ts` has `createMembership`, `createItem`, and `createRecipientWithDetails` for integration tests. The seed has Pedro, a former buyer of the García Group with the purchased item "Vitamins" (`seedIds.items.purchasedByPedro`).

See proposal.md for why, and the specs for the required behavior.

## Goals / Non-Goals

**Goals:**

- One service decides who reads an item, active or former, so the endpoint and the page can't disagree.
- `ItemWithDetails` keeps its shape: the API response doesn't change for anyone.
- The page gets its group and role from that service, not from the shell's memberships.

**Non-Goals:**

- No change to `resolveGroupAccess`, `resolveShippingAccess`, or any service other than `items.ts` and `access.ts`.
- No new text: the redirect after a former buyer's shipment needs none, and the docs change only in wording that already exists elsewhere.
- No change to what an active member or buyer sees, or where they go after a shipment.
- No schema change and no new endpoint.

## Decisions

### 1. `resolveItemAccess` in `access.ts`

`access.ts` gains `resolveItemAccess(db, userId, item)`, where `item` is what `loadItem` returns (`groupId`, `status`, `buyerId`; the list is already known not to be archived). It returns `ItemAccess`:

- the active membership, as `GroupAccess & { former: false }`, from `resolveGroupAccess`;
- when there is none, `{ groupId, userId, former: true }` if the item is `purchased` and `buyerId` is the user (BR-11);
- otherwise `NotAvailableError` (BR-13).

The check is on the item itself, so it covers a former member who purchased the item as well as a former buyer (proposal, assumption 2), and it ends the moment the item leaves `purchased`.

*Alternative:* reuse `resolveShippingAccess`. Rejected: it grants access to the whole group while one purchased item remains, so Pedro could read every item of the García Group.

### 2. `getItemWithGroup` for the page, `getItem` for the endpoint

`items.ts` gains `getItemWithGroup(db, userId, itemId, language)`, which returns `{ item: ItemWithDetailsView, group: { id, name }, role: "member" | "buyer" | "former" }`. It runs `loadItem`, `resolveItemAccess`, and the reads `getItem` runs today, and takes the group's name from the row `selectItems` already joins. `getItem` returns its `item`, so `GET /items/{itemId}` and its response stay as they are.

`loadItemPage` calls `getItemWithGroup` instead of `getItem`, `loadList`, and the `user.memberships` lookup, and sets `isMember` from `role === "member"`. The rest stays: members get their lists and people, and the user's own purchased item gets `shippingChoices`.

*Alternative:* add `group` to `ItemWithDetails`. Rejected: it changes the API response for a need only the page has.

*Alternative:* find the former buyer's group name through `listPurchases`. Rejected: it reads every purchase to name one group.

### 3. The page after a former buyer's shipment (proposal, decision 2)

`ShipSheet` gains an optional `afterShipping` address. On a successful shipment it closes, then goes there with `router.replace` when it is set, and calls `router.refresh()` as today when it isn't. My purchases doesn't set it, so nothing changes there.

`loadItemPage` returns `former: role === "former"`, `ItemPage` passes it to `ItemActions`, and `ItemActions` gives the sheet `afterShipping: "/"` for a former buyer, and skips its "Shipped" announcement and heading focus, since the page is leaving. `/` is Welcome, which sends a signed-in user to their main screen as computed after the shipment (`mainScreenOf`, T-05 design decision 4): My purchases while they still have items to ship and no group, Profile after the last one (UX §2.2, §2.7). `replace` keeps the shipped item's page out of the history.

The sheet's other paths stay: after a refusal it refreshes, and for a former buyer whose item was shipped elsewhere that shows "not available", as BR-13 requires.

*Alternative:* the page computes the address before the shipment (`/purchases` or the main screen). Rejected: whether My purchases still exists depends on the shipment, so the address could be wrong; Welcome already computes it from the current state.

*Alternative:* refresh, and show "not available". Rejected by the project owner (proposal, decision 2).

### 4. Docs

- `docs/01-PRD.md` §15, Privacy: recipient data and delivery addresses are also visible, under BR-11, to a former buyer for the items they still have to ship. §19's FR-22 row cites BR-11 with BR-12. The PRD's version and date go up (proposal, decision 1).
- `docs/07-SECURITY-AND-TESTING.md` §1, the Authorization row: services check the membership, or, under BR-11, a former buyer's purchased items still to ship. Version and date go up.
- `docs/02-UX-DESIGN.md` §2.4, under **I shipped it** on the item page: for a buyer whose access to the group ended (BR-11), the shipment leads to their main screen. Version and date go up (proposal, decision 2).
- `docs/05-API.md` §2, the `/items/{itemId}` row: for members and buyers of the group, and for a former buyer, their purchased item until they ship it; BR-11 joins the row's rules. Version and date go up.
- `src/app/api/v1/items/[itemId]/definitions.ts`: the `GET` summary says the same, and `docs/openapi.yaml` is generated again.
- `design/screens.md`: the Item page row's tickets become "T-10, T-12, T-14, T-16, T-40 → T-26". Version and date go up.

### 5. Tests

- **Integration** (`tests/integration/items-endpoints.test.ts`): the four T-40 scenarios of the `items` delta. The seed is reloaded per test file, not per test (Security §2.3), and other tests in the file expect the seed's Pedro item to stay purchased, so no test changes it. The read scenario and the shipping scenario each build their own group with factories (`createGroup`, `createList`, `createItem` purchased with its `buyerId`, `createMembership` with status `ended`; the read scenario adds a recipient with details and notes), and the shipping scenario ships through `POST /groups/{groupId}/shipments`. The "other item" and "changes nothing else" scenarios use the seed's Pedro and only read or get refused.
- **Access check** (`tests/integration/group-access.test.ts`): the `group-access` delta's scenario for the item exception, against `resolveItemAccess` with the seed's Pedro.
- **Browser** (`tests/e2e/item-page.spec.ts`): the T-40 scenarios of the `item-page` delta. Those that ship or need recipient details build their own group as T-16's former-buyer test does (`signUpOnboarded`, `addMember`, `setItemStatus`, `endMembership`), so they don't change the seed's Pedro item that other tests read. The "another item" scenario signs in as Pedro and only reads.

## Risks / Trade-offs

- [The item is shipped between `resolveItemAccess` and the reads that follow, in another tab] → The page shows the item as it was a moment earlier, as for any read; the next refresh shows "not available". Shipping itself is guarded by its own conditional update (T-16).
- [A later item endpoint forgets that `getItem` now admits former buyers] → Only `getItem` and `getItemWithGroup` call `resolveItemAccess`; every changing endpoint keeps `resolveGroupAccess` or `requireMemberAccess`, and the scenario "a former buyer changes nothing else on the item" checks each of them.
- [FR-34 later adds WhatsApp contacts to `ItemWithDetails`] → `role` / `former` is available where the item is read, so that ticket can leave contacts out for a former buyer (BR-04).
