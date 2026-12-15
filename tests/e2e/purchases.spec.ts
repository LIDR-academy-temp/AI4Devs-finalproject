import { expect, type Page, test } from "@playwright/test";
import { createTranslator } from "next-intl";

import {
  addMember,
  addMemberGroup,
  createItem,
  createList,
  endMembership,
  expectNoAccessibilityViolations,
  type Language,
  messages,
  myGroup,
  readMe,
  sameOrigin,
  setItemStatus,
  signInAsSeedUser,
  signUpOnboarded,
} from "./support";

// My purchases (docs/02-UX-DESIGN.md, section 2.4; FR-21): the user's
// reserved items, then their purchased items by group, the tab that appears
// for a member who reserves (FR-08), and the screen's states.

function purchases(page: Page, language: Language) {
  const t = messages[language];
  const main = page.getByRole("main");
  return {
    t,
    heading: page.getByRole("heading", { level: 1, name: t.purchases.title }),
    section: (name: string) => main.getByRole("region", { name }),
    reserved: (count: number) =>
      main.getByRole("region", {
        name: t.purchases.reserved.replace("{count}", String(count)),
      }),
    purchased: (group: string, count: number) =>
      main.getByRole("region", {
        name: t.purchases.purchasedInGroup
          .replace("{group}", group)
          .replace("{count}", String(count)),
      }),
    item: (name: string) => main.getByRole("link", { name: new RegExp(name) }),
    empty: main.getByText(t.purchases.empty),
    tab: page
      .getByRole("navigation", { name: t.shell.navigation })
      .getByRole("link", { name: t.tabs.purchases }),
  };
}

/** Opens a screen once its controls can take input (see app-shell.spec.ts). */
async function open(page: Page, path: string) {
  await page.goto(path, { waitUntil: "networkidle" });
}

test.describe("items", () => {
  test("FR-21 a buyer's reserved and purchased items", async ({ page }) => {
    await signInAsSeedUser(page, "juan");
    await open(page, "/purchases");
    const screen = purchases(page, "es");

    await expect(screen.heading).toBeVisible();
    await expect(
      screen.reserved(1).getByRole("link", { name: /Running shoes/ }),
    ).toBeVisible();
    await expect(
      screen
        .purchased("García Group", 1)
        .getByRole("link", { name: /Backpack/ }),
    ).toBeVisible();
    await expect(screen.item("T-shirt")).toHaveCount(0);
    await expect(screen.item("Socks")).toHaveCount(0);
  });

  test("FR-08 a member who reserves an item gets My purchases", async ({
    page,
  }) => {
    await signUpOnboarded(page, { language: "en" });
    const {
      lists: [first],
    } = await myGroup(page);
    const item = await createItem(page, first!.id, { name: "Milk" });
    const screen = purchases(page, "en");
    const { t } = screen;

    await open(page, `/items/${item.id}`);
    await expect(screen.tab).toHaveCount(0);
    await page.getByRole("button", { name: t.item.reserve }).click();

    await expect(screen.tab).toBeVisible();
    await screen.tab.click();
    await expect(screen.heading).toBeVisible();
    await expect(
      screen.reserved(1).getByRole("link", { name: /Milk/ }),
    ).toBeVisible();
  });

  test("T-12 a buyer who hasn't reserved anything", async ({ page }) => {
    await signUpOnboarded(page, { language: "en" });
    const { groupId } = await myGroup(page);
    const email = await signUpOnboarded(page, { language: "en" });
    await addMember(email, groupId, "buyer");

    await open(page, "/purchases");

    await expect(purchases(page, "en").empty).toBeVisible();
  });
});

/** A new member's group with one item; the member stays signed in. */
async function groupWithItem(page: Page, item: string) {
  const email = await signUpOnboarded(page, { language: "en" });
  const {
    groupId,
    lists: [first],
  } = await myGroup(page);
  const groupName: string = (await readMe(page)).memberships[0].groupName;
  const created = await createItem(page, first!.id, { name: item });
  return { email, groupId, groupName, item: created };
}

test.describe("shipping from My purchases", () => {
  const t = createTranslator({ locale: "en", messages: messages.en });
  const shipSelected = (page: Page, count: number) =>
    page.getByRole("button", { name: t("shipping.shipSelected", { count }) });
  const select = (page: Page, name: string) =>
    page.getByRole("checkbox", { name: t("shipping.select", { name }) });
  const sheet = (page: Page) =>
    page.getByRole("dialog", { name: t("shipping.title", { count: 1 }) });

  async function ship(page: Page) {
    await page.getByLabel(t("shipping.shipDate")).fill("2026-10-10");
    await page
      .getByRole("textbox", { name: t("shipping.agency") })
      .fill("Express Cargo");
    await page.getByRole("radio", { name: t("shipping.services.air") }).check();
    await page.getByRole("button", { name: t("item.done") }).click();
    await expect(sheet(page)).toBeHidden();
  }

  test("AC-73 a selection in two groups gives two separate shipments", async ({
    page,
  }) => {
    const first = await groupWithItem(page, "Coffee");
    const second = await groupWithItem(page, "Soap");
    const buyerEmail = await signUpOnboarded(page, { language: "en" });
    for (const { groupId, item } of [first, second]) {
      await addMember(buyerEmail, groupId, "buyer");
      await setItemStatus(item.id, "purchased", buyerEmail);
    }
    const screen = purchases(page, "en");
    await open(page, "/purchases");

    await select(page, "Coffee").check();
    await select(page, "Soap").check();
    const firstSection = screen.purchased(first.groupName, 1);
    const secondSection = screen.purchased(second.groupName, 1);
    await expect(shipSelected(page, 1)).toHaveCount(2);
    await firstSection
      .getByRole("button", { name: t("shipping.shipSelected", { count: 1 }) })
      .click();
    await ship(page);

    // Only the first section's item was shipped.
    await expect(screen.item("Coffee")).toHaveCount(0);
    await expect(
      secondSection.getByRole("link", { name: /Soap/ }),
    ).toBeVisible();
    await expect(
      secondSection.getByRole("button", {
        name: t("shipping.shipSelected", { count: 1 }),
      }),
    ).toBeEnabled();
    await secondSection
      .getByRole("button", { name: t("shipping.shipSelected", { count: 1 }) })
      .click();
    await ship(page);
    await expect(screen.item("Soap")).toHaveCount(0);
  });

  test("FR-29 the button counts the section's selection", async ({ page }) => {
    await signInAsSeedUser(page, "juan");
    const tEs = createTranslator({ locale: "es", messages: messages.es });
    const screen = purchases(page, "es");
    await open(page, "/purchases");
    const section = screen.purchased("García Group", 1);
    const button = (count: number) =>
      section.getByRole("button", {
        name: tEs("shipping.shipSelected", { count }),
      });

    await expect(button(0)).toBeDisabled();
    await section
      .getByRole("checkbox", {
        name: tEs("shipping.select", { name: "Backpack" }),
      })
      .check();
    await expect(button(1)).toBeEnabled();
    await expect(screen.reserved(1).getByRole("checkbox")).toHaveCount(0);
  });

  test("BR-11 the former buyer ships from My purchases", async ({ page }) => {
    const { groupId, item } = await groupWithItem(page, "Vitamins");
    for (const label of ["Grandma's house", "Mom's house"]) {
      const response = await page.request.post(
        `/api/v1/groups/${groupId}/delivery-addresses`,
        {
          data: {
            label,
            receiverName: "Marta Pérez",
            phone: "+5357654321",
            address: "Avenida 5 #12, Miramar",
            country: "CU",
          },
          headers: sameOrigin(),
        },
      );
      expect(response.status()).toBe(201);
    }
    const buyerEmail = await signUpOnboarded(page, { language: "en" });
    await addMember(buyerEmail, groupId, "buyer");
    await setItemStatus(item.id, "purchased", buyerEmail);
    await endMembership(buyerEmail, groupId);
    await open(page, "/purchases");

    await select(page, "Vitamins").check();
    await shipSelected(page, 1).click();
    const shipTo = page.getByRole("combobox", { name: t("shipping.shipTo") });
    await expect(shipTo.locator("option")).toHaveText([
      "Grandma's house",
      "Mom's house",
    ]);
    await shipTo.selectOption({ label: "Mom's house" });
    await ship(page);

    await expect(
      page.getByRole("heading", { name: t("errors.NOT_AVAILABLE") }),
    ).toBeVisible();
  });
});

test.describe("languages and accessibility", () => {
  for (const language of ["es", "en"] as const) {
    test(`T-12 My purchases has no accessibility violations (${language})`, async ({
      page,
    }) => {
      // A member of two groups, with an item reserved in each and one
      // purchased.
      const email = await signUpOnboarded(page, { language });
      const {
        groupId,
        lists: [first],
      } = await myGroup(page);
      const secondId = await addMemberGroup(email, "Second group");
      const second = await createList(page, secondId, "Groceries");
      const milk = await createItem(page, first!.id, { name: "Milk" });
      const soap = await createItem(page, second.id, { name: "Soap" });
      const bread = await createItem(page, first!.id, { name: "Bread" });
      for (const { id } of [milk, soap]) {
        const response = await page.request.post(
          `/api/v1/items/${id}/reservation`,
          { headers: sameOrigin() },
        );
        expect(response.ok()).toBe(true);
      }
      await setItemStatus(bread.id, "purchased", email);
      const screen = purchases(page, language);

      await open(page, "/purchases");
      await expect(screen.reserved(2)).toBeVisible();
      // Reserved items from two groups name their group.
      await expect(screen.reserved(2)).toContainText("Second group");
      await expect(screen.item("Bread")).toBeVisible();
      await expectNoAccessibilityViolations(page);

      // Empty, for a new buyer of the group: a member with nothing reserved
      // has no My purchases (FR-08).
      const buyerEmail = await signUpOnboarded(page, { language });
      await addMember(buyerEmail, groupId, "buyer");
      await open(page, "/purchases");
      await expect(screen.empty).toBeVisible();
      await expectNoAccessibilityViolations(page);
    });

    test(`T-17 My purchases with items selected has no accessibility violations (${language})`, async ({
      page,
    }) => {
      // A member who purchased two items, one of them selected for shipping.
      const email = await signUpOnboarded(page, { language });
      const {
        lists: [first],
      } = await myGroup(page);
      for (const name of ["Milk", "Bread"]) {
        const item = await createItem(page, first!.id, { name });
        await setItemStatus(item.id, "purchased", email);
      }
      const t = createTranslator({
        locale: language,
        messages: messages[language],
      });

      await open(page, "/purchases");
      await page
        .getByRole("checkbox", { name: t("shipping.select", { name: "Milk" }) })
        .check();
      await expect(
        page.getByRole("button", {
          name: t("shipping.shipSelected", { count: 1 }),
        }),
      ).toBeEnabled();
      await expectNoAccessibilityViolations(page);
    });
  }
});
