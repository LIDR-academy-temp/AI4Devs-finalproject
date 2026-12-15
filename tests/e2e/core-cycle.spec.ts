import { expect, type Page, test } from "@playwright/test";
import { createFormatter, createTranslator } from "next-intl";

import { calendarDate, formats } from "../../src/i18n/formats";

import {
  type Language,
  messages,
  newEmail,
  readMe,
  waitUntilHydrated,
} from "./support";

// Milestone 1's core cycle end to end (docs/01-PRD.md, section 8.1): flows A,
// B, C, E, and F (docs/02-UX-DESIGN.md, section 1) through the screens only,
// with no data set up through the API. A new member and a new buyer each use
// their own browser session, side by side, so the member sees each status
// change. Playwright runs it in Chromium and in WebKit
// (docs/07-SECURITY-AND-TESTING.md, section 2.1).

const ITEM = "Coffee";
const PLACE = "Grandma's house";
const AGENCY = "Express Cargo";

function translate(language: Language) {
  return createTranslator({ locale: language, messages: messages[language] });
}

/** A calendar date as the shipping block shows it (src/i18n/formats.ts). */
function longDate(language: Language, date: string): string {
  return createFormatter({ locale: language, formats }).dateTime(
    calendarDate(date),
    "long",
  );
}

function tab(page: Page, language: Language, name: keyof Messages["tabs"]) {
  const t = messages[language];
  return page
    .getByRole("navigation", { name: t.shell.navigation })
    .getByRole("link", { name: t.tabs[name] });
}

type Messages = (typeof messages)["en"];

/** Chooses the language on Welcome or the Invitation screen, which share the selector. */
async function chooseLanguageOnScreen(page: Page, language: Language) {
  const t = messages[language];
  const choice = page.getByRole("radio", {
    name: t.common.languageNames[language],
  });
  await waitUntilHydrated(choice);
  await page
    .getByText(t.common.languageNames[language], { exact: true })
    .click();
  await expect(choice).toBeChecked();
}

/** Signs in a new person with the development sign-in on the screen. */
async function signIn(page: Page, language: Language) {
  const t = messages[language];
  const email = page.getByLabel(t.devSignIn.email);
  await waitUntilHydrated(email);
  await email.fill(newEmail());
  await page.getByRole("button", { name: t.devSignIn.submit }).click();
}

/** Completes One last step: the language from Welcome, a number, and the box. */
async function completeOneLastStep(page: Page, language: Language) {
  const t = messages[language];
  await expect(
    page.getByRole("heading", { name: t.onboarding.title }),
  ).toBeVisible();
  await expect(
    page.getByRole("combobox", { name: t.common.language }),
  ).toHaveValue(language);
  const country = page.getByRole("combobox", { name: t.phoneField.country });
  await waitUntilHydrated(country);
  await country.selectOption("US");
  await page
    .getByRole("textbox", { name: t.phoneField.number })
    .fill("202 555 0123");
  await page.getByRole("checkbox", { name: t.onboarding.acceptsTerms }).check();
  await page.getByRole("button", { name: t.common.continue }).click();
}

/** The member's view of the item on Lists, after Refresh. */
async function refreshedCard(page: Page, language: Language) {
  const t = messages[language];
  await page.getByRole("button", { name: t.shell.refresh }).click();
  return page
    .getByRole("main")
    .getByRole("listitem")
    .filter({
      has: page.getByRole("link", { name: new RegExp(ITEM) }),
    });
}

for (const language of ["es", "en"] as const) {
  test(`T-17 the core cycle works end to end (${language})`, async ({
    page,
    browser,
  }) => {
    // Two people sign up and go through every screen of the cycle.
    test.setTimeout(180_000);
    const t = messages[language];
    const tr = translate(language);
    const member = page;
    const buyerContext = await browser.newContext();
    const buyer = await buyerContext.newPage();
    // The second session gets the project's phone, like the first.
    expect(buyer.viewportSize()).toEqual(member.viewportSize());
    let itemPath = "";
    let invitationPath = "";
    let buyerName = "";
    let shipDate = "";

    await test.step("A: a new member signs up and lands on Lists", async () => {
      await member.goto("/");
      await chooseLanguageOnScreen(member, language);
      await expect(member.getByText(t.welcome.tagline)).toBeVisible();
      await signIn(member, language);
      await expect(member).toHaveURL("/onboarding");
      await completeOneLastStep(member, language);
      await expect(member).toHaveURL("/lists");
      await expect(member.locator("html")).toHaveAttribute("lang", language);
      // The group's first list (FR-05).
      await expect(
        member.getByRole("heading", { name: t.groups.startingListName }),
      ).toBeVisible();
    });

    await test.step("B: the member adds an item with the quick field", async () => {
      const quickField = member.getByLabel(t.lists.quickAdd);
      await waitUntilHydrated(quickField);
      await quickField.fill(ITEM);
      await quickField.press("Enter");
      const link = member
        .getByRole("main")
        .getByRole("link", { name: new RegExp(ITEM) });
      await expect(link).toContainText(t.status.pending);
      itemPath = new URL((await link.getAttribute("href"))!, member.url())
        .pathname;
      expect(itemPath).toMatch(/^\/items\/[0-9a-f-]+$/);
    });

    await test.step("Group: the member adds a delivery address", async () => {
      await tab(member, language, "group").click();
      await expect(member).toHaveURL("/group");
      const section = member
        .getByRole("main")
        .locator("section")
        .filter({
          has: member.getByRole("heading", { name: t.group.deliveryAddresses }),
        });
      await section
        .getByRole("button", { name: t.group.addAddressButton })
        .first()
        .click();
      const sheet = member.getByRole("dialog");
      const country = sheet
        .getByRole("combobox", { name: t.group.country, exact: true })
        .last();
      await waitUntilHydrated(country);
      await sheet.getByRole("textbox", { name: t.group.placeName }).fill(PLACE);
      await sheet
        .getByRole("textbox", { name: t.group.receiverName })
        .fill("Carmen García");
      await country.selectOption("CU");
      await sheet
        .getByRole("group", { name: t.group.phone })
        .getByRole("textbox")
        .fill("5 123 4567");
      await sheet
        .getByRole("textbox", { name: t.group.address, exact: true })
        .fill("Calle Central #456");
      await sheet.getByRole("button", { name: t.common.save }).click();
      await expect(sheet).toHaveCount(0);
      await expect(
        section.getByRole("listitem", { name: PLACE }),
      ).toContainText(t.group.default);
    });

    await test.step("C: the member invites a buyer and creates the link", async () => {
      await member
        .getByRole("button", { name: t.group.inviteBuyer })
        .first()
        .click();
      await member.getByLabel(t.group.inviteeName).fill("Carlos");
      await member.getByRole("button", { name: t.group.createLink }).click();
      // Read from the screen: WebKit tests can't read the clipboard.
      const link = member.getByRole("textbox", {
        name: t.group.invitationLink,
      });
      await expect(link).toHaveValue(/\/invitations\//);
      invitationPath = new URL(await link.inputValue()).pathname;
      await member.getByRole("button", { name: t.common.close }).click();
      await expect(member.getByRole("dialog")).toHaveCount(0);
    });

    await test.step("C: a new buyer signs up through the link and accepts", async () => {
      await buyer.goto(invitationPath);
      await chooseLanguageOnScreen(buyer, language);
      await signIn(buyer, language);
      await expect(buyer).toHaveURL(/\/onboarding\?invitation=/);
      await completeOneLastStep(buyer, language);
      await expect(buyer).toHaveURL(invitationPath);
      await buyer.getByRole("button", { name: t.invitation.accept }).click();
      await expect(buyer).toHaveURL("/to-buy");
      await expect(buyer.locator("html")).toHaveAttribute("lang", language);
      buyerName = (await readMe(buyer)).name;
      expect(buyerName).toBeTruthy();
      await expect(
        buyer.getByRole("heading", { level: 1, name: t.toBuy.title }),
      ).toBeVisible();
    });

    await test.step("E: the buyer reserves the item, and the member sees it", async () => {
      const reserve = buyer
        .getByRole("main")
        .getByRole("button", { name: `${t.item.reserve} ${ITEM}` });
      await waitUntilHydrated(reserve);
      await reserve.click();
      await expect(buyer.getByRole("main").getByRole("status")).toContainText(
        ITEM,
      );

      await tab(member, language, "lists").click();
      await expect(member).toHaveURL("/lists");
      await expect(await refreshedCard(member, language)).toContainText(
        t.item.reservedBy.replace("{name}", buyerName),
      );
    });

    await test.step("E: the buyer marks it as purchased, and the member sees it", async () => {
      await tab(buyer, language, "purchases").click();
      await expect(buyer).toHaveURL("/purchases");
      await buyer
        .getByRole("main")
        .getByRole("link", { name: new RegExp(ITEM) })
        .click();
      await expect(buyer).toHaveURL(itemPath);
      await buyer.getByRole("button", { name: t.item.purchase }).click();
      const sheet = buyer.getByRole("dialog", { name: t.item.purchaseTitle });
      await sheet.getByLabel(t.item.purchaseNote).fill("Ground, 250 g");
      await sheet.getByRole("button", { name: t.item.done }).click();
      await expect(buyer.getByRole("article")).toContainText(
        t.item.purchasedByYou,
      );

      await expect(await refreshedCard(member, language)).toContainText(
        t.item.purchasedBy.replace("{name}", buyerName),
      );
    });

    await test.step("F: the buyer ships it to the default address", async () => {
      await tab(buyer, language, "purchases").click();
      await expect(buyer).toHaveURL("/purchases");
      await buyer
        .getByRole("checkbox", { name: tr("shipping.select", { name: ITEM }) })
        .check();
      await buyer
        .getByRole("button", {
          name: tr("shipping.shipSelected", { count: 1 }),
        })
        .click();
      const sheet = buyer.getByRole("dialog", {
        name: tr("shipping.title", { count: 1 }),
      });
      await expect(sheet).toBeVisible();
      await expect(
        sheet
          .getByRole("combobox", { name: tr("shipping.shipTo") })
          .locator("option:checked"),
      ).toHaveText(new RegExp(PLACE));
      // The ship date starts as today, and is shown on the item later.
      const date = sheet.getByLabel(tr("shipping.shipDate"));
      await expect(date).toHaveValue(/^\d{4}-\d{2}-\d{2}$/);
      shipDate = await date.inputValue();
      await sheet
        .getByRole("textbox", { name: tr("shipping.agency") })
        .fill(AGENCY);
      await sheet
        .getByRole("radio", { name: tr("shipping.services.air") })
        .check();
      await sheet.getByRole("button", { name: tr("item.done") }).click();
      await expect(sheet).toBeHidden();
      await expect(
        buyer.getByRole("main").getByText(tr("purchases.empty")),
      ).toBeVisible();
    });

    await test.step("F: the buyer and the member see the shipping details", async () => {
      // The buyer has no screen that lists shipped items, so they open the
      // item's address; the member finds it in Lists' Shipped section.
      await buyer.goto(itemPath);
      await refreshedCard(member, language);
      // The Shipped section appears once the refresh has arrived.
      const shipped = member
        .getByRole("button", {
          name: t.lists.shipped.replace("{count}", "1"),
        })
        .and(member.locator("[aria-expanded]"));
      await expect(shipped).toBeVisible();
      await shipped.click();
      await member
        .getByRole("main")
        .getByRole("link", { name: new RegExp(ITEM) })
        .click();
      await expect(member).toHaveURL(itemPath);
      await expect(buyer.locator("html")).toHaveAttribute("lang", language);

      for (const person of [buyer, member]) {
        const block = person.getByRole("region", {
          name: tr("status.shipped"),
        });
        await expect(block).toContainText(longDate(language, shipDate));
        await expect(block).toContainText(tr("shipping.services.air"));
        await expect(block).toContainText(AGENCY);
        await expect(block).toContainText(tr("shipping.to", { place: PLACE }));
      }
    });

    await buyerContext.close();
  });
}
