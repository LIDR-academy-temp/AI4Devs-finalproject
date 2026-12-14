# Design

## Context

- `src/server/services/item-status.ts` (T-11) changes status through `changeStatus(db, clock, userId, itemId, language, transition)`: one conditional update on the expected status (and, for buyer-only actions, the buyer), a version bump, and a `status_history` row in the same transaction. When the update matches no row, `refusal()` reads the item again to answer `NOT_AVAILABLE`, `FORBIDDEN`, `ALREADY_RESERVED`, or `ITEM_CHANGED`.
- `updateItem` in `src/server/services/items.ts` (T-09) already returns an unavailable item to pending, clears its buyer, buyer note, and unavailable note, and records the change. AC-50 is covered there at the API level.
- `ItemView` has `buyerNote` but no `unavailableNote`; `getItem` returns `ItemWithDetailsView` (T-13), which `GET /items/{itemId}` and the item page use. `status_history` has `from_status`, `to_status`, `is_undo`, `author_id`, and `created_at`, and the seed writes a history path for every seeded item.
- The item page (T-10, T-12) is the server component `ItemPage` inside the client frame `ItemActions`. T-12 added `PurchaseDialog`, a sheet with an optional note, `CharacterCount`, and Done, which closes on a refusal and stays open with the note when there is no answer; `useItemRefusal()` treats `FORBIDDEN` from a buyer action as the item changed. `itemActions()` in `src/shared/items.ts` decides the main button, menu, and secondary actions.
- `fields.note` in `src/shared/fields.ts` trims and limits notes (BR-32), and its comment already names the Couldn't buy it note.
- Dates are formatted with next-intl. `src/i18n/request.ts` gives every request `TIME_ZONE` (UTC) from `src/i18n/formats.ts`, and `NextIntlClientProvider` in the root layout passes the same configuration to the browser. The `short` and `long` formats are for calendar dates, which `calendarDate()` turns into UTC midnights. No screen shows a time of day yet. Pages get a Content Security Policy with a per-request nonce (`src/proxy.ts`), and the language is already read from a cookie (`LANGUAGE_COOKIE`).
- The item form (`src/components/lists/item-form.tsx`) returns to the item page without a request when nothing changed, and `updateItemRequest` in `src/shared/requests.ts` refuses an edit that names no field (`changesSomething`) with `VALIDATION_FAILED`.
- `status_history` has only the `created_at` index; `item_id` is a foreign key with `on delete cascade` and no index.
- See proposal.md for why, and the specs for the required behavior.

## Goals / Non-Goals

**Goals:**

- Couldn't buy it as one more transition of `changeStatus`, with the same refusal answers as purchase.
- The timeline read in the same request as the item, with authors named as everywhere else.
- One note sheet for I bought it and Couldn't buy it.

**Non-Goals:**

- No new table or column. The only migration adds one index (decision 10).
- No Undo button. The timeline can show an undo entry, but nothing writes one in milestone 1.
- No restyling: the sheet and the timeline use the existing components and DESIGN.md tokens, and T-26 and T-33 restyle them.

## Decisions

### 1. Couldn't buy it is a `changeStatus` transition

`markUnavailable(db, clock, userId, itemId, { unavailableNote }, language)` calls `changeStatus` with action `unavailable`, from `reserved` to `unavailable`, buyer only, setting `unavailableNote`. The buyer, the buyer note, and the "Updated" marker are left as they are: the buyer stays the item's buyer, which BR-24's undo needs later, and Data model §2 clears the marker only on a new reservation or a return to pending. `refusal()` already answers `FORBIDDEN` when someone else holds the item and `ITEM_CHANGED` otherwise.

The request body is `{ unavailableNote }`, named like the column and like `buyerNote` on purchase. `unavailableRequestShape` in `src/shared/requests.ts` makes it required: `fields.note` with a minimum of one character after trimming, so a blank note is `required` both in the sheet and in the API's `VALIDATION_FAILED` answer.

*Alternative:* a separate service with its own update. Rejected: it would duplicate the conditional update, the history row, and the refusal logic.

### 2. The timeline is part of `ItemWithDetails`

`getItem` reads the item's `status_history` rows joined to `users`, ordered by `created_at` then `id`, and returns:

```ts
timeline: {
  fromStatus: ItemStatus | null; // null for the creation
  toStatus: ItemStatus;
  isUndo: boolean;
  author: { id: string; name: string }; // personName(), so deleted users are "Former user"
  createdAt: string; // ISO 8601
}[]
```

The `TimelineEntry` schema is registered in `src/server/http/schemas.ts`, and `ItemWithDetails` gains `timeline`, so `docs/openapi.yaml` documents it when regenerated. Collections and change responses keep the `Item` shape, so lists stay as light as they are.

*Alternative:* a separate `GET /items/{itemId}/timeline`. Rejected: API §2 puts the timeline in `GET /items/{itemId}`, and the page would need a second request.

### 3. `unavailableNote` is part of `Item`

`toView` adds `unavailableNote`, and the `Item` schema gains it, as `buyerNote` already is. Every item response carries it, so a later "See note" on the item card needs no API change. API §3's `Item` schema is updated to match.

### 4. One note sheet

`PurchaseDialog` becomes `NoteDialog` (`src/components/lists/note-dialog.tsx`), with props for the title, the field's label, whether the note is required, the endpoint, the body's field name, the refusal action, and the status announced after saving. I bought it uses it with an optional `buyerNote`, as today. Couldn't buy it uses it with a required `unavailableNote`: Done with a blank note shows the required message under the field through the existing field-message texts, marks the field invalid, moves focus to it, and sends nothing. Both keep T-12's behavior: a refusal closes the sheet and the page shows why, and with no answer the sheet stays open with the note.

`ItemActions` adds **Couldn't buy it** as a link-style button beside Release, like Release, and `useItemRefusal()` adds `unavailable` to its buyer actions, so a `FORBIDDEN` answer means the item changed hands.

*Alternative:* a second component copied from `PurchaseDialog`. Rejected: two copies of the same focus, refusal, and offline handling would drift.

### 5. Actions for the item's buyer

`itemActions()` returns secondary `["release", "unavailable"]` for the user's own reserved item. For an unavailable item nothing changes: members get Edit as the main button and Delete in the menu, and anyone else, the item's buyer included, gets no actions until Undo exists.

### 6. Where the notes and the timeline go on the page

The buyer note and the unavailable note go right under the status, each in a section with a heading, since they explain the status. The item's notes and the recipient's details follow, unchanged (BR-16). The timeline closes the page, after the actions, so the main button doesn't move down as the history grows.

`ItemTimeline` (`src/components/lists/item-timeline.tsx`) is a server component: a section headed "Timeline", with an ordered list, one entry per line. `timelineLabel(entry)` in `src/shared/items.ts` decides each entry's label:

| Entry | Label |
| --- | --- |
| `fromStatus` is null | "Added" |
| `isUndo` | "Undo: {status}" with the status it returned to |
| Otherwise | The new status, with the same icon and text as the status chip |

Then comes the author's name, or "You" for the user, and the date and time with the new `dateTime` format (decision 9), in a `<time>` element whose `dateTime` attribute holds the ISO value. The status icon is decorative, since the text names the status (DESIGN.md).

### 7. Saving an unavailable item with no changes returns it to pending

Saving the edit form is the member's decision to try again (UX flow G), so it must work without a made-up change.

- **API:** `updateItemRequest` drops the `changesSomething` refinement from the schema, so an edit with only `version` passes validation. `updateItem` checks it instead, after loading the item: a version-only edit of an unavailable item goes through the existing path, which returns it to pending, clears the buyer, buyer note, and unavailable note, raises the version, and records the change. A version-only edit of an item in any other status throws the same `VALIDATION_FAILED` answer as today, so the refusal stays where it was for every other case.
- **Form:** when nothing changed, `ItemForm` still sends `{ version }` if the item is unavailable, and returns to the item page as after any save. For other statuses it keeps returning without a request.

*Alternative:* a separate "Try again" action on unavailable items. Rejected: UX §2.5 gives members Edit and Delete on unavailable items, and a new action would need a document change of its own.

### 8. Times in the device's time zone

- **Cookie:** `src/shared/time-zone.ts` exports `TIME_ZONE_COOKIE` (`time_zone`) and `validTimeZone(value)`, which returns the value when `Intl.DateTimeFormat` accepts it as a time zone and `undefined` otherwise. `TimeZoneSync` (`src/components/time-zone-sync.tsx`), a client component in the root layout, reads the browser's zone with `Intl.DateTimeFormat().resolvedOptions().timeZone` after the page loads. If the page was rendered in another zone and the cookie doesn't hold the browser's yet, it writes it (path `/`, one year, `SameSite=Lax`) and, only when the write took, calls `router.refresh()`, so the page is rendered again in that zone. A browser that refuses the cookie, or a server that spells the zone differently, can't make it refresh again and again.
- **Server:** `request.ts` returns `validTimeZone(cookie) ?? "UTC"` as `timeZone`, so server and client components format the same way, and the browser's render matches the server's.
- **Browser tests:** `playwright.config.ts` starts every browser with the cookie already naming its zone, as for a returning user, since the refresh on a first visit would reload a page under test. `FR-38 the browser sends its time zone` starts without it, in America/Havana.
- **Calendar dates:** the `short` and `long` formats set `timeZone: "UTC"` on themselves, so a ship date stays on its day whatever the page's zone. The existing calendar date test runs with the page in several zones.

The cookie holds only a time zone name. It isn't `httpOnly`, since the browser writes it. A component writes it, not an inline script, so the Content Security Policy needs no change.

*Alternative:* format timestamps only in the browser, after the page loads. Rejected: the dates would appear a moment after the rest of the page, and every timestamp would need a browser-only component.

### 9. A date-and-time format

`formats.dateTime` gains `dateTime`: day, month name, year, hour, and minute, with no `timeZone`, so it follows the page's zone. English shows "December 13, 2026 at 8:30 PM", and Spanish the same in its order and words (FR-38).

### 10. An index on `status_history.item_id`

`src/server/db/schema.ts` adds `index("status_history_item_id_index").on(table.itemId)`, and `drizzle-kit generate` writes the next migration. It serves the timeline read and the cascade when items, lists, or groups are deleted. Data model §2 lists it.

## Risks / Trade-offs

- [The first page a browser opens is rendered in UTC] → `TimeZoneSync` refreshes it once the cookie is written. Every visit starts on Welcome or sign-in, which show no time of day, so users don't see the switch in practice.
- [A device that changes time zone keeps the old cookie until its next page load] → `TimeZoneSync` compares the zone on every load and refreshes when it changed.
- [The cookie can hold anything] → `validTimeZone` accepts only names `Intl` recognizes, so any other value falls back to UTC.
- [Calendar dates could drift if a new format forgets UTC] → The calendar formats carry `timeZone: "UTC"` themselves, and the unit test formats them with the page in several zones.
- [A version-only edit is a new accepted request shape] → It is accepted only for unavailable items, after the version and status checks. For any other status it is refused before the version is compared, so a stale one still gets `VALIDATION_FAILED`. Tests cover the accepted and the refused cases.
- [The note sheet is shared] → A change to one action's sheet affects the other. Both keep their T-12 browser tests, and the shared component takes its differences as props.
- [New interface texts] → The sheet's field label and required message, the two note headings, "Timeline", "Added", "Undo: {status}", "You", and the date-and-time wording are added to UX §2.4 and §2.10 and the translation files, pending approval in the proposal review.
