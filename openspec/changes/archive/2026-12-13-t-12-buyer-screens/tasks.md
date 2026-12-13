## 1. Documents

- [x] 1.1 Add the To buy entry to `docs/02-UX-DESIGN.md` §2.4: sections by person, sorted by name, "No person" last; card contents; when the group and list filters appear; and the status message with a link to My purchases after I'll buy it. Bump the document's version and date. Verify with `npm run check:links`.
- [x] 1.2 Add T-13 to T-12's "Depends on" in `docs/08-WORK-TICKETS.md` (ticket overview and the T-12 section), with the version and date bumped. Verify with `npm run check:links`.

## 2. Shared rules

- [x] 2.1 Add `groupByPerson`, `toBuyChoices`, `applyToBuyFilters`, and `arrangePurchases` (the sorting ones take the locale) to `src/shared/items.ts` (design decision 2), with unit tests in `tests/unit/items.test.ts` named `FR-21 …` for grouping by person with "No person" last, the group and list choices, the filters together, and the purchases grouped by group. Verify with `npm test -- items`.
- [x] 2.2 Add `purchase` and `release` to `itemActions` in `src/shared/items.ts` (design decision 2), and the unit test `BR-19 which actions the item's buyer has` in `tests/unit/items.test.ts`; update the existing `BR-19 which actions each status allows` for the member who reserved the item. Verify with `npm test -- items`.

## 3. Translations

- [x] 3.1 Add to `src/i18n/es.json` and `src/i18n/en.json` the To buy texts (title, group and list filter labels, "No person", empty state, "list · group", the reserved status message and its My purchases link, the I'll buy it name with the item's name), the My purchases texts (title, "Reserved ({count})", "Purchased · {group} ({count})", empty state), and the item page's I bought it, Release, the sheet's note label and Done, and "{name}'s details", taking the wording from `docs/02-UX-DESIGN.md` §2.4, §2.7, and §2.10. Verify with `npm test -- translations` and `npx tsc --noEmit`.

## 4. Item page buyer actions

- [x] 4.1 Extend `useItemRefusal()` in `src/components/lists/item-refusals.ts` to take the action and treat `FORBIDDEN` from a release or purchase as an item change (design decision 5). Verify with `npx tsc --noEmit`.
- [x] 4.2 Build `src/components/lists/purchase-dialog.tsx` (design decision 6) with `Dialog`, `Textarea`, `CharacterCount`, and Done, sending `POST /items/{itemId}/purchase`. Verify with `npm run lint` and `npx tsc --noEmit`.
- [x] 4.3 Add I bought it as the main button and Release as the secondary action to `src/components/lists/item-actions.tsx`, sending `DELETE /items/{itemId}/reservation` for Release, and set Back in `src/components/lists/item-page.tsx` (design decision 8). Verify by running `npm run dev` and reserving, purchasing, and releasing an item as a new buyer.
- [x] 4.4 Add to `tests/e2e/item-page.spec.ts`: `US-16 a buyer marks their item as purchased with a note`, `US-15 a buyer releases their reservation`, and `BR-32 a buyer note over the limit isn't sent`. Verify that they pass.
- [x] 4.5 Add `AC-57 a buyer taps Open in store` and `T-12 a buyer goes back from their reserved item`. Verify that they pass.
- [x] 4.6 Add `AC-67 Refresh shows a reservation made by another buyer`, `BR-23 I'll buy it on an item someone else has since reserved`, `BR-13 I'll buy it on an item a member has since deleted`, `BR-20 Release on an item that changed meanwhile`, and `BR-12 an item reserved by someone else after the buyer's reservation was taken`, writing the changes with `setItemStatus` and a new item deletion helper in `tests/e2e/support.ts`. Verify that they pass.
- [x] 4.7 Extend `T-10 the item page has no accessibility violations` with the buyer's reserved item and the open I bought it sheet, in Spanish and English. Verify that it passes.

## 5. To buy

- [x] 5.1 Build `src/components/buyer/to-buy-card.tsx` (design decision 3) and `src/components/buyer/to-buy-view.tsx` (client): sections by person with headings, the group and list filter rows reusing the chip style of `src/components/lists/item-filters.tsx`, I'll buy it with the status message, and refusals in a `FormAlert` (design decisions 1 and 4). Verify with `npm run lint` and `npx tsc --noEmit`.
- [x] 5.2 Replace the placeholder in `src/app/(app)/to-buy/page.tsx` with `requireTab("toBuy")` and `listToBuy`, rendering `ToBuyView` or the To buy empty state, and add `src/app/(app)/to-buy/loading.tsx` with skeleton cards (design decision 9). Verify by running `npm run dev` and opening To buy as Luis and as Juan.
- [x] 5.3 Write `tests/e2e/to-buy.spec.ts` with `AC-58 a buyer's pending items grouped by person` and `AC-58 a buyer filters To buy by group and by list`. Verify that they pass.
- [x] 5.4 Add `FR-21 one group shows no group filter`, `FR-08 a user without the To buy tab`, and `T-12 a buyer with nothing to buy`. Verify that they pass.
- [x] 5.5 Add `US-15 a buyer reserves an item from To buy`, `AC-68 a buyer taps I'll buy it on an item a member has since deleted`, and `BR-23 a buyer taps I'll buy it on an item someone else has since reserved`. Verify that they pass.
- [x] 5.6 Add `T-12 To buy has no accessibility violations`, covering items, a chosen filter, and the empty state, in Spanish and English at phone size. Verify that it passes.

## 6. My purchases

- [x] 6.1 Build `src/components/buyer/purchases-view.tsx`: the Reserved section and one purchased section per group, with headings and counts, using `ItemCard` with the group name when the reserved items span two or more groups (design decisions 2 and 3). Verify with `npm run lint` and `npx tsc --noEmit`.
- [x] 6.2 Replace the placeholder in `src/app/(app)/purchases/page.tsx` with `requireTab("purchases")` and `listPurchases`, rendering `PurchasesView` or the My purchases empty state, and add `src/app/(app)/purchases/loading.tsx` (design decision 9). Verify by running `npm run dev` and opening My purchases as Juan.
- [x] 6.3 Write `tests/e2e/purchases.spec.ts` with `FR-21 a buyer's reserved and purchased items`, `FR-08 a member who reserves an item gets My purchases`, and `T-12 a buyer who hasn't reserved anything`. Verify that they pass.
- [x] 6.4 Add `T-12 My purchases has no accessibility violations`, covering items and the empty state, in Spanish and English at phone size. Verify that it passes.

## 7. Person's details (needs T-13 on `main`)

- [x] 7.1 Rebase the branch on `main` with T-13 merged, and check that `getItem` returns `ItemWithDetails`. If T-13 isn't merged, stop and tell the user.
- [x] 7.2 Check the person's details section that T-13 built in `src/components/lists/item-page.tsx`, after the notes, keeping it alongside T-12's Back and buyer actions after the rebase (design decision 7).
- [x] 7.3 Add `AC-56 a buyer sees the item's notes, then the person's details` to `tests/e2e/item-page.spec.ts`, with an item for Anthony whose notes say "in white". Verify that it passes.
- [x] 7.4 Remove `src/app/(app)/placeholder-screen.tsx` and the `placeholder` texts in `src/i18n/es.json`, `src/i18n/en.json`, and `src/i18n/en.d.json.ts`; replace `T-05 a placeholder screen uses the empty state` in `tests/e2e/app-shell.spec.ts` with `T-12 an empty screen uses the empty state`; and drop the placeholder bullet from `design/screens.md` (design decision 10). Verify that it passes.

## 8. Screen map and checks

- [x] 8.1 Update `design/screens.md`: To buy and My purchases rows (route, components, "T-12 → T-29" and "T-12 → T-30", Fit, Status Placeholder), the item page row's tickets ("T-10, T-12 → T-26"), new state rows for both loading screens, both empty states, and the I bought it sheet, and remove the sheet from "Not matched". Bump the version and date. Verify with `npm run check:links`.
- [x] 8.2 Run `npm run lint`, `npx tsc --noEmit`, and `npm test`. Verify that they pass, and that `npm run openapi:generate` leaves `docs/openapi.yaml` unchanged.
- [x] 8.3 Run `npm run test:e2e`. Verify that every browser test passes, including the existing `lists`, `item-form`, `app-shell`, and `group` specs.
