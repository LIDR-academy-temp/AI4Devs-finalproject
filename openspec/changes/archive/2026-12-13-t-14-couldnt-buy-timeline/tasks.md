## 1. Documents

- [x] 1.1 Add to `docs/02-UX-DESIGN.md` §2.4, item page: the Couldn't buy it sheet (required note, Done, the required message), the buyer note and the unavailable note under the status, and the timeline at the end of the page with its entry labels (design decision 6). Add their Spanish texts to §2.10. Bump the document's version and date. Verify with `npm run check:links`.
- [x] 1.2 Add `unavailableNote` to the `Item` schema in `docs/05-API.md` §3, and say in the `PATCH /items/{itemId}` row of §2 that an edit with only the version returns an unavailable item to pending. Bump the document's version and date. Verify with `npm run check:links`, and that the OpenAPI block still validates.
- [x] 1.3 Reword UX flow G step 3 in `docs/02-UX-DESIGN.md` so saving the edit returns the item to pending, even with no changes, and add to §2.8 that times of day follow the device's time zone while calendar dates show the day they were saved with. Verify with `npm run check:links`.
- [x] 1.4 In `docs/01-PRD.md`, change FR-32 to "with the date and time" and add to FR-38 that times of day follow the device's time zone; bump the version and date. Verify with `npm run check:links`, and that §19's traceability rows still match.
- [x] 1.5 In `docs/03-ARCHITECTURE.md`, add the device's time zone to the Translations row in §1.4 and a "Time zone" row to §3 (design decision 8); in `docs/04-DATA-MODEL.md` §2, mark `status_history.item_id` as indexed. Bump both documents' versions and dates. Verify with `npm run check:links`, and that the Mermaid diagrams still parse.

## 2. API: Couldn't buy it

- [x] 2.1 Add `unavailableRequestShape` (required `unavailableNote`) to `src/shared/requests.ts` and register `UnavailableRequest` in `src/server/http/schemas.ts` (design decision 1). Verify with `npx tsc --noEmit`.
- [x] 2.2 Add `markUnavailable` to `src/server/services/item-status.ts` as a `changeStatus` transition from `reserved` to `unavailable`, buyer only, setting `unavailable_note` on `items` and writing a `status_history` row (design decision 1). Verify with `npx tsc --noEmit`.
- [x] 2.3 Add `POST /items/{itemId}/unavailable` in `src/app/api/v1/items/[itemId]/unavailable/definitions.ts` and `route.ts`, answering `Item`, with `FORBIDDEN` and `ITEM_CHANGED` as its errors. Verify with `npx tsc --noEmit` and `npm run openapi:generate`.
- [x] 2.4 Add to `tests/integration/item-status-endpoints.test.ts`: `AC-63 Couldn't buy it requires a note`, covering the member's edit and delete afterwards. Verify that it passes.
- [x] 2.5 Add `BR-32 a note over the limit is refused`, `BR-12 only the item's buyer says they couldn't buy it`, `BR-22 an item that isn't reserved can't be marked as unavailable`, `BR-13 an item the user can't see can't be marked as unavailable`, and `BR-25 the buyer note is kept`. Verify that they pass.
- [x] 2.6 Add `BR-26 marking an item as unavailable is recorded` and `BR-20 a member's edit from before Couldn't buy it is refused`. Verify that they pass.

## 3. API: the unavailable note and the timeline

- [x] 3.1 Add `unavailableNote` to `ItemView` and `toView` in `src/server/services/items.ts`, and to the `Item` schema in `src/server/http/schemas.ts` (design decision 3). Verify with `npx tsc --noEmit`.
- [x] 3.2 Read the item's `status_history` rows with their authors from `users` in `getItem` in `src/server/services/items.ts`, ordered by `created_at` then `id`, naming authors with `personName`; register `TimelineEntry` and add `timeline` to `ItemWithDetails` in `src/server/http/schemas.ts` (design decision 2). Verify with `npx tsc --noEmit`.
- [x] 3.3 Add to `tests/integration/items-endpoints.test.ts`: `BR-26 an item's timeline lists its creation and status changes in order`, `FR-32 a buyer reads the timeline`, `BR-26 an entry by a deleted user names a former user`, and `FR-32 item collections carry no timeline` (the last also covering `GET /me/to-buy` and `GET /me/purchases`). Verify that they pass.
- [x] 3.4 Add `FR-26 the unavailable item carries its note` and `BR-19 editing an unavailable item clears its note`. Verify that they pass.

## 4. API: saving an unavailable item with no changes

- [x] 4.1 Move the "names no field" check out of `updateItemRequest` in `src/shared/requests.ts` and into `updateItem` in `src/server/services/items.ts`, accepting a version-only edit only for an unavailable item (design decision 7). Verify with `npx tsc --noEmit` and the existing `tests/integration/items-endpoints.test.ts`.
- [x] 4.2 Add to `tests/integration/items-endpoints.test.ts`: `AC-50 a member saves an unavailable item with no changes` and `BR-19 an edit with only the version is refused for other statuses`. Verify that they pass.

## 5. Shared rules

- [x] 5.1 Add `unavailable` to `ItemAction` and to the secondary actions of the user's own reserved item in `itemActions` in `src/shared/items.ts` (design decision 5), and update the unit test `BR-19 which actions the item's buyer has` in `tests/unit/items.test.ts` for both reserved and unavailable items. Verify with `npm test -- items`.
- [x] 5.2 Add `timelineLabel` to `src/shared/items.ts` (design decision 6), with the unit test `FR-32 timeline entries are labeled for each kind of change` in `tests/unit/items.test.ts`. Verify with `npm test -- items`.

## 6. Time zone and formats

- [x] 6.1 Add `src/shared/time-zone.ts` with `TIME_ZONE_COOKIE` and `validTimeZone`, and read the cookie in `src/i18n/request.ts`, falling back to UTC (design decision 8). Add `tests/unit/time-zone.test.ts` with `FR-38 the server uses the time zone the browser sent`. Verify with `npm test -- time-zone`.
- [x] 6.2 Pin the `short` and `long` formats in `src/i18n/formats.ts` to UTC and add the `dateTime` format (design decision 9); extend `tests/unit/formats.test.ts` with `FR-38 a time of day follows the device's time zone`, and run `FR-38 a calendar date shows the same day everywhere` with the formatter in several time zones. Verify with `npm test -- formats`.
- [x] 6.3 Build `src/components/time-zone-sync.tsx` and render it in `src/app/layout.tsx` (design decision 8). Add `FR-38 the browser sends its time zone` to `tests/e2e/app-shell.spec.ts`, with the browser context's time zone set to America/Havana. Verify that it passes.

## 7. Database

- [x] 7.1 Add `status_history_item_id_index` to `statusHistory` in `src/server/db/schema.ts` and generate the migration with `npx drizzle-kit generate` (design decision 10). Verify with `npm run db:migrate` and `npm run test:integration`.

## 8. Translations

- [x] 8.1 Add to `src/i18n/es.json`, `src/i18n/en.json`, and `src/i18n/en.d.json.ts` the Couldn't buy it action, the sheet's title, field label, and required message, the buyer note and unavailable note headings, and the timeline's heading, "Added", "Undo: {status}", "You", and the entry's author and date, with the wording from `docs/02-UX-DESIGN.md` §2.4 and §2.10. Verify with `npm test -- translations` and `npx tsc --noEmit`.

## 9. Item page

- [x] 9.1 Turn `src/components/lists/purchase-dialog.tsx` into `src/components/lists/note-dialog.tsx`, with the required-note check, and use it for I bought it in `src/components/lists/item-actions.tsx` (design decision 4). Verify that the existing `US-16`, `BR-32 a buyer note over the limit isn't sent`, and `BR-12 an item reserved by someone else after the buyer's reservation was taken` browser tests still pass.
- [x] 9.2 Add Couldn't buy it beside Release in `src/components/lists/item-actions.tsx`, opening the note sheet with `POST /items/{itemId}/unavailable`, and add `unavailable` to the buyer actions in `src/components/lists/item-refusals.ts` (design decision 4). Verify by running `npm run dev` and marking an item as unavailable as the buyer who reserved it.
- [x] 9.3 Show the buyer note and the unavailable note under the status in `src/components/lists/item-page.tsx`, as plain text (design decision 6). Verify with `npm run lint` and `npx tsc --noEmit`.
- [x] 9.4 Build `src/components/lists/item-timeline.tsx` and render it last in `src/components/lists/item-page.tsx` (design decision 6). Verify by running `npm run dev` and opening the seed's purchased item.
- [x] 9.5 Check the item page's loading state in `src/app/(app)/items/[itemId]/loading.tsx`, and add skeleton lines for the timeline if it doesn't leave room for it. Verify by running `npm run dev` with a slowed network.
- [x] 9.6 Add to `tests/e2e/item-page.spec.ts`: `AC-63 Couldn't buy it without a note isn't saved, and with one the item is unavailable` and `BR-32 a note over the limit isn't sent` (the Couldn't buy it sheet). Verify that they pass.
- [x] 9.7 Add `AC-62 the buyer marks the item as purchased with a note, and a member sees it`, `FR-26 a member reads why the buyer couldn't buy the item`, and `AC-95 the buyer's notes with HTML or script tags are shown as text`. Verify that they pass.
- [x] 9.8 Add `FR-32 a member sees who added the item and who changed it` and `AC-50 a member edits an unavailable item` (design decision 7). Verify that they pass.
- [x] 9.9 In `src/components/lists/item-form.tsx`, send `{ version }` when nothing changed on an unavailable item (design decision 7), and add `AC-50 a member saves an unavailable item without changing it` to `tests/e2e/item-form.spec.ts`. Verify that it and the existing item form tests pass.
- [x] 9.10 Add `BR-20 Couldn't buy it on an item that changed meanwhile`, writing the change with `setItemStatus`. Verify that it passes.
- [x] 9.11 Add `T-14 the Couldn't buy it sheet and the timeline have no accessibility violations`, in Spanish and English at phone size. Verify that it passes.

## 10. Screen map and checks

- [x] 10.1 Update `design/screens.md`: the item page row's tickets ("T-10, T-12, T-14 → T-26"), the "No lo pude comprar" sheet row (component `src/components/lists/note-dialog.tsx`, "T-14 → T-33", Fit "No Stitch design"), and the "I bought it" sheet row's component. Bump the version and date. Verify with `npm run check:links`.
- [x] 10.2 Run `npm run openapi:generate` and commit the regenerated `docs/openapi.yaml`. Verify that it contains `POST /items/{itemId}/unavailable`, `TimelineEntry`, and `unavailableNote`.
- [x] 10.3 Run `npm run lint`, `npx tsc --noEmit`, `npm test`, and `npm run test:coverage`. Verify that they pass, with the domain services at 80% line coverage or more.
- [x] 10.4 Run `npm run test:e2e`. Verify that every browser test passes, including the existing `lists`, `item-form`, `to-buy`, `purchases`, and `people` specs.
