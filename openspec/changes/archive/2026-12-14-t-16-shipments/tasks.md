## 1. Documents

- [x] 1.1 In `docs/02-UX-DESIGN.md`:
  - §2.4: "Same shipment" expands to the other items' names, each opening its page (FR-30, AC-72); the shipping block shows "To:" only when the shipment has an address; and each group's purchased section in My purchases has its own **Ship N selected** (design decisions 8 and 11).
  - §2.6: add the no-address WhatsApp message (design decision 9).
  - §2.10: add the Spanish of the three texts UX §2.4 already has, replace "Ship N selected" with its singular and plural forms, and add design decision 9's new strings.
  - Bump the version and date. Verify with `npm run check:links`.
- [x] 1.2 In `DESIGN.md`, Using the Stitch Screens: add to the differences for `06-item-page` that "Same shipment" is a disclosure listing the other items, not a link, and for `10-my-purchases` that each group's section has its own Ship button, not one at the bottom (design decisions 8 and 11). Bump the version and date. Verify with `npm run check:links`.
- [x] 1.3 In `docs/05-API.md` §2, say in the `GET /groups/{groupId}/delivery-addresses` row that a former buyer with purchased items in the group also gets the list (BR-11, design decision 4). Bump the version and date. Verify with `npm run check:links`.

## 2. Shared shapes

- [x] 2.1 Add `todayIn` and `notAfterToday` to `src/shared/dates.ts` (new), and `fields.shipDate` to `src/shared/fields.ts` (design decision 2). Add unit tests to `tests/unit/field-limits.test.ts`:
  - `BR-28 a ship date later than today is refused`
  - `BR-28 today depends on the time zone`
  - Verify with `npm test -- field-limits`.
- [x] 2.2 Add `createShipmentRequestShape` (at least one unique UUID in `itemIds`, `shipDate`, `agency`, `service` maritime or air, `deliveryAddressId` a UUID or null) to `src/shared/requests.ts`. Register `CreateShipmentRequest`, `Shipment`, and `ShipmentDetails` in `src/server/http/schemas.ts`, and add `shipment` to `ItemWithDetails` (design decisions 2 and 5). Verify with `npx tsc --noEmit`.
- [x] 2.3 Add the `ship` action to `itemActions` in `src/shared/items.ts` (design decision 11). In `tests/unit/items.test.ts`, change the existing assertion that a buyer's purchased item has no actions (lines 178 to 183) to expect `ship` as its main action, and add the unit test `BR-22 which actions a purchased or shipped item has`. Update the T-16 comments in `src/shared/items.ts` and `src/components/buyer/purchases-view.tsx`. Verify with `npm test -- items`.
- [x] 2.4 Add `whatsappLink(number, text)` to `src/shared/whatsapp.ts` (new), with a unit test that it keeps only the number's digits and encodes the text (design decision 10). Verify with `npm test`.

## 3. API

- [x] 3.1 Add `resolveShippingAccess` to `src/server/services/access.ts`, and use it in `listDeliveryAddresses` in `src/server/services/delivery-addresses.ts` (design decision 4). Verify with `npx tsc --noEmit`.
- [x] 3.2 Build `src/server/services/shipments.ts` with `createShipment` and `readShipmentDetails`, on the `shipments`, `items`, `status_history`, and `delivery_addresses` tables, following design decisions 1 and 3. Make `getItem` in `src/server/services/items.ts` include `shipment` (design decision 5). Verify with `npx tsc --noEmit`.
- [x] 3.3 Add `POST /groups/{groupId}/shipments` in `src/app/api/v1/groups/[groupId]/shipments/definitions.ts` and `route.ts`, passing the `time_zone` cookie's zone to the service. Describe the `422` field errors on `itemIds`, `deliveryAddressId`, and `shipDate`, and the meaning of "today" in `shipDate`, in the definitions (design decisions 2 and 3). Update the `GET /items/{itemId}` response in `src/app/api/v1/items/[itemId]/definitions.ts`. Verify with `npx tsc --noEmit` and `npm run openapi:generate`.
- [x] 3.4 Add to `tests/integration/shipments-endpoints.test.ts` (new):
  - `AC-69 a purchased item is marked as shipped`
  - `AC-72 three purchased items are shipped together`
  - `BR-26 shipping is recorded in each item's timeline`
  - Verify that they pass.
- [x] 3.5 Add `AC-70 a shipment without a service isn't saved`, `AC-71 a ship date later than today isn't saved`, `BR-28 today is the buyer's own day`, and `BR-32 missing and invalid fields are named`. Verify that they pass.
- [x] 3.6 Add `AC-73 items from two groups can't be shipped together`, `BR-28 an item that isn't purchased can't be shipped`, `BR-12 another buyer's purchased item can't be shipped`, `BR-13 a group the user can't see`, and `BR-22 two shipments for the same item`. Verify that they pass.
- [x] 3.7 Add `AC-74 the buyer chooses an address that isn't the default`, `AC-75 a later edit doesn't change the shipment`, `AC-76 a group with no address ships without one`, and `BR-28 a group with addresses needs one`. Verify that they pass.
- [x] 3.8 Add `BR-11 the former buyer ships their purchased item`, which then checks that the former buyer gets `404 NOT_AVAILABLE` for the group's addresses, and `BR-11 a former buyer can't ship someone else's item`, with another buyer's item and an ID that doesn't exist. Verify that they pass.
- [x] 3.9 Add `FR-30 a member reads the seed shipment` and `FR-30 an item that isn't shipped has no shipment`. Verify that they pass.
- [x] 3.10 In `tests/integration/delivery-addresses-endpoints.test.ts`, add `BR-11 a former buyer with items to ship lists the group's addresses`. Change `BR-13 a user outside the group can't list its addresses` so its former buyer has no purchased items left in the group. Verify that both pass.

## 4. Data for the sheet

- [x] 4.1 Add `listMemberContacts` to `src/server/services/groups.ts`, and `shippingChoices` (addresses, last agency and service, contacts) to `src/server/services/shipments.ts` (design decision 6). Add integration tests to `tests/integration/shipments-endpoints.test.ts`:
  - `FR-29 the last agency and service come from the buyer's latest shipment`
  - `BR-04 a former buyer gets no contacts`
  - Verify that they pass.
- [x] 4.2 Load the choices in `src/app/(app)/purchases/page.tsx`, once per group with purchased items, and in `src/app/(app)/items/item-data.ts` when the item is purchased by the user (design decision 6). Verify with `npx tsc --noEmit`.

## 5. Translations

- [x] 5.1 Add the `shipping` texts to `src/i18n/es.json`, `src/i18n/en.json`, and `src/i18n/en.d.json.ts`, with the wording from `docs/02-UX-DESIGN.md` §2.6 and §2.10 (design decision 9). Verify with `npm test -- translations` and `npx tsc --noEmit`.

## 6. Interface

- [x] 6.1 Build `src/components/buyer/ship-sheet.tsx`, following design decisions 7 and 10:
  - Ship to, with the default chosen, the address details, and Copy.
  - The no-address message, with Message on WhatsApp.
  - Ship date, starting with today, with a `max`.
  - Agency, with its character count, and Service, both starting with the last choices.
  - Validation on Done and then as the user types, and first focus on the close button.
  - Inline refusals that keep the values and refresh.
  - Verify with `npm run lint` and `npx tsc --noEmit`.
- [x] 6.2 Give `ItemCard` (`src/components/lists/item-card.tsx`) the optional `select` checkbox. Make each purchased section in `src/components/buyer/purchases-view.tsx` hold its selection and end with **Ship N selected**, opening `ShipSheet` (design decision 8). Verify with `npm run lint` and `npx tsc --noEmit`.
- [x] 6.3 Build `src/components/lists/shipping-block.tsx`. Render it in `src/components/lists/item-page.tsx` for shipped items, and add **I shipped it**, opening `ShipSheet`, to `src/components/lists/item-actions.tsx` (design decision 11). Verify by running `npm run dev` and opening a seed shipped item as Ana and Juan's purchased item as Juan.
- [x] 6.4 Add to `tests/e2e/shipping.spec.ts` (new):
  - `AC-69 the buyer ships one item from its page`
  - `AC-72 the buyer ships three items in one step`
  - `AC-74 the buyer chooses another address`
  - `FR-28 Copy puts the address on the clipboard`
  - `AC-76 no address, and the items can still be shipped`
  - Each test creates its own buyer, group, and items, so the seed data doesn't change. Verify that they pass.
- [x] 6.5 Add `AC-70 Done without a service`, `AC-71 Done with a date later than today`, `FR-29 the form starts with today and the last agency and service` (opening Juan's sheet without saving), and `FR-29 a refused shipment refreshes the screen`. Verify that they pass.
- [x] 6.6 Add `T-16 the sheet has no accessibility violations`, with addresses and with none, in Spanish and English at phone size. Verify that it passes.
- [x] 6.7 Add to `tests/e2e/purchases.spec.ts`: `AC-73 a selection in two groups gives two separate shipments`, `FR-29 the button counts the section's selection`, and `BR-11 the former buyer ships from My purchases`, using a test-made former buyer. Verify that they pass, along with the existing `FR-21` and `T-12` tests.
- [x] 6.8 Add to `tests/e2e/item-page.spec.ts`:
  - `US-19 the buyer opens the sheet from a purchased item`
  - `AC-72 each item names the rest of its shipment`
  - `AC-75 the block shows the address as shipped`
  - `FR-30 a shipment with no address and no other items`
  - `T-16 the shipping block has no accessibility violations`
  - Verify that they pass.

## 7. Screen map and checks

- [x] 7.1 Update `design/screens.md`:
  - Row "11 Mark as shipped": route "—" (a sheet on `/purchases` and `/items/[itemId]`), component `src/components/buyer/ship-sheet.tsx`, tickets "T-16 → T-31", fit Reskin, and status Placeholder.
  - Rows "6 Item page" and "10 My purchases": add T-16 and the new components (`shipping-block.tsx`, `ship-sheet.tsx`).
  - States: add "Mark as shipped: no delivery address" and "Mark as shipped: Message on WhatsApp picker", each with route `/purchases`, `/items/[itemId]`, component `src/components/buyer/ship-sheet.tsx`, Stitch folder None, tickets "T-16 → T-31", fit "No Stitch design", and status Placeholder.
  - "Not matched": the "Mark as shipped route" entry says it is a sheet in `ship-sheet.tsx`.
  - Bump the version and date. Verify with `npm run check:links`.
- [x] 7.2 Run `npm run openapi:generate` and commit the regenerated `docs/openapi.yaml`. Verify that it contains `POST /groups/{groupId}/shipments`, `CreateShipmentRequest`, `Shipment`, `ShipmentDetails`, and `ItemWithDetails.shipment`.
- [x] 7.3 Run `npm run lint`, `npx tsc --noEmit`, `npm test`, and `npm run test:coverage`. Verify that they pass, with the domain services at 80% line coverage or more.
- [x] 7.4 Run `npm run test:e2e`. Verify that every browser test passes, including the existing `purchases`, `item-page`, `app-shell`, and `group` specs.
