# Acceptance test report

**Assisted Shopping Platform: ComproParaTi** · **Version:** 1.2 · **Date:** December 16, 2026

Part of the project documentation ([readme](../readme.md)). It lists every acceptance criterion tagged M1 in [PRD §17](01-PRD.md#17-acceptance-criteria), with each test whose name starts with its ID ([Security and testing §2.6](07-SECURITY-AND-TESTING.md#26-coverage-targets)): its level, its file, and its name. Whether the tests pass is shown by each pull request's CI run.

This document is generated from the PRD and the test files by `npm run report:acceptance`. A unit test fails when it is out of date, so it is never edited by hand. A test name with `${…}` is one test repeated for each value, such as each language, and is listed once, as written.

**Summary:** 63 criteria tagged M1, 63 of them with at least one test. Tests named after them: 2 unit, 54 integration, and 59 browser tests.

## 17.1 Account

| Criterion | Level | File | Test |
| --- | --- | --- | --- |
| AC-01 | Integration | [getting-started.test.ts](../tests/integration/getting-started.test.ts) | AC-01 a new user without an invitation gets a group they own and a first list |
| AC-02 | Integration | [onboarding-endpoint.test.ts](../tests/integration/onboarding-endpoint.test.ts) | AC-02 onboarding without the age and terms acceptance is refused |
| AC-02 | Browser | [onboarding.spec.ts](../tests/e2e/onboarding.spec.ts) | AC-02 the user can't continue without the age and terms box |
| AC-03 | Integration | [onboarding-endpoint.test.ts](../tests/integration/onboarding-endpoint.test.ts) | AC-03 an invalid WhatsApp number isn't saved |
| AC-03 | Browser | [onboarding.spec.ts](../tests/e2e/onboarding.spec.ts) | AC-03 an invalid WhatsApp number is indicated and not saved |
| AC-98 | Browser | [onboarding.spec.ts](../tests/e2e/onboarding.spec.ts) | AC-98 language prefilled on One last step |
| AC-04 | Integration | [profile-endpoint.test.ts](../tests/integration/profile-endpoint.test.ts) | AC-04 a user can't remove their WhatsApp number |
| AC-04 | Browser | [profile.spec.ts](../tests/e2e/profile.spec.ts) | AC-04 Profile doesn't let the user remove their WhatsApp number |
| AC-05 | Integration | [sessions.test.ts](../tests/integration/sessions.test.ts) | AC-05 a user who used the app 20 days ago is still signed in |
| AC-06 | Integration | [sessions.test.ts](../tests/integration/sessions.test.ts) | AC-06 a user who last used the app 31 days ago signs in again |
| AC-103 | Browser | [legal-pages.spec.ts](../tests/e2e/legal-pages.spec.ts) | AC-103 a person who isn't signed in reads the Privacy Policy |
| AC-104 | Browser | [legal-pages.spec.ts](../tests/e2e/legal-pages.spec.ts) | AC-104 a person who isn't signed in reads the Terms of Service |
| AC-105 | Browser | [welcome.spec.ts](../tests/e2e/welcome.spec.ts) | AC-105 Welcome links to the Privacy Policy and the Terms of Service |
| AC-106 | Browser | [onboarding.spec.ts](../tests/e2e/onboarding.spec.ts) | AC-106 opening the Terms of Service from One last step keeps the answers |
| AC-107 | Browser | [about-page.spec.ts](../tests/e2e/about-page.spec.ts) | AC-107 a person who isn't signed in reads what ComproParaTi is |

## 17.2 Groups, invitations, and access

| Criterion | Level | File | Test |
| --- | --- | --- | --- |
| AC-10 | Integration | [invitations-endpoints.test.ts](../tests/integration/invitations-endpoints.test.ts) | AC-10 a new user with a buyer invitation joins as a buyer |
| AC-10 | Browser | [invitations.spec.ts](../tests/e2e/invitations.spec.ts) | AC-10 a new user accepts a buyer invitation and lands on To buy |
| AC-100 | Integration | [invitations-endpoints.test.ts](../tests/integration/invitations-endpoints.test.ts) | AC-100 a new user with a member invitation joins as a member |
| AC-100 | Browser | [invitations.spec.ts](../tests/e2e/invitations.spec.ts) | AC-100 a new user accepts a member invitation and lands on Lists (${language}) |
| AC-11 | Integration | [invitations-endpoints.test.ts](../tests/integration/invitations-endpoints.test.ts) | AC-11 an invitation older than 7 days asks for a new one |
| AC-11 | Browser | [invitations.spec.ts](../tests/e2e/invitations.spec.ts) | AC-11 an expired link on the screen |
| AC-12 | Integration | [invitations-endpoints.test.ts](../tests/integration/invitations-endpoints.test.ts) | AC-12 an accepted invitation asks for a new one |
| AC-12 | Browser | [invitations.spec.ts](../tests/e2e/invitations.spec.ts) | AC-12 an accepted link on the screen |
| AC-13 | Integration | [invitations-endpoints.test.ts](../tests/integration/invitations-endpoints.test.ts) | AC-13 a cancelled invitation asks for a new one |
| AC-13 | Browser | [invitations.spec.ts](../tests/e2e/invitations.spec.ts) | AC-13 a cancelled link on the screen |
| AC-14 | Integration | [invitations-endpoints.test.ts](../tests/integration/invitations-endpoints.test.ts) | AC-14 a buyer who accepts a member invitation becomes a member |
| AC-15 | Integration | [invitations-endpoints.test.ts](../tests/integration/invitations-endpoints.test.ts) | AC-15 a member opens an invitation to their own group |
| AC-15 | Browser | [invitations.spec.ts](../tests/e2e/invitations.spec.ts) | AC-15 a member opens an invitation to their own group |
| AC-16 | Integration | [invitations-endpoints.test.ts](../tests/integration/invitations-endpoints.test.ts) | AC-16 a buyer can't create an invitation |
| AC-101 | Browser | [group.spec.ts](../tests/e2e/group.spec.ts) | AC-101 the pending invitation for Carlos (${language}) |
| AC-102 | Integration | [groups-endpoints.test.ts](../tests/integration/groups-endpoints.test.ts) | AC-102 a buyer's request for the group has no contact details |
| AC-23 | Browser | [item-page.spec.ts](../tests/e2e/item-page.spec.ts) | AC-23 a member opens a pending item |
| AC-24 | Unit | [navigation.test.ts](../tests/unit/navigation.test.ts) | AC-24 a user who is only a buyer gets only To buy and My purchases |
| AC-24 | Integration | [me-endpoint.test.ts](../tests/integration/me-endpoint.test.ts) | AC-24 a buyer-only user's memberships give only To buy and My purchases |
| AC-24 | Browser | [app-shell.spec.ts](../tests/e2e/app-shell.spec.ts) | AC-24 a user who is only a buyer sees only To buy and My purchases |
| AC-25 | Integration | [items-endpoints.test.ts](../tests/integration/items-endpoints.test.ts) | AC-25 a buyer of one group opens an item from another group |
| AC-25 | Browser | [item-page.spec.ts](../tests/e2e/item-page.spec.ts) | AC-25 a buyer opens another group's item |
| AC-26 | Integration | [groups-endpoints.test.ts](../tests/integration/groups-endpoints.test.ts) | AC-26 a user in two groups lists only those two |
| AC-26 | Integration | [groups-endpoints.test.ts](../tests/integration/groups-endpoints.test.ts) | AC-26 a request for a group the user doesn't belong to is rejected like a missing one |
| AC-26 | Integration | [items-endpoints.test.ts](../tests/integration/items-endpoints.test.ts) | AC-26 a request for another group's list items or items is rejected |
| AC-26 | Integration | [lists-endpoints.test.ts](../tests/integration/lists-endpoints.test.ts) | AC-26 a request for another group's lists is rejected like a missing group |
| AC-27 | Integration | [items-endpoints.test.ts](../tests/integration/items-endpoints.test.ts) | AC-27 a deleted item isn't available |
| AC-27 | Browser | [item-page.spec.ts](../tests/e2e/item-page.spec.ts) | AC-27 a member opens a deleted item |

## 17.3 Recipients

| Criterion | Level | File | Test |
| --- | --- | --- | --- |
| AC-35 | Integration | [recipients-endpoints.test.ts](../tests/integration/recipients-endpoints.test.ts) | AC-35 a member adds a detail to Anthony |
| AC-35 | Browser | [people.spec.ts](../tests/e2e/people.spec.ts) | AC-35 a member adds a detail on Anthony's page |
| AC-36 | Integration | [recipients-endpoints.test.ts](../tests/integration/recipients-endpoints.test.ts) | AC-36 a 21st detail is refused |
| AC-36 | Browser | [people.spec.ts](../tests/e2e/people.spec.ts) | AC-36 a member can't add a 21st detail |
| AC-37 | Integration | [recipients-endpoints.test.ts](../tests/integration/recipients-endpoints.test.ts) | AC-37 a buyer can't view or edit the group's recipients |
| AC-37 | Browser | [people.spec.ts](../tests/e2e/people.spec.ts) | AC-37 a user who is only a buyer opens People and a person page |

## 17.4 Lists and items

| Criterion | Level | File | Test |
| --- | --- | --- | --- |
| AC-38 | Integration | [items-endpoints.test.ts](../tests/integration/items-endpoints.test.ts) | AC-38 a member types only a name and saves |
| AC-38 | Browser | [lists.spec.ts](../tests/e2e/lists.spec.ts) | AC-38 a member types only a name and saves |
| AC-39 | Integration | [items-endpoints.test.ts](../tests/integration/items-endpoints.test.ts) | AC-39 a member creates a list and moves an item to it |
| AC-39 | Browser | [item-form.spec.ts](../tests/e2e/item-form.spec.ts) | AC-39 a member moves an item to another list by editing it |
| AC-40 | Integration | [items-endpoints.test.ts](../tests/integration/items-endpoints.test.ts) | AC-40 a member saves with an empty name |
| AC-40 | Browser | [item-form.spec.ts](../tests/e2e/item-form.spec.ts) | AC-40 a member saves with an empty name |
| AC-41 | Integration | [items-endpoints.test.ts](../tests/integration/items-endpoints.test.ts) | AC-41 a name longer than 100 characters, or a quantity of 0 or 100, is refused |
| AC-45 | Integration | [items-endpoints.test.ts](../tests/integration/items-endpoints.test.ts) | AC-45 a link that isn't an http or https URL is refused |
| AC-47 | Integration | [items-endpoints.test.ts](../tests/integration/items-endpoints.test.ts) | AC-47 a reserved item can't be deleted |
| AC-48 | Integration | [items-endpoints.test.ts](../tests/integration/items-endpoints.test.ts) | AC-48 a purchased item can't be deleted |
| AC-50 | Integration | [items-endpoints.test.ts](../tests/integration/items-endpoints.test.ts) | AC-50 a member edits an unavailable item |
| AC-50 | Integration | [items-endpoints.test.ts](../tests/integration/items-endpoints.test.ts) | AC-50 a member saves an unavailable item with no changes |
| AC-50 | Browser | [item-form.spec.ts](../tests/e2e/item-form.spec.ts) | AC-50 a member saves an unavailable item without changing it |
| AC-50 | Browser | [item-page.spec.ts](../tests/e2e/item-page.spec.ts) | AC-50 a member edits an unavailable item |
| AC-51 | Integration | [items-endpoints.test.ts](../tests/integration/items-endpoints.test.ts) | AC-51 a buyer's request to edit or delete an item is rejected |

## 17.5 Buying

| Criterion | Level | File | Test |
| --- | --- | --- | --- |
| AC-56 | Browser | [item-page.spec.ts](../tests/e2e/item-page.spec.ts) | AC-56 a buyer sees the item's notes, then the person's details |
| AC-57 | Browser | [item-page.spec.ts](../tests/e2e/item-page.spec.ts) | AC-57 a buyer taps Open in store |
| AC-58 | Integration | [buyer-items-endpoints.test.ts](../tests/integration/buyer-items-endpoints.test.ts) | AC-58 To buy has the pending items with their person, list, and group |
| AC-58 | Integration | [buyer-items-endpoints.test.ts](../tests/integration/buyer-items-endpoints.test.ts) | AC-58 To buy filtered by group and by list |
| AC-58 | Browser | [to-buy.spec.ts](../tests/e2e/to-buy.spec.ts) | AC-58 a buyer's pending items grouped by person |
| AC-58 | Browser | [to-buy.spec.ts](../tests/e2e/to-buy.spec.ts) | AC-58 a buyer filters To buy by group and by list |
| AC-59 | Integration | [item-status-endpoints.test.ts](../tests/integration/item-status-endpoints.test.ts) | AC-59 two buyers reserve at the same time |
| AC-60 | Integration | [item-status-endpoints.test.ts](../tests/integration/item-status-endpoints.test.ts) | AC-60 Juan releases his reservation |
| AC-61 | Integration | [item-status-endpoints.test.ts](../tests/integration/item-status-endpoints.test.ts) | AC-61 another buyer can't mark Juan's item as purchased |
| AC-62 | Integration | [item-status-endpoints.test.ts](../tests/integration/item-status-endpoints.test.ts) | AC-62 the buyer marks the item as purchased with a note |
| AC-62 | Browser | [item-page.spec.ts](../tests/e2e/item-page.spec.ts) | AC-62 the buyer marks the item as purchased with a note, and a member sees it |
| AC-63 | Integration | [item-status-endpoints.test.ts](../tests/integration/item-status-endpoints.test.ts) | AC-63 Couldn't buy it requires a note |
| AC-63 | Browser | [item-page.spec.ts](../tests/e2e/item-page.spec.ts) | AC-63 Couldn't buy it without a note isn't saved, and with one the item is unavailable |
| AC-67 | Browser | [item-page.spec.ts](../tests/e2e/item-page.spec.ts) | AC-67 Refresh shows a reservation made by another buyer |
| AC-68 | Browser | [to-buy.spec.ts](../tests/e2e/to-buy.spec.ts) | AC-68 a buyer taps I'll buy it on an item a member has since deleted |

## 17.6 Shipping

| Criterion | Level | File | Test |
| --- | --- | --- | --- |
| AC-69 | Integration | [shipments-endpoints.test.ts](../tests/integration/shipments-endpoints.test.ts) | AC-69 a purchased item is marked as shipped |
| AC-69 | Browser | [shipping.spec.ts](../tests/e2e/shipping.spec.ts) | AC-69 the buyer ships one item from its page |
| AC-70 | Integration | [shipments-endpoints.test.ts](../tests/integration/shipments-endpoints.test.ts) | AC-70 a shipment without a service isn't saved |
| AC-70 | Browser | [shipping.spec.ts](../tests/e2e/shipping.spec.ts) | AC-70 Done without a service |
| AC-71 | Integration | [shipments-endpoints.test.ts](../tests/integration/shipments-endpoints.test.ts) | AC-71 a ship date later than today isn't saved |
| AC-71 | Browser | [shipping.spec.ts](../tests/e2e/shipping.spec.ts) | AC-71 Done with a date later than today |
| AC-72 | Integration | [shipments-endpoints.test.ts](../tests/integration/shipments-endpoints.test.ts) | AC-72 three purchased items are shipped together |
| AC-72 | Browser | [item-page.spec.ts](../tests/e2e/item-page.spec.ts) | AC-72 each item names the rest of its shipment |
| AC-72 | Browser | [shipping.spec.ts](../tests/e2e/shipping.spec.ts) | AC-72 the buyer ships three items in one step |
| AC-73 | Integration | [shipments-endpoints.test.ts](../tests/integration/shipments-endpoints.test.ts) | AC-73 items from two groups can't be shipped together |
| AC-73 | Browser | [purchases.spec.ts](../tests/e2e/purchases.spec.ts) | AC-73 a selection in two groups gives two separate shipments |
| AC-74 | Integration | [shipments-endpoints.test.ts](../tests/integration/shipments-endpoints.test.ts) | AC-74 the buyer chooses an address that isn't the default |
| AC-74 | Browser | [shipping.spec.ts](../tests/e2e/shipping.spec.ts) | AC-74 the buyer chooses another address |
| AC-75 | Integration | [shipments-endpoints.test.ts](../tests/integration/shipments-endpoints.test.ts) | AC-75 a later edit doesn't change the shipment |
| AC-75 | Browser | [item-page.spec.ts](../tests/e2e/item-page.spec.ts) | AC-75 the block shows the address as shipped |
| AC-76 | Integration | [shipments-endpoints.test.ts](../tests/integration/shipments-endpoints.test.ts) | AC-76 a group with no address ships without one |
| AC-76 | Browser | [shipping.spec.ts](../tests/e2e/shipping.spec.ts) | AC-76 no address, and the items can still be shipped |
| AC-77 | Integration | [delivery-addresses-endpoints.test.ts](../tests/integration/delivery-addresses-endpoints.test.ts) | AC-77 a buyer can't edit an address |
| AC-78 | Integration | [delivery-addresses-endpoints.test.ts](../tests/integration/delivery-addresses-endpoints.test.ts) | AC-78 a member can't add an 11th address |
| AC-78 | Browser | [group.spec.ts](../tests/e2e/group.spec.ts) | AC-78 a member can't add an 11th address in Group |
| AC-79 | Integration | [delivery-addresses-endpoints.test.ts](../tests/integration/delivery-addresses-endpoints.test.ts) | AC-79 a member can't delete the default while another address exists |
| AC-79 | Browser | [group.spec.ts](../tests/e2e/group.spec.ts) | AC-79 the default address can't be deleted while another exists |

## 17.9 Languages, security, and support

| Criterion | Level | File | Test |
| --- | --- | --- | --- |
| AC-99 | Unit | [formats.test.ts](../tests/unit/formats.test.ts) | AC-99 dates and numbers use the English format |
| AC-99 | Browser | [about-page.spec.ts](../tests/e2e/about-page.spec.ts) | AC-99 the About page in English |
| AC-99 | Browser | [app-shell.spec.ts](../tests/e2e/app-shell.spec.ts) | AC-99 the shell in English |
| AC-99 | Browser | [item-form.spec.ts](../tests/e2e/item-form.spec.ts) | AC-99 the item form in English |
| AC-99 | Browser | [item-page.spec.ts](../tests/e2e/item-page.spec.ts) | AC-99 the item page in English |
| AC-99 | Browser | [legal-pages.spec.ts](../tests/e2e/legal-pages.spec.ts) | AC-99 the Privacy Policy in English |
| AC-99 | Browser | [legal-pages.spec.ts](../tests/e2e/legal-pages.spec.ts) | AC-99 the Terms of Service in English |
| AC-99 | Browser | [lists.spec.ts](../tests/e2e/lists.spec.ts) | AC-99 Lists in English |
| AC-99 | Browser | [onboarding.spec.ts](../tests/e2e/onboarding.spec.ts) | AC-99 One last step in English |
| AC-99 | Browser | [profile.spec.ts](../tests/e2e/profile.spec.ts) | AC-99 Profile in English |
| AC-99 | Browser | [welcome.spec.ts](../tests/e2e/welcome.spec.ts) | AC-99 Welcome in English |
| AC-95 | Browser | [item-page.spec.ts](../tests/e2e/item-page.spec.ts) | AC-95 the buyer's notes with HTML or script tags are shown as text |
| AC-95 | Browser | [item-page.spec.ts](../tests/e2e/item-page.spec.ts) | AC-95 notes with HTML or script tags are shown as text |
| AC-97 | Integration | [request-protection.test.ts](../tests/integration/request-protection.test.ts) | AC-97 request over the rate limit is rejected with a friendly message |
