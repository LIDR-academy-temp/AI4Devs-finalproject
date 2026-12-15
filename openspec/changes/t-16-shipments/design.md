# Design

## Context

- **Schema.** `shipments` exists since T-02 (`src/server/db/schema.ts`): group, buyer, `ship_date` (date), `agency` (varchar 80), `service` (`shipping_service`: maritime, air), `delivery_address_id` (on delete set null), and the five copied address columns, with the same E.164 and country checks as `delivery_addresses`. `items.shipment_id` references it, and the check `items_shipment_only_when_shipped` allows a shipment only on a shipped item. No migration is needed.
- **Seed.** The seed has Juan's shipment of two items to "Grandma's house" ("Example Cargo", maritime, 2026-01-06), Juan's purchased item, and Pedro, a former buyer with a purchased item in the García Group (BR-11). `tests/support/factories.ts` creates users, groups, items, and addresses.
- **Status changes.** `src/server/services/item-status.ts` changes one item with one conditional update in a transaction, writes `status_history`, raises `version`, then reads why a refused change was refused. Shipping changes several items at once, so it needs its own service built on the same pattern.
- **Access.** `resolveGroupAccess` accepts only active memberships, so a former buyer can read nothing in the group today. `listPurchases` already keeps their purchased items (BR-11), but `getItem` and `listDeliveryAddresses` refuse them.
- **Time zones.** The browser writes its time zone to the `time_zone` cookie (`src/shared/time-zone.ts`), and pages format calendar dates in UTC (Architecture, time zone decision). Route handlers receive the `request`, so they can read the cookie.
- **Components.** My purchases (`src/components/buyer/purchases-view.tsx`) renders `ItemCard` links grouped by `arrangePurchases`. The item page's buttons come from `itemActions` in `src/shared/items.ts`, which gives purchased and shipped items no actions. `invite-sheet.tsx` shows the copy-to-clipboard pattern, and `address-sheet.tsx` shows a sheet with a native select, field validation as the user types, and inline refusals.
- See proposal.md for why, and the specs for the required behavior.

## Goals / Non-Goals

**Goals:**

- One service owns BR-28. A shipment is recorded whole or not at all, even when two requests for the same item arrive together.
- The browser and the server validate a shipment with the same Zod shape and the same "not later than today" rule (FR-39).
- The sheet is one component, used by My purchases and the item page.

**Non-Goals:**

- No change to any table.
- No `PATCH /shipments/{shipmentId}`, Edit shipment, or Undo (milestone 2).
- No endpoint for the sheet's own data. The pages read it through the services, as every page does (Architecture §2).
- No restyling to the Stitch screens. The sheet follows DESIGN.md with the existing components; T-31, T-30, and T-26 restyle.

## Decisions

### 1. One service, one conditional update for all the items

`src/server/services/shipments.ts` exports `createShipment(db, clock, userId, groupId, input, timeZone, language)`. Inside one transaction it does the following:

1. It reads the chosen address `for share`, if any. The address must belong to the group. When none was sent, it checks that the group has no addresses. Otherwise the transaction ends with a field error on `deliveryAddressId` (decision 3).
2. It inserts the shipment with the address copied into it.
3. It updates `items` in one statement: `set status = 'shipped', shipment_id, version + 1, updated_at`, where `id in itemIds`, `status = 'purchased'`, `buyer_id = userId`, and the item's list is in `groupId` and not archived. The statement returns the changed IDs.
4. If fewer rows changed than `itemIds` has, it throws, so the transaction rolls back and nothing is recorded.
5. Otherwise it inserts one `status_history` row per item (purchased → shipped, author the buyer) and returns the shipment (`Shipment` in API §3).

A refused request is explained after the rollback, as `item-status.ts` does (decision 3). Because the update is conditional on `status = 'purchased'`, the second of two simultaneous shipments for an item changes no row, so it is refused. The row lock serializes the two updates.

*Alternative:* lock every item with `select … for update`, then check and update. Rejected: one conditional statement already gives the same guarantee with less code, and it is the pattern the other status changes follow.

### 2. The request shape and "today"

- `createShipmentRequestShape` in `src/shared/requests.ts` has these fields:
  - `itemIds`: an array of UUIDs, at least one, with no repeats.
  - `shipDate`: `fields.shipDate`, a `YYYY-MM-DD` calendar date.
  - `agency`: the existing `fields.agency`, 1 to 80 characters, trimmed.
  - `service`: `maritime` or `air`.
  - `deliveryAddressId`: a UUID or null. A missing value is read as null.
- `notAfterToday(date, today)` in `src/shared/dates.ts` (new) compares calendar dates as strings. `todayIn(timeZone, now)` gives the `YYYY-MM-DD` of `now` in a time zone, using `Intl.DateTimeFormat`.
- The route reads the `time_zone` cookie with `validTimeZone`, falling back to UTC, and passes it to the service. The `shipDate` description in the route's `definitions.ts` says so ("not later than today in the time zone the browser reported, or UTC"), so the generated `docs/openapi.yaml` carries the rule. The service rejects a later date with a field error on `shipDate`. The sheet runs the same check with the device's date, so the user sees the message before sending.
- `docs/05-API.md` §1 already says calendar dates use `YYYY-MM-DD`.

*Alternative:* compare with today in UTC. Rejected: in Spain after midnight, the buyer's today would be refused until 1 or 2 am. FR-38 already treats the device's zone as the user's.

### 3. How refusals are answered

These follow the error table in API §1, the shipments responses in API §3, BR-13, and `InvalidFieldsError`, which answers "like any invalid field, so it reveals nothing more" (`checkRecipient` does the same for recipients):

- **The group.** A group the user can't see is `NOT_AVAILABLE`, unless they have purchased items there (decision 4). It is the only `NOT_AVAILABLE` for a user with access to the group.
- **An item that doesn't qualify, for a user with access.** After the rollback, the service reads each item that didn't change:
  - an ID that isn't an item in a non-archived list of this group (it doesn't exist, belongs to another group, or is archived) is `InvalidFieldsError({ itemIds: "invalid" })`, `422`, the same in all three cases;
  - an item of this group that isn't purchased, or isn't the user's, is `ITEM_CHANGED`, `409`.
  - When several items fail, the `422` wins over the `409`.
- **An item that doesn't qualify, for a former buyer.** Anything that isn't their own purchased item in this group is `NOT_AVAILABLE`, whether it exists or not, because BR-11 leaves them access only to those items.
- **The address.** An address of another group or one that was deleted, and no address when the group has some, are `InvalidFieldsError({ deliveryAddressId: "invalid" })`.
- **The ship date.** A date later than today is `InvalidFieldsError({ shipDate: "invalid" })`.
- **The API docs.** API §3 already names `ITEM_CHANGED` for the 409 and stays as written. The route's `definitions.ts` lists `ITEM_CHANGED` in its errors and describes the `422` field errors on `itemIds`, `deliveryAddressId`, and `shipDate`, so the generated `docs/openapi.yaml` carries them.

### 4. A former buyer with items to ship (proposal decision 1)

`access.ts` gains `resolveShippingAccess(db, userId, groupId)`. It returns the active membership, or, when there is none, a `former` access if the user is the buyer of at least one purchased item in a non-archived list of the group. Otherwise it is `NOT_AVAILABLE`. Three callers use it:

- `createShipment`.
- `listDeliveryAddresses`, which then also serves the former buyer (the modified `delivery-addresses` requirement).
- The shipping data read by My purchases (decision 6).

`getItem` doesn't change; the item page for former buyers is T-40 (proposal decision 5).

### 5. The shipment in the item's details

`ItemWithDetails` gains `shipment: ShipmentDetails | null`. `ShipmentDetails` has `{ id, shipDate, agency, service, address, otherItems }`:

- `address` is the copy `{ label, receiverName, phone, address, country }`, or null.
- `otherItems` is `{ id, name }[]`: the shipment's other items, in the order they were added, without items in archived lists.

`readShipmentDetails(db, shipmentId, itemId)` in `shipments.ts` builds it, and `getItem` calls it when the item has a `shipment_id`. `Shipment`, the answer to `POST`, keeps API §3's shape, with `buyer` named like every other person (`personName`). Both are registered in `src/server/http/schemas.ts` with `CreateShipmentRequest`.

### 6. What the sheet needs, read by the pages

`shippingChoices(db, userId, groupId, language)` in `shipments.ts` returns the following, after `resolveShippingAccess`:

- `addresses`: from `listDeliveryAddresses`.
- `last`: the `{ agency, service }` of the user's most recent shipment in any group (`order by created_at desc limit 1`), or null.
- `contacts`: the group's active members other than the user, with their names and WhatsApp numbers, for the no-address button. It is read only when the group has no addresses, and is empty otherwise, so no numbers reach a page that won't show the button (PRD §15, collect the minimum). It is also empty for a former buyer, because BR-04 shows numbers only to people in the group, and it leaves out members with no number (a deleted account).

`groups.ts` gains `listMemberContacts`, used by this function; `getGroup` stays members only.

The pages call it as follows:

- `src/app/(app)/purchases/page.tsx` calls it once per group that has purchased items.
- `src/app/(app)/items/item-data.ts` calls it only when the item is purchased by the user.

*Alternative:* the sheet fetches `GET /groups/{groupId}/delivery-addresses` when it opens, plus a new endpoint for the last choices and contacts. Rejected: a new endpoint the docs don't define, a loading state inside the sheet, and the same data is available while the page renders.

### 7. The sheet

`src/components/buyer/ship-sheet.tsx` (client) takes `groupId`, `items` (`{ id, name }[]`), and the result of decision 6, plus an `open`/`onOpenChange` pair. It is built from `Dialog` as `address-sheet.tsx` is. From top to bottom it has the following:

- **Title.** "Mark as shipped (N items)".
- **Ship to.** With addresses, a native select labeled Ship to, by place name, with the default chosen. Below it, the chosen address's receiver, phone, address, and country (the country named as Group names it, with `country-names.ts`), and **Copy**. Copy writes `receiver\nphone\naddress` with `navigator.clipboard.writeText`, then reads "Copied" for 3 seconds, as the invite sheet does. With no addresses, the no-address message and **Message on WhatsApp** (decision 10).
- **Ship date.** `Input type="date"` with `max` set to the device's today, starting with today.
- **Shipping agency.** `Input` with `CharacterCount`, starting with `last.agency`.
- **Service.** A `fieldset` with its legend and two native radios, Maritime and Air, starting with `last.service`.
- **Done.** It validates with `createShipmentRequest` and `notAfterToday`. If anything fails, it focuses the first invalid field and shows each message with `FieldError`, and messages then update as the user types (FR-39). Otherwise it sends `POST /groups/{groupId}/shipments`. On success it closes, calls `router.refresh()`, and announces the new status. On `ITEM_CHANGED` or `NOT_AVAILABLE` it shows the existing refusal message inline, keeps the fields, and refreshes. On `VALIDATION_FAILED` it maps the fields; an `itemIds` error shows the item-changed message and a `deliveryAddressId` error the address message (decision 9), and both refresh. With no answer it shows "Couldn't save…" and keeps everything.

First focus goes to the close button (DESIGN.md, Sheet Focus).

*Alternative:* a full page at `/purchases/ship`. Rejected: UX §2.3 and design/screens.md define a sheet, and Architecture §2 has no route for it.

### 8. Selection in My purchases

- `PurchasesView` (now a client component, rendering the heading as To buy does) keeps rendering the reserved section. Each purchased group's section is a `PurchasedGroup` in `purchases-view.tsx`. `PurchasesView` holds each section's selected IDs, by group, and the one `ShipSheet`, which stays mounted once opened, so a refresh that removes the shipped items or their whole section doesn't take the sheet, its message, or its values with it.
- `ItemCard` gains an optional `select` prop: `{ checked, onCheckedChange, label }`. It renders the `Checkbox` from `src/components/ui/checkbox.tsx` inside the `li`, before the link, so the checkbox and the link stay separate targets of at least 48 px. The checkbox's accessible name is "Select {name}".
- The section ends with **Ship N selected**, disabled at 0, which opens the sheet for that section's selected items. On the item page, `ItemActions` likewise keeps the sheet mounted with the last choices it got.
- Selections are per section, so a shipment can't mix groups without any extra rule in the interface (AC-73). The server still refuses a mix (decision 3). This departs from UX §2.4's single bottom button and `design/stitch/10-my-purchases` (proposal decision 3), so UX §2.4 and DESIGN.md's differences for `10-my-purchases` are updated.
- After a shipment, `router.refresh()` drops the shipped items, and the selection clears.

*Alternative:* one button at the bottom, with other groups' checkboxes disabled while one group has a selection. Rejected: it needs a disabled state and a message to explain it, while separate buttons make the rule visible.

### 9. Texts

New keys go under a new `shipping` namespace in `src/i18n/es.json`, `en.json`, and `en.d.json.ts`. The existing strings in UX §2.10 are reused: I shipped it, Mark as shipped, Ship to, Ship date, Shipping agency, Service, Maritime / Air, Same shipment, Copy, Done, Message on WhatsApp, and This group has no delivery address yet. So are the existing "This item changed. Showing the latest.", "Couldn't save. Check your connection and try again", and "Use {max} characters or fewer.".

UX §2.4 already has three of the texts in English, in its wireframes, so UX §2.10 gains only their Spanish:

| English (UX §2.4) | Spanish |
| --- | --- |
| Mark as shipped ({count, plural, one {1 item} other {# items}}) | Marcar como enviado ({count, plural, one {1 artículo} other {# artículos}}) |
| To: {place} | Enviado a: {lugar} |
| Same shipment: {count, plural, one {1 more item} other {# more items}} | Mismo envío: {count, plural, one {1 artículo más} other {# artículos más}} |

"Enviado a:" rather than the Stitch draft's "Para:", because UX §2.10 already has "For: {name} | Para: {nombre}" for the recipient, and the item page shows both (proposal decision 4).

UX §2.10 gains these new texts (proposal decision 4):

| English | Spanish |
| --- | --- |
| Ship {count, plural, one {1 selected} other {# selected}} | Enviar {count, plural, one {1 seleccionado} other {# seleccionados}} |
| Copied | Copiado |
| Select {name} | Seleccionar {nombre} |
| Enter the ship date. | Escribe la fecha de envío. |
| The ship date can't be later than today. | La fecha de envío no puede ser posterior a hoy. |
| Enter the shipping agency. | Escribe la agencia de envío. |
| Choose a service. | Elige un servicio. |
| This address is no longer available. Choose another one. | Esta dirección ya no está disponible. Elige otra. |
| Who do you want to write to? | ¿A quién quieres escribir? |

The first row replaces UX §2.10's "Ship N selected | Enviar N seleccionados" with its singular and plural forms. A refusal on `itemIds` shows "This item changed. Showing the latest.", and one on `deliveryAddressId` shows "This address is no longer available. Choose another one." and refreshes the sheet's addresses (decision 7).

UX §2.6 gains the no-address WhatsApp message (proposal decision 2), in the sender's language:

- EN: "Hi {name}, which address should I send the things for {group} to?"
- ES: «Hola {nombre}, ¿a qué dirección envío las cosas de {grupo}?»

### 10. Message on WhatsApp in the sheet (proposal decision 2)

With one contact, the button is a link to `https://wa.me/{number without +}?text={message}`, opening in a new tab. With several, it opens a short list of their names, each such a link, under "Who do you want to write to?". With none (a former buyer, or a group whose only member is the buyer), the message shows without the button. `src/shared/whatsapp.ts` (new) builds the link, so FR-34's buttons can reuse it in milestone 2.

### 11. The item page

- `itemActions` returns `{ main: "ship" }` for the user's own purchased item, and no actions for anyone else's or for any shipped item. `ItemActions` renders **I shipped it** for `ship` and opens `ShipSheet` with the item and the choices from `item-data.ts`.
- `src/components/lists/shipping-block.tsx` (server-rendered) takes `ShipmentDetails` and shows:
  - the ship date, formatted in UTC in the user's language (calendar date, FR-38), and the service;
  - the agency;
  - "To: {place}" when there is an address;
  - "Same shipment: N more items" as a native `<details>`/`<summary>`, which lists the other items' names as links. It works without JavaScript, and screen readers announce it as expandable. FR-30 and AC-72 require the other items on each item, and no screen exists to link to, so the disclosure is the only fit. UX §2.4 records it, and DESIGN.md's differences for `06-item-page` tell T-26 to ignore the Stitch draft's link.
- `ItemPage` renders the block where the action buttons go for a shipped item, after the status and before the notes.

## Risks / Trade-offs

- [`itemIds` has no upper limit in the docs] → The request body is bounded by the route's body limit, and every ID must be the user's own purchased item, so a long list costs only one conditional update.
- [The device's date and the server's check disagree around midnight, or before the time zone cookie is set] → Both use the same rule, and the server uses the zone the device reported in the `time_zone` cookie, which `TimeZoneSync` writes on the first app page; without it the server uses UTC, and its refusal shows inline on Ship date. A stale page whose date is now tomorrow can only lag behind, never run ahead. The cookie is the user's own, so it can move "today" by at most a day; nothing else depends on it.
- [Clipboard writes need a secure context and may be refused] → Production and localhost are secure. On a refusal the button stays as it was, as in the invite sheet, and the address is visible to copy by hand.
- [A former buyer gets the addresses but no WhatsApp button] → Follows BR-04. They can still choose an address, or ship without one when the group has none.

## Migration Plan

None. The tables and the seed already exist. Deploying adds one endpoint, a field in `ItemWithDetails`, and the sheet.
