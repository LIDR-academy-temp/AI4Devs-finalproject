import { expect, type Page, test } from "@playwright/test";
import { createTranslator } from "next-intl";

import {
  addMember,
  createItem,
  expectNoAccessibilityViolations,
  expectNoAccessibilityViolationsAfterRefresh,
  type Language,
  messages,
  myGroup,
  readMe,
  sameOrigin,
  setItemStatus,
  signInAs,
  signInAsSeedUser,
  signUpOnboarded,
} from "./support";

// Mark as shipped (docs/02-UX-DESIGN.md, section 2.4; FR-28, FR-29): the
// sheet from the item page and from My purchases, Ship to with Copy, the
// no-address message, the fields' validation, and a refused shipment. Each
// scenario makes its own member, buyer, group, and items, so the seed stays
// as it is.

function translate(language: Language) {
  return createTranslator({ locale: language, messages: messages[language] });
}

function shipping(page: Page, language: Language) {
  const t = translate(language);
  const sheet = (count: number) =>
    page.getByRole("dialog", { name: t("shipping.title", { count }) });
  return {
    t,
    sheet,
    shipIt: page.getByRole("button", { name: t("shipping.shipIt") }),
    shipSelected: (count: number) =>
      page.getByRole("button", {
        name: t("shipping.shipSelected", { count }),
      }),
    select: (name: string) =>
      page.getByRole("checkbox", { name: t("shipping.select", { name }) }),
    shipTo: page.getByRole("combobox", { name: t("shipping.shipTo") }),
    shipDate: page.getByLabel(t("shipping.shipDate")),
    agency: page.getByRole("textbox", { name: t("shipping.agency") }),
    service: (service: "maritime" | "air") =>
      page.getByRole("radio", { name: t(`shipping.services.${service}`) }),
    done: page.getByRole("button", { name: t("item.done") }),
    close: page.getByRole("button", { name: t("common.close") }),
    block: page.getByRole("region", { name: t("status.shipped") }),
  };
}

/** Opens a screen once its controls can take input (see app-shell.spec.ts). */
async function open(page: Page, path: string) {
  await page.goto(path, { waitUntil: "networkidle" });
}

const ADDRESSES = {
  "Grandma's house": {
    receiverName: "Carmen Pérez",
    phone: "+5351234567",
    address: "Calle 23 #456, Vedado",
    country: "CU",
  },
  "Mom's house": {
    receiverName: "Marta Pérez",
    phone: "+5357654321",
    address: "Avenida 5 #12, Miramar",
    country: "CU",
  },
} as const;

type Place = keyof typeof ADDRESSES;

/**
 * A member's new group with these addresses, the first one the default, and
 * these items, purchased by a new buyer, who is signed in at the end.
 */
async function buyerWithPurchases(
  page: Page,
  {
    language,
    items,
    addresses = [],
  }: { language: Language; items: string[]; addresses?: Place[] },
) {
  const memberEmail = await signUpOnboarded(page, { language });
  const { groupId, lists } = await myGroup(page);
  const groupName: string = (await readMe(page)).memberships[0].groupName;
  for (const label of addresses) {
    const response = await page.request.post(
      `/api/v1/groups/${groupId}/delivery-addresses`,
      { data: { label, ...ADDRESSES[label] }, headers: sameOrigin() },
    );
    expect(response.status()).toBe(201);
  }
  const created = [];
  for (const name of items) {
    created.push(await createItem(page, lists[0]!.id, { name }));
  }
  const buyerEmail = await signUpOnboarded(page, { language });
  await addMember(buyerEmail, groupId, "buyer");
  for (const { id } of created) {
    await setItemStatus(id, "purchased", buyerEmail);
  }
  return { memberEmail, buyerEmail, groupId, groupName, items: created };
}

/** Fills in the sheet: the date, the agency, and the service. */
async function fillIn(
  screen: ReturnType<typeof shipping>,
  {
    date = "2026-10-10",
    agency = "Express Cargo",
    service = "maritime" as "maritime" | "air",
  } = {},
) {
  await screen.shipDate.fill(date);
  await screen.agency.fill(agency);
  await screen.service(service).check();
}

/** Today on this device, as the date field shows it. */
function deviceToday(offsetDays = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

test.describe("shipping", () => {
  test("AC-69 the buyer ships one item from its page", async ({ page }) => {
    const { items } = await buyerWithPurchases(page, {
      language: "en",
      items: ["Coffee"],
      addresses: ["Grandma's house"],
    });
    const screen = shipping(page, "en");
    await open(page, `/items/${items[0]!.id}`);

    await screen.shipIt.click();
    await expect(screen.sheet(1)).toBeVisible();
    await expect(screen.close).toBeFocused();
    await fillIn(screen);
    await screen.done.click();

    await expect(screen.sheet(1)).toBeHidden();
    await expect(screen.block).toContainText("October 10, 2026 · Maritime");
    await expect(screen.block).toContainText("Express Cargo");
    await expect(screen.block).toContainText("To: Grandma's house");
    await expect(screen.shipIt).toHaveCount(0);
  });

  test("AC-72 the buyer ships three items in one step", async ({ page }) => {
    const names = ["Coffee", "Soap", "Hair dye"];
    const { items } = await buyerWithPurchases(page, {
      language: "en",
      items: names,
      addresses: ["Grandma's house"],
    });
    const screen = shipping(page, "en");
    await open(page, "/purchases");

    for (const name of names) await screen.select(name).check();
    await screen.shipSelected(3).click();
    await fillIn(screen, { service: "air" });
    await screen.done.click();

    await expect(screen.sheet(3)).toBeHidden();
    await expect(
      page.getByRole("main").getByText(screen.t("purchases.empty")),
    ).toBeVisible();
    for (const [index, item] of items.entries()) {
      await open(page, `/items/${item.id}`);
      await expect(screen.block).toContainText("October 10, 2026 · Air");
      await expect(screen.block).toContainText("Express Cargo");
      await screen.block
        .getByText(screen.t("shipping.sameShipment", { count: 2 }))
        .click();
      for (const [other, name] of names.entries()) {
        await expect(
          screen.block.getByRole("link", { name, exact: true }),
        ).toHaveCount(other === index ? 0 : 1);
      }
    }
  });

  test("AC-74 the buyer chooses another address", async ({ page }) => {
    const { items } = await buyerWithPurchases(page, {
      language: "en",
      items: ["Coffee", "Soap"],
      addresses: ["Grandma's house", "Mom's house"],
    });
    const screen = shipping(page, "en");
    await open(page, "/purchases");

    await screen.select("Coffee").check();
    await screen.select("Soap").check();
    await screen.shipSelected(2).click();
    await expect(screen.shipTo.locator("option:checked")).toHaveText(
      "Grandma's house",
    );
    await screen.shipTo.selectOption({ label: "Mom's house" });
    await expect(screen.sheet(2)).toContainText("Marta Pérez");
    await fillIn(screen);
    await screen.done.click();

    await expect(screen.sheet(2)).toBeHidden();
    // The refresh after the shipment ends before the next screen opens.
    await expect(
      page.getByRole("main").getByText(screen.t("purchases.empty")),
    ).toBeVisible();
    for (const item of items) {
      await open(page, `/items/${item.id}`);
      await expect(screen.block).toContainText("To: Mom's house");
    }
  });

  test("FR-28 Copy puts the address on the clipboard", async ({
    page,
    context,
    browserName,
  }) => {
    test.skip(
      browserName === "webkit",
      "WebKit doesn't let tests read the clipboard.",
    );
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const { items } = await buyerWithPurchases(page, {
      language: "en",
      items: ["Coffee"],
      addresses: ["Grandma's house"],
    });
    const screen = shipping(page, "en");
    await open(page, `/items/${items[0]!.id}`);
    await screen.shipIt.click();

    await screen.sheet(1).getByRole("button", { name: "Copy" }).click();

    await expect(
      screen.sheet(1).getByRole("button", { name: "Copied" }),
    ).toBeVisible();
    const { receiverName, phone, address } = ADDRESSES["Grandma's house"];
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      `${receiverName}\n${phone}\n${address}`,
    );
  });

  test("AC-76 no address, and the items can still be shipped", async ({
    page,
  }) => {
    const { items, groupName } = await buyerWithPurchases(page, {
      language: "en",
      items: ["Coffee"],
    });
    const screen = shipping(page, "en");
    await open(page, `/items/${items[0]!.id}`);
    await screen.shipIt.click();

    await expect(screen.sheet(1)).toContainText(screen.t("shipping.noAddress"));
    await expect(screen.shipTo).toHaveCount(0);
    const whatsapp = screen.sheet(1).getByRole("link", {
      name: new RegExp(screen.t("shipping.messageOnWhatsApp")),
    });
    const href = new URL((await whatsapp.getAttribute("href"))!);
    expect(href.origin + href.pathname).toBe("https://wa.me/12025550123");
    expect(href.searchParams.get("text")).toContain(groupName);
    await fillIn(screen);
    await screen.done.click();

    await expect(screen.sheet(1)).toBeHidden();
    await expect(screen.block).toContainText("Express Cargo");
    await expect(screen.block).not.toContainText("To:");
  });

  test("AC-70 Done without a service", async ({ page }) => {
    const { items } = await buyerWithPurchases(page, {
      language: "en",
      items: ["Coffee"],
    });
    const screen = shipping(page, "en");
    await open(page, `/items/${items[0]!.id}`);
    await screen.shipIt.click();

    await screen.agency.fill("Express Cargo");
    await screen.done.click();

    await expect(screen.service("maritime")).toBeFocused();
    await expect(screen.sheet(1)).toContainText(
      screen.t("shipping.serviceRequired"),
    );
    await screen.service("air").check();
    await expect(screen.sheet(1)).not.toContainText(
      screen.t("shipping.serviceRequired"),
    );
    await screen.close.click();
    await expect(screen.shipIt).toBeVisible();
  });

  test("AC-71 Done with a date later than today", async ({ page }) => {
    const { items } = await buyerWithPurchases(page, {
      language: "en",
      items: ["Coffee"],
    });
    const screen = shipping(page, "en");
    await open(page, `/items/${items[0]!.id}`);
    await screen.shipIt.click();

    await fillIn(screen, { date: deviceToday(1) });
    await screen.done.click();

    await expect(screen.shipDate).toBeFocused();
    await expect(screen.sheet(1)).toContainText(
      screen.t("shipping.shipDateLater"),
    );
    await screen.close.click();
    await expect(screen.shipIt).toBeVisible();
  });

  test("FR-29 the form starts with today and the last agency and service", async ({
    page,
  }) => {
    await signInAsSeedUser(page, "juan");
    const screen = shipping(page, "es");
    await open(page, "/purchases");

    await screen.select("Backpack").check();
    await screen.shipSelected(1).click();

    await expect(screen.shipDate).toHaveValue(deviceToday());
    await expect(screen.agency).toHaveValue("Example Cargo");
    await expect(screen.service("maritime")).toBeChecked();
    // Juan's item stays as it is.
    await screen.close.click();
  });

  test("FR-29 a refused item leaves the sheet, and the rest can be shipped", async ({
    page,
  }) => {
    const { items, buyerEmail } = await buyerWithPurchases(page, {
      language: "en",
      items: ["Coffee", "Soap"],
    });
    const screen = shipping(page, "en");
    await open(page, "/purchases");
    await screen.select("Coffee").check();
    await screen.select("Soap").check();
    await screen.shipSelected(2).click();
    await fillIn(screen);
    // Meanwhile the purchase of Soap was undone.
    await setItemStatus(items[1]!.id, "reserved", buyerEmail);

    await screen.done.click();

    await expect(screen.sheet(1).getByRole("alert")).toHaveText(
      screen.t("errors.ITEM_CHANGED"),
    );
    await expect(screen.agency).toHaveValue("Express Cargo");
    await screen.done.click();
    await expect(screen.sheet(1)).toBeHidden();
    const main = page.getByRole("main");
    await expect(main.getByRole("link", { name: /Coffee/ })).toHaveCount(0);
    await expect(
      main
        .getByRole("region", {
          name: screen.t("purchases.reserved", { count: "1" }),
        })
        .getByRole("link", { name: /Soap/ }),
    ).toBeVisible();
  });

  test("FR-29 a deleted address is no longer offered", async ({
    page,
    browser,
  }) => {
    const { items, memberEmail, groupId } = await buyerWithPurchases(page, {
      language: "en",
      items: ["Coffee"],
      addresses: ["Grandma's house", "Mom's house"],
    });
    const screen = shipping(page, "en");
    await open(page, `/items/${items[0]!.id}`);
    await screen.shipIt.click();
    await fillIn(screen);
    // Meanwhile a member makes Mom's house the default and deletes
    // Grandma's house, the one chosen.
    const memberContext = await browser.newContext();
    const member = await memberContext.newPage();
    await signInAs(member, memberEmail);
    const listed = await member.request.get(
      `/api/v1/groups/${groupId}/delivery-addresses`,
    );
    const { deliveryAddresses } = (await listed.json()) as {
      deliveryAddresses: { id: string; label: string }[];
    };
    const idOf = (label: string) =>
      deliveryAddresses.find((address) => address.label === label)!.id;
    const origin = new URL(page.url()).origin;
    expect(
      (
        await member.request.patch(
          `/api/v1/delivery-addresses/${idOf("Mom's house")}`,
          { data: { isDefault: true }, headers: { origin } },
        )
      ).ok(),
    ).toBe(true);
    expect(
      (
        await member.request.delete(
          `/api/v1/delivery-addresses/${idOf("Grandma's house")}`,
          { headers: { origin } },
        )
      ).ok(),
    ).toBe(true);
    await memberContext.close();

    await screen.done.click();

    await expect(screen.sheet(1)).toContainText(
      screen.t("shipping.addressUnavailable"),
    );
    await expect(screen.shipTo.locator("option")).toHaveText(["Mom's house"]);
    await expect(screen.agency).toHaveValue("Express Cargo");
    await screen.done.click();
    await expect(screen.sheet(1)).toBeHidden();
    await expect(screen.block).toContainText("To: Mom's house");
  });

  test("FR-29 a refused shipment refreshes the screen", async ({ page }) => {
    const { items, buyerEmail } = await buyerWithPurchases(page, {
      language: "en",
      items: ["Coffee"],
    });
    const screen = shipping(page, "en");
    await open(page, `/items/${items[0]!.id}`);
    await screen.shipIt.click();
    await fillIn(screen);
    // Meanwhile the purchase was undone.
    await setItemStatus(items[0]!.id, "reserved", buyerEmail);

    await screen.done.click();

    await expect(screen.sheet(1).getByRole("alert")).toHaveText(
      screen.t("errors.ITEM_CHANGED"),
    );
    await expect(screen.agency).toHaveValue("Express Cargo");
    await screen.close.click();
    await expect(
      page.getByRole("button", { name: screen.t("item.purchase") }),
    ).toBeVisible();
  });
});

test.describe("languages and accessibility", () => {
  for (const language of ["es", "en"] as const) {
    test(`T-16 the sheet has no accessibility violations (${language})`, async ({
      page,
    }) => {
      const t = translate(language);
      const { items } = await buyerWithPurchases(page, {
        language,
        items: ["Coffee"],
        addresses: ["Grandma's house"],
      });
      const screen = shipping(page, language);
      await open(page, `/items/${items[0]!.id}`);
      await screen.shipIt.click();
      await expect(screen.sheet(1)).toBeVisible();
      await expect(screen.sheet(1)).toContainText(t("shipping.shipTo"));
      await expectNoAccessibilityViolations(page);

      // With no address, and two members to choose from.
      const second = await buyerWithPurchases(page, {
        language,
        items: ["Soap"],
      });
      const otherMember = await signUpOnboarded(page, { language });
      await addMember(otherMember, second.groupId, "member");
      await signInAs(page, second.buyerEmail);
      await open(page, `/items/${second.items[0]!.id}`);
      await screen.shipIt.click();
      await screen
        .sheet(1)
        .getByRole("button", { name: t("shipping.messageOnWhatsApp") })
        .click();
      await expect(
        screen
          .sheet(1)
          .getByRole("heading", { name: t("shipping.chooseContact") }),
      ).toBeVisible();
      await expect(screen.sheet(1).getByRole("listitem")).toHaveCount(2);
      await expect(screen.sheet(1)).toContainText(t("shipping.noAddress"));
      await expectNoAccessibilityViolations(page);
    });

    test(`T-17 the sheet's field errors have no accessibility violations (${language})`, async ({
      page,
    }) => {
      const t = translate(language);
      const { items } = await buyerWithPurchases(page, {
        language,
        items: ["Coffee"],
      });
      const screen = shipping(page, language);
      await open(page, `/items/${items[0]!.id}`);
      await screen.shipIt.click();

      // No service and a date later than today (AC-70, AC-71).
      await screen.shipDate.fill(deviceToday(1));
      await screen.agency.fill("Express Cargo");
      await screen.done.click();

      await expect(screen.sheet(1)).toContainText(t("shipping.shipDateLater"));
      await expect(screen.sheet(1)).toContainText(
        t("shipping.serviceRequired"),
      );
      await expectNoAccessibilityViolations(page);
    });

    test(`T-17 the sheet after a refused shipment has no accessibility violations (${language})`, async ({
      page,
    }) => {
      const t = translate(language);
      const { items, buyerEmail } = await buyerWithPurchases(page, {
        language,
        items: ["Coffee"],
      });
      const screen = shipping(page, language);
      await open(page, `/items/${items[0]!.id}`);
      await screen.shipIt.click();
      await fillIn(screen);
      // Meanwhile the purchase was undone.
      await setItemStatus(items[0]!.id, "reserved", buyerEmail);

      await screen.done.click();

      await expect(screen.sheet(1).getByRole("alert")).toHaveText(
        t("errors.ITEM_CHANGED"),
      );
      await expectNoAccessibilityViolationsAfterRefresh(page);
    });
  }
});
