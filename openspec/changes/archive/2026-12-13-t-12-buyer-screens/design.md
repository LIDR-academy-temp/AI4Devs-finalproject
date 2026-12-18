# Design

## Context

- `/to-buy` and `/purchases` call `requireTab(...)` and render the T-05 `PlaceholderScreen`. `loadShell()` gives the user, with their memberships and language, and the tabs, once per request; `visibleTabs` already shows My purchases to a member while they have reserved or purchased items.
- T-11 built `listToBuy(db, userId, filters, language)` and `listPurchases(db, userId, language)` in `src/server/services/buyer-items.ts`, which return `BuyerItemView`: `ItemView` with `list` and `group` (ID and name). It also built reserve, release, and purchase. A refused reserve answers `ALREADY_RESERVED` when another user holds the reservation and `ITEM_CHANGED` otherwise; a refused release or purchase answers `FORBIDDEN` when someone else now holds the item and `ITEM_CHANGED` otherwise; a missing item answers `NOT_AVAILABLE`.
- The item page (T-10) is a server component, `ItemPage`, inside the client frame `ItemActions`, which already reserves and handles refusals through `useItemRefusal()` in `item-refusals.ts`. `itemActions(item, viewer)` in `src/shared/items.ts` returns no actions for the user's own reserved item, leaving them to this ticket.
- T-13 changed `GET /items/{itemId}` and `getItem` to return `ItemWithDetails`, whose `recipient` is `{ id, name, notes, details: [{ name, value }] }`, and `ItemPage` already shows the recipient's details and notes after the item's notes. T-12 is built on top of T-13.
- `src/components/ui` has `dialog` and `textarea`; `src/components/lists` has `CharacterCount`, `ItemFilters` (toggle chip rows), `ItemStatusChip`, and `ItemCard`, which is one link with no room for a button.
- Browser tests run a production build against the seeded test database; seed users must not be changed, and `tests/e2e/support.ts` has `setItemStatus`, `createItem`, `addMember`, and `signUpOnboarded` for the tests that change data.
- See proposal.md for why, and the specs for the required behavior.

## Goals / Non-Goals

**Goals:**

- Server-rendered screens that read through the existing services, with small client components for filters and actions, following the T-10 pattern.
- Grouping, filter choices, and the buyer's actions as pure functions in `src/shared/items.ts`, unit-tested.
- One refusal handling for every item action on every screen.

**Non-Goals:**

- No new endpoint, service, table, or column; no change to the item response beyond T-13's.
- No restyling to the Stitch screens: To buy, My purchases, and the item page are built with the current components and DESIGN.md tokens, and their design tickets (T-29, T-30, T-26) restyle them.
- No component tests (Security and testing §2.2) and no client-side cache.

## Decisions

### 1. Screens read through the services, and filters are client state

| Screen | Address | Reads |
| --- | --- | --- |
| To buy | `/to-buy` | `listToBuy(db, user.id, {}, language)`, all pending items |
| My purchases | `/purchases` | `listPurchases(db, user.id, language)` |

To buy loads every pending item once and filters in the browser, like Lists (T-10, design decision 3): the filter choices come from the unfiltered items, and each tap needs no round trip. The API's `groupId` and `listId` filters stay for other clients. Filter state lives in the `ToBuyView` client component and is not kept in the address, also like Lists.

*Alternative:* filters in the address, sent to `GET /me/to-buy`. Rejected: the choices would need a second, unfiltered read, and each tap would be a server render.

### 2. Pure rules in `src/shared/items.ts`

- `groupByPerson(items, locale)` returns sections `{ person: { id, name } | null, items }`: one per recipient ID, sorted by name with `localeCompare` (ID as tie-break), then the "No person" section (`person: null`) last. Items in each section are newest first, as on Lists. Recipients are keyed by ID, so two groups' "Mom" stay apart; the cards name the group.
- `toBuyChoices(items, groupId, locale)` returns the groups (only when there are two or more) and the lists of the items matching `groupId`, each list labeled with its group's name when those items span two or more groups.
- `applyToBuyFilters(items, { groupId, listId })` keeps the matching items.
- `arrangePurchases(items, locale)` returns `{ reserved, purchasedByGroup }`: reserved items newest first, and purchased items in one entry per group, sorted by group name with `localeCompare`, each newest first.
- `itemActions` gains `purchase` and `release`. For the user's own reserved item: main `purchase`, secondary `release`, and, for a member, menu `edit` (BR-19). Everyone else's reserved item is unchanged.

### 3. One card for buyers, `ToBuyCard`

`ItemCard` is a single link, and a button inside a link is invalid HTML. `ToBuyCard` (`src/components/buyer/to-buy-card.tsx`) is an `<li>` with the item's name as the link to its page and **I'll buy it** as a separate button whose accessible name includes the item's name, so a list of identical buttons stays distinguishable to screen readers. It shows the quantity and "list · group". My purchases reuses `ItemCard`, which already shows the recipient and the status chip naming the user. The group name is added there through an optional prop when the reserved items span two or more groups.

### 4. Reserving from To buy

`ToBuyView` posts to `/items/{itemId}/reservation` and then calls `router.refresh()`. The item leaves the server's list, and a polite live region (`role="status"`) says the item was reserved, with a link to My purchases, as Lists' quick add does. The layout re-renders on refresh, so a member gets the My purchases tab at once (FR-08). Refusals go through `useItemRefusal()`, and the message shows in a `FormAlert` at the top of the screen, since the card is gone after the refresh.

### 5. Refusals for buyer actions

`useItemRefusal()` treats `FORBIDDEN` from a release or purchase as "the item changed": the item now belongs to someone else, so the screen refreshes and shows the item-changed message. A `FORBIDDEN` from any other action keeps its own message. The hook takes the action as an argument so the rule stays in one place. A deleted item (`NOT_AVAILABLE`) refreshes the item page into the "not available" state, which drops the message with the page; To buy keeps its screen, so AC-68 is tested there (spec, item-page).

### 6. The I bought it sheet

`PurchaseDialog` (`src/components/lists/purchase-dialog.tsx`) uses the existing `Dialog`, a `Textarea` limited to the BR-32 buyer note length with `CharacterCount`, and **Done**. An empty note is sent as no note. On success the dialog closes and the page refreshes. On `offline` the dialog stays open with the typed note and the couldn't-save message inside it; on a refusal the dialog closes and the page's alert shows the message.

### 7. The person's details

T-13 built the section in `ItemPage`, after the item's notes, with a heading naming the person, each detail as name and value, and the person's notes, as plain text. T-12 adds no component for it, and verifies it for a buyer with AC-56.

### 8. Back from the item page

`ItemPage` computes Back: the list for members (unchanged), `/purchases` for a non-member when the item is reserved or purchased by them, and `/to-buy` otherwise. A member who reserved the item still goes back to the list, since that is where they started.

### 9. Loading and empty states

`loading.tsx` for both routes shows `Skeleton` cards under the screen heading, like Lists. Empty states use `EmptyState` from `screen-states.tsx` with the UX §2.7 texts; To buy with filters that match nothing shows the no-matches text Lists uses. Errors use the shell's `error.tsx`.

### 10. No placeholder screens remain

With People (T-13), To buy, and My purchases built, `PlaceholderScreen` and its text have no route left. They are removed, the app-shell requirement keeps only the "not available" answer, and the empty state requirement is checked on To buy instead (specs, app-shell and screen-states).

### 11. Focus after an action

The pressed button may be gone after an action, so focus moves to the screen's heading: the item's name on the item page, the screen title on To buy. The item page also announces the new status (reserved by you, pending, or purchased by you) in a polite live region; To buy already announces the reservation (decision 4). After a refusal that refreshes the screen, focus moves the same way. With no answer nothing changed, so the pressed button takes the focus back, which disabling it while the request ran took away. The I bought it sheet hands the focus to the heading when it closes after Done.

## Risks / Trade-offs

- [The status message after a reservation is new interface text] → It is added to UX §2.4 and the translation files in this change, pending approval in the proposal review.
- [Reserved items show newest first by creation, not by reservation time] → `BuyerItemView` has no reservation time; `updatedAt` changes on edits too. Creation order matches Lists and needs no API change.
- [A purchased item in a group the user left opens to "not available"] → Already a milestone 2 non-goal in T-11 (BR-11); the card still lists it so the buyer knows it is pending shipment.
