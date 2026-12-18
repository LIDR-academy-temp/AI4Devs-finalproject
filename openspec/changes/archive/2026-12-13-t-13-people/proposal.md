# T-13 People and their details

**Issue:** [#39](https://github.com/ojordan0/AI4Devs-finalproject/issues/39) · **Ticket:** [docs/08-WORK-TICKETS.md, T-13](../../../docs/08-WORK-TICKETS.md#t-13-people-and-their-details) · **Branch:** `feat/t-13-people`

**Covers:** Epic E-03. Stories: US-09 (main). Functional requirements: FR-09 (create, read, and edit), FR-10, FR-13 (the recipient field), FR-15, FR-22, FR-39. Business rules: BR-12, BR-13, BR-16, BR-32. Acceptance criteria: AC-35, AC-36, AC-37.

## Why

A group's recipients exist in the schema and the seed, but members can't create or edit them, and the item form can't say who an item is for. Buyers also can't see a person's sizes and preferences, so they have to ask. T-13 lets members keep each person's free-form details and shows those details inside every item for that person. It also replaces the People placeholder from T-05. T-25, T-26, T-27, T-29, and T-30 depend on it.

## What Changes

- **Recipients API (FR-09, FR-10, BR-12, BR-32):** `GET` and `POST /groups/{groupId}/recipients` list and create a group's recipients. `GET` and `PATCH /recipients/{recipientId}` read and edit one, including its notes and its details. Each request replaces the whole list of details, in the order sent. All four endpoints are for members only. A buyer of the group gets `403 FORBIDDEN` (AC-37). A recipient outside the user's groups gets `404 NOT_AVAILABLE` (BR-13). A 21st detail, or a field outside BR-32, gets `422 VALIDATION_FAILED` (AC-36).
- **Recipient details inside items (FR-22, BR-12):** `GET /items/{itemId}` returns the recipient with its notes and details, in a new `ItemWithDetails` response schema, to members and buyers of the item's group. Item collections, To buy, My purchases, and the responses to item changes keep the recipient's `id` and `name` only. Inside items is the only place a buyer sees recipient details.
- **People screen** at `/people`, replacing the T-05 placeholder. It shows the current group's people, each with their details and notes, and an **Add** button. With no people, it shows the empty state "No people yet. Add the first one." (UX design §2.7).
- **Person page** at `/people/[recipientId]`, and the same form for a new person at `/people/new`. It has the name, rows of "detail and value" with **Add detail** and a delete button on each row, and the notes. **Add detail** stops at 20 rows (AC-36). Fields are checked as the user types (FR-39). A new person starts with two suggested rows, "Clothing" and "Shoe", with empty values. On save, a suggested row whose value is still empty is left out. Any other row with an empty part is indicated and not saved.
- **Recipient on the item form (FR-13):** the "Who is it for?" field lists the group's people and "No person". It is used when adding and when editing an item.
- **Item page:** after the item's notes, a "{Name}'s details" section shows the recipient's details and notes, for members and buyers (FR-15, BR-16).
- **Documents updated first**, from decisions made while reviewing this ticket:
  - **Person page addresses.** No document names them. They are `/people/[recipientId]` and `/people/new`, recorded in `design/screens.md`.
  - **Suggested details.** UX design §2.4 suggests "Clothing", "Shoe", and "Allergies", and DESIGN.md's Stitch notes say the same. The suggestions are now only "Clothing" and "Shoe". A suggested row whose value is left empty is not saved. UX design §2.4 and DESIGN.md are updated.
  - **The item response with details.** API §2 says `GET /items/{itemId}` includes recipient details, but no schema names them. The response uses the new `ItemWithDetails` schema, whose `recipient` is a `Recipient` (`id`, `name`, `notes`, `details`). API §2 is updated.
  - **The details section on the buyer's item page.** T-12's scope also lists "the person's details". T-13 builds the section for everyone. T-12 keeps AC-56, which checks the order for buyers. T-12's scope in Work tickets §3 and §4 is updated, and T-12 now depends on T-13.

## Capabilities

### New Capabilities

- `recipients`: creating, listing, reading, and editing a group's recipients and their details, and who may do each.
- `people-screen`: the People screen and the person page, where members manage people, their details, and their notes.

### Modified Capabilities

- `items`: `GET /items/{itemId}` includes the recipient's notes and details.
- `item-page`: the page shows the recipient's details and notes after the item's notes.
- `item-form`: the form has the "Who is it for?" field, for adding and editing.
- `app-shell`: People is no longer a placeholder.
- `screen-states`: the placeholder example moves from People to a screen that is still a placeholder.

## Non-goals

| Left out | Owner |
| --- | --- |
| Deleting a person, and the BR-15 message (AC-33, AC-34) | Milestone 2 (increment 6) |
| Notes-first order and the buyer's item page actions (AC-56) | T-12 |
| Creating a person from the item form | Not planned |
| Restyling People and the person page to their Stitch screens | T-27 |
| Detecting another member's edits to the same person | Not planned: BR-20 covers items only, so the last save wins |
| Reordering detail rows | Not planned: rows keep the order they were added in |

## Impact

- **Tables (existing):** `recipients` and `recipient_details` are read and written. `items` and `lists` are read. No migration is needed.
- **Endpoints (new):** `GET` and `POST /api/v1/groups/{groupId}/recipients`, and `GET` and `PATCH /api/v1/recipients/{recipientId}`.
- **Endpoints (existing):** `GET /api/v1/items/{itemId}` (recipient details). `POST /api/v1/lists/{listId}/items` and `PATCH /api/v1/items/{itemId}` already accept `recipientId` and are unchanged.
- **Services:** `src/server/services/recipients.ts` (new); `src/server/services/items.ts` (existing: `getItem` adds the details).
- **Shared code (existing):** `src/shared/fields.ts` and `src/shared/limits.ts` (reused as they are), `src/shared/requests.ts` and `src/server/http/schemas.ts` (new request and response schemas: `Recipient`, `RecipientDetail`, `RecipientCollection`, `CreateRecipientRequest`, `UpdateRecipientRequest`, `ItemWithDetails`).
- **Pages:** `src/app/(app)/people/page.tsx` (existing: the placeholder is replaced); `src/app/(app)/people/loading.tsx`, `src/app/(app)/people/new/page.tsx`, `src/app/(app)/people/[recipientId]/page.tsx`, and `src/app/(app)/people/[recipientId]/loading.tsx` (new); `src/app/(app)/items/new/page.tsx`, `src/app/(app)/items/[itemId]/edit/page.tsx`, and `src/app/(app)/items/item-data.ts` (existing: they load the group's people for the form).
- **Components:** `src/components/people/` for the People list and the person form (new); `src/components/lists/item-form.tsx` and `item-form-screen.tsx` (existing: the recipient field); `src/components/lists/item-page.tsx` (existing: the details section). The existing `src/components/ui` components (Button, Input, Label, Textarea, Skeleton), `EmptyState` in `src/components/screen-states.tsx`, `FieldError`, `FormAlert`, and `src/components/lists/character-count.tsx` and `field-checks.ts` are reused.
- **Translations (existing files):** `src/i18n/en.json` and `src/i18n/es.json`.
- **Generated file (existing):** `docs/openapi.yaml`.
- **Changed documents:** `docs/02-UX-DESIGN.md` (§2.4 person page, §2.10), `docs/05-API.md` (§2), `docs/08-WORK-TICKETS.md` (T-12 scope), `DESIGN.md` (People Stitch notes), `design/screens.md` (People rows, Not matched).
