# Screens and Stitch folders

**Assisted Shopping Platform: ComproParaTi** · **Version:** 1.22 · **Date:** December 16, 2026

Part of the project documentation ([readme](../readme.md)). Maps each screen in [UX §2.3](../docs/02-UX-DESIGN.md#23-screens), and each state the code builds, to its route, its components, its Stitch folder in [design/stitch/](stitch/), and its tickets in [Work tickets](../docs/08-WORK-TICKETS.md#3-ticket-overview). How to use the Stitch folders, and the differences to ignore in each, are in [DESIGN.md, Using the Stitch Screens](../DESIGN.md#using-the-stitch-screens).

---

## Columns

- **Route:** the address in `src/app`. "—" when the code has no route for the screen and [Architecture §2](../docs/03-ARCHITECTURE.md#2-project-structure) names none.
- **Component:** the page file and the components that lay out the screen. "—" when the code has no screen.
- **Stitch folder:** the folder in `design/stitch/`, or "None".
- **Tickets:** the tickets that built the screen, then "→" and its design ticket. "—" before the arrow when no ticket has built it yet. A file no archived proposal names is credited to the ticket whose commit added it.
- **Fit:** compares only the parts the code builds. Sections that a later ticket adds, such as the person's details on the item page, don't count.
  - **Reskin:** the structure roughly matches the Stitch screen; only styling differs.
  - **Restructure:** the layout differs a lot from the Stitch screen.
  - **No Stitch design:** the screen or state exists, but Stitch has no design for it.
  - **Not built:** UX defines the screen, but the code has no screen for it. A screen with neither code nor a Stitch design is Not built.
- **Status:** where the row stands against its design ticket.
  - **Placeholder:** the design ticket hasn't started.
  - **In progress:** the design ticket's branch is open.
  - **Restyled:** the design ticket is done, and the row follows DESIGN.md and its Stitch folder, if it has one.

## Screens

| Screen | Route | Component | Stitch folder | Tickets | Fit | Status |
|---|---|---|---|---|---|---|
| 1 Welcome | `/` | `src/app/(public)/page.tsx`, `src/app/(public)/welcome-actions.tsx`, `src/app/(public)/welcome-language.tsx` | `01-welcome` | T-04, T-41 → T-21 | Reskin | Restyled |
| 2 One last step | `/onboarding` | `src/app/(public)/onboarding/page.tsx`, `src/app/(public)/onboarding/onboarding-form.tsx` | `02-one-last-step` | T-04, T-41 → T-22 | Reskin | Restyled |
| 3 Invitation | `/invitations/[code]` | `src/app/(public)/invitations/[code]/page.tsx`, `src/app/(public)/invitations/[code]/invitation-screen.tsx`, `src/app/(public)/invitations/[code]/invitation-actions.tsx`, `src/app/(public)/welcome-actions.tsx`, `src/app/(public)/welcome-language.tsx` | `03-invitation` | T-08, T-39 → T-23 | Reskin | Restyled |
| 4 Lists | `/lists` | `src/app/(app)/lists/page.tsx`, `src/components/lists/list-column.tsx`, `list-menu.tsx`, `quick-add.tsx`, `item-filters.tsx`, `item-card.tsx`, `status-chip.tsx` | `04-lists` | T-10 → T-24 | Reskin | Restyled |
| 5 Add item | `/items/new` | `src/app/(app)/items/new/page.tsx`, `src/components/lists/item-form-screen.tsx`, `item-form.tsx`, `character-count.tsx` | `05-item-form` | T-10 → T-25 | Reskin | Restyled |
| 5 Edit item | `/items/[itemId]/edit` | `src/app/(app)/items/[itemId]/edit/page.tsx`, `src/components/lists/item-form-screen.tsx`, `item-form.tsx`, `character-count.tsx` | `05-item-form` | T-10 → T-25 | Reskin | Restyled |
| 6 Item page | `/items/[itemId]` | `src/app/(app)/items/[itemId]/page.tsx`, `src/components/lists/item-page.tsx`, `item-actions.tsx`, `item-header.tsx`, `item-summary.tsx`, `item-action-buttons.tsx`, `item-timeline.tsx`, `shipping-block.tsx` | `06-item-page` | T-10, T-12, T-14, T-16, T-40 → T-26 | Restructure | Restyled |
| 7 People (list) | `/people` | `src/app/(app)/people/page.tsx`, `src/components/people/people-list.tsx` | `07-person-list` | T-13 → T-27 | Reskin | Restyled |
| 7 People (person page) | `/people/[recipientId]`, `/people/new` | `src/app/(app)/people/[recipientId]/page.tsx`, `src/app/(app)/people/new/page.tsx`, `src/components/people/person-screen.tsx`, `person-form.tsx` | `07-person-detail` | T-13 → T-27 | Reskin | Restyled |
| 8 Group | `/group` | `src/app/(app)/group/page.tsx`, `src/components/group/group-header.tsx`, `invite-sheet.tsx`, `pending-invitations.tsx`, `people-section.tsx`, `delivery-addresses.tsx`, `section-heading.tsx` | `08-group` | T-08, T-15 → T-28 | Reskin | Restyled |
| 8 Group: address form | `/group` | `src/components/group/address-sheet.tsx` | `08-group` | T-15 → T-28 | Reskin | Restyled |
| 9 To buy | `/to-buy` | `src/app/(app)/to-buy/page.tsx`, `src/components/buyer/to-buy-view.tsx`, `to-buy-filters.tsx`, `to-buy-section.tsx`, `to-buy-card.tsx`, `reserved-message.tsx` | `09-to-buy` | T-12 → T-29 | Restructure | Restyled |
| 10 My purchases | `/purchases` | `src/app/(app)/purchases/page.tsx`, `src/components/buyer/purchases-view.tsx`, `purchases-section.tsx`, `purchase-card.tsx`, `ship-sheet.tsx` | `10-my-purchases` | T-12, T-16 → T-30 | Restructure | Restyled |
| 11 Mark as shipped | — (a sheet on `/purchases` and `/items/[itemId]`) | `src/components/buyer/ship-sheet.tsx` | `11-mark-as-shipped` | T-16 → T-31 | Reskin | Restyled |
| 6 Item page: "No lo pude comprar" sheet | `/items/[itemId]` | `src/components/lists/note-dialog.tsx` | None | T-14 → T-33 | No Stitch design | Restyled |
| 12 Profile | `/profile` | `src/app/(app)/profile/page.tsx`, `src/app/(app)/profile/profile-form.tsx` | `12-profile` | T-04 → T-32 | Reskin | Restyled |
| 13 Privacy Policy | `/privacy` | `src/app/(public)/privacy/page.tsx`, `src/components/legal/legal-page.tsx` | None | T-41 → T-41 | No Stitch design | Restyled |
| 14 Terms of Service | `/terms` | `src/app/(public)/terms/page.tsx`, `src/components/legal/legal-page.tsx` | None | T-41 → T-41 | No Stitch design | Restyled |
| 15 About | `/about` | `src/app/(public)/about/page.tsx`, `src/components/about/about-page.tsx` | None | T-41 → T-41 | No Stitch design | Restyled |

## States

| Screen | Route | Component | Stitch folder | Tickets | Fit | Status |
|---|---|---|---|---|---|---|
| Loading, in the shell | `/profile`, and any route in `src/app/(app)` without its own | `src/app/(app)/loading.tsx` | None | T-05 → T-33 | No Stitch design | Restyled |
| Loading, Lists | `/lists` | `src/app/(app)/lists/loading.tsx` | None | T-10 → T-24 | No Stitch design | Restyled |
| Loading, item page | `/items/[itemId]` | `src/app/(app)/items/[itemId]/loading.tsx` | None | T-10, T-14 → T-26 | No Stitch design | Restyled |
| Loading, item form | `/items/[itemId]/edit`, `/items/new` | `src/app/(app)/items/[itemId]/edit/loading.tsx`, `src/app/(app)/items/new/loading.tsx` | None | T-25, T-33 → T-25 | No Stitch design | Restyled |
| Loading, Group | `/group` | `src/app/(app)/group/loading.tsx` | None | T-08, T-15 → T-28 | No Stitch design | Restyled |
| Loading, People | `/people`, `/people/[recipientId]`, `/people/new` | `src/app/(app)/people/loading.tsx`, `src/app/(app)/people/[recipientId]/loading.tsx`, `src/app/(app)/people/new/loading.tsx` | None | T-13 → T-27 | No Stitch design | Restyled |
| Loading, To buy | `/to-buy` | `src/app/(app)/to-buy/loading.tsx` | None | T-12 → T-29 | No Stitch design | Restyled |
| Loading, My purchases | `/purchases` | `src/app/(app)/purchases/loading.tsx` | None | T-12 → T-30 | No Stitch design | Restyled |
| Error, in the shell | Any route in `src/app/(app)` | `src/app/(app)/error.tsx`, `src/components/screen-error.tsx` | None | T-05 → T-33 | No Stitch design | Restyled |
| Error, outside the shell | Any route | `src/app/error.tsx` | None | T-04 → T-33 | No Stitch design | Restyled |
| Not available, in the shell (BR-13) | Any route in `src/app/(app)` | `src/app/(app)/not-found.tsx`, `NotAvailable` in `src/components/screen-states.tsx` | None | T-05 → T-33 | No Stitch design | Restyled |
| Not available, unknown address | Any unknown route | `src/app/not-found.tsx`, `NotAvailable` in `src/components/screen-states.tsx` | None | T-05 → T-33 | No Stitch design | Restyled |
| Not in any group yet | Every route in `src/app/(app)` | `NoGroupNotice` in `src/components/screen-states.tsx`, rendered by `src/components/app-shell/app-shell.tsx` | None | T-05 → T-33 | No Stitch design | Restyled |
| Empty: no lists, no items, choose an item | `/lists` | `src/app/(app)/lists/page.tsx`, `src/components/lists/list-column.tsx`, `EmptyState` in `src/components/screen-states.tsx` | None | T-10 → T-24 | No Stitch design | Restyled |
| Empty: no buyers | `/group` | `src/components/group/people-section.tsx`, `EmptyState` in `src/components/screen-states.tsx` | None | T-08 → T-28 | No Stitch design | Restyled |
| Empty: no delivery address | `/group` | `src/components/group/delivery-addresses.tsx`, `EmptyState` in `src/components/screen-states.tsx` | `08-group` (its HTML's `addressesEmptyState`; not in the screenshot) | T-15 → T-28 | Reskin | Restyled |
| Empty: no people | `/people` | `src/components/people/people-list.tsx`, `EmptyState` in `src/components/screen-states.tsx` | None | T-13 → T-27 | No Stitch design | Restyled |
| Empty: nothing to buy | `/to-buy` | `src/components/buyer/to-buy-view.tsx`, `EmptyState` in `src/components/screen-states.tsx` | None | T-12 → T-29 | No Stitch design | Restyled |
| Empty: nothing reserved | `/purchases` | `src/components/buyer/purchases-view.tsx`, `EmptyState` in `src/components/screen-states.tsx` | None | T-12 → T-30 | No Stitch design | Restyled |
| New list sheet | `/lists` | `src/components/lists/new-list-dialog.tsx` | None | T-10 → T-24 | No Stitch design | Restyled |
| Delete item confirmation | `/items/[itemId]` | `src/components/lists/item-actions.tsx`, `delete-item-dialog.tsx` | None | T-10 → T-26 | No Stitch design | Restyled |
| Delete address confirmation | `/group` | `src/components/group/delivery-addresses.tsx` | None (the Stitch screen uses the browser's `confirm()`) | T-15 → T-28 | No Stitch design | Restyled |
| "I bought it" sheet | `/items/[itemId]` | `src/components/lists/note-dialog.tsx` | None | T-12, T-14 → T-26 | No Stitch design | Restyled |
| Mark as shipped: no delivery address | `/purchases`, `/items/[itemId]` | `src/components/buyer/ship-sheet.tsx` | None | T-16 → T-31 | No Stitch design | Restyled |
| Mark as shipped: Message on WhatsApp picker | `/purchases`, `/items/[itemId]` | `src/components/buyer/ship-sheet.tsx` | None | T-16 → T-31 | No Stitch design | Restyled |
| Success toast | `/group` | `src/components/ui/toast.tsx` | `08-group` | T-08 → T-28 | Reskin | Restyled |

## Not matched

- **Undo confirmation** ([UX §2.4](../docs/02-UX-DESIGN.md#24-key-screens)): not built, and no Stitch folder. T-26 leaves it out, because Undo is not built yet (BR-24, milestone 2).
- **Mark as shipped route:** the code has none and Architecture §2 names none. Mark as shipped is a sheet in `src/components/buyer/ship-sheet.tsx`, opened from My purchases and the item page.
- **Profile sections beyond FR-04:** the Stitch screen also shows groups, create a group, report a problem, and delete account. The code builds only contact, preferences, and sign out (milestone 1), and no ticket in the overview builds the rest.
- **App shell:** built in T-05 and restyled in T-20. It appears in every Stitch screen but is not a screen in UX §2.3, so it has no row.
- **Development sign-in form** on Welcome (`src/app/(public)/welcome-actions.tsx`): shown only when the development sign-in is on. It is not in UX §2.3 or Stitch, and has no row.
