# T-15 Delivery addresses

**Issue:** [#41](https://github.com/ojordan0/AI4Devs-finalproject/issues/41) · **Ticket:** [docs/08-WORK-TICKETS.md, T-15](../../../docs/08-WORK-TICKETS.md#t-15-delivery-addresses) · **Branch:** `feat/t-15-delivery-addresses`

**Covers:** Epic E-06. Stories: US-18 (main). Functional requirements: FR-27, FR-07. Business rules: BR-12, BR-13, BR-27, BR-32. Acceptance criteria: AC-77, AC-78, AC-79.

## Why

Buyers need to know where to send what they buy, and a family's relatives often live in different homes. The `delivery_addresses` table exists since T-02 and the seed has two addresses, but nothing lets a group keep them. T-15 lets members keep up to 10 addresses per group, with one default, so that T-16 can offer them when a buyer marks items as shipped (US-18).

## What Changes

- **Delivery addresses in the API (FR-27, BR-27, BR-12, BR-13):**
  - `GET /groups/{groupId}/delivery-addresses` lists the group's addresses to its members and buyers, the default first, then the others in the order they were added. Each has its label, receiver's name, phone, address, country, and whether it is the default.
  - `POST /groups/{groupId}/delivery-addresses` adds one. Members only. The group's first address becomes its default; later ones don't. An 11th address is refused with `RULE_VIOLATION` (AC-78).
  - `PATCH /delivery-addresses/{addressId}` edits any of the five fields, or makes the address the default with `isDefault: true`, which takes the default from the previous one in the same step. Members only; a buyer gets `FORBIDDEN` (AC-77).
  - `DELETE /delivery-addresses/{addressId}` deletes it. Members only. The default address is refused with `RULE_VIOLATION` while the group has other addresses (AC-79); the group's only address can be deleted.
  - Fields follow BR-32: label and receiver's name 1 to 100 characters, address 1 to 500, a valid international phone stored in E.164, and the ISO 3166-1 alpha-2 code of a country the form offers (design decision 3). Outside a user's groups, every endpoint answers `NOT_AVAILABLE` (BR-13).
- **Delivery addresses in Group (FR-27, UX §2.4, §2.7):** below the people, a "Delivery addresses" section with a card per address showing its place name, the "Default" tag on the default, the receiver, the phone, the address, and the country; **+ Add address**; and on each card **Edit**, **Make default** (not on the default), and **Delete**. With no addresses, the section shows "Add where things should be sent" and **+ Add address**. Built to DESIGN.md and `design/stitch/08-group`, following DESIGN.md's differences for that folder.
- **The address form (FR-27, UX §2.4):** a sheet built from the Stitch `addAddressModal`, with Place name, Receiver's name, Phone (the shared `PhoneField`), Address (several lines), and Country (every country), and no default option. **Edit** opens it with the saved values. Field limits show a counter and stop at the limit; invalid values are pointed out under the field on save and then as the member types (FR-39), and a failed save keeps what was typed (UX §2.7). The receiver's phone uses `PhoneField`, as DESIGN.md's differences for `08-group` already say.
- **Toasts (UX §2.7):** saving, deleting, and making an address the default each show the success toast; refusals and failures stay inline.
- **Documents updated first**, because the documents leave these open. The user decided each one while reviewing the proposal, accepting the proposal review's recommendation:
  - **Country names.** UX §2.4 says the country names come from the translation files, while DESIGN.md (Content Constraints) says not to hard-code country names, and the phone field names countries with the browser's `Intl.DisplayNames` (T-36). *Decided:* the Country select names every country with the browser's names in the page's language, built after the page loads, as the phone field does; UX §2.4 says so (design decision 4). *Reason:* the same form holds the phone field's country select, so translation-file names would name one country two ways in one sheet, and about 250 names per language would need keeping.
  - **Texts the screen needs that UX §2.10 doesn't have.** The form's titles, the messages for an empty address, receiver's phone, and country, the limit of 10, the delete confirmation, and the receiver's label on the card. *Decided:* UX §2.10 gains the wording in design decision 6, reusing the existing "Delete "{name}"?" for the confirmation's title and the phone field's existing "Choose a country" for the Country field. *Reason:* one string per meaning.
  - **The delete confirmation.** UX §2.4 doesn't say whether deleting an address asks first. *Decided:* it asks, naming the place, with **Cancel** focused, as deleting an item does; on the default address while others exist, **Delete** shows "Choose another default address first." instead, as UX §2.4 and §2.7 already say (design decision 5). *Reason:* a deleted address can't be restored, and the first focus is never on a destructive action (DESIGN.md, Sheet Focus).
  - **The limit of 10 in Group.** *Decided:* at 10 addresses, **+ Add address** is disabled and a line under it says a group can have up to 10, as the person page does at 20 details (design decision 5). *Reason:* the member sees the limit before trying, instead of a tap that fails.
  - **The order of the cards.** *Decided:* the default first, then the others in the order they were added; UX §2.4 says so. *Reason:* it matches how AC-74 and the seed list them, and the buyer's usual choice comes first.
- **Documents updated as their own rules already settle:**
  - **The refusal reasons.** API §1's reasons are examples, so BR-27's two are named `ADDRESS_LIMIT_REACHED` and `DEFAULT_ADDRESS_NOT_DELETABLE` and added to them (design decision 2).
  - **The phone field.** DESIGN.md's differences for `08-group` already say the form uses `PhoneField`; it takes its label and messages from its caller, and DESIGN.md's Phone Field entry says it also serves the receiver's phone (design decision 7).
  - **The screen map.** Following `design/screens.md`'s column rules: the Group and "Loading, Group" rows add T-15; the address form row gets its component, "T-15 → T-28", Reskin, and Placeholder; and rows are added for the "no delivery address" empty state and the delete confirmation.

## Capabilities

### New Capabilities

- `delivery-addresses`: the group's delivery addresses through the API: listing, adding, editing, making default, and deleting, with the BR-27 limits and the BR-12 permissions.

### Modified Capabilities

- `group-screen`: Group gains the delivery addresses section, its empty state, the address form, the delete confirmation, and their toasts; the accessibility check covers them.

## Non-goals

| Left out | Owner |
| --- | --- |
| Choosing and copying an address when marking items as shipped, and the "no delivery address" state in the shipping sheet (FR-28, AC-74 to AC-76) | T-16 |
| Showing addresses to buyers in the interface. Group is for members only (FR-08); buyers see addresses in the shipping sheet. The API already lets them read the list. | T-16 |
| Copies of the address in shipments (BR-28) | T-16 |
| Restyling Group as a whole | T-28 |
| A preferred address per person | [PRD §18](../../../docs/01-PRD.md#18-future-features) |

## Impact

- **Endpoints (new):** `GET` and `POST /groups/{groupId}/delivery-addresses`; `PATCH` and `DELETE /delivery-addresses/{addressId}`.
- **Services:** `src/server/services/delivery-addresses.ts` (new), using `requireMemberAccess` and `resolveGroupAccess` from `src/server/services/access.ts` and `RuleViolationError` from `src/server/services/errors.ts` (existing).
- **Routes (new):** `src/app/api/v1/groups/[groupId]/delivery-addresses/route.ts` and `definitions.ts`; `src/app/api/v1/delivery-addresses/[addressId]/route.ts` and `definitions.ts`.
- **HTTP schemas (existing):** `src/server/http/schemas.ts` gains `DeliveryAddress`, `DeliveryAddressCollection`, `CreateDeliveryAddressRequest`, and `UpdateDeliveryAddressRequest`; `src/shared/requests.ts` gains the request shapes; `src/shared/fields.ts` gains `country`, from `ADDRESS_COUNTRIES` in `src/shared/countries.ts` (new); `src/shared/limits.ts` gains the limit of 10.
- **Tables (existing):** `delivery_addresses`, read and written through the service; `groups`, locked while an address is added or the default changes. No migration.
- **Page (existing):** `src/app/(app)/group/page.tsx` loads the addresses; `src/app/(app)/group/loading.tsx` gains the section's skeleton.
- **Components:** `src/components/group/delivery-addresses.tsx` and `src/components/group/address-sheet.tsx` (new); `src/components/country-names.ts` (new), with the sorted country list moved out of `src/components/phone-field.tsx` (existing), which also takes its label and messages as props; `src/components/api.ts` (existing) carries the refusal's `reason`; `src/components/ui/dialog.tsx`, `src/components/ui/toast.tsx`, `src/components/screen-states.tsx` (existing, reused).
- **Translations (existing):** `src/i18n/es.json`, `src/i18n/en.json`, and `src/i18n/en.d.json.ts`.
- **Tests:** `tests/integration/delivery-addresses-endpoints.test.ts` (new); `tests/unit/field-limits.test.ts`, `tests/integration/openapi-document.test.ts`, and `tests/e2e/group.spec.ts` (existing).
- **Changed documents:** `docs/02-UX-DESIGN.md` (§2.4 delivery addresses, §2.10), `docs/05-API.md` (§1 reasons), `DESIGN.md` (Phone Field), `design/screens.md` (Group, Loading Group, address form, empty state, delete confirmation), and `docs/openapi.yaml` (generated).
- **Dependencies:** none added.
