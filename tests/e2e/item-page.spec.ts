import { expect, type Page, test } from "@playwright/test";
import { createTranslator } from "next-intl";

import { seedIds } from "../../scripts/seed-data";
import { fieldLimits } from "../../src/shared/limits";
import {
  addMember,
  createItem,
  createPerson,
  deleteItem,
  endMembership,
  expectNoAccessibilityViolations,
  expectNoAccessibilityViolationsAfterRefresh,
  type Language,
  messages,
  myGroup,
  sameOrigin,
  setItemStatus,
  signInAs,
  signInAsSeedUser,
  signUpOnboarded,
} from "./support";

// The item page (docs/02-UX-DESIGN.md, sections 2.4 and 2.5; FR-07, FR-23,
// BR-19): status, details, notes as plain text, Open in store, the actions for
// each status, the item buyer's I bought it, Release, and Couldn't buy it
// (FR-24, FR-25, FR-26), the buyer's notes and the timeline (FR-32), the
// answers to refused actions (BR-20, BR-23), and the "not available" state
// (BR-13).

function itemPage(page: Page, language: Language) {
  const t = messages[language];
  return {
    t,
    heading: (name: string) => page.getByRole("heading", { level: 1, name }),
    /** The item itself; on desktop the list beside it repeats some text. */
    item: page.getByRole("article"),
    reserve: page.getByRole("button", { name: t.item.reserve }),
    purchase: page.getByRole("button", { name: t.item.purchase }),
    release: page.getByRole("button", { name: t.item.release }),
    purchaseSheet: page.getByRole("dialog", { name: t.item.purchaseTitle }),
    unavailable: page.getByRole("button", { name: t.item.unavailable }),
    unavailableSheet: page.getByRole("dialog", {
      name: t.item.unavailableTitle,
    }),
    /** A note from the buyer, found by its heading. */
    buyerNote: (heading: string) =>
      page.getByRole("article").getByRole("region", { name: heading }),
    timeline: page
      .getByRole("article")
      .getByRole("region", { name: t.item.timeline })
      .getByRole("listitem"),
    back: page.getByRole("link", { name: t.item.back }),
    alert: page.getByRole("main").getByRole("alert"),
    /** The status announced after an action. */
    announced: page.getByRole("article").getByRole("status"),
    refresh: page.getByRole("button", { name: t.shell.refresh }),
    moreActions: page.getByRole("button", { name: t.item.moreActions }),
    menuItem: (name: string) => page.getByRole("menuitem", { name }),
    editButton: page.getByRole("link", { name: t.item.edit, exact: true }),
    deleteDialog: page.getByRole("dialog"),
    notAvailable: page.getByRole("heading", { name: t.errors.NOT_AVAILABLE }),
  };
}

/** Opens a screen once its controls can take input (see app-shell.spec.ts). */
async function open(page: Page, path: string) {
  await page.goto(path, { waitUntil: "networkidle" });
}

/** A new member's item in their first list. */
async function newItem(
  page: Page,
  language: Language,
  body: Parameters<typeof createItem>[2],
) {
  const email = await signUpOnboarded(page, { language });
  const {
    groupId,
    lists: [first],
  } = await myGroup(page);
  const item = await createItem(page, first!.id, body);
  return { email, groupId, listId: first!.id, item };
}

test.describe("actions", () => {
  test("AC-23 a member opens a pending item", async ({ page }) => {
    const { item } = await newItem(page, "en", { name: "Milk" });
    await open(page, `/items/${item.id}`);
    const screen = itemPage(page, "en");

    await expect(screen.heading("Milk")).toBeVisible();
    await expect(screen.reserve).toBeVisible();
    await screen.moreActions.click();
    await expect(screen.menuItem(screen.t.item.edit)).toBeVisible();
    await expect(screen.menuItem(screen.t.item.delete)).toBeVisible();
  });

  test("BR-19 actions on reserved, purchased, and unavailable items", async ({
    page,
  }) => {
    await signInAsSeedUser(page, "ana");
    const screen = itemPage(page, "en");
    const { t } = screen;

    await open(page, `/items/${seedIds.items.reservedByJuan}`);
    await expect(screen.heading("Running shoes")).toBeVisible();
    await expect(screen.reserve).toHaveCount(0);
    await screen.moreActions.click();
    await expect(screen.menuItem(t.item.edit)).toBeVisible();
    await expect(screen.menuItem(t.item.delete)).toHaveCount(0);
    await page.keyboard.press("Escape");

    await open(page, `/items/${seedIds.items.purchasedByJuan}`);
    await expect(screen.heading("Backpack")).toBeVisible();
    await expect(screen.reserve).toHaveCount(0);
    await expect(screen.moreActions).toHaveCount(0);
    await expect(screen.editButton).toHaveCount(0);

    await open(page, `/items/${seedIds.items.unavailable}`);
    await expect(screen.heading("Ibuprofen")).toBeVisible();
    await expect(screen.editButton).toBeVisible();
    await expect(screen.reserve).toHaveCount(0);
    await screen.moreActions.click();
    await expect(screen.menuItem(t.item.delete)).toBeVisible();
    await expect(screen.menuItem(t.item.edit)).toHaveCount(0);
  });
});

/**
 * A new member's item, seen by a new buyer of the group, who is signed in at
 * the end. With `reserve`, the buyer has reserved it.
 */
async function buyersItem(
  page: Page,
  language: Language,
  body: Parameters<typeof createItem>[2],
  { reserve = false } = {},
) {
  const {
    email: memberEmail,
    groupId,
    listId,
    item,
  } = await newItem(page, language, body);
  const email = await signUpOnboarded(page, { language });
  await addMember(email, groupId, "buyer");
  if (reserve) {
    const response = await page.request.post(
      `/api/v1/items/${item.id}/reservation`,
      { headers: sameOrigin() },
    );
    expect(response.ok()).toBe(true);
  }
  return { email, memberEmail, groupId, listId, item };
}

test.describe("buyer actions", () => {
  test("US-16 a buyer marks their item as purchased with a note", async ({
    page,
  }) => {
    const { item } = await buyersItem(
      page,
      "en",
      { name: "Shoes" },
      { reserve: true },
    );
    await open(page, `/items/${item.id}`);
    const screen = itemPage(page, "en");
    const { t } = screen;
    await expect(screen.item).toContainText(t.item.reservedByYou);

    await screen.purchase.click();
    await screen.purchaseSheet
      .getByLabel(t.item.purchaseNote)
      .fill("Bought the generic brand");
    await screen.purchaseSheet
      .getByRole("button", { name: t.item.done })
      .click();

    await expect(screen.purchaseSheet).toHaveCount(0);
    await expect(screen.item).toContainText(t.item.purchasedByYou);
    // I bought it is gone, so the item's name has the focus, and the new
    // status is announced.
    await expect(screen.heading("Shoes")).toBeFocused();
    await expect(screen.announced).toHaveText(t.item.purchasedByYou);
    await expect(screen.purchase).toHaveCount(0);
    await expect(screen.release).toHaveCount(0);
    const saved = await page.request.get(`/api/v1/items/${item.id}`);
    expect((await saved.json()).buyerNote).toBe("Bought the generic brand");
  });

  test("US-15 a buyer releases their reservation", async ({ page }) => {
    const { item } = await buyersItem(
      page,
      "en",
      { name: "Shoes" },
      { reserve: true },
    );
    await open(page, `/items/${item.id}`);
    const screen = itemPage(page, "en");

    await screen.release.click();

    await expect(screen.item).toContainText(screen.t.status.pending);
    await expect(screen.reserve).toBeVisible();
    await expect(screen.release).toHaveCount(0);
    await expect(screen.heading("Shoes")).toBeFocused();
    await expect(screen.announced).toHaveText(screen.t.status.pending);
  });

  test("T-12 Release with no answer changes nothing", async ({ page }) => {
    const { item } = await buyersItem(
      page,
      "en",
      { name: "Shoes" },
      { reserve: true },
    );
    await open(page, `/items/${item.id}`);
    const screen = itemPage(page, "en");
    const { t } = screen;
    await page.route("**/api/v1/items/*/reservation", (route) => route.abort());

    await screen.release.click();

    await expect(screen.alert).toContainText(t.common.couldNotSave);
    await expect(screen.item).toContainText(t.item.reservedByYou);
    await expect(screen.release).toBeFocused();
  });

  test("T-12 I bought it with no answer keeps the sheet and the note", async ({
    page,
  }) => {
    const { item } = await buyersItem(
      page,
      "en",
      { name: "Shoes" },
      { reserve: true },
    );
    await open(page, `/items/${item.id}`);
    const screen = itemPage(page, "en");
    const { t } = screen;
    await page.route("**/api/v1/items/*/purchase", (route) => route.abort());

    await screen.purchase.click();
    const note = screen.purchaseSheet.getByLabel(t.item.purchaseNote);
    await note.fill("Generic brand");
    const done = screen.purchaseSheet.getByRole("button", {
      name: t.item.done,
    });
    await done.click();

    await expect(screen.purchaseSheet.getByRole("alert")).toContainText(
      t.common.couldNotSave,
    );
    await expect(note).toHaveValue("Generic brand");

    await page.unroute("**/api/v1/items/*/purchase");
    await done.click();
    await expect(screen.purchaseSheet).toHaveCount(0);
    await expect(screen.item).toContainText(t.item.purchasedByYou);
  });

  test("BR-32 a buyer note over the limit isn't sent", async ({ page }) => {
    const { item } = await buyersItem(
      page,
      "en",
      { name: "Shoes" },
      { reserve: true },
    );
    await open(page, `/items/${item.id}`);
    const screen = itemPage(page, "en");
    const { t } = screen;
    const max = fieldLimits.note.max;

    await screen.purchase.click();
    const note = screen.purchaseSheet.getByLabel(t.item.purchaseNote);
    await note.fill("a".repeat(max - 5));
    await note.pressSequentially("a".repeat(10));

    await expect(note).toHaveValue("a".repeat(max));
    await expect(
      screen.purchaseSheet.getByText(
        t.fieldMessages.characterCount
          .replace("{count}", String(max))
          .replace("{max}", String(max)),
      ),
    ).toContainText(t.fieldMessages.limitReached);
  });

  test("AC-57 a buyer taps Open in store", async ({ page, context }) => {
    // The store's page is answered here, so the test needs no network.
    await context.route("https://example.com/**", (route) =>
      route.fulfill({ contentType: "text/html", body: "<title>Store</title>" }),
    );
    const { item } = await buyersItem(page, "en", {
      name: "Shoes",
      url: "https://example.com/shoes",
    });
    await open(page, `/items/${item.id}`);
    const { t } = itemPage(page, "en");

    const popup = page.waitForEvent("popup");
    await page
      .getByRole("link", { name: new RegExp(t.item.openInStore) })
      .click();
    const store = await popup;

    await expect(store).toHaveURL("https://example.com/shoes");
    // The store gets no handle on the app's page.
    expect(await store.evaluate(() => window.opener)).toBeNull();
    await expect(page).toHaveURL(`/items/${item.id}`);
  });

  test("T-12 a buyer goes back from their reserved item", async ({ page }) => {
    await signInAsSeedUser(page, "juan");
    const screen = itemPage(page, "es");

    await open(page, `/items/${seedIds.items.reservedByJuan}`);
    await screen.back.click();
    await expect(page).toHaveURL("/purchases");
    // The address changes before the screen arrives; wait for it, so the next
    // visit doesn't interrupt it.
    await expect(
      page.getByRole("heading", { level: 1, name: screen.t.purchases.title }),
    ).toBeVisible();

    await open(page, `/items/${seedIds.items.pending}`);
    await screen.back.click();
    await expect(page).toHaveURL("/to-buy");
    await expect(
      page.getByRole("heading", { level: 1, name: screen.t.toBuy.title }),
    ).toBeVisible();
  });
});

test.describe("refused actions and Refresh", () => {
  test("AC-67 Refresh shows a reservation made by another buyer", async ({
    page,
  }) => {
    const { item } = await buyersItem(page, "en", { name: "Shoes" });
    await open(page, `/items/${item.id}`);
    const screen = itemPage(page, "en");
    const { t } = screen;
    await expect(screen.reserve).toBeVisible();

    await setItemStatus(item.id, "reserved", "juan@example.com");
    await screen.refresh.click();

    await expect(
      screen.item.getByText(t.item.reservedBy.replace("{name}", "Juan")),
    ).toBeVisible();
    await expect(screen.reserve).toHaveCount(0);
  });

  test("BR-23 I'll buy it on an item someone else has since reserved", async ({
    page,
  }) => {
    const { item } = await buyersItem(page, "en", { name: "Shoes" });
    await open(page, `/items/${item.id}`);
    const screen = itemPage(page, "en");
    const { t } = screen;

    await setItemStatus(item.id, "reserved", "juan@example.com");
    await screen.reserve.click();

    await expect(screen.alert).toContainText(t.errors.ALREADY_RESERVED);
    await expect(
      screen.item.getByText(t.item.reservedBy.replace("{name}", "Juan")),
    ).toBeVisible();
    await expect(screen.reserve).toHaveCount(0);
  });

  test("BR-13 I'll buy it on an item a member has since deleted", async ({
    page,
  }) => {
    const { item } = await buyersItem(page, "en", { name: "Shoes" });
    await open(page, `/items/${item.id}`);
    const screen = itemPage(page, "en");

    await deleteItem(item.id);
    await screen.reserve.click();

    await expect(screen.notAvailable).toBeVisible();
  });

  test("BR-20 Release on an item that changed meanwhile", async ({ page }) => {
    const { item } = await buyersItem(
      page,
      "en",
      { name: "Shoes" },
      { reserve: true },
    );
    await open(page, `/items/${item.id}`);
    const screen = itemPage(page, "en");
    const { t } = screen;

    await setItemStatus(item.id, "pending");
    await screen.release.click();

    await expect(screen.alert).toContainText(t.errors.ITEM_CHANGED);
    await expect(screen.item).toContainText(t.status.pending);
    await expect(screen.reserve).toBeVisible();
  });

  test("BR-12 an item reserved by someone else after the buyer's reservation was taken", async ({
    page,
  }) => {
    const { item } = await buyersItem(
      page,
      "en",
      { name: "Shoes" },
      { reserve: true },
    );
    await open(page, `/items/${item.id}`);
    const screen = itemPage(page, "en");
    const { t } = screen;

    await setItemStatus(item.id, "reserved", "juan@example.com");
    await screen.purchase.click();
    await screen.purchaseSheet
      .getByRole("button", { name: t.item.done })
      .click();

    await expect(screen.alert).toContainText(t.errors.ITEM_CHANGED);
    await expect(
      screen.item.getByText(t.item.reservedBy.replace("{name}", "Juan")),
    ).toBeVisible();
    await expect(screen.purchase).toHaveCount(0);
    await expect(screen.release).toHaveCount(0);
  });
});

/** A moment as the timeline shows it, in this machine's time zone, the browser's. */
function shownAt(iso: string, language: Language) {
  return new Intl.DateTimeFormat(language, {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

test.describe("couldn't buy it, the buyer's notes, and the timeline", () => {
  test("AC-63 Couldn't buy it without a note isn't saved, and with one the item is unavailable", async ({
    page,
  }) => {
    const { item, memberEmail } = await buyersItem(
      page,
      "en",
      { name: "Shoes" },
      { reserve: true },
    );
    await open(page, `/items/${item.id}`);
    const screen = itemPage(page, "en");
    const { t } = screen;

    await screen.unavailable.click();
    const note = screen.unavailableSheet.getByLabel(t.item.unavailableNote);
    const done = screen.unavailableSheet.getByRole("button", {
      name: t.item.done,
    });
    await done.click();

    // Nothing is sent: the field says why, and the item is still reserved.
    await expect(
      screen.unavailableSheet.getByText(
        t.fieldMessages.unavailableNoteRequired,
      ),
    ).toBeVisible();
    await expect(note).toBeFocused();
    await expect(note).toHaveAttribute("aria-invalid", "true");
    const unsaved = await page.request.get(`/api/v1/items/${item.id}`);
    expect((await unsaved.json()).status).toBe("reserved");

    await note.fill("Out of stock everywhere");
    await expect(
      screen.unavailableSheet.getByText(
        t.fieldMessages.unavailableNoteRequired,
      ),
    ).toHaveCount(0);
    await done.click();

    await expect(screen.unavailableSheet).toHaveCount(0);
    await expect(screen.item).toContainText(t.status.unavailable);
    await expect(screen.buyerNote(t.item.unavailableReason)).toContainText(
      "Out of stock everywhere",
    );
    // The buttons are gone, so the item's name has the focus, and the new
    // status is announced. The buyer has no actions until Undo (BR-24).
    await expect(screen.heading("Shoes")).toBeFocused();
    await expect(screen.announced).toHaveText(t.status.unavailable);
    await expect(screen.purchase).toHaveCount(0);
    await expect(screen.release).toHaveCount(0);
    await expect(screen.unavailable).toHaveCount(0);

    // A member decides: Edit is the main button, and Delete is in the menu.
    await signInAs(page, memberEmail);
    await open(page, `/items/${item.id}`);
    await expect(screen.buyerNote(t.item.unavailableReason)).toContainText(
      "Out of stock everywhere",
    );
    await expect(screen.editButton).toBeVisible();
    await screen.moreActions.click();
    await expect(screen.menuItem(t.item.delete)).toBeVisible();
  });

  test("BR-32 a note over the limit isn't sent", async ({ page }) => {
    const { item } = await buyersItem(
      page,
      "en",
      { name: "Shoes" },
      { reserve: true },
    );
    await open(page, `/items/${item.id}`);
    const screen = itemPage(page, "en");
    const { t } = screen;
    const max = fieldLimits.note.max;

    await screen.unavailable.click();
    const note = screen.unavailableSheet.getByLabel(t.item.unavailableNote);
    await note.fill("a".repeat(max - 5));
    await note.pressSequentially("a".repeat(10));

    await expect(note).toHaveValue("a".repeat(max));
    await expect(
      screen.unavailableSheet.getByText(
        t.fieldMessages.characterCount
          .replace("{count}", String(max))
          .replace("{max}", String(max)),
      ),
    ).toContainText(t.fieldMessages.limitReached);
  });

  test("AC-62 the buyer marks the item as purchased with a note, and a member sees it", async ({
    page,
  }) => {
    const { item, memberEmail } = await buyersItem(
      page,
      "en",
      { name: "Shoes" },
      { reserve: true },
    );
    await open(page, `/items/${item.id}`);
    const screen = itemPage(page, "en");
    const { t } = screen;

    await screen.purchase.click();
    await screen.purchaseSheet
      .getByLabel(t.item.purchaseNote)
      .fill("Bought the generic brand");
    await screen.purchaseSheet
      .getByRole("button", { name: t.item.done })
      .click();

    await expect(screen.item).toContainText(t.item.purchasedByYou);
    await expect(screen.buyerNote(t.item.buyerNote)).toContainText(
      "Bought the generic brand",
    );
    // The purchase closes the timeline, by the buyer.
    await expect(screen.timeline.last()).toContainText(t.status.purchased);
    await expect(screen.timeline.last()).toContainText(t.item.timelineYou);

    await signInAs(page, memberEmail);
    await open(page, `/items/${item.id}`);
    await expect(screen.buyerNote(t.item.buyerNote)).toContainText(
      "Bought the generic brand",
    );
  });

  test("FR-26 a member reads why the buyer couldn't buy the item", async ({
    page,
  }) => {
    await signInAsSeedUser(page, "ana");
    await open(page, `/items/${seedIds.items.unavailable}`);
    const screen = itemPage(page, "en");
    const { t } = screen;

    await expect(screen.item).toContainText(t.status.unavailable);
    await expect(screen.buyerNote(t.item.unavailableReason)).toContainText(
      "Out of stock at every store nearby",
    );
  });

  test("AC-95 the buyer's notes with HTML or script tags are shown as text", async ({
    page,
  }) => {
    const tricky =
      '<b>bold</b><script>window.__notesRan = true</script><img src="x" onerror="window.__notesRan = true">';
    const {
      item,
      email: buyerEmail,
      memberEmail,
      listId,
    } = await buyersItem(page, "en", { name: "Bought" }, { reserve: true });
    const purchase = await page.request.post(
      `/api/v1/items/${item.id}/purchase`,
      { headers: sameOrigin(), data: { buyerNote: tricky } },
    );
    expect(purchase.ok()).toBe(true);
    // A second item the buyer couldn't buy, with the same note.
    await signInAs(page, memberEmail);
    const other = await createItem(page, listId, { name: "Not found" });
    await signInAs(page, buyerEmail);
    const reserved = await page.request.post(
      `/api/v1/items/${other.id}/reservation`,
      { headers: sameOrigin() },
    );
    expect(reserved.ok()).toBe(true);
    const notFound = await page.request.post(
      `/api/v1/items/${other.id}/unavailable`,
      { headers: sameOrigin(), data: { unavailableNote: tricky } },
    );
    expect(notFound.ok()).toBe(true);
    await signInAs(page, memberEmail);
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("dialog", (dialog) => {
      problems.push(`dialog: ${dialog.message()}`);
      void dialog.dismiss();
    });
    const screen = itemPage(page, "en");
    const { t } = screen;

    for (const [itemId, heading] of [
      [item.id, t.item.buyerNote],
      [other.id, t.item.unavailableReason],
    ] as const) {
      await open(page, `/items/${itemId}`);
      const shown = screen
        .buyerNote(heading)
        .getByText(tricky, { exact: true });
      await expect(shown).toBeVisible();
      // The note holds only its text: none of it became an element.
      await expect(shown.locator("*")).toHaveCount(0);
    }
    expect(
      await page.evaluate(
        () => (window as { __notesRan?: boolean }).__notesRan,
      ),
    ).toBeUndefined();
    expect(problems).toEqual([]);
  });

  test("FR-32 a member sees who added the item and who changed it", async ({
    page,
  }) => {
    await signInAsSeedUser(page, "ana");
    await open(page, `/items/${seedIds.items.purchasedByJuan}`);
    const screen = itemPage(page, "en");
    const { t } = screen;

    // The seed's backpack: added by Rosa, then reserved and purchased by Juan.
    const expected = [
      [t.item.timelineAdded, "Rosa", "2026-01-03T12:00:00.000Z"],
      [t.status.reserved, "Juan", "2026-01-04T12:00:00.000Z"],
      [t.status.purchased, "Juan", "2026-01-05T12:00:00.000Z"],
    ] as const;
    await expect(screen.timeline).toHaveCount(expected.length);
    for (const [index, [label, name, at]] of expected.entries()) {
      const entry = screen.timeline.nth(index);
      await expect(entry).toContainText(label);
      await expect(entry).toContainText(name);
      await expect(entry.locator("time")).toHaveAttribute("datetime", at);
      await expect(entry.locator("time")).toHaveText(shownAt(at, "en"));
    }
  });

  test("AC-50 a member edits an unavailable item", async ({ page }) => {
    const {
      item,
      email: buyerEmail,
      memberEmail,
    } = await buyersItem(page, "en", { name: "Shoes", notes: "White" });
    await setItemStatus(item.id, "unavailable", buyerEmail);
    await signInAs(page, memberEmail);
    await open(page, `/items/${item.id}`);
    const screen = itemPage(page, "en");
    const { t } = screen;

    await screen.editButton.click();
    await page.getByLabel(t.itemForm.notes).fill("Any color");
    await page.getByRole("button", { name: t.common.save }).click();

    await expect(page).toHaveURL(new RegExp(`/items/${item.id}$`));
    await expect(screen.reserve).toBeVisible();
    await expect(screen.buyerNote(t.item.unavailableReason)).toHaveCount(0);
    await expect(screen.timeline.last()).toContainText(t.status.pending);
    await expect(screen.timeline.last()).toContainText(t.item.timelineYou);
  });

  test("BR-20 Couldn't buy it on an item that changed meanwhile", async ({
    page,
  }) => {
    const { item } = await buyersItem(
      page,
      "en",
      { name: "Shoes" },
      { reserve: true },
    );
    await open(page, `/items/${item.id}`);
    const screen = itemPage(page, "en");
    const { t } = screen;

    await setItemStatus(item.id, "pending");
    await screen.unavailable.click();
    await screen.unavailableSheet
      .getByLabel(t.item.unavailableNote)
      .fill("Out of stock");
    await screen.unavailableSheet
      .getByRole("button", { name: t.item.done })
      .click();

    await expect(screen.alert).toContainText(t.errors.ITEM_CHANGED);
    await expect(screen.reserve).toBeVisible();
    const latest = await page.request.get(`/api/v1/items/${item.id}`);
    expect((await latest.json()).status).toBe("pending");
  });

  test("T-14 the note sheet stays open while its note is being sent", async ({
    page,
  }) => {
    const { item } = await buyersItem(
      page,
      "en",
      { name: "Shoes" },
      { reserve: true },
    );
    await open(page, `/items/${item.id}`);
    const screen = itemPage(page, "en");
    const { t } = screen;
    let release = () => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    await page.route(
      `**/api/v1/items/${item.id}/unavailable`,
      async (route) => {
        await held;
        await route.continue();
      },
    );

    await screen.unavailable.click();
    await screen.unavailableSheet
      .getByLabel(t.item.unavailableNote)
      .fill("Out of stock");
    await screen.unavailableSheet
      .getByRole("button", { name: t.item.done })
      .click();
    await page.keyboard.press("Escape");

    await expect(screen.unavailableSheet).toBeVisible();
    release();
    await expect(screen.unavailableSheet).toHaveCount(0);
    await expect(screen.announced).toHaveText(t.status.unavailable);
  });
});

test.describe("details", () => {
  test("AC-95 notes with HTML or script tags are shown as text", async ({
    page,
  }) => {
    const notes =
      '<b>bold</b><script>window.__notesRan = true</script><img src="x" onerror="window.__notesRan = true">';
    const { groupId, item } = await newItem(page, "en", {
      name: "Tricky",
      notes,
    });
    // Another member of the group opens it.
    const otherEmail = await signUpOnboarded(page, { language: "en" });
    await addMember(otherEmail, groupId);
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("dialog", (dialog) => {
      problems.push(`dialog: ${dialog.message()}`);
      void dialog.dismiss();
    });

    await open(page, `/items/${item.id}`);

    const shown = itemPage(page, "en").item.getByText(notes, { exact: true });
    await expect(shown).toBeVisible();
    // The notes hold only their text: none of it became an element.
    await expect(shown.locator("*")).toHaveCount(0);
    expect(
      await page.evaluate(
        () => (window as { __notesRan?: boolean }).__notesRan,
      ),
    ).toBeUndefined();
    expect(problems).toEqual([]);
  });

  test("T-10 a reserved item names its buyer", async ({ page }) => {
    await signInAsSeedUser(page, "ana");
    await open(page, `/items/${seedIds.items.reservedByJuan}`);
    const { t, item } = itemPage(page, "en");

    await expect(
      item.getByText(t.item.reservedBy.replace("{name}", "Juan")),
    ).toBeVisible();
    await expect(
      item.getByText(t.item.for.replace("{name}", "Anthony")),
    ).toBeVisible();
    await expect(
      item.getByText(t.item.quantity.replace("{count}", "1")),
    ).toBeVisible();
    await expect(item.getByText("Size 4, blue if possible")).toBeVisible();
  });

  test("T-10 Open in store opens the link in a new tab", async ({ page }) => {
    const { listId, item } = await newItem(page, "en", {
      name: "Shoes",
      url: "https://example.com/shoes",
    });
    const plain = await createItem(page, listId, { name: "Milk" });
    const { t } = itemPage(page, "en");
    const store = page.getByRole("link", {
      name: new RegExp(t.item.openInStore),
    });

    await open(page, `/items/${item.id}`);
    await expect(store).toHaveAttribute("href", "https://example.com/shoes");
    await expect(store).toHaveAttribute("target", "_blank");
    await expect(store).toHaveAttribute("rel", /noopener/);

    await open(page, `/items/${plain.id}`);
    await expect(itemPage(page, "en").heading("Milk")).toBeVisible();
    await expect(store).toHaveCount(0);
  });
});

test.describe("deleting", () => {
  test("T-10 a member deletes a pending item", async ({ page }) => {
    const { listId, item } = await newItem(page, "en", { name: "Milk" });
    await open(page, `/items/${item.id}`);
    const screen = itemPage(page, "en");
    const { t } = screen;

    await screen.moreActions.click();
    await screen.menuItem(t.item.delete).click();
    await expect(screen.deleteDialog).toContainText(
      t.item.deleteTitle.replace("{name}", "Milk"),
    );
    await screen.deleteDialog
      .getByRole("button", { name: t.item.delete })
      .click();

    await expect(page).toHaveURL(`/lists?list=${listId}`);
    await expect(page.getByText(t.lists.noItems)).toBeVisible();
  });

  test("BR-20 a member deletes an item that was reserved meanwhile", async ({
    page,
  }) => {
    const { item } = await newItem(page, "en", { name: "Milk" });
    await open(page, `/items/${item.id}`);
    const screen = itemPage(page, "en");
    const { t } = screen;

    await setItemStatus(item.id, "reserved", "juan@example.com");
    await screen.moreActions.click();
    await screen.menuItem(t.item.delete).click();
    await screen.deleteDialog
      .getByRole("button", { name: t.item.delete })
      .click();

    await expect(page.getByRole("main").getByRole("alert")).toContainText(
      t.errors.ITEM_CHANGED,
    );
    await expect(
      screen.item.getByText(t.item.reservedBy.replace("{name}", "Juan")),
    ).toBeVisible();
    await screen.moreActions.click();
    await expect(screen.menuItem(t.item.edit)).toBeVisible();
    await expect(screen.menuItem(t.item.delete)).toHaveCount(0);
  });
});

test.describe("not available", () => {
  test("AC-27 a member opens a deleted item", async ({ page }) => {
    const { item } = await newItem(page, "en", { name: "Milk" });
    const response = await page.request.delete(`/api/v1/items/${item.id}`, {
      headers: sameOrigin(),
    });
    expect(response.status()).toBe(204);

    await page.goto(`/items/${item.id}`);

    const screen = itemPage(page, "en");
    await expect(screen.notAvailable).toBeVisible();
    await expect(
      page.getByRole("link", { name: screen.t.states.goToStart }),
    ).toBeVisible();
  });

  test("AC-25 a buyer opens another group's item", async ({ page }) => {
    await signInAsSeedUser(page, "juan");
    await page.goto(`/items/${seedIds.items.perezPending}`);

    await expect(itemPage(page, "es").notAvailable).toBeVisible();
    await expect(page.getByText("Coffee")).toHaveCount(0);
  });
});

test.describe("recipient details", () => {
  /** The section with the recipient's details, named by its heading. */
  function details(page: Page, language: Language, name: string) {
    return page.getByRole("article").getByRole("region", {
      name: messages[language].item.recipientDetails.replace("{name}", name),
    });
  }

  test("FR-22 a member sees Anthony's details on his item", async ({
    page,
  }) => {
    await signInAsSeedUser(page, "ana");
    await open(page, `/items/${seedIds.items.reservedByJuan}`);
    const screen = itemPage(page, "en");
    const section = details(page, "en", "Anthony");

    await expect(section).toContainText("Shoe: 4");
    await expect(section).toContainText("Shirt: M");
    // The item's notes come first (FR-15, BR-16).
    const text = await screen.item.innerText();
    expect(text.indexOf("Size 4, blue if possible")).toBeGreaterThan(-1);
    expect(text.indexOf("Size 4, blue if possible")).toBeLessThan(
      text.indexOf("Shoe: 4"),
    );
  });

  test("FR-22 a buyer sees the recipient's details inside the item", async ({
    page,
  }) => {
    await signInAsSeedUser(page, "juan");
    await open(page, `/items/${seedIds.items.reservedByJuan}`);

    await expect(details(page, "es", "Anthony")).toContainText("Shoe: 4");
  });

  test("AC-56 a buyer sees the item's notes, then the person's details", async ({
    page,
  }) => {
    // A new group's Anthony with "Shoe: 4", an item for him "in white", and
    // a new buyer of the group.
    await signUpOnboarded(page, { language: "en" });
    const {
      groupId,
      lists: [first],
    } = await myGroup(page);
    const anthony = await createPerson(page, groupId, {
      name: "Anthony",
      details: [{ name: "Shoe", value: "4" }],
    });
    const item = await createItem(page, first!.id, {
      name: "Sneakers",
      notes: "in white",
      recipientId: anthony.id,
    });
    const email = await signUpOnboarded(page, { language: "en" });
    await addMember(email, groupId, "buyer");

    await open(page, `/items/${item.id}`);
    const screen = itemPage(page, "en");

    await expect(screen.item.getByText("in white")).toBeVisible();
    await expect(details(page, "en", "Anthony")).toContainText("Shoe: 4");
    // The item's notes come first (FR-15, BR-16).
    const text = await screen.item.innerText();
    expect(text.indexOf("in white")).toBeGreaterThan(-1);
    expect(text.indexOf("in white")).toBeLessThan(text.indexOf("Shoe: 4"));
  });

  test("FR-22 a recipient with no details or notes has no section", async ({
    page,
  }) => {
    await signInAsSeedUser(page, "ana");
    // Vitamins, for Mom, who has no details and no notes.
    await open(page, `/items/${seedIds.items.purchasedByPedro}`);
    const screen = itemPage(page, "en");

    await expect(screen.item).toContainText(
      screen.t.item.for.replace("{name}", "Mom"),
    );
    await expect(details(page, "en", "Mom")).toHaveCount(0);
  });
});

test.describe("languages and accessibility", () => {
  test("AC-99 the item page in English", async ({ page }) => {
    const { item } = await newItem(page, "en", { name: "Milk", quantity: 2 });
    await open(page, `/items/${item.id}`);
    const screen = itemPage(page, "en");
    const { t } = screen;

    await expect(page).toHaveTitle("Milk");
    await expect(screen.item).toContainText(t.status.pending);
    await expect(
      screen.item.getByText(t.item.quantity.replace("{count}", "2")),
    ).toBeVisible();
    await expect(screen.reserve).toBeVisible();
    await expect(screen.moreActions).toBeVisible();
    await expect(page.getByRole("link", { name: t.item.back })).toBeVisible();
  });

  for (const language of ["es", "en"] as const) {
    test(`T-10 the item page has no accessibility violations (${language})`, async ({
      page,
    }) => {
      const { email, groupId, listId, item } = await newItem(page, language, {
        name: "Milk",
        notes: "Whole",
        url: "https://example.com/milk",
      });
      const unavailable = await createItem(page, listId, { name: "Soap" });
      await setItemStatus(unavailable.id, "unavailable", email);
      const person = await createPerson(page, groupId, {
        name: "Anthony",
        notes: "Prefers blue",
        details: [{ name: "Shoe", value: "4" }],
      });
      const forPerson = await createItem(page, listId, {
        name: "Sports shoes",
        notes: "In white",
        recipientId: person.id,
      });
      const screen = itemPage(page, language);
      const { t } = screen;

      await open(page, `/items/${forPerson.id}`);
      await expect(screen.item).toContainText("Shoe: 4");
      await expectNoAccessibilityViolations(page);

      await open(page, `/items/${item.id}`);
      await expect(screen.heading("Milk")).toBeVisible();
      await expectNoAccessibilityViolations(page);

      await screen.moreActions.click();
      await expect(screen.menuItem(t.item.delete)).toBeVisible();
      await expectNoAccessibilityViolations(page);

      await screen.menuItem(t.item.delete).click();
      await expect(screen.deleteDialog).toBeVisible();
      await expectNoAccessibilityViolations(page);

      await open(page, `/items/${unavailable.id}`);
      await expect(screen.editButton).toBeVisible();
      await expectNoAccessibilityViolations(page);

      // The buyer's reserved item, and the I bought it sheet (T-12).
      const reserved = await buyersItem(
        page,
        language,
        { name: "Bread", notes: "Sliced" },
        { reserve: true },
      );
      await open(page, `/items/${reserved.item.id}`);
      await expect(screen.purchase).toBeVisible();
      await expect(screen.release).toBeVisible();
      await expectNoAccessibilityViolations(page);

      await screen.purchase.click();
      await expect(screen.purchaseSheet).toBeVisible();
      await expectNoAccessibilityViolations(page);
    });

    test(`T-14 the Couldn't buy it sheet and the timeline have no accessibility violations (${language})`, async ({
      page,
    }) => {
      const { item } = await buyersItem(
        page,
        language,
        { name: "Bread" },
        { reserve: true },
      );
      const screen = itemPage(page, language);
      const { t } = screen;
      await open(page, `/items/${item.id}`);

      await screen.unavailable.click();
      await screen.unavailableSheet
        .getByRole("button", { name: t.item.done })
        .click();
      await expect(
        screen.unavailableSheet.getByText(
          t.fieldMessages.unavailableNoteRequired,
        ),
      ).toBeVisible();
      await expectNoAccessibilityViolations(page);
      await page.keyboard.press("Escape");
      await expect(screen.unavailableSheet).toHaveCount(0);

      const purchase = await page.request.post(
        `/api/v1/items/${item.id}/purchase`,
        { headers: sameOrigin(), data: { buyerNote: "Sliced" } },
      );
      expect(purchase.ok()).toBe(true);
      await open(page, `/items/${item.id}`);
      await expect(screen.buyerNote(t.item.buyerNote)).toBeVisible();
      await expect(screen.timeline).toHaveCount(3);
      await expectNoAccessibilityViolations(page);
    });

    test(`T-19 the item page in every other status has no accessibility violations (${language})`, async ({
      page,
    }) => {
      const { email, listId, item } = await newItem(page, language, {
        name: "Milk",
      });
      const screen = itemPage(page, language);
      const { t } = screen;

      for (const status of ["reserved", "purchased", "shipped"] as const) {
        const other = await createItem(page, listId, { name: status });
        await setItemStatus(other.id, status, email);
        await open(page, `/items/${other.id}`);
        await expect(screen.heading(status)).toBeVisible();
        await expect(screen.item).toContainText(t.status[status]);
        await expectNoAccessibilityViolations(page);
      }

      // The item changed after the page loaded, so deleting it fails.
      await open(page, `/items/${item.id}`);
      await setItemStatus(item.id, "reserved", "juan@example.com");
      await screen.moreActions.click();
      await screen.menuItem(t.item.delete).click();
      await screen.deleteDialog
        .getByRole("button", { name: t.item.delete })
        .click();
      await expect(page.getByRole("main").getByRole("alert")).toContainText(
        t.errors.ITEM_CHANGED,
      );
      // The refusal refreshes the screen to show the latest (BR-20), and the
      // message stays.
      await expect(screen.item).toContainText(t.status.reserved);
      await expect(page.getByRole("main").getByRole("alert")).toContainText(
        t.errors.ITEM_CHANGED,
      );
      await expectNoAccessibilityViolationsAfterRefresh(page);

      const deleted = await createItem(page, listId, { name: "Gone" });
      const response = await page.request.delete(
        `/api/v1/items/${deleted.id}`,
        { headers: sameOrigin() },
      );
      expect(response.status()).toBe(204);
      await page.goto(`/items/${deleted.id}`);
      await expect(screen.notAvailable).toBeVisible();
      await expectNoAccessibilityViolations(page);
    });
  }
});

test.describe("shipping", () => {
  /** The shipping block's region and texts in `language`. */
  function shipping(page: Page, language: Language) {
    const t = createTranslator({
      locale: language,
      messages: messages[language],
    });
    return {
      t,
      block: page.getByRole("region", { name: t("status.shipped") }),
      shipIt: page.getByRole("button", { name: t("shipping.shipIt") }),
      sameShipment: (count: number) =>
        page.getByText(t("shipping.sameShipment", { count })),
    };
  }

  /**
   * A member's item, purchased by a new buyer, who ships it, with the other
   * names as items of the same shipment, through the API. With a place name,
   * the group has that address. The buyer is signed in at the end.
   */
  async function shippedItems(
    page: Page,
    language: Language,
    names: string[],
    place?: string,
  ) {
    const { email, groupId, listId } = await newItem(page, language, {
      name: "Unused",
    });
    let addressId: string | undefined;
    if (place) {
      const response = await page.request.post(
        `/api/v1/groups/${groupId}/delivery-addresses`,
        {
          data: {
            label: place,
            receiverName: "Carmen Pérez",
            phone: "+5351234567",
            address: "Calle 23 #456, Vedado",
            country: "CU",
          },
          headers: sameOrigin(),
        },
      );
      expect(response.status()).toBe(201);
      addressId = (await response.json()).id;
    }
    const items = [];
    for (const name of names)
      items.push(await createItem(page, listId, { name }));
    const buyerEmail = await signUpOnboarded(page, { language });
    await addMember(buyerEmail, groupId, "buyer");
    for (const { id } of items)
      await setItemStatus(id, "purchased", buyerEmail);
    const response = await page.request.post(
      `/api/v1/groups/${groupId}/shipments`,
      {
        data: {
          itemIds: items.map(({ id }) => id),
          shipDate: "2026-10-10",
          agency: "Express Cargo",
          service: "air",
          deliveryAddressId: addressId ?? null,
        },
        headers: sameOrigin(),
      },
    );
    expect(response.status()).toBe(201);
    return { memberEmail: email, buyerEmail, addressId, items };
  }

  test("US-19 the buyer opens the sheet from a purchased item", async ({
    page,
  }) => {
    await signInAsSeedUser(page, "juan");
    const screen = shipping(page, "es");
    await open(page, `/items/${seedIds.items.purchasedByJuan}`);

    await screen.shipIt.click();

    await expect(
      page.getByRole("dialog", {
        name: screen.t("shipping.title", { count: 1 }),
      }),
    ).toBeVisible();
    await page.getByRole("button", { name: screen.t("common.close") }).click();

    await signInAsSeedUser(page, "ana");
    await open(page, `/items/${seedIds.items.purchasedByJuan}`);
    await expect(screen.shipIt).toHaveCount(0);
  });

  test("AC-72 each item names the rest of its shipment", async ({ page }) => {
    await signInAsSeedUser(page, "ana");
    const screen = shipping(page, "en");
    await open(page, `/items/${seedIds.items.shippedFirst}`);

    await expect(screen.block).toContainText("January 6, 2026 · Maritime");
    await expect(screen.block).toContainText("Example Cargo");
    await expect(screen.block).toContainText("To: Grandma's house");
    await screen.sameShipment(1).click();
    await screen.block.getByRole("link", { name: "Socks" }).click();

    await expect(
      page.getByRole("heading", { level: 1, name: "Socks" }),
    ).toBeVisible();
  });

  test("AC-75 the block shows the address as shipped", async ({ page }) => {
    const { memberEmail, addressId, items } = await shippedItems(
      page,
      "en",
      ["Coffee"],
      "Grandma's house",
    );
    await signInAs(page, memberEmail);
    const response = await page.request.patch(
      `/api/v1/delivery-addresses/${addressId}`,
      { data: { label: "Grandma's new house" }, headers: sameOrigin() },
    );
    expect(response.ok()).toBe(true);
    const screen = shipping(page, "en");

    await open(page, `/items/${items[0]!.id}`);

    await expect(screen.block).toContainText("To: Grandma's house");
    await expect(screen.block).not.toContainText("new house");
  });

  test("FR-30 a shipment with no address and no other items", async ({
    page,
  }) => {
    const { items } = await shippedItems(page, "en", ["Coffee"]);
    const screen = shipping(page, "en");

    await open(page, `/items/${items[0]!.id}`);

    await expect(screen.block).toContainText("October 10, 2026 · Air");
    await expect(screen.block).toContainText("Express Cargo");
    await expect(screen.block).not.toContainText("To:");
    await expect(screen.block.locator("details")).toHaveCount(0);
  });

  for (const language of ["es", "en"] as const) {
    test(`T-16 the shipping block has no accessibility violations (${language})`, async ({
      page,
    }) => {
      const { items } = await shippedItems(
        page,
        language,
        ["Coffee", "Soap"],
        "Grandma's house",
      );
      const screen = shipping(page, language);
      await open(page, `/items/${items[0]!.id}`);

      await expect(screen.block).toContainText(
        screen.t("shipping.to", { place: "Grandma's house" }),
      );
      await expectNoAccessibilityViolations(page);
      await screen.sameShipment(1).click();
      await expect(
        screen.block.getByRole("link", { name: "Soap" }),
      ).toBeVisible();
      await expectNoAccessibilityViolations(page);
    });
  }
});

test.describe("languages and accessibility", () => {
  for (const language of ["es", "en"] as const) {
    test(`T-17 the item page after a failed release has no accessibility violations (${language})`, async ({
      page,
    }) => {
      const { item } = await buyersItem(
        page,
        language,
        { name: "Shoes" },
        { reserve: true },
      );
      await open(page, `/items/${item.id}`);
      const screen = itemPage(page, language);
      await page.route("**/api/v1/items/*/reservation", (route) =>
        route.abort(),
      );

      await screen.release.click();

      await expect(screen.alert).toContainText(screen.t.common.couldNotSave);
      await expectNoAccessibilityViolations(page);
    });

    test(`T-17 the I bought it sheet after a failed save has no accessibility violations (${language})`, async ({
      page,
    }) => {
      const { item } = await buyersItem(
        page,
        language,
        { name: "Shoes" },
        { reserve: true },
      );
      await open(page, `/items/${item.id}`);
      const screen = itemPage(page, language);
      const { t } = screen;
      await page.route("**/api/v1/items/*/purchase", (route) => route.abort());

      await screen.purchase.click();
      await screen.purchaseSheet
        .getByLabel(t.item.purchaseNote)
        .fill("Generic brand");
      await screen.purchaseSheet
        .getByRole("button", { name: t.item.done })
        .click();

      await expect(screen.purchaseSheet.getByRole("alert")).toContainText(
        t.common.couldNotSave,
      );
      await expectNoAccessibilityViolations(page);
    });

    test(`T-17 the Couldn't buy it sheet after a failed save has no accessibility violations (${language})`, async ({
      page,
    }) => {
      const { item } = await buyersItem(
        page,
        language,
        { name: "Bread" },
        { reserve: true },
      );
      await open(page, `/items/${item.id}`);
      const screen = itemPage(page, language);
      const { t } = screen;
      await page.route("**/api/v1/items/*/unavailable", (route) =>
        route.abort(),
      );

      await screen.unavailable.click();
      await screen.unavailableSheet
        .getByLabel(t.item.unavailableNote)
        .fill("Out of stock");
      await screen.unavailableSheet
        .getByRole("button", { name: t.item.done })
        .click();

      await expect(screen.unavailableSheet.getByRole("alert")).toContainText(
        t.common.couldNotSave,
      );
      await expectNoAccessibilityViolations(page);
    });
  }
});

test.describe("a former buyer's purchased item (BR-11)", () => {
  const t = createTranslator({ locale: "en", messages: messages.en });
  const shipIt = (page: Page) =>
    page.getByRole("button", { name: t("shipping.shipIt") });
  const sheet = (page: Page) =>
    page.getByRole("dialog", { name: t("shipping.title", { count: 1 }) });

  /**
   * A new group with Abuela, who has details and notes, an address, and the
   * named items for her, purchased by a new buyer in no other group, whose
   * membership then ends. The former buyer is signed in at the end (design decision 5 of the T-40
   * change).
   */
  async function formerBuyersItems(page: Page, names: string[]) {
    const { groupId, listId } = await newItem(page, "en", { name: "Unused" });
    const abuela = await createPerson(page, groupId, {
      name: "Abuela",
      notes: "Allergic to nuts",
      details: [{ name: "Shoe", value: "38" }],
    });
    const response = await page.request.post(
      `/api/v1/groups/${groupId}/delivery-addresses`,
      {
        data: {
          label: "Grandma's house",
          receiverName: "Carmen Pérez",
          phone: "+5351234567",
          address: "Calle 23 #456, Vedado",
          country: "CU",
        },
        headers: sameOrigin(),
      },
    );
    expect(response.status()).toBe(201);
    const items = [];
    for (const name of names) {
      items.push(
        await createItem(page, listId, {
          name,
          notes: "The big bottle",
          quantity: 2,
          recipientId: abuela.id,
        }),
      );
    }
    const email = await signUpOnboarded(page, { language: "en" });
    // Onboarding gives the buyer a group of their own; leaving it too puts
    // them in no group, so their main screen is My purchases (UX §2.7).
    await endMembership(email, (await myGroup(page)).groupId);
    await addMember(email, groupId, "buyer");
    for (const { id } of items) await setItemStatus(id, "purchased", email);
    await endMembership(email, groupId);
    return { email, groupId, items };
  }

  async function ship(page: Page) {
    await shipIt(page).click();
    await page.getByLabel(t("shipping.shipDate")).fill("2026-10-10");
    await page
      .getByRole("textbox", { name: t("shipping.agency") })
      .fill("Express Cargo");
    await page.getByRole("radio", { name: t("shipping.services.air") }).check();
    await page.getByRole("button", { name: t("item.done") }).click();
    await expect(sheet(page)).toBeHidden();
  }

  test("T-40 the former buyer opens their purchased item from My purchases", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await formerBuyersItems(page, ["Vitamins"]);
    await open(page, "/purchases");
    await page
      .getByRole("main")
      .getByRole("link", { name: /Vitamins/ })
      .click();
    const screen = itemPage(page, "en");

    await expect(screen.heading("Vitamins")).toBeVisible();
    await expect(screen.item).toContainText(screen.t.status.purchased);
    await expect(screen.item).toContainText(t("item.for", { name: "Abuela" }));
    await expect(screen.item).toContainText(t("item.quantity", { count: "2" }));
    await expect(screen.item).toContainText("The big bottle");
    const details = screen.item.getByRole("region", {
      name: t("item.recipientDetails", { name: "Abuela" }),
    });
    await expect(details).toContainText("Shoe: 38");
    await expect(details).toContainText("Allergic to nuts");
    await expect(screen.timeline.first()).toBeVisible();
    await expect(shipIt(page)).toBeVisible();
    await expect(screen.reserve).toHaveCount(0);
    await expect(screen.moreActions).toHaveCount(0);
    await expect(screen.editButton).toHaveCount(0);
    // A buyer gets no list beside the item, even on desktop.
    await expect(page.locator("[data-layout=wide]")).toHaveCount(0);
  });

  test("T-40 I shipped it opens the sheet for the former buyer", async ({
    page,
  }) => {
    const { items } = await formerBuyersItems(page, ["Vitamins"]);
    await open(page, `/items/${items[0]!.id}`);

    await shipIt(page).click();

    await expect(sheet(page)).toBeVisible();
    await expect(
      sheet(page).getByRole("combobox", { name: t("shipping.shipTo") }),
    ).toHaveValue(/.+/);
    await expect(sheet(page)).toContainText("Carmen Pérez");
  });

  test("T-40 Back leads the former buyer to My purchases", async ({ page }) => {
    const { items } = await formerBuyersItems(page, ["Vitamins"]);
    await open(page, `/items/${items[0]!.id}`);

    await itemPage(page, "en").back.click();

    await expect(page).toHaveURL(/\/purchases$/);
  });

  test("T-40 another item of the group is not available to the former buyer", async ({
    page,
  }) => {
    await signInAsSeedUser(page, "pedro");
    await open(page, `/items/${seedIds.items.pending}`);
    const screen = itemPage(page, "es");

    await expect(screen.notAvailable).toBeVisible();
    await expect(
      page.getByRole("link", { name: screen.t.states.goToStart }),
    ).toHaveAttribute("href", "/purchases");
  });

  test("T-40 the former buyer goes to My purchases while items remain", async ({
    page,
  }) => {
    const { items } = await formerBuyersItems(page, ["Vitamins", "Aspirin"]);
    await open(page, `/items/${items[0]!.id}`);

    await ship(page);

    await expect(page).toHaveURL(/\/purchases$/);
    const main = page.getByRole("main");
    await expect(main.getByRole("link", { name: /Aspirin/ })).toBeVisible();
    await expect(main.getByRole("link", { name: /Vitamins/ })).toHaveCount(0);
  });

  test("T-40 the former buyer goes to Profile after the last item", async ({
    page,
  }) => {
    const { items } = await formerBuyersItems(page, ["Vitamins", "Aspirin"]);
    await open(page, `/items/${items[0]!.id}`);
    await ship(page);
    await expect(page).toHaveURL(/\/purchases$/);
    await open(page, `/items/${items[1]!.id}`);

    await ship(page);

    await expect(page).toHaveURL(/\/profile$/);
  });

  test("T-40 the item is not available to the former buyer once shipped", async ({
    page,
  }) => {
    const { items } = await formerBuyersItems(page, ["Vitamins", "Aspirin"]);
    await open(page, `/items/${items[0]!.id}`);
    await ship(page);
    await expect(page).toHaveURL(/\/purchases$/);

    await open(page, `/items/${items[0]!.id}`);

    const screen = itemPage(page, "en");
    await expect(screen.notAvailable).toBeVisible();
    await expect(
      page.getByRole("link", { name: screen.t.states.goToStart }),
    ).toHaveAttribute("href", "/purchases");
  });
});
