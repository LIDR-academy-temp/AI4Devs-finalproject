import { expect, type Page, test } from "@playwright/test";

import {
  addMember,
  addMemberGroup,
  createItem,
  createList,
  expectNoAccessibilityViolations,
  type Language,
  messages,
  myGroup,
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
  }
});
