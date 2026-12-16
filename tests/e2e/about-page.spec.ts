import { expect, type Page, test } from "@playwright/test";

import { TEST_SUPPORT_EMAIL } from "../support/support-email";
import { chooseLanguage, type Language, messages } from "./support";

// The About page (FR-41; docs/02-UX-DESIGN.md, section 2.3, screen 15): what
// the app is, for anyone, and the home page given to Google.

/** Checks that the page shows the whole About page in one language. */
async function expectAboutPage(page: Page, language: Language) {
  const t = messages[language].about;
  await expect(page).toHaveURL("/about");
  await expect(page.locator("html")).toHaveAttribute("lang", language);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(t.title);
  await expect(page.getByText(t.lead, { exact: true })).toBeVisible();

  await expect(page.getByRole("heading", { name: t.howItWorks })).toBeVisible();
  const steps = page.getByRole("listitem");
  await expect(steps).toHaveCount(4);
  for (const [index, step] of (
    ["request", "reserve", "purchase", "ship"] as const
  ).entries()) {
    await expect(steps.nth(index)).toContainText(t[`${step}Title`]);
    await expect(steps.nth(index)).toContainText(t[step]);
  }

  for (const heading of [t.notAStoreTitle, t.googleTitle, t.whoCanUseTitle]) {
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
  }
  await expect(page.getByText(t.notAStore, { exact: true })).toBeVisible();
  await expect(page.getByText(t.whoCanUse, { exact: true })).toBeVisible();

  // The Google section links the Privacy Policy inline.
  const google = page.getByRole("region", { name: t.googleTitle });
  await expect(
    google.getByRole("link", { name: messages[language].legal.privacyPolicy }),
  ).toHaveAttribute("href", "/privacy");

  const footer = page.getByRole("contentinfo");
  await expect(
    footer.getByRole("link", { name: messages[language].legal.privacyPolicy }),
  ).toHaveAttribute("href", "/privacy");
  await expect(
    footer.getByRole("link", { name: messages[language].legal.termsOfService }),
  ).toHaveAttribute("href", "/terms");
  await expect(
    footer.getByRole("link", { name: TEST_SUPPORT_EMAIL }),
  ).toHaveAttribute("href", `mailto:${TEST_SUPPORT_EMAIL}`);
}

test.describe("The About page in a browser that prefers English", () => {
  test.use({ locale: "en-US" });

  test("AC-107 a person who isn't signed in reads what ComproParaTi is", async ({
    page,
  }) => {
    await page.goto("/about");
    await expectAboutPage(page, "en");
    await expect(
      page.getByRole("radio", { name: messages.en.common.languageNames.en }),
    ).toBeChecked();

    await page
      .getByRole("link", { name: messages.en.about.getStarted })
      .click();

    await expect(page).toHaveURL("/");
    await expect(page.getByText(messages.en.welcome.tagline)).toBeVisible();
  });
});

test.describe("The About page after choosing English in a Spanish browser", () => {
  test.use({ locale: "es-ES" });

  test("AC-99 the About page in English", async ({ page }) => {
    await chooseLanguage(page, "en");
    await page.goto("/about");
    await expectAboutPage(page, "en");
  });
});

test.describe("The About page in a browser that prefers Spanish", () => {
  test.use({ locale: "es-ES" });

  test("T-41 the About page links to the legal pages", async ({ page }) => {
    const t = messages.es.legal;
    await page.goto("/about");
    await expectAboutPage(page, "es");
    const footer = page.getByRole("contentinfo");

    await footer.getByRole("link", { name: t.privacyPolicy }).click();
    await expect(page).toHaveURL("/privacy");
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      t.privacyPolicy,
    );

    await page.goBack();
    await footer.getByRole("link", { name: t.termsOfService }).click();
    await expect(page).toHaveURL("/terms");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      t.termsOfService,
    );
  });
});
