import { expect, type Page, test } from "@playwright/test";

import {
  addMember,
  addMemberGroup,
  createItem,
  createList,
  deleteItem,
  expectNoAccessibilityViolations,
  type Language,
  messages,
  myGroup,
  setItemStatus,
  signInAsSeedUser,
  signUpOnboarded,
} from "./support";

// To buy (docs/02-UX-DESIGN.md, section 2.4; FR-21, FR-24): the pending items
// of the user's groups by person, the group and list filters, I'll buy it on
// each card, the answers to refused reservations (BR-20, BR-23), and the
// screen's states.

function toBuy(page: Page, language: Language) {
  const t = messages[language];
  const main = page.getByRole("main");
  return {
    t,
    heading: page.getByRole("heading", { level: 1, name: t.toBuy.title }),
    section: (name: string) => main.getByRole("region", { name }),
    sectionHeadings: main.getByRole("heading", { level: 2 }),
    item: (name: string) => main.getByRole("link", { name, exact: true }),
    reserve: (name: string) =>
      main.getByRole("button", { name: `${t.item.reserve} ${name}` }),
    groupFilter: main.getByRole("group", { name: t.toBuy.byGroup }),
    listFilter: main.getByRole("group", { name: t.toBuy.byList }),
    chip: (row: "byGroup" | "byList", name: string) =>
      main
        .getByRole("group", { name: t.toBuy[row] })
        .getByRole("button", { name, exact: true }),
    alert: main.getByRole("alert"),
    status: main.getByRole("status"),
    empty: main.getByText(t.toBuy.empty),
    notAvailable: page.getByRole("heading", { name: t.errors.NOT_AVAILABLE }),
  };
}

/** Opens a screen once its controls can take input (see app-shell.spec.ts). */
async function open(page: Page, path: string) {
  await page.goto(path, { waitUntil: "networkidle" });
}

/**
 * A new member's group with items of these names in its first list, and a
 * new buyer of the group, who is signed in at the end.
 */
async function buyerOfNewGroup(
  page: Page,
  language: Language,
  names: readonly string[],
) {
  await signUpOnboarded(page, { language });
  const {
    groupId,
    lists: [first],
  } = await myGroup(page);
  const items = [];
  for (const name of names)
    items.push(await createItem(page, first!.id, { name }));
  const email = await signUpOnboarded(page, { language });
  await addMember(email, groupId, "buyer");
  return { email, groupId, listId: first!.id, items };
}

test.describe("grouping and filters", () => {
  test("AC-58 a buyer's pending items grouped by person", async ({ page }) => {
    await signInAsSeedUser(page, "luis");
    await open(page, "/to-buy");
    const screen = toBuy(page, "es");
    const { t } = screen;

    await expect(screen.heading).toBeVisible();
    await expect(screen.sectionHeadings).toHaveText([
      "Anthony",
      t.toBuy.noPerson,
    ]);
    const anthony = screen.section("Anthony");
    await expect(anthony.getByRole("link")).toHaveText(["Building blocks"]);
    await expect(anthony).toContainText("Anthony's birthday · García Group");
    const noPerson = screen.section(t.toBuy.noPerson);
    await expect(noPerson.getByRole("link")).toHaveCount(2);
    await expect(
      noPerson.getByRole("link", { name: "Bandages" }),
    ).toBeVisible();
    await expect(noPerson).toContainText("Medicine · García Group");
    await expect(noPerson.getByRole("link", { name: "Coffee" })).toBeVisible();
    await expect(noPerson).toContainText("Errands · Pérez Group");
  });

  test("AC-58 a buyer filters To buy by group and by list", async ({
    page,
  }) => {
    await signInAsSeedUser(page, "luis");
    await open(page, "/to-buy");
    const screen = toBuy(page, "es");

    await screen.chip("byGroup", "Pérez Group").click();
    await expect(screen.chip("byGroup", "Pérez Group")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(screen.item("Coffee")).toBeVisible();
    await expect(screen.item("Building blocks")).toHaveCount(0);
    await expect(screen.item("Bandages")).toHaveCount(0);

    await screen.chip("byGroup", "García Group").click();
    await screen.chip("byList", "Medicine").click();
    await expect(screen.item("Bandages")).toBeVisible();
    await expect(screen.item("Building blocks")).toHaveCount(0);
    await expect(screen.item("Coffee")).toHaveCount(0);
    await expect(screen.sectionHeadings).toHaveText([screen.t.toBuy.noPerson]);
  });

  test("FR-21 one group shows no group filter", async ({ page }) => {
    await signInAsSeedUser(page, "juan");
    await open(page, "/to-buy");
    const screen = toBuy(page, "es");

    await expect(screen.listFilter).toBeVisible();
    await expect(screen.groupFilter).toHaveCount(0);
    await expect(screen.listFilter.getByRole("button")).toHaveText([
      screen.t.toBuy.all,
      "Anthony's birthday",
      "Medicine",
    ]);
  });
});

test.describe("access and states", () => {
  test("FR-08 a user without the To buy tab", async ({ page }) => {
    await signUpOnboarded(page, { language: "en" });
    await page.goto("/to-buy");

    await expect(toBuy(page, "en").notAvailable).toBeVisible();
  });

  test("T-12 a buyer with nothing to buy", async ({ page }) => {
    await buyerOfNewGroup(page, "en", []);
    await open(page, "/to-buy");
    const screen = toBuy(page, "en");

    await expect(screen.empty).toBeVisible();
    await expect(screen.listFilter).toHaveCount(0);
    await expect(screen.groupFilter).toHaveCount(0);
  });
});

test.describe("reserving", () => {
  test("US-15 a buyer reserves an item from To buy", async ({ page }) => {
    await buyerOfNewGroup(page, "en", ["Milk", "Bread"]);
    await open(page, "/to-buy");
    const screen = toBuy(page, "en");
    const { t } = screen;

    await screen.reserve("Milk").click();

    await expect(screen.item("Milk")).toHaveCount(0);
    await expect(screen.item("Bread")).toBeVisible();
    await expect(screen.status).toContainText(
      t.toBuy.reserved.replace("{name}", "Milk"),
    );
    // The card's button is gone, so the heading has the focus.
    await expect(screen.heading).toBeFocused();
    await screen.status
      .getByRole("link", { name: t.toBuy.seeInPurchases })
      .click();
    await expect(page).toHaveURL("/purchases");
    await expect(page.getByRole("main").getByText("Milk")).toBeVisible();
  });

  test("AC-68 a buyer taps I'll buy it on an item a member has since deleted", async ({
    page,
  }) => {
    const {
      items: [milk],
    } = await buyerOfNewGroup(page, "en", ["Milk", "Bread"]);
    await open(page, "/to-buy");
    const screen = toBuy(page, "en");

    await deleteItem(milk!.id);
    await screen.reserve("Milk").click();

    await expect(screen.alert).toContainText(screen.t.errors.ITEM_CHANGED);
    await expect(screen.item("Milk")).toHaveCount(0);
    await expect(screen.item("Bread")).toBeVisible();
  });

  test("BR-23 a buyer taps I'll buy it on an item someone else has since reserved", async ({
    page,
  }) => {
    const {
      items: [milk],
    } = await buyerOfNewGroup(page, "en", ["Milk", "Bread"]);
    await open(page, "/to-buy");
    const screen = toBuy(page, "en");

    await setItemStatus(milk!.id, "reserved", "juan@example.com");
    await screen.reserve("Milk").click();

    await expect(screen.alert).toContainText(screen.t.errors.ALREADY_RESERVED);
    await expect(screen.item("Milk")).toHaveCount(0);
    await expect(screen.item("Bread")).toBeVisible();
  });
});

test.describe("refreshing and no answer", () => {
  test("T-12 a chosen list that empties goes back to All", async ({ page }) => {
    // A member's group with Milk in its first list and Bandages in Pharmacy,
    // and a new buyer of the group.
    await signUpOnboarded(page, { language: "en" });
    const {
      groupId,
      lists: [first],
    } = await myGroup(page);
    const pharmacy = await createList(page, groupId, "Pharmacy");
    await createItem(page, first!.id, { name: "Milk" });
    await createItem(page, pharmacy.id, { name: "Bandages" });
    const email = await signUpOnboarded(page, { language: "en" });
    await addMember(email, groupId, "buyer");
    await open(page, "/to-buy");
    const screen = toBuy(page, "en");
    const { t } = screen;

    await screen.chip("byList", "Pharmacy").click();
    await expect(screen.item("Milk")).toHaveCount(0);
    await screen.reserve("Bandages").click();

    // Pharmacy has nothing left: the filter is All again, and Milk shows.
    await expect(screen.chip("byList", "Pharmacy")).toHaveCount(0);
    await expect(screen.chip("byList", t.toBuy.all)).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(screen.item("Milk")).toBeVisible();
    await expect(screen.status).toContainText(
      t.toBuy.reserved.replace("{name}", "Bandages"),
    );

    // Choosing a filter clears the message.
    await screen.chip("byList", t.toBuy.all).click();
    await expect(screen.status).toHaveText("");
  });

  test("T-12 I'll buy it with no answer changes nothing", async ({ page }) => {
    await buyerOfNewGroup(page, "en", ["Milk"]);
    await open(page, "/to-buy");
    const screen = toBuy(page, "en");
    await page.route("**/api/v1/items/*/reservation", (route) => route.abort());

    await screen.reserve("Milk").click();

    await expect(screen.alert).toContainText(screen.t.common.couldNotSave);
    await expect(screen.reserve("Milk")).toBeFocused();

    await page.unroute("**/api/v1/items/*/reservation");
    await screen.reserve("Milk").click();
    await expect(screen.item("Milk")).toHaveCount(0);
    await expect(screen.alert).toHaveCount(0);
  });
});

test.describe("languages and accessibility", () => {
  for (const language of ["es", "en"] as const) {
    test(`T-12 To buy has no accessibility violations (${language})`, async ({
      page,
    }) => {
      const { email } = await buyerOfNewGroup(page, language, ["Milk"]);
      // A second group, where the buyer is a member, so both filters show.
      const secondId = await addMemberGroup(email, "Second group");
      const list = await createList(page, secondId, "Groceries");
      await createItem(page, list.id, { name: "Soap" });
      const screen = toBuy(page, language);
      const { t } = screen;

      await open(page, "/to-buy");
      await expect(screen.heading).toBeVisible();
      await expect(screen.groupFilter).toBeVisible();
      await expect(screen.reserve("Milk")).toBeVisible();
      await expectNoAccessibilityViolations(page);

      await screen.chip("byGroup", "Second group").click();
      await expect(screen.item("Milk")).toHaveCount(0);
      await expectNoAccessibilityViolations(page);

      await screen.chip("byGroup", t.toBuy.all).click();
      await screen.reserve("Milk").click();
      await expect(screen.status).toContainText(
        t.toBuy.reserved.replace("{name}", "Milk"),
      );
      await screen.reserve("Soap").click();
      await expect(screen.empty).toBeVisible();
      await expectNoAccessibilityViolations(page);
    });
  }
});

test.describe("languages and accessibility", () => {
  for (const language of ["es", "en"] as const) {
    test(`T-17 To buy after a failed reservation has no accessibility violations (${language})`, async ({
      page,
    }) => {
      await buyerOfNewGroup(page, language, ["Milk"]);
      await open(page, "/to-buy");
      const screen = toBuy(page, language);
      await page.route("**/api/v1/items/*/reservation", (route) =>
        route.abort(),
      );

      await screen.reserve("Milk").click();

      await expect(screen.alert).toContainText(screen.t.common.couldNotSave);
      await expectNoAccessibilityViolations(page);
    });
  }
});
