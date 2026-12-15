import { expect, type Page, test } from "@playwright/test";

import { seedIds } from "../../scripts/seed-data";
import {
  createItem,
  createPerson,
  expectNoAccessibilityViolations,
  type Language,
  messages,
  myGroup,
  signInAsSeedUser,
  signUpOnboarded,
} from "./support";

// People and the person page (docs/02-UX-DESIGN.md, sections 2.3, 2.4, and
// 2.7; FR-09, FR-10, FR-39, BR-12, BR-32). Scenarios that change data sign up
// a new user and create their own people.

function people(page: Page, language: Language) {
  const t = messages[language];
  const main = page.getByRole("main");
  return {
    t,
    heading: (name: string) => page.getByRole("heading", { level: 1, name }),
    card: (name: string) =>
      main.getByRole("link").filter({ hasText: name }).first(),
    name: main.getByRole("textbox", { name: t.people.name, exact: true }),
    detailNames: main.getByRole("textbox", {
      name: t.people.detailName,
      exact: true,
    }),
    detailValues: main.getByRole("textbox", {
      name: t.people.detailValue,
      exact: true,
    }),
    notes: main.getByRole("textbox", { name: t.people.notes, exact: true }),
    addDetail: main.getByRole("button", { name: t.people.addDetail }),
    save: main.getByRole("button", { name: t.common.save }),
    notAvailable: page.getByRole("heading", { name: t.errors.NOT_AVAILABLE }),
  };
}

/** Opens a screen once its controls can take input (see app-shell.spec.ts). */
async function open(page: Page, path: string) {
  await page.goto(path, { waitUntil: "networkidle" });
}

async function readPerson(page: Page, id: string) {
  const response = await page.request.get(`/api/v1/recipients/${id}`);
  expect(response.ok()).toBe(true);
  return (await response.json()) as {
    name: string;
    notes: string | null;
    details: { name: string; value: string }[];
  };
}

/** A new member and a person in their group. */
async function newPerson(
  page: Page,
  language: Language,
  body: Parameters<typeof createPerson>[2],
) {
  await signUpOnboarded(page, { language });
  const { groupId, lists } = await myGroup(page);
  const person = await createPerson(page, groupId, body);
  return { groupId, listId: lists[0]!.id, person };
}

function numberedDetails(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    name: `Detail ${index + 1}`,
    value: `Value ${index + 1}`,
  }));
}

test.describe("People", () => {
  test("FR-09 a member sees the group's people", async ({ page }) => {
    await signInAsSeedUser(page, "ana");
    await open(page, "/people");
    const screen = people(page, "en");

    await expect(screen.heading(screen.t.tabs.people)).toBeVisible();
    const anthony = screen.card("Anthony");
    await expect(anthony).toContainText("Shoe");
    await expect(anthony).toContainText("4");
    await expect(anthony).toContainText("Shirt");
    await expect(screen.card("Grandma")).toContainText("penicillin");
    await expect(screen.card("Mom")).toBeVisible();

    await anthony.click();
    await expect(page).toHaveURL(`/people/${seedIds.recipients.anthony}`);
    await expect(screen.heading("Anthony")).toBeVisible();
  });

  test("T-13 a new member's People is empty", async ({ page }) => {
    await signUpOnboarded(page, { language: "en" });
    await open(page, "/people");
    const screen = people(page, "en");

    await expect(page.getByText(screen.t.people.noPeople)).toBeVisible();
    await page.getByRole("link", { name: screen.t.people.addFirst }).click();

    await expect(page).toHaveURL("/people/new");
    await expect(screen.heading(screen.t.people.newTitle)).toBeVisible();
  });

  test("AC-37 a user who is only a buyer opens People and a person page", async ({
    page,
  }) => {
    await signInAsSeedUser(page, "juan");
    const screen = people(page, "es");

    for (const path of [
      "/people",
      "/people/new",
      `/people/${seedIds.recipients.anthony}`,
    ]) {
      await page.goto(path);
      await expect(screen.notAvailable).toBeVisible();
      await expect(page.getByRole("main")).not.toContainText("Anthony");
      await expect(page.getByRole("main")).not.toContainText("Shoe");
    }
  });
});

test.describe("person page", () => {
  test("T-13 a member adds a person with one suggestion filled in", async ({
    page,
  }) => {
    await signUpOnboarded(page, { language: "en" });
    await open(page, "/people/new");
    const screen = people(page, "en");
    const { t } = screen;

    await expect(screen.detailNames).toHaveCount(2);
    await expect(screen.detailNames.nth(0)).toHaveValue(
      t.people.suggestedClothing,
    );
    await expect(screen.detailNames.nth(1)).toHaveValue(t.people.suggestedShoe);
    await screen.name.fill("Anthony");
    await screen.detailValues.nth(1).fill("4");
    await screen.save.click();

    await expect(page).toHaveURL("/people");
    const card = screen.card("Anthony");
    await expect(card).toContainText(t.people.suggestedShoe);
    await expect(card).toContainText("4");
    await expect(card).not.toContainText(t.people.suggestedClothing);
  });

  test("FR-10 a member deletes a detail and edits the notes", async ({
    page,
  }) => {
    const { person } = await newPerson(page, "en", {
      name: "Anthony",
      notes: "Prefers blue",
      details: [
        { name: "Shoe", value: "4" },
        { name: "Shirt", value: "M" },
      ],
    });
    await open(page, `/people/${person.id}`);
    const screen = people(page, "en");
    const { t } = screen;

    await page
      .getByRole("button", {
        name: t.people.deleteDetail.replace("{detail}", "Shoe"),
      })
      .click();
    // Focus moves to the row now in the deleted row's place.
    await expect(screen.detailNames.first()).toBeFocused();
    await expect(screen.detailNames.first()).toHaveValue("Shirt");
    await screen.notes.fill("Prefers green");
    await screen.save.click();

    await expect(page).toHaveURL("/people");
    expect(await readPerson(page, person.id)).toMatchObject({
      notes: "Prefers green",
      details: [{ name: "Shirt", value: "M" }],
    });
    await open(page, `/people/${person.id}`);
    await expect(screen.detailNames).toHaveCount(1);
    await expect(screen.detailNames.first()).toHaveValue("Shirt");
    await expect(screen.notes).toHaveValue("Prefers green");
  });

  test("AC-35 a member adds a detail on Anthony's page", async ({ page }) => {
    const { listId, person } = await newPerson(page, "en", {
      name: "Anthony",
      details: [{ name: "Shoe", value: "4" }],
    });
    const item = await createItem(page, listId, {
      name: "Sports shoes",
      recipientId: person.id,
    });
    await open(page, `/people/${person.id}`);
    const screen = people(page, "en");
    const { t } = screen;

    await screen.addDetail.click();
    await expect(screen.detailNames.last()).toBeFocused();
    await screen.detailNames.last().fill("Hair dye");
    await screen.detailValues.last().fill("brown 5.3");
    await screen.save.click();

    await expect(page).toHaveURL("/people");
    const card = screen.card("Anthony");
    await expect(card).toContainText("Hair dye");
    await expect(card).toContainText("brown 5.3");

    await open(page, `/items/${item.id}`);
    const details = page.getByRole("article").getByRole("region", {
      name: t.item.recipientDetails.replace("{name}", "Anthony"),
    });
    await expect(details).toContainText("Shoe: 4");
    await expect(details).toContainText("Hair dye: brown 5.3");
  });

  test("AC-36 a member can't add a 21st detail", async ({ page }) => {
    const { person } = await newPerson(page, "en", {
      name: "Anthony",
      details: numberedDetails(20),
    });
    await open(page, `/people/${person.id}`);
    const screen = people(page, "en");
    const { t } = screen;

    await expect(screen.detailNames).toHaveCount(20);
    await expect(screen.addDetail).toBeDisabled();
    await expect(
      page.getByText(t.people.detailLimit.replace("{max}", "20")),
    ).toBeVisible();
    await screen.addDetail.click({ force: true });
    await expect(screen.detailNames).toHaveCount(20);

    await screen.save.click();
    await expect(page).toHaveURL("/people");
    expect((await readPerson(page, person.id)).details).toHaveLength(20);
  });

  test("BR-32 a member saves a person with no name", async ({ page }) => {
    await signUpOnboarded(page, { language: "en" });
    await open(page, "/people/new");
    const screen = people(page, "en");

    await screen.save.click();

    await expect(page).toHaveURL("/people/new");
    await expect(screen.name).toHaveAttribute("aria-invalid", "true");
    await expect(screen.name).toBeFocused();
    await expect(
      page.getByText(screen.t.fieldMessages.nameRequired),
    ).toBeVisible();
    const { groupId } = await myGroup(page);
    const response = await page.request.get(
      `/api/v1/groups/${groupId}/recipients`,
    );
    expect((await response.json()).recipients).toEqual([]);
  });

  test("BR-32 a detail with a name and no value is indicated", async ({
    page,
  }) => {
    const { person } = await newPerson(page, "en", {
      name: "Anthony",
      details: [{ name: "Shoe", value: "4" }],
    });
    await open(page, `/people/${person.id}`);
    const screen = people(page, "en");

    await screen.addDetail.click();
    await screen.detailNames.last().fill("Hat");
    await screen.save.click();

    await expect(page).toHaveURL(`/people/${person.id}`);
    await expect(screen.detailValues.last()).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    await expect(screen.detailValues.last()).toBeFocused();
    await expect(
      page.getByText(screen.t.fieldMessages.valueRequired),
    ).toBeVisible();

    // Checked as the user types from then on (FR-39).
    await screen.detailValues.last().fill("M");
    await expect(screen.detailValues.last()).not.toHaveAttribute(
      "aria-invalid",
    );
    expect((await readPerson(page, person.id)).details).toHaveLength(1);
  });
});

test.describe("languages and accessibility", () => {
  test("T-13 the person page in Spanish", async ({ page }) => {
    await signUpOnboarded(page, { language: "es" });
    await open(page, "/people/new");
    const screen = people(page, "es");
    const { t } = screen;

    await expect(screen.heading(t.people.newTitle)).toBeVisible();
    await expect(screen.name).toBeVisible();
    await expect(screen.detailNames.nth(0)).toHaveValue("Ropa");
    await expect(screen.detailNames.nth(1)).toHaveValue("Calzado");
    await expect(screen.addDetail).toHaveText(t.people.addDetail);
    await expect(screen.notes).toBeVisible();
    await expect(screen.save).toHaveText(t.common.save);
  });

  for (const language of ["es", "en"] as const) {
    test(`T-13 People and the person page have no accessibility violations (${language})`, async ({
      page,
    }) => {
      await signUpOnboarded(page, { language });
      const { groupId } = await myGroup(page);
      const screen = people(page, language);
      const { t } = screen;

      await open(page, "/people");
      await expect(page.getByText(t.people.noPeople)).toBeVisible();
      await expectNoAccessibilityViolations(page);

      const person = await createPerson(page, groupId, {
        name: "Anthony",
        notes: "Prefers blue",
        details: numberedDetails(20),
      });
      await open(page, "/people");
      await expect(screen.card("Anthony")).toBeVisible();
      await expectNoAccessibilityViolations(page);

      await open(page, "/people/new");
      await expect(screen.detailNames).toHaveCount(2);
      await expectNoAccessibilityViolations(page);

      await screen.detailValues.first().fill("M");
      await screen.detailNames.first().fill("");
      await screen.save.click();
      await expect(screen.name).toHaveAttribute("aria-invalid", "true");
      await expectNoAccessibilityViolations(page);

      await open(page, `/people/${person.id}`);
      await expect(screen.addDetail).toBeDisabled();
      await expectNoAccessibilityViolations(page);
    });
  }
});

test.describe("languages and accessibility", () => {
  for (const language of ["es", "en"] as const) {
    test(`T-17 the person page after a failed save has no accessibility violations (${language})`, async ({
      page,
    }) => {
      await signUpOnboarded(page, { language });
      const screen = people(page, language);
      await open(page, "/people/new");
      await page.route("**/api/v1/groups/*/recipients", (route) =>
        route.request().method() === "POST" ? route.abort() : route.continue(),
      );

      await screen.name.fill("Anthony");
      await screen.save.click();

      await expect(page.getByRole("main").getByRole("alert")).toContainText(
        screen.t.common.couldNotSave,
      );
      await expectNoAccessibilityViolations(page);
    });
  }
});
