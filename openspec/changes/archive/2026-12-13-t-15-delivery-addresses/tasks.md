## 1. Documents

- [x] 1.1 In `docs/02-UX-DESIGN.md` §2.4, Delivery addresses: country names come from the browser in the user's language (design decision 4); the cards are ordered default first, then by when they were added; **Delete** asks for confirmation naming the place, and on the default while others exist shows "Choose another default address first."; at 10 addresses **+ Add address** is disabled with the limit line (design decision 5). Add design decision 6's new strings to §2.10. Bump the version and date. Verify with `npm run check:links`.
- [x] 1.2 In `docs/05-API.md` §1, add `ADDRESS_LIMIT_REACHED` (BR-27) and `DEFAULT_ADDRESS_NOT_DELETABLE` (BR-27) to the `RULE_VIOLATION` row's reasons, and say in the §2 `PATCH /delivery-addresses/{addressId}` row that making default is `isDefault: true` (design decision 2). Bump the version and date. Verify with `npm run check:links`.
- [x] 1.3 In `DESIGN.md`, Phone Field: say it also serves the receiver's phone in the address form, with its own label (design decision 7). Bump the version and date. Verify with `npm run check:links`.

## 2. Shared shapes

- [x] 2.1 Add `fields.country` to `src/shared/fields.ts` (trimmed, upper-cased, `isSupportedCountry`) and `fieldLimits.deliveryAddresses.maxCount = 10` to `src/shared/limits.ts` (design decision 3), with `ADDRESS_COUNTRIES` in `src/shared/countries.ts` (`getCountries()` without `AC`, `TA`, and `XK`), and unit tests `BR-32 a country must be an ISO code the form offers` (accepting `CU` and `cu`, refusing `XX` and `XK`) and `BR-27 the address limit is 10` in `tests/unit/field-limits.test.ts`. Verify with `npm test -- field-limits`.
- [x] 2.2 Add `createDeliveryAddressRequestShape` and `updateDeliveryAddressRequestShape` (the five fields optional, `isDefault: true` literal, at least one property) to `src/shared/requests.ts`, and register `DeliveryAddress`, `DeliveryAddressCollection`, `CreateDeliveryAddressRequest`, and `UpdateDeliveryAddressRequest` in `src/server/http/schemas.ts` (design decision 2). Verify with `npx tsc --noEmit`.

## 3. API

- [x] 3.1 Build `src/server/services/delivery-addresses.ts` with `listDeliveryAddresses`, `createDeliveryAddress`, `updateDeliveryAddress`, and `deleteDeliveryAddress` on `delivery_addresses`, locking the `groups` row for create, make default, and delete (design decision 1). Verify with `npx tsc --noEmit`.
- [x] 3.2 Add `GET` and `POST /groups/{groupId}/delivery-addresses` in `src/app/api/v1/groups/[groupId]/delivery-addresses/definitions.ts` and `route.ts`, and `PATCH` and `DELETE /delivery-addresses/{addressId}` in `src/app/api/v1/delivery-addresses/[addressId]/definitions.ts` and `route.ts`, with `FORBIDDEN` and `RULE_VIOLATION` as their errors. Verify with `npx tsc --noEmit` and `npm run openapi:generate`.
- [x] 3.3 Add to `tests/integration/delivery-addresses-endpoints.test.ts`: `AC-77 a buyer can't edit an address`. Verify that it passes.
- [x] 3.4 Add `AC-78 a member can't add an 11th address` and `BR-27 two additions at once don't pass the limit`. Verify that they pass.
- [x] 3.5 Add `AC-79 a member can't delete the default while another address exists`, `BR-27 a member deletes an address that isn't the default`, and `BR-27 a member deletes the group's only address`. Verify that they pass.
- [x] 3.6 Add `FR-27 a member lists the seed group's addresses`, `FR-27 a buyer lists the group's addresses`, `BR-27 a group's first address becomes its default`, `FR-27 a member edits an address`, `BR-27 a member makes another address the default`, and `BR-27 the default can't be unset`. Verify that they pass.
- [x] 3.7 Add `BR-32 invalid address fields are named`, `BR-32 a phone typed with spaces is stored in E.164`, `BR-12 a buyer can't add an address`, `BR-12 a buyer can't choose the default`, `BR-12 a buyer can't delete an address`, `BR-13 a user outside the group can't list its addresses`, and `BR-13 a user outside the group can't edit or delete an address`. Verify that they pass.

## 4. Translations and shared components

- [x] 4.1 Add the delivery address texts to `group` in `src/i18n/es.json`, `src/i18n/en.json`, and `src/i18n/en.d.json.ts`, with the wording from `docs/02-UX-DESIGN.md` §2.10 (design decision 6). Verify with `npm test -- translations` and `npx tsc --noEmit`.
- [x] 4.2 Move the sorted country list out of `src/components/phone-field.tsx` into `src/components/country-names.ts`, and give `PhoneField` `label` and `requiredMessage` props defaulting to the WhatsApp texts (design decisions 4 and 7). Verify that the existing `onboarding` and `profile` browser tests pass.
- [x] 4.3 Add `reason` to `ApiError` in `src/components/api.ts`. Verify with `npx tsc --noEmit`.

## 5. Group

- [x] 5.1 Build `src/components/group/address-sheet.tsx`: the add and edit form with Place name, Receiver's name, `PhoneField`, Address, and Country, validated with the shared shapes on save and then as the member types (FR-39), first focus on the close button, the phone's country starting from Country, the limit line on `ADDRESS_LIMIT_REACHED`, keeping the values on a failure, closing with the "Address saved" toast (design decisions 5 and 7). Verify with `npm run lint` and `npx tsc --noEmit`.
- [x] 5.2 Build `src/components/group/delivery-addresses.tsx`: heading, **+ Add address** with the limit, the empty state with `EmptyState`, the cards with **Edit**, **Make default**, and **Delete**, the delete confirmation `Dialog`, inline refusals, and the toasts (design decision 5). Verify with `npm run lint` and `npx tsc --noEmit`.
- [x] 5.3 Load the addresses with `listDeliveryAddresses` in `src/app/(app)/group/page.tsx` and render `DeliveryAddresses` after `PeopleSection`; add the section's skeleton to `src/app/(app)/group/loading.tsx`. Verify by running `npm run dev` and opening Group as the seed member Ana.
- [x] 5.4 Add to `tests/e2e/group.spec.ts`: `AC-78 a member can't add an 11th address in Group` and `AC-79 the default address can't be deleted while another exists`. Verify that they pass.
- [x] 5.5 Add `FR-27 a member sees the group's addresses`, `FR-27 a group with no addresses asks for one`, `FR-27 a member adds the group's first address`, `FR-27 a member edits an address`, and `FR-27 Country offers every country in the user's language`. Verify that they pass.
- [x] 5.6 Add `BR-32 empty and invalid fields are pointed out`, `BR-32 the place name and the address stop at their limits`, and `FR-27 a failed save keeps what the member typed`. Verify that they pass.
- [x] 5.7 Add `BR-27 a member makes another address the default` and `FR-27 a member deletes an address`. Verify that they pass.
- [x] 5.8 Add `T-15 the delivery addresses have no accessibility violations`, in Spanish and English at phone size. Verify that it passes.

## 6. Screen map and checks

- [x] 6.1 Update `design/screens.md`: the Group row's components gain `delivery-addresses.tsx` and its tickets T-15; "Loading, Group" becomes "T-08, T-15 → T-28"; the address form row gets `src/components/group/address-sheet.tsx`, "T-15 → T-28", Reskin, and Placeholder; add rows for the "no delivery address" empty state (`EmptyState`, `08-group`, whose HTML has it though its screenshot doesn't, "T-15 → T-28", Reskin, Placeholder) and the delete confirmation (`delivery-addresses.tsx`, None, "T-15 → T-28", No Stitch design, since the Stitch screen uses the browser's `confirm()`, Placeholder). Bump the version and date. Verify with `npm run check:links`.
- [x] 6.2 Run `npm run openapi:generate` and commit the regenerated `docs/openapi.yaml`. Verify that it contains both delivery address paths and the four new schemas.
- [x] 6.3 Run `npm run lint`, `npx tsc --noEmit`, `npm test`, and `npm run test:coverage`. Verify that they pass, with the domain services at 80% line coverage or more.
- [x] 6.4 Run `npm run test:e2e`. Verify that every browser test passes, including the existing `group`, `onboarding`, and `profile` specs.
