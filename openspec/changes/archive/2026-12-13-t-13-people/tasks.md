# Tasks

T-13's acceptance criteria are AC-35 (tasks 3.4 and 6.4), AC-36 (tasks 2.6 and 6.5), and AC-37 (tasks 2.7 and 5.4). The other scenarios are named after the rule they verify or after the ticket, as [Security and testing §2.6](../../../docs/07-SECURITY-AND-TESTING.md#26-coverage-targets) describes. Of the definition of done, all three items in scope apply: lint and type checks with an up-to-date OpenAPI document (group 8), interface text in Spanish and English (task 5.1), and the owning documents (group 1).

## 1. Documents first

- [x] 1.1 Update `docs/02-UX-DESIGN.md`: in §2.4, the person page suggests "Clothing" and "Shoe" only, and a suggested row whose value is left empty is not saved. Name the `/people/{id}` and `/people/new` addresses where the person page is described. In §2.10, add the English and Spanish for the People screen, the person page, the suggestions, the 20-detail limit, and the item page's "{Name}'s details". Update the header.
- [x] 1.2 Update `DESIGN.md`: the Stitch note for People (person page) lists "Ropa" and "Calzado" as the suggested details. Update the header.
- [x] 1.3 Update `docs/05-API.md` §2: the `GET /items/{itemId}` row says the recipient comes with its notes and details, and the recipients rows say they are for members only (BR-12) and that `details` replaces the whole list. Update the header.
- [x] 1.4 Update `docs/08-WORK-TICKETS.md`: T-12's scope says the person's details section on the item page comes from T-13, and AC-56 stays with T-12. T-12 depends on T-13, in the overview and in its section. Update the header. Verify that no scope item is in two tickets.
- [x] 1.5 Update `design/screens.md`: the People (list) row gets `src/app/(app)/people/page.tsx` and `src/components/people/people-list.tsx`, "T-13 → T-27", and a Fit. The People (person page) row gets the route `/people/[recipientId]` (and `/people/new`), `src/components/people/person-form.tsx`, and "T-13 → T-27". The "Not matched" note no longer lists the person page route. Statuses stay Placeholder. Update the header.
- [x] 1.6 Run `npm run check:links`, and check that every changed ID and anchor resolves.

## 2. Recipients API

- [x] 2.1 Add `src/server/services/recipients.ts` with `RecipientView`, `listRecipients`, `createRecipient`, `getRecipient`, and `updateRecipient` (design decisions 1 and 2), reading and writing `recipients` and `recipient_details`. Add a recipient factory with details to `tests/support/factories.ts`. Verify with `npx tsc --noEmit`.
- [x] 2.2 Add `createRecipientRequest` and `updateRecipientRequest` to `src/shared/requests.ts`, built from `fields.name`, `fields.note`, and `fields.recipientDetails`. Register `RecipientDetail`, `Recipient`, `RecipientCollection`, `CreateRecipientRequest`, and `UpdateRecipientRequest` in `src/server/http/schemas.ts`. Verify with `npx tsc --noEmit`.
- [x] 2.3 Add the routes `GET` and `POST /groups/{groupId}/recipients` in `src/app/api/v1/groups/[groupId]/recipients/`, and `GET` and `PATCH /recipients/{recipientId}` in `src/app/api/v1/recipients/[recipientId]/`, with `FORBIDDEN` in their errors. Verify with `npx tsc --noEmit` and `npm run build`.
- [x] 2.4 In `tests/integration/recipients-endpoints.test.ts`, test "FR-09 a member creates a recipient with a name only", "FR-10 a member creates a recipient with details and notes", "FR-09 a member lists the seed group's recipients", "FR-10 an edit removes a detail and clears the notes", and "FR-09 an edit without details keeps them". Verify that they pass and each 2xx response matches its schema.
- [x] 2.5 Test "BR-32 an empty name is refused", "BR-32 a detail outside its limits is refused", and "BR-32 notes over 1,000 characters are refused". Verify that they pass and nothing is saved.
- [x] 2.6 Write the integration test `AC-36 a 21st detail is refused`, with a recipient made with 20 details, checking the 422 names the details and the 20 details are unchanged. Verify that it passes.
- [x] 2.7 Write the integration test `AC-37 a buyer can't view or edit the group's recipients`, with the seed buyer Juan, checking 403 on all four endpoints with no recipient data in the bodies, Anthony unchanged, no recipient created, and Anthony's details in `GET /items/{itemId}` for Juan. Verify that it passes.
- [x] 2.8 Test "BR-13 a recipient of another group is not available", comparing each 404 to the one for a random UUID. Verify that it passes.
- [x] 2.9 Test "FR-10 two simultaneous edits leave one whole list of details" (design decision 2: the recipient row's update locks it first). Verify that it passes, and that it fails when the details are replaced before the row is updated.

## 3. Recipient details in the item

- [x] 3.1 Add `ItemWithDetailsView` and the details lookup to `getItem` in `src/server/services/items.ts` (design decision 3), reusing the recipients service's view. Leave `readItem` and `toView` as they are. Verify with `npx tsc --noEmit`.
- [x] 3.2 Register `ItemWithDetails` in `src/server/http/schemas.ts`, and use it as the response of `GET /items/{itemId}` in `src/app/api/v1/items/[itemId]/definitions.ts`. Verify with `npx tsc --noEmit`.
- [x] 3.3 In `tests/integration/items-endpoints.test.ts`, test "FR-22 a buyer reads an item with its recipient's details", "BR-12 item collections carry no recipient details" (list items and `GET /me/to-buy`), and "FR-22 an item with no recipient". Verify that they pass and the responses match their schemas.
- [x] 3.4 Write the integration test `AC-35 a member adds a detail to Anthony`, editing the seed's Anthony with his two details and "Hair dye: brown 5.3", then checking `GET /recipients/{recipientId}` and `GET /items/{itemId}` for one of his items. Verify that it passes.

## 4. Item page and item form

- [x] 4.1 Add the recipient's details section to `src/components/lists/item-page.tsx` after the notes (design decision 7), and change its `item` prop to `ItemWithDetailsView`. Verify with `npx tsc --noEmit`.
- [x] 4.2 In `tests/e2e/item-page.spec.ts`, test "FR-22 a member sees Anthony's details on his item", "FR-22 a buyer sees the recipient's details inside the item", and "FR-22 a recipient with no details or notes has no section". Extend "T-10 the item page has no accessibility violations" to an item with the details section. Verify that they pass.
- [x] 4.3 Add the "Who is it for?" field to `src/components/lists/item-form.tsx` and `item-form-screen.tsx` (design decision 6). Load the group's people with `listRecipients` in `src/app/(app)/items/new/page.tsx`, `src/app/(app)/items/item-data.ts`, and the edit page. Remove the "comes with T-13" note. Verify with `npx tsc --noEmit`.
- [x] 4.4 In `tests/e2e/item-form.spec.ts`, test "FR-13 a member adds an item for a person" and "FR-13 a member changes and clears an item's recipient". Extend "T-10 the item form has no accessibility violations" to the field. Verify that they pass, and that the existing item form tests still pass.

## 5. People screen

- [x] 5.1 Add the `people` namespace and the `item` and `itemForm` keys to `src/i18n/en.json` and `es.json`, matching UX §2.10 (design decision 8). Verify with `tests/unit/translations.test.ts` and `npx tsc --noEmit`.
- [x] 5.2 Replace the placeholder in `src/app/(app)/people/page.tsx` with the People screen, and add `src/app/(app)/people/loading.tsx` and `src/components/people/people-list.tsx` (design decision 4), following DESIGN.md and reusing `src/components/ui` and `EmptyState`. Cover loading (skeletons), empty (the "No people yet" state with its Add action), and error (the shell's error state). Verify with `npm run build`.
- [x] 5.3 In `tests/e2e/people.spec.ts`, test "FR-09 a member sees the group's people" and "T-13 a new member's People is empty". Verify that they pass.
- [x] 5.4 Write the browser test `AC-37 a user who is only a buyer opens People and a person page`, with the seed buyer and the address of the seed's Anthony. Verify that it passes and the page has no text from Anthony's details.
- [x] 5.5 In `tests/e2e/app-shell.spec.ts`, move "T-05 a placeholder screen uses the empty state" to the seed buyer opening To buy. In the accessibility loop, wait for People's empty state instead of the placeholder text. Verify that the app-shell tests pass.

## 6. Person page

- [x] 6.1 Add `src/components/people/person-rows.ts` with the rule for which rows are sent and which are indicated, suggested rows included (design decision 5). Test it in `tests/unit/person-rows.test.ts`. Verify that it passes.
- [x] 6.2 Add `src/components/people/person-form.tsx` (design decision 5), and the routes `src/app/(app)/people/new/page.tsx`, `src/app/(app)/people/[recipientId]/page.tsx`, and `src/app/(app)/people/[recipientId]/loading.tsx` (design decision 4). Cover loading (skeletons), a person the user can't see ("not available"), and a failed save (the form alert, keeping what was typed). Verify with `npm run build`.
- [x] 6.3 Test "T-13 a member adds a person with one suggestion filled in", "FR-10 a member deletes a detail and edits the notes", "BR-32 a member saves a person with no name", and "BR-32 a detail with a name and no value is indicated". Verify that they pass.
- [x] 6.4 Write the browser test `AC-35 a member adds a detail on Anthony's page`, with a new user who creates Anthony and an item for him, then adds "Hair dye: brown 5.3" and checks People and the item page. Verify that it passes.
- [x] 6.5 Write the browser test `AC-36 a member can't add a 21st detail`, with a person made with 20 details, checking that no row is added, the limit message shows, and 20 details remain after saving. Verify that it passes.
- [x] 6.6 Test "T-13 the person page in Spanish" and "T-13 People and the person page have no accessibility violations" with Axe in both languages, in each state the spec lists. Verify that they pass with no violations.

## 7. Seed and existing tests

- [x] 7.1 Check that the seed's recipients cover the new tests: Anthony with two details, and a recipient with an item but no details and no notes. If Mom has no item, use a factory recipient in the test instead of changing the seed. Verify that `tests/integration/seed-data.test.ts` still passes.

## 8. OpenAPI document and checks

- [x] 8.1 Run `npm run openapi:generate` to update `docs/openapi.yaml` with the recipient paths and `ItemWithDetails`. Verify that `tests/integration/openapi-document.test.ts` passes and the document validates.
- [x] 8.2 Run `npm run lint`, `npx tsc --noEmit`, `npm test`, `npm run test:coverage` (domain services at 80% or more), and `npm run test:e2e`. Verify that all pass.
- [x] 8.3 Check that no component contains a hard-coded string, and that AC-35, AC-36, and AC-37 each have tests whose names start with their IDs (`grep -rn "AC-3[5-7]" tests`). Verify by listing each AC with its tests.

## Workflow follow-up

- Commit the approved proposal on its own, then run `/opsx:apply`.
- When the pull request is ready to merge: `/opsx:archive`, then record the session (CLAUDE.md, AI usage record).
