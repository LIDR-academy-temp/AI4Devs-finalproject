import { expect, type Page, test } from "@playwright/test";

import { seedIds } from "../../scripts/seed-data";
import { fieldLimits } from "../../src/shared/limits";
import {
  addMember,
  createItem,
  createPerson,
  deleteItem,
  expectNoAccessibilityViolations,
  expectNoAccessibilityViolationsAfterRefresh,
  type Language,
  messages,
  myGroup,
  sameOrigin,
  setItemStatus,
  signInAsSeedUser,
  signUpOnboarded,
} from "./support";

// The item page (docs/02-UX-DESIGN.md, sections 2.4 and 2.5; FR-07, FR-23,
// BR-19): status, details, notes as plain text, Open in store, the actions for
// each status, the item buyer's I bought it and Release (FR-24, FR-25), the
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
  const { groupId, listId, item } = await newItem(page, language, body);
  const email = await signUpOnboarded(page, { language });
  await addMember(email, groupId, "buyer");
  if (reserve) {
    const response = await page.request.post(
      `/api/v1/items/${item.id}/reservation`,
      { headers: sameOrigin() },
    );
    expect(response.ok()).toBe(true);
  }
  return { email, groupId, listId, item };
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
