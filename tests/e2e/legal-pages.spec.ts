import { expect, type Page, test } from "@playwright/test";

import {
  PRIVACY_EFFECTIVE_DATE,
  TERMS_EFFECTIVE_DATE,
} from "../../src/shared/legal";
import { TEST_SUPPORT_EMAIL } from "../support/support-email";
import {
  chooseLanguage,
  expectNoAccessibilityViolations,
  type Language,
  messages,
  signInAs,
  signUpOnboarded,
} from "./support";

// The Privacy Policy and the Terms of Service (FR-40; docs/02-UX-DESIGN.md,
// section 2.3, screens 13 and 14), the About page where it shares their
// rules (FR-41, screen 15; its own tests are in about-page.spec.ts), and the
// icons every page declares.

const pages = {
  privacy: {
    path: "/privacy",
    title: "privacyPolicy",
    date: PRIVACY_EFFECTIVE_DATE,
  },
  terms: {
    path: "/terms",
    title: "termsOfService",
    date: TERMS_EFFECTIVE_DATE,
  },
} as const;
type Document = keyof typeof pages;

/** "Effective December 15, 2026", as the page words its date (`long` format). */
function effective(document: Document, language: Language) {
  const [year, month, day] = pages[document].date.split("-").map(Number);
  const date = new Intl.DateTimeFormat(language, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year!, month! - 1, day!)));
  return messages[language].legal.effective.replace("{date}", date);
}

/** Checks that the About page is shown, in one language, with no selector. */
async function expectAboutForUser(page: Page, language: Language) {
  await page.goto("/about");
  await expect(page).toHaveURL("/about");
  await expect(page.locator("html")).toHaveAttribute("lang", language);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    messages[language].about.title,
  );
  await expect(page.getByRole("radiogroup")).toHaveCount(0);
}

/** Checks that the page shows the whole document in one language. */
async function expectDocument(
  page: Page,
  document: Document,
  language: Language,
) {
  const t = messages[language];
  await expect(page).toHaveURL(pages[document].path);
  await expect(page.locator("html")).toHaveAttribute("lang", language);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    t.legal[pages[document].title],
  );
  await expect(
    page.getByText(effective(document, language), { exact: true }),
  ).toBeVisible();
  for (const section of Object.values(t[document])) {
    await expect(
      page.getByRole("heading", { level: 2, name: section.heading }),
    ).toBeVisible();
    // Each section's first block with no tags or variables is shown as is,
    // so the body text, not only the headings, is in the page's language.
    const plain = Object.entries(section).find(
      ([key, text]) => key !== "heading" && !/[<{]/.test(text),
    );
    if (plain)
      await expect(page.getByText(plain[1], { exact: true })).toBeVisible();
  }
  const contact = page.getByRole("link", { name: TEST_SUPPORT_EMAIL }).first();
  await expect(contact).toHaveAttribute("href", `mailto:${TEST_SUPPORT_EMAIL}`);
}

test.describe("Legal pages in a browser that prefers English", () => {
  test.use({ locale: "en-US" });

  test("AC-103 a person who isn't signed in reads the Privacy Policy", async ({
    page,
  }) => {
    await page.goto("/privacy");
    await expectDocument(page, "privacy", "en");
  });

  test("AC-104 a person who isn't signed in reads the Terms of Service", async ({
    page,
  }) => {
    await page.goto("/terms");
    await expectDocument(page, "terms", "en");
  });

  test("T-41 a signed-in user reads the public pages in their own language", async ({
    page,
  }) => {
    // A user who hasn't finished onboarding isn't sent to One last step.
    await signInAs(page);
    await expectAboutForUser(page, "en");
    for (const document of ["privacy", "terms"] as const) {
      await page.goto(pages[document].path);
      await expectDocument(page, document, "en");
      await expect(page.getByRole("radiogroup")).toHaveCount(0);
    }

    // An onboarded user reads them in the language saved in their profile.
    await page.context().clearCookies();
    await signUpOnboarded(page, { language: "es" });
    await expectAboutForUser(page, "es");
    for (const document of ["privacy", "terms"] as const) {
      await page.goto(pages[document].path);
      await expectDocument(page, document, "es");
      await expect(page.getByRole("radiogroup")).toHaveCount(0);
    }
  });

  test("T-41 choosing a language on a legal page switches it", async ({
    page,
  }) => {
    await page.goto("/privacy");
    await expectDocument(page, "privacy", "en");

    await page
      .getByText(messages.es.common.languageNames.es, { exact: true })
      .click();

    await expectDocument(page, "privacy", "es");
    await page.goto("/");
    await expect(page.getByText(messages.es.welcome.tagline)).toBeVisible();
  });

  test("T-41 the page declares the logo as its icons", async ({ page }) => {
    await page.goto("/");

    for (const [rel, type] of [
      ["icon", "image/svg+xml"],
      ["apple-touch-icon", "image/png"],
    ] as const) {
      const href = await page
        .locator(`head link[rel="${rel}"]`)
        .first()
        .getAttribute("href");
      expect(href, rel).toBeTruthy();
      const response = await page.request.get(href!);
      expect(response.status(), rel).toBe(200);
      expect(response.headers()["content-type"], rel).toContain(type);
    }
  });
});

test.describe("Legal pages after choosing English in a Spanish browser", () => {
  test.use({ locale: "es-ES" });

  test("AC-99 the Privacy Policy in English", async ({ page }) => {
    await chooseLanguage(page, "en");
    await page.goto("/privacy");
    await expectDocument(page, "privacy", "en");
    await expect(
      page.getByRole("radio", { name: messages.en.common.languageNames.en }),
    ).toBeChecked();
  });

  test("AC-99 the Terms of Service in English", async ({ page }) => {
    await chooseLanguage(page, "en");
    await page.goto("/terms");
    await expectDocument(page, "terms", "en");
    await expect(
      page.getByRole("radio", { name: messages.en.common.languageNames.en }),
    ).toBeChecked();
  });
});

test.describe("Legal pages in a browser that prefers Spanish", () => {
  test.use({ locale: "es-ES" });

  test("T-41 the legal pages show their date, contact, and a way back", async ({
    page,
  }) => {
    await page.goto("/privacy");
    await expectDocument(page, "privacy", "es");

    await page.getByRole("link", { name: messages.es.legal.back }).click();

    await expect(page).toHaveURL("/");
    await expect(page.getByText(messages.es.welcome.tagline)).toBeVisible();
  });
});

for (const language of ["es", "en"] as const) {
  for (const document of ["about", "privacy", "terms"] as const) {
    test(`T-41 the public pages have no accessibility violations (${document}, ${language})`, async ({
      page,
    }) => {
      await chooseLanguage(page, language);
      await page.goto(document === "about" ? "/about" : pages[document].path);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        document === "about"
          ? messages[language].about.title
          : messages[language].legal[pages[document].title],
      );
      await expectNoAccessibilityViolations(page);
    });
  }
}
