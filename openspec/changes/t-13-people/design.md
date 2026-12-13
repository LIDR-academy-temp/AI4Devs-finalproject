# Design

## Context

- The `recipients` and `recipient_details` tables exist (T-02), with the seed's Anthony (Shoe: 4, Shirt: M), Grandma (Allergy: penicillin), and Mom. No service or endpoint reads or writes them yet.
- `src/shared/fields.ts` already has `fields.recipientDetails`: at most 20 rows, each with a trimmed name of 1 to 40 characters and a value of 1 to 150 characters. The limits are in `src/shared/limits.ts`. `fields.name` and `fields.note` cover the recipient's name and notes.
- `src/server/services/items.ts` joins `recipients` for the item's recipient name and checks that a `recipientId` belongs to the item's group (`checkRecipient`). `POST /lists/{listId}/items` and `PATCH /items/{itemId}` already accept `recipientId`. `getItem` returns `ItemView`, with `recipient: { id, name } | null`, and the item page and the edit form read it through `loadItemPage` in `src/app/(app)/items/item-data.ts`.
- `item-form.tsx` sends only the fields the member changed. Its header says the recipient comes with T-13 and that an edit keeps it.
- `/people` renders the T-05 placeholder through `requireTab("people")`. `loadShell` gives the current group, and `EmptyState`, `CharacterCount`, `checkField`, `FieldError`, and `FormAlert` are shared form and screen pieces.
- `access.ts` has `resolveGroupAccess` (404 outside the group) and `requireMemberAccess` (403 for a buyer).
- See proposal.md for why, and the specs for the required behavior.

## Goals / Non-Goals

**Goals:**

- One service, `src/server/services/recipients.ts`, owns every recipient rule. Pages and route handlers only call it.
- Recipient details reach buyers only through `getItem`.
- The person form follows the item form's checking and error handling, so both forms behave the same.

**Non-Goals:**

- No migration, and no new package.
- No change to the Lists person filter, which keeps building its options from the items it shows.

## Decisions

### 1. The recipients service

`src/server/services/recipients.ts` exports `listRecipients`, `createRecipient`, `getRecipient`, and `updateRecipient`. Each one finds the owning group and calls `requireMemberAccess`, so a buyer gets `ForbiddenError` (403) before anything is read. A recipient that doesn't exist, or a malformed ID, gets `NotAvailableError`. That answer matches the one for a group the user isn't in (BR-13). The service returns a `RecipientView`: `{ id, name, notes, details: { name, value }[] }`, with the details sorted by `position`.

Listing sorts by name in the service, with the same collator `sortGroupsByName` uses in `src/shared/navigation.ts`, then by ID. The database's order depends on its collation, which is why the existing code sorts group names the same way. The service reads all the details for a group's recipients in one query with `inArray`, not one query per recipient.

*Alternative:* checking access in the route handlers. Rejected: Architecture §3 keeps authorization in the services, so pages and the API apply the same checks.

### 2. Details are replaced as a whole

`PATCH /recipients/{recipientId}` takes `details` as the complete list. In one transaction, the service deletes the recipient's rows in `recipient_details` and inserts the new list, with `position` set from 0 in the order sent. It updates `recipients.updated_at` first, which locks the recipient's row until the transaction ends, so a simultaneous edit waits and then replaces these details instead of adding to them. The response is read in the same transaction. When `details` is left out, the rows stay as they are. Patching single rows would need IDs for details and their own endpoints, which API §2 doesn't define. The list is at most 20 short rows, so rewriting it costs little. Recipients have no version, so the last save wins (see Risks).

The request schemas reuse `fields.name`, `fields.note`, and `fields.recipientDetails`, so the browser and the server check the same limits (FR-39). An empty `notes` string is stored as null, like item notes. `UpdateRecipientRequest` needs at least one field, with the same `changesSomething` check items use.

### 3. The item response with details

`getItem` adds the recipient's notes and details to `ItemView`, with one more query by `recipient_id` when the item has a recipient. It returns `ItemWithDetailsView`: `ItemView` with `recipient: RecipientView | null`. `readItem` and `toView` don't change, so item lists, To buy, My purchases, and the responses to item changes still carry `{ id, name }`. In `src/server/http/schemas.ts`, `ItemWithDetails` is registered as `itemSchema.extend({ recipient: recipientSchema.nullable() })`, and `GET /items/{itemId}` uses it. The item page and the edit form get the details through `loadItemPage` with no change to how they load.

*Alternative:* adding the details to every item. Rejected: BR-12 shows buyers recipient details only inside items, and the lists would carry data they don't show.

### 4. Pages and routes

- `/people` (`src/app/(app)/people/page.tsx`): `requireTab("people")`, then `listRecipients` for the current group. It renders `PeopleList` from `src/components/people/people-list.tsx`: one card per person, with their name, detail rows, and notes, linking to the person page. With no people, it renders `EmptyState` with the "No people yet" message and an Add action. The header has an **Add** link to `/people/new`.
- `/people/new` (`new/page.tsx`): `requireTab("people")` and the current group. A user with no current group gets "not available". It renders `PersonForm` in create mode.
- `/people/[recipientId]` (`[recipientId]/page.tsx`): `requireTab("people")`, then `getRecipient`. Both `NotAvailableError` and `ForbiddenError` call `notFound()`, so a buyer in that recipient's group sees the same "not available" state as anyone else (BR-13). It renders `PersonForm` in edit mode.
- Each route has a `loading.tsx` with skeletons, as `src/app/(app)/lists/loading.tsx` does. Errors use the shell's error boundary.

Every page reads through the services and never queries the database directly (Architecture §1.1).

### 5. The person form

`src/components/people/person-form.tsx` is a client component. It has the name; a list of detail rows, each with two inputs and a delete button named after the detail; **Add detail**; the notes, with a `CharacterCount`; and Save. It posts to `POST /groups/{groupId}/recipients` or patches `/recipients/{recipientId}` through `sendJson`, then goes to `/people` and refreshes.

- **Suggested rows (create mode only):** the form starts with two rows whose names are the translated "Clothing" and "Shoe", flagged as suggested in the form's state. On save, a suggested row is left out while its value is empty. Changing a suggested row's name clears the flag, so from then on it is checked like any other row.
- **Checking:** each field is checked with the shared schemas through `checkField`, on save and then as the user types (FR-39). A row with only one part filled in is indicated on its empty part. Server `fields` such as `details.3.value` map back to the matching row and input, the same way `item-form.tsx` maps its `API_FIELD`.
- **Limit:** at 20 rows, **Add detail** stays visible and disabled, with a line that says 20 is the limit, so the reason is visible (AC-36).
- **Edit mode** always sends the name, the notes, and the full detail list. Detail rows have no IDs, so the form can't send a partial list.

### 6. The recipient field on the item form

`ItemForm` and `ItemFormScreen` take `people: { id, name }[]`, sorted by name. The "Who is it for?" select, built from the field styles in `src/components/ui/input.tsx` like the list select, offers "No person" (empty value) and each person. `valuesOf` gets `recipientId`. `changesFrom` adds `recipientId` (`null` for "No person") only when the member changed it, so another member's change to the recipient stands (BR-20). `/items/new` and the edit page load the people with `listRecipients` for the group. `loadItemPage` loads them only for members, next to `lists`, and only the edit page passes them on.

### 7. The details section on the item page

`item-page.tsx` adds a section after the notes when `item.recipient` has details or notes. Its heading is "{Name}'s details" from the translation files. Each detail is shown as its name and value, in order, then the recipient's notes, as plain text with line breaks kept (AC-95). The section uses the same card as the notes. `ItemPage` takes `ItemWithDetailsView`.

### 8. Translations

New keys go in `src/i18n/en.json` and `es.json`: a `people` namespace for the screen, form, suggestions, empty state, and limit message; `item.recipientDetails`; and `itemForm.recipient` and `itemForm.noRecipient`. Where UX §2.10 has a Spanish text ("Personas", "¿Para quién?", "Sin persona", "Persona"), it is used as written. The new strings and their Spanish are added to §2.10.

### 9. Tests

- **Integration** (`tests/integration/recipients-endpoints.test.ts`, new): every scenario in the `recipients` spec, against the seed and the factories. Each 2xx response is checked against its schema. `tests/integration/items-endpoints.test.ts` gets the `items` delta scenarios. `tests/support/factories.ts` gets a recipient factory with details.
- **Browser** (`tests/e2e/people.spec.ts`, new): the `people-screen` scenarios. Scenarios that change data sign up a new user and create their own people and items. `tests/e2e/item-page.spec.ts` and `item-form.spec.ts` get the delta scenarios. In `tests/e2e/app-shell.spec.ts`, the placeholder scenario moves to To buy for the seed buyer, and the accessibility loop stops expecting the placeholder text on People.
- **Unit**: `tests/unit/field-limits.test.ts` already covers the recipient limits. A unit test covers the person form's rule for suggested rows, which lives in a pure helper in `src/components/people/person-rows.ts`.
- The service tests keep `src/server/services` at 80% line coverage or more.

## Risks / Trade-offs

- [Two members editing the same person at once: the last save wins and the other's change is lost] → A rare case for a family. BR-20 covers only items. If it becomes a problem, a version on recipients needs a PRD change first.
- [Replacing all detail rows changes their IDs on every save] → Nothing refers to a detail by ID: the API returns details without IDs, and no other table points to them.
- [The details query on every item page read] → One indexed lookup by `recipient_id`, for one item. The Data model doesn't list an index on `recipient_details.recipient_id`. With at most 20 rows per recipient, a family group's data stays small, so no migration is added. This can be revisited if the item page gets slow.
- [The translated suggestion names are saved in the language the member used] → They are just text the member can edit, like any other detail.

## Migration Plan

None. No schema change. The new endpoints and screens ship with the merge, and the generated `docs/openapi.yaml` is updated in the same pull request.
