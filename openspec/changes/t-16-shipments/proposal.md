# T-16 Marking items as shipped

**Issue:** [#42](https://github.com/ojordan0/AI4Devs-finalproject/issues/42) · **Ticket:** [docs/08-WORK-TICKETS.md, T-16](../../../docs/08-WORK-TICKETS.md#t-16-marking-items-as-shipped) · **Branch:** `feat/t-16-shipments`

**Covers:** Epic E-06. Stories: US-19 (main), US-21. Functional requirements: FR-28, FR-29, FR-30, FR-32. Business rules: BR-11, BR-12, BR-13, BR-22, BR-26, BR-28, BR-32. Acceptance criteria: AC-69, AC-70, AC-71, AC-72, AC-73, AC-74, AC-75, AC-76.

## Why

Buyers can reserve and purchase items, but the cycle stops at `Purchased`: nothing records that a box left, so the family can't tell what is on its way, by which agency, or to which house. The `shipments` table exists since T-02, the seed has a two-item shipment, and T-15 gave groups their delivery addresses. T-16 lets the buyer record one shipment for several items in one step, with the address ready to copy, and shows everyone when, how, and where each item was sent (US-19, US-21). It closes the core cycle that T-17 tests end to end.

## What Changes

- **Marking items as shipped in the API (FR-29, BR-28, BR-22, BR-26):** `POST /groups/{groupId}/shipments` with `itemIds`, `shipDate`, `agency`, `service`, and `deliveryAddressId`.
  - Every item must be purchased, reserved by the current user, and in this group. The items change to `Shipped` together, in one step, each with a status history entry (BR-26). If any item doesn't qualify, nothing changes.
  - Ship date, agency, and service are required. The ship date can't be later than today (AC-70, AC-71). The agency follows BR-32 (1 to 80 characters).
  - The chosen address must belong to the group, and it is required when the group has addresses. The shipment keeps a copy of the address's label, receiver, phone, address, and country, so later edits to the address don't change it (AC-75). A group with no addresses ships without one (AC-76).
  - The answer is the new `Shipment`, as API §3 defines it.
- **Shipping details in the item (FR-30):** `GET /items/{itemId}` (`ItemWithDetails`) gains the item's shipment: date, agency, service, the copied address, and the other items in the same shipment. API §2 already lists the shipment in that response.
- **Mark as shipped sheet (FR-28, FR-29, UX §2.4):** opened from **Ship N selected** in My purchases, or from **I shipped it** on the page of a purchased item, for that item alone. The sheet has the following parts.
  - **Ship to** lists the group's addresses with the default preselected. It shows the receiver, phone, address, and country, and **Copy** copies the receiver's name, phone, and address.
  - **Ship date** defaults to today. **Shipping agency** and **Service** (Maritime or Air) start with the values from the buyer's last shipment. **Done** points to any missing or invalid field.
  - With no address, the sheet says the group has none and offers **Message on WhatsApp**, and the items can still be shipped (AC-76).
  - The sheet is built from DESIGN.md and reuses the components in `src/components/ui`. Restyling it to `design/stitch/11-mark-as-shipped` is T-31.
- **Selecting items in My purchases (UX §2.4):** each purchased item gets a checkbox. Each group's purchased section has its own **Ship N selected** button, which ships only that section's selected items. A selection can't mix groups (AC-73).
- **I shipped it on the item page (UX §2.5):** on a purchased item, its buyer gets **I shipped it** as the main button. Undo is milestone 2.
- **Shipping block on the item page (FR-30, UX §2.4):** a shipped item shows its ship date and service, agency, the address's place name ("To: …"), and "Same shipment: N more items" with the other items. Everyone in the group sees it, and it replaces the action buttons. The timeline gains the `Shipped` entry (FR-32).
- **Decided by the project owner.** The proposal review left five questions open. The user decided each one while reviewing the proposal, accepting the review's recommendation:
  1. **A former buyer's shipments (BR-11).** BR-11 lets a buyer who left the group keep their purchased items "until they mark them as shipped", and My purchases already lists them. But PRD §15 and T-15's spec kept the group's addresses from a former buyer, while FR-28 and BR-28 need an address whenever the group has one. *Decided:* while a user still has purchased items in a non-archived list of the group, they can mark them as shipped and see that group's addresses, even if their membership ended. T-15's scenario now refuses only former buyers with nothing left to ship, and API §2's delivery address row says so (design decision 4). *Reason:* BR-11 explicitly keeps shipping, and FR-28 needs the address choice to do it.
  2. **Message on WhatsApp with no address (AC-76).** WhatsApp buttons are increment 8, but AC-76 is milestone 1. No document said who the button writes to or with what message, and buyers can't read members' numbers (`GET /groups/{groupId}` is members only). *Decided:* the button writes to the group's member, or offers a short picker when there are several, as BR-30 does. It opens `wa.me` with a new message asking for a delivery address, added to UX §2.6. Members' numbers are read through a service only when the group has no addresses, and a former buyer gets the message without the button (design decisions 6, 9, and 10). *Reason:* FR-28 says the button messages a member; BR-30 already sets the pattern for choosing one; and reading numbers only when the button shows collects the minimum (PRD §15) and keeps them from people outside the group (BR-04).
  3. **One Ship button per group.** UX §2.4 and `design/stitch/10-my-purchases` showed one **Ship N selected** button at the bottom. *Decided:* each group's purchased section has its own button, which ships only that section's selected items. UX §2.4 says so, and DESIGN.md's differences for `10-my-purchases` tell T-30 to ignore the single button (design decision 8). *Reason:* a shipment can't mix groups (AC-73), and separate buttons make that rule visible without a disabled state and a message to explain it.
  4. **Wording of the new texts.** *Decided:* design decision 9's list. It uses "Enviado a: {lugar}" for the address, adds the singular and plural of "Ship N selected", and adds "This address is no longer available. Choose another one." for an address deleted while the sheet was open. *Reason:* "Para: {lugar}" would read like the existing "Para: {nombre}" for the recipient on the same page, and one string per meaning.
  5. **A former buyer's item page (BR-11).** `getItem` refuses a former buyer, so their cards in My purchases open "This page isn't available." *Decided:* a follow-up ticket, [T-40](../../../docs/08-WORK-TICKETS.md#t-40-a-former-buyers-item-page) ([#112](https://github.com/ojordan0/AI4Devs-finalproject/issues/112)), gives former buyers read access to their own purchased items, and T-16 keeps its size. *Reason:* My purchases already gives a former buyer a complete path to ship.
- **Settled by the documents (proposal review):**
  - **"Same shipment: N more items" (FR-30, AC-72).** Each shipped item shows the other items in its shipment, and no screen exists to link to, so the line is a disclosure that expands to the other items' names, each opening its page. UX §2.4 says so, and DESIGN.md's differences for `06-item-page` tell T-26 to ignore the Stitch link.
  - **Texts already in UX §2.4.** "Mark as shipped (2 items)", "To: Grandma's house", and "Same shipment: 2 more items" are in UX §2.4's wireframes in English; only their Spanish is new.
  - **Refusals.** An `itemIds` entry that isn't an item of this group is a `422` field error, whether it exists elsewhere or not, so a request never reveals another group's items (BR-13). API §3 already names `ITEM_CHANGED` for the 409. The 422 field errors and the meaning of "today" are described in the route's definitions, so the generated `docs/openapi.yaml` carries them (design decisions 2 and 3).
  - **design/screens.md.** Row "11 Mark as shipped" gets its component and "T-16 → T-31", and its fit "Not built" becomes Reskin. The My purchases and Item page rows add T-16, and the States table gains the sheet's no-address state and the WhatsApp picker.

## Capabilities

### New Capabilities

- `shipments`: marking purchased items as shipped through the API, with BR-28's rules, the copied address, and the shipment in the item's details.
- `shipping-sheet`: the Mark as shipped sheet, with its address choice, copy, defaults, validation, and no-address state.

### Modified Capabilities

- `purchases-screen`: purchased items can be selected and shipped together, one group per shipment.
- `item-page`: **I shipped it** on the buyer's purchased item, and the shipping block on shipped items.
- `delivery-addresses`: a buyer whose membership ended still lists the group's addresses while they have purchased items there (decision 1).

## Non-goals

| Left out | Owner |
| --- | --- |
| Editing a shipment (`PATCH /shipments/{shipmentId}`, BR-29, AC-82, AC-83) and **Edit shipment** | Milestone 2, increment 7 |
| Undo on purchased and shipped items (BR-24, AC-80, AC-81) | Milestone 2, increment 7 |
| The daily email with shipped items (FR-36, BR-31) | Milestone 2, increment 8 |
| WhatsApp buttons on items and Notify buyer (FR-34, FR-35), beyond the no-address button that AC-76 needs | Milestone 2, increment 8 |
| The item page for a former buyer, which `getItem` refuses today (BR-11) | [T-40](../../../docs/08-WORK-TICKETS.md#t-40-a-former-buyers-item-page) (decision 5) |
| Restyling the sheet, My purchases, and the item page to their Stitch screens | T-31, T-30, T-26 |

## Impact

- **Endpoint (new):** `POST /groups/{groupId}/shipments`.
- **Endpoint (existing):** `GET /items/{itemId}` gains `shipment`. `GET /groups/{groupId}/delivery-addresses` also answers a former buyer with purchased items there (decision 1).
- **Services:**
  - `src/server/services/shipments.ts` (new): `createShipment`, `readShipmentDetails`, and `shippingChoices`.
  - `src/server/services/items.ts` (existing): `getItem` gains the shipment.
  - `src/server/services/access.ts` (existing): gains `resolveShippingAccess`, for a former buyer (decision 1).
  - `src/server/services/delivery-addresses.ts` (existing): uses it in `listDeliveryAddresses` (decision 1).
  - `src/server/services/groups.ts` (existing): gains `listMemberContacts`, the group's members with their WhatsApp numbers, for the sheet (decision 2).
  - `src/server/services/errors.ts` (existing, reused).
- **Routes (new):** `src/app/api/v1/groups/[groupId]/shipments/route.ts` and `definitions.ts`. **Route (existing):** `src/app/api/v1/items/[itemId]/definitions.ts`.
- **HTTP schemas (existing):** `src/server/http/schemas.ts` gains `CreateShipmentRequest`, `Shipment`, and `ShipmentDetails`, and `ItemWithDetails` gains `shipment`. `src/shared/requests.ts` gains `createShipmentRequestShape`, and `src/shared/fields.ts` gains `shipDate`. `src/shared/dates.ts` (new) holds the "not later than today" rule, and `src/shared/whatsapp.ts` (new) builds `wa.me` links.
- **Tables (existing):** `shipments` (insert), `items` (`status`, `shipment_id`, `version`), `status_history` (insert), `delivery_addresses`, `memberships`, and `users` (read). No migration.
- **Pages (existing):** `src/app/(app)/purchases/page.tsx` and `src/app/(app)/items/item-data.ts` load the addresses, the last choices, and the members' contacts for the sheet.
- **Components:**
  - `src/components/buyer/ship-sheet.tsx` (new): the sheet.
  - `src/components/lists/shipping-block.tsx` (new): the shipping block.
  - `src/components/buyer/purchases-view.tsx` (existing): selection.
  - `src/components/lists/item-card.tsx` (existing): an optional checkbox beside the link.
  - `src/components/lists/item-page.tsx` and `item-actions.tsx` (existing): I shipped it and the block.
  - `src/shared/items.ts` (existing): `itemActions` gains `ship`.
  - `src/components/ui/dialog.tsx`, `checkbox.tsx`, `button.tsx`, `input.tsx`, `label.tsx`, `src/components/field-error.tsx`, `form-alert.tsx`, and `src/components/lists/character-count.tsx` (existing, reused).
- **Translations (existing):** `src/i18n/es.json`, `src/i18n/en.json`, and `src/i18n/en.d.json.ts`.
- **Tests:**
  - `tests/integration/shipments-endpoints.test.ts` and `tests/e2e/shipping.spec.ts` (new).
  - Existing: `tests/integration/items-endpoints.test.ts`, `delivery-addresses-endpoints.test.ts`, and `openapi-document.test.ts`; `tests/unit/items.test.ts` and `field-limits.test.ts`; `tests/e2e/purchases.spec.ts` and `item-page.spec.ts`.
- **Changed documents:**
  - `docs/02-UX-DESIGN.md`: §2.4 (Same shipment, one Ship button per group), §2.6 (no-address message), and §2.10.
  - `docs/05-API.md`: §2 delivery addresses row.
  - `DESIGN.md`: the Stitch differences for `06-item-page` and `10-my-purchases`.
  - `design/screens.md`: rows 6, 10, and 11, and two States rows.
  - `docs/08-WORK-TICKETS.md`: T-40, the follow-up for a former buyer's item page, committed with this proposal (decision 5).
  - `docs/openapi.yaml` (generated).
- **Dependencies:** none added.
