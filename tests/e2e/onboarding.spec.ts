import { expect, type Page, test } from "@playwright/test";

import { getCountries } from "libphonenumber-js";

import {
  chooseLanguage,
  collectHydrationErrors,
  expectNoAccessibilityViolations,
  expectRequiredField,
  expectTapArea,
  type Language,
  messages,
  newEmail,
  readMe,
  signInAs,
  signInAsSeedUser,
  signUpOnboarded,
  waitUntilHydrated,
} from "./support";

// One last step (docs/02-UX-DESIGN.md, section 2.3, screen 2; FR-02, FR-03)
// and where users go before and after it.

test.use({ locale: "en-US" });

function form(page: Page, language: Language) {
  const t = messages[language];
  return {
    language: page.getByRole("combobox", { name: t.common.language }),
    country: page.getByRole("combobox", { name: t.phoneField.country }),
    number: page.getByRole("textbox", { name: t.phoneField.number }),
    terms: page.getByRole("checkbox", { name: t.onboarding.acceptsTerms }),
    submit: page.getByRole("button", { name: t.common.continue }),
  };
}

/** Signs in a new user through the Welcome form, in the language on screen. */
async function signUpOnWelcome(page: Page, language: Language) {
  const t = messages[language];
  const email = page.getByLabel(t.devSignIn.email);
  // Typed or pressed before hydration, the form never sends the email.
  await waitUntilHydrated(email);
  await email.fill(newEmail());
  await page.getByRole("button", { name: t.devSignIn.submit }).click();
  await expect(page).toHaveURL("/onboarding");
}

test("AC-98 language prefilled on One last step", async ({ page }) => {
  await page.goto("/");
  await page
    .getByText(messages.es.common.languageNames.es, { exact: true })
    .click();
  await expect(page.getByText(messages.es.welcome.tagline)).toBeVisible();

  await signUpOnWelcome(page, "es");

  // The language field shows the Welcome choice.
  await expect(
    page.getByRole("heading", { name: messages.es.onboarding.title }),
  ).toBeVisible();
  await expect(form(page, "es").language).toHaveValue("es");

  // Changing it switches the screen right away.
  await form(page, "es").language.selectOption("en");
  await expect(
    page.getByRole("heading", { name: messages.en.onboarding.title }),
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");

  const fields = form(page, "en");
  await expect(fields.language).toHaveValue("en");
  await fields.country.selectOption("US");
  await fields.number.fill("202 555 0123");
  await fields.terms.check();
  await fields.submit.click();

  await expect(page).toHaveURL("/lists");
  expect(await readMe(page)).toMatchObject({
    language: "en",
    whatsappNumber: "+12025550123",
    onboarded: true,
  });
});

test("AC-02 the user can't continue without the age and terms box", async ({
  page,
}) => {
  await signInAs(page);
  await page.goto("/onboarding");
  const fields = form(page, "en");
  await waitUntilHydrated(fields.country);
  await fields.country.selectOption("US");
  await fields.number.fill("202 555 0123");

  await fields.submit.click();

  await expect(
    page.getByText(messages.en.onboarding.acceptsTermsRequired),
  ).toBeVisible();
  await expect(fields.terms).toHaveAttribute("aria-invalid", "true");
  await expect(fields.terms).toBeFocused();
  await expect(page).toHaveURL("/onboarding");
  expect((await readMe(page)).onboarded).toBe(false);
});

test("AC-03 an invalid WhatsApp number is indicated and not saved", async ({
  page,
}) => {
  await signInAs(page);
  await page.goto("/onboarding");
  const fields = form(page, "en");
  await waitUntilHydrated(fields.country);
  await fields.country.selectOption("US");
  await fields.number.fill("202 55");
  await fields.terms.check();

  await fields.submit.click();

  await expect(page.getByText(messages.en.phoneField.invalid)).toBeVisible();
  await expect(fields.number).toHaveAttribute("aria-invalid", "true");
  await expect(page).toHaveURL("/onboarding");
  expect(await readMe(page)).toMatchObject({
    whatsappNumber: null,
    onboarded: false,
  });
});

test("T-04 a new user is sent to One last step", async ({ page }) => {
  await signInAs(page);

  for (const path of ["/", "/lists", "/profile"]) {
    await page.goto(path);
    await expect(page).toHaveURL("/onboarding");
  }
});

test("T-04 an onboarded user skips onboarding", async ({ page }) => {
  await signUpOnboarded(page, { language: "en" });

  for (const path of ["/", "/onboarding"]) {
    await page.goto(path);
    await expect(page).toHaveURL("/lists");
  }
});

test("FR-08 a user who is only a buyer lands on To buy", async ({ page }) => {
  await signInAsSeedUser(page, "juan");

  for (const path of ["/", "/onboarding"]) {
    await page.goto(path);
    await expect(page).toHaveURL("/to-buy");
  }
});

test("T-04 a new user lands on their first list", async ({ page }) => {
  await page.goto("/");
  await signUpOnWelcome(page, "en");
  const fields = form(page, "en");
  await fields.country.selectOption("US");
  await fields.number.fill("2025550123");
  await fields.terms.check();

  await fields.submit.click();

  await expect(page).toHaveURL("/lists");
  await expect(
    page.getByRole("heading", { name: messages.en.lists.title }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: messages.en.groups.startingListName }),
  ).toBeVisible();
});

test("T-04 a failed save keeps what the user entered", async ({ page }) => {
  await signInAs(page);
  await page.goto("/onboarding");
  await page.route("**/api/v1/me/onboarding", (route) => route.abort());
  const fields = form(page, "en");
  await waitUntilHydrated(fields.country);
  await fields.country.selectOption("US");
  await fields.number.fill("202 555 0123");
  await fields.terms.check();

  await fields.submit.click();

  await expect(
    page
      .getByRole("alert")
      .filter({ hasText: messages.en.common.couldNotSave }),
  ).toBeVisible();
  await expect(fields.number).toHaveValue("(202) 555-0123");
  await expect(fields.terms).toBeChecked();
  await expect(page).toHaveURL("/onboarding");
});

/** The link under the terms box, named with its "opens in a new tab" text. */
function newTabLink(page: Page, name: string) {
  return page.getByRole("link", {
    name: `${name} (${messages.en.common.opensInNewTab})`,
  });
}

test("AC-106 opening the Terms of Service from One last step keeps the answers", async ({
  page,
}) => {
  await signInAs(page);
  await page.goto("/onboarding");
  const fields = form(page, "en");
  await waitUntilHydrated(fields.country);
  await fields.language.selectOption("en");
  await fields.country.selectOption("US");
  await fields.number.fill("202 555 0123");
  await fields.terms.check();

  const [terms] = await Promise.all([
    page.context().waitForEvent("page"),
    newTabLink(page, messages.en.legal.termsOfService).click(),
  ]);

  await expect(terms).toHaveURL(/\/terms$/);
  await expect(terms.getByRole("heading", { level: 1 })).toHaveText(
    messages.en.legal.termsOfService,
  );
  await expect(page).toHaveURL("/onboarding");
  await expect(fields.language).toHaveValue("en");
  await expect(fields.number).toHaveValue("(202) 555-0123");
  await expect(fields.terms).toBeChecked();
});

test("T-41 One last step links to the Privacy Policy", async ({ page }) => {
  await signInAs(page);
  await page.goto("/onboarding");
  await waitUntilHydrated(form(page, "en").country);

  const [privacy] = await Promise.all([
    page.context().waitForEvent("page"),
    newTabLink(page, messages.en.legal.privacyPolicy).click(),
  ]);

  await expect(privacy).toHaveURL(/\/privacy$/);
  await expect(privacy.getByRole("heading", { level: 1 })).toHaveText(
    messages.en.legal.privacyPolicy,
  );
});

test("T-41 One last step's legal links have a 48 px tap area", async ({
  page,
}) => {
  await signInAs(page);
  await page.goto("/onboarding");
  await waitUntilHydrated(form(page, "en").country);

  await expectTapArea(newTabLink(page, messages.en.legal.termsOfService));
  await expectTapArea(newTabLink(page, messages.en.legal.privacyPolicy));
});

test("T-41 One last step shows the logo", async ({ page }) => {
  await signInAs(page);
  await page.goto("/onboarding");

  const logo = page.locator('[data-slot="logo"]');
  await expect(logo).toHaveCount(1);
  await expect(logo).toBeVisible();
  await expect(logo).toHaveAttribute("aria-hidden", "true");
  const logoBox = await logo.boundingBox();
  const headingBox = await page
    .getByRole("heading", { level: 1 })
    .boundingBox();
  expect(logoBox!.y + logoBox!.height).toBeLessThanOrEqual(headingBox!.y);
  await expect(page.locator("svg.lucide-shopping-bag")).toHaveCount(0);
});

for (const language of ["en", "es"] as const) {
  test(`T-38 the age and terms box is marked required (${language})`, async ({
    page,
  }) => {
    await chooseLanguage(page, language);
    await signInAs(page);
    await page.goto("/onboarding");

    await expectRequiredField(
      form(page, language).terms,
      messages[language].onboarding.acceptsTerms,
    );
  });

  test(`T-04 One last step has no accessibility violations (${language})`, async ({
    page,
  }) => {
    await chooseLanguage(page, language);
    await signInAs(page);
    await page.goto("/onboarding");
    await expect(
      page.getByRole("heading", { name: messages[language].onboarding.title }),
    ).toBeVisible();
    await expectNoAccessibilityViolations(page);

    // Also with every field indicated.
    await form(page, language).submit.click();
    await expect(
      page.getByText(messages[language].onboarding.acceptsTermsRequired),
    ).toBeVisible();
    await expectNoAccessibilityViolations(page);
  });

  test(`T-19 One last step after a failed save has no accessibility violations (${language})`, async ({
    page,
  }) => {
    await chooseLanguage(page, language);
    await signInAs(page);
    await page.goto("/onboarding");
    await page.route("**/api/v1/me/onboarding", (route) => route.abort());
    const fields = form(page, language);
    await fields.country.selectOption("US");
    await fields.number.fill("202 555 0123");
    await fields.terms.check();

    await fields.submit.click();

    await expect(
      page
        .getByRole("alert")
        .filter({ hasText: messages[language].common.couldNotSave }),
    ).toBeVisible();
    await expectNoAccessibilityViolations(page);
  });
}

test("T-36 One last step loads without a hydration error in Spanish and English", async ({
  page,
}) => {
  const hydrationErrors = collectHydrationErrors(page);
  const spain = { es: "España (+34)", en: "Spain (+34)" };

  for (const language of ["es", "en"] as const) {
    await chooseLanguage(page, language);
    await signInAs(page);

    await page.goto("/onboarding");

    const { country } = form(page, language);
    await waitUntilHydrated(country);
    // Every country, after the "choose a country" placeholder, named in the
    // page's language by the browser. The full list is built only once
    // hydration has finished, so React has reported any hydration error by
    // then; the select can be hydrated before the rest of the page is.
    await expect(country.locator("option")).toHaveCount(
      getCountries().length + 1,
    );
    await expect(
      country.getByRole("option", { name: spain[language] }),
    ).toBeAttached();
    expect(hydrationErrors, language).toEqual([]);
  }
});

test.describe("One last step in a Spanish browser", () => {
  // The country selector starts on the browser's region, Spain.
  test.use({ locale: "es-ES" });

  test("T-36 a country chosen on One last step is saved", async ({ page }) => {
    const cases = [
      {
        language: "es",
        country: "MX",
        typed: "5512345678",
        saved: "+525512345678",
      },
      {
        language: "en",
        country: "GB",
        typed: "7400123456",
        saved: "+447400123456",
      },
    ] as const;

    for (const { language, country, typed, saved } of cases) {
      await chooseLanguage(page, language);
      await signInAs(page);
      await page.goto("/onboarding");

      const fields = form(page, language);
      await waitUntilHydrated(fields.country);
      await expect(fields.country.locator("option")).toHaveCount(
        getCountries().length + 1,
      );
      await expect(fields.country).toHaveValue("ES");
      await fields.country.selectOption(country);
      await fields.number.pressSequentially(typed);
      await fields.terms.check();
      await fields.submit.click();

      await expect(page).toHaveURL("/lists");
      expect(await readMe(page), language).toMatchObject({
        whatsappNumber: saved,
        onboarded: true,
      });
    }
  });
});

test.describe("One last step after choosing English in a Spanish browser", () => {
  test.use({ locale: "es-ES" });

  test("AC-99 One last step in English", async ({ page }) => {
    await chooseLanguage(page, "en");
    await signInAs(page);

    await page.goto("/onboarding");

    const t = messages.en;
    const fields = form(page, "en");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(
      page.getByRole("heading", { level: 1, name: t.onboarding.title }),
    ).toBeVisible();
    await expect(
      page.getByRole("group", { name: t.phoneField.label }),
    ).toBeVisible();
    for (const text of [t.onboarding.intro, t.onboarding.whatsappHelp]) {
      await expect(page.getByText(text, { exact: true })).toBeVisible();
    }
    await expect(fields.language).toHaveValue("en");
    await expect(fields.terms).toBeVisible();
    await expect(fields.submit).toBeVisible();
    // Country names and numbers in the English format.
    await expect(
      fields.country.getByRole("option", { name: "Spain (+34)" }),
    ).toBeAttached();
    await fields.country.selectOption("US");
    await fields.number.pressSequentially("2025550123");
    await expect(fields.number).toHaveValue("(202) 555-0123");
  });
});
