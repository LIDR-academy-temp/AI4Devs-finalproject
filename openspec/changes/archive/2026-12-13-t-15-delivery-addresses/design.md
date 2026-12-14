# Design

## Context

- `delivery_addresses` exists since T-02 (`src/server/db/schema.ts`): label, receiver's name, phone (E.164 check), address, country (two capital letters check), `is_default`, and a partial unique index `delivery_addresses_one_default_per_group` that allows one default per group. The seed (`scripts/seed-data.ts`) has "Grandma's house" (default) and "Mom's house" in the García Group, and `tests/support/factories.ts` has `createDeliveryAddress`. No migration is needed.
- `src/server/services/access.ts` has `resolveGroupAccess` (members and buyers, `NOT_AVAILABLE` otherwise) and `requireMemberAccess` (`FORBIDDEN` for buyers). `src/server/services/recipients.ts` is the closest pattern: a group collection route, an item route, a `read…` helper that finds the owning group, then the access check.
- `RuleViolationError(reason)` is turned into `409 RULE_VIOLATION` with `reason` by `src/server/http/errors.ts`. The browser's `ApiError` type in `src/components/api.ts` doesn't carry `reason` yet.
- `src/shared/fields.ts` has `name` (1 to 100, trimmed), `deliveryAddress` (1 to 500), and `phone` (valid international number, returned in E.164). It has no country field. `src/shared/limits.ts` has the text limits but not the 10 addresses.
- `PhoneField` (`src/components/phone-field.tsx`) renders the WhatsApp number: its legend, its help text, and the country names (`Intl.DisplayNames`, built after hydration, T-36) are fixed to that use.
- Group (`src/app/(app)/group/page.tsx`) is a server component that loads the group and invitations through the services and renders client components from `src/components/group/`. Members only (FR-08). `useToast()` (`src/components/ui/toast.tsx`), `Dialog` (`src/components/ui/dialog.tsx`), `CharacterCount`, `FormAlert`, `FieldError`, and `EmptyState` exist, and `invite-sheet.tsx` and `pending-invitations.tsx` show how a sheet, an inline error, a toast, and `router.refresh()` fit together.
- See proposal.md for why, and the specs for the required behavior.

## Goals / Non-Goals

**Goals:**

- One service owns BR-27: the limit, the single default, and the delete rule, safe when two requests arrive together.
- The browser and the server validate an address with the same Zod shapes (FR-39).
- Group's new section and sheet reuse the components Group already uses.

**Non-Goals:**

- No change to `delivery_addresses` or any other table.
- No address picker or copy button for the shipping sheet; T-16 builds them on the same list endpoint.
- No restyling of the rest of Group (T-28).

## Decisions

### 1. One service, locking the group row

`src/server/services/delivery-addresses.ts` exports `listDeliveryAddresses`, `createDeliveryAddress`, `updateDeliveryAddress`, and `deleteDeliveryAddress`, each taking `(db, clock?, userId, …)` like `recipients.ts`. List uses `resolveGroupAccess`; the others use `requireMemberAccess` after finding the address's group with `readDeliveryAddress`, which returns null for a malformed or unknown ID (`NOT_AVAILABLE`, BR-13).

Create, make default, and delete run in a transaction that first locks the group's row (`select … from groups where id = … for update`), then counts or reads the group's addresses. This serializes the actions that depend on the other addresses:

- **Create:** count; at 10, `RuleViolationError("ADDRESS_LIMIT_REACHED")`; insert with `isDefault = (count === 0)`.
- **Make default:** clear the current default, then set the new one, in that order, so the partial unique index never sees two.
- **Delete:** if the address is the default and the group has others, `RuleViolationError("DEFAULT_ADDRESS_NOT_DELETABLE")`; otherwise delete.

Plain field edits need no lock. `updated_at` is set from the clock.

*Alternative:* rely on the unique index and a count without a lock. Rejected: two concurrent inserts could both count 9, and the index can't express "at most 10".

### 2. API shapes and reasons

- `DeliveryAddress`: `{ id, label, receiverName, phone, address, country, isDefault }`. `DeliveryAddressCollection`: `{ deliveryAddresses: DeliveryAddress[] }` (API §1, collections).
- `CreateDeliveryAddressRequest`: all five fields required.
- `UpdateDeliveryAddressRequest`: each of the five optional, plus `isDefault: true` (a literal, so `false` is `VALIDATION_FAILED`); at least one property, as `updateRecipientRequest` does. A request with fields and `isDefault: true` applies both in one transaction.
- Answers: `GET` 200, `POST` 201, `PATCH` 200 with the address, `DELETE` 204.
- Reasons: `ADDRESS_LIMIT_REACHED` and `DEFAULT_ADDRESS_NOT_DELETABLE`, added to the examples in API §1's `RULE_VIOLATION` row.
- Order: `order by is_default desc, created_at, id`.

### 3. Country as a validated code

`ADDRESS_COUNTRIES` in `src/shared/countries.ts`: `getCountries()` from `libphonenumber-js` without `AC`, `TA`, and `XK`, which aren't ISO 3166-1 alpha-2 codes (Data model §2). `fields.country` in `src/shared/fields.ts` is a string, trimmed and upper-cased, accepted only when it is in that list, and the same list feeds the Country select, so every option the form offers is one the server accepts. Seven ISO territories have no phone numbering plan and so aren't in the list: `AQ`, `BV`, `GS`, `HM`, `PN`, `TF`, and `UM`. Nobody can receive a parcel at most of them, and the receiver's phone couldn't be from them anyway. `fieldLimits.deliveryAddresses = { maxCount: 10 }` goes in `src/shared/limits.ts`, for the service and for Group.

*Alternative:* a hand-written list of every ISO code. Rejected: a second list to keep, for seven territories, while the phone field already relies on `libphonenumber-js`'s.

### 4. Country names from the browser

The Country select names each code with `Intl.DisplayNames` in the page's language, sorted with `localeCompare`, and builds the full list after hydration, keeping only the selected option on the server, exactly as `PhoneField` does since T-36. The card shows the country's name the same way. The helper that builds the sorted list moves out of `phone-field.tsx` into `src/components/country-names.ts`, so both use it. This follows DESIGN.md (Content Constraints) and needs UX §2.4 changed from "names from the translation files" (proposal, documents updated first).

*Alternative:* 245 names per language in `es.json` and `en.json`, as UX §2.4 says. Rejected: a large list to keep in two languages, and it contradicts DESIGN.md and the phone field already shipped.

### 5. Group's section and sheet

- `src/app/(app)/group/page.tsx` also calls `listDeliveryAddresses` and passes the result to `DeliveryAddresses` (`src/components/group/delivery-addresses.tsx`, client), rendered after `PeopleSection`.
- `DeliveryAddresses` renders the heading, **+ Add address** (disabled at the limit, with the limit line under it, as the person page does at 20 details), the empty state (`EmptyState`) when there are none, and one card per address with **Edit**, **Make default**, and **Delete**. Each card keeps its own inline `FormAlert` for refusals and failures.
- **Make default** sends `PATCH { isDefault: true }`, then toasts and `router.refresh()`.
- **Delete** on the default while other addresses exist shows "Choose another default address first." on the card without a request. Otherwise it opens a confirmation `Dialog` naming the place, with Cancel first and focused, then sends `DELETE`, toasts, and refreshes. If the server still answers `DEFAULT_ADDRESS_NOT_DELETABLE` (another member changed the default), the card shows the same message.
- `AddressSheet` (`src/components/group/address-sheet.tsx`, client) is the form, for adding (no address given) and editing (the address given). Fields: `Input` with `CharacterCount` for Place name and Receiver's name, `PhoneField` for Phone, `Textarea` with `CharacterCount` for Address, and a native select for Country. It validates with `createDeliveryAddressRequest` on save and then as the member types (FR-39), as `item-form.tsx` and `person-form.tsx` do, so a corrected field loses its message; it maps `VALIDATION_FAILED` fields from the server the same way, keeps the values when there is no answer, and on success closes, toasts "Address saved", and refreshes. If adding is refused with `ADDRESS_LIMIT_REACHED` (another member added the 10th meanwhile), the sheet shows the limit line inline instead of the generic refusal. The edit sends only the fields that changed; if none changed, it closes without a request.
- When the sheet or the confirmation opens, first focus goes to its close button at every screen size, never to a text field or to **Delete** (DESIGN.md, Sheet Focus).

### 6. Texts

New keys under `group` in `src/i18n/es.json` and `en.json` for UX §2.10's existing strings (Delivery addresses, + Add address, Place name, Receiver's name, Phone, Address, Country, Default, Make default, Address saved, Address deleted, `{place}` is now the default address, Add where things should be sent, Choose another default address first.) and for the ones UX §2.10 gains in this change:

| English | Spanish |
| --- | --- |
| Add address | Agregar dirección |
| Edit address | Editar dirección |
| Buyers will no longer see this address. | Los compradores ya no verán esta dirección. |
| A group can have up to {max} addresses. | Un grupo puede tener hasta {max} direcciones. |
| Enter the address. | Escribe la dirección. |
| Enter the receiver's phone, with its country. | Escribe el teléfono de quien recibe, con su país. |
| Receiver: {name} | Recibe: {nombre} |

Existing strings are reused where they fit, as the user decided: "Delete "{name}"?" as the confirmation's title, with the place's name; "Choose a country" (`phoneField.chooseCountry`) as the Country field's empty option and its required message; "Enter a name." for the place name and the receiver's name, "Enter a valid number, with its country." for an invalid phone, "Use {max} characters or fewer.", "Edit", "Delete", "Cancel", "Save", and "Couldn't save. Check your connection and try again".

### 7. `PhoneField` takes its texts from its caller

DESIGN.md's differences for `08-group` already say the form uses `PhoneField`. It gains `label` and `requiredMessage` props, defaulting to the WhatsApp texts, so onboarding and Profile don't change. The address sheet passes "Phone" and the receiver's message. DESIGN.md's Phone Field entry says it also serves the receiver's phone.

The sheet then has two country selects: the phone's calling code and the address's Country. They are told apart by their group: the phone's select is inside the fieldset whose legend is "Phone", which screen readers announce on entering it, while Country stands alone after Address. When the phone is still empty, its country starts as the one chosen in Country (`defaultCountry`), so the member usually picks the country once.

## Risks / Trade-offs

- [The browser's country names differ between browsers and Node] → the select and the card build names only after hydration, as T-36 does for the phone field, and the browser tests compare against the browser's own `Intl.DisplayNames`.
- [Two members change the default at the same time] → the group lock serializes them; the last one wins, and both see the result after refresh.
- [A member's screen is stale and they delete the default after someone else made another default] → the server decides with the current rows; the card shows the refusal inline and Group refreshes.
- [The new texts are proposed, not in UX §2.10 yet] → UX §2.10 is updated in the same pull request, before the translations.
- [Seven ISO territories are missing from Country] → they have no phone numbering plan and almost no residents; if one is ever needed, it is added to `ADDRESS_COUNTRIES` with a name check.

## Migration Plan

None. The table and the seed already exist; deploying adds endpoints and the Group section.
