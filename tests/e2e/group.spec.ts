import { expect, type Page, test } from "@playwright/test";

import {
  chooseLanguage,
  createInvitation,
  expectNoAccessibilityViolations,
  type Language,
  messages,
  readMe,
  sameOrigin,
  signInAs,
  signInAsSeedUser,
  signUpOnboarded,
  waitUntilHydrated,
} from "./support";

// The Group screen (docs/02-UX-DESIGN.md, sections 2.4 and 2.7; FR-06, FR-07):
// the group's people, inviting with a link, the pending invitations, and the
// success toast. The scenario on the seed group signs in as Ana and only
// looks; the others sign up their own member, whose group has no buyers.

test.use({ locale: "en-US" });

/** The notifications region's name: the translated text with its F8 shortcut. */
function notificationsRegion(language: Language) {
  return messages[language].common.notifications.replace("{hotkey}", "F8");
}

function group(page: Page, language: Language = "en") {
  const t = messages[language];
  return {
    t,
    inviteMember: page.getByRole("button", { name: t.group.inviteMember }),
    inviteBuyer: page
      .getByRole("button", { name: t.group.inviteBuyer })
      .first(),
    sheet: page.getByRole("dialog"),
    inviteeName: page.getByLabel(t.group.inviteeName),
    createLink: page.getByRole("button", { name: t.group.createLink }),
    link: page.getByRole("textbox", { name: t.group.invitationLink }),
    share: page.getByRole("link", { name: t.group.shareOnWhatsApp }),
    copy: page.getByRole("button", { name: t.group.copyLink }),
    pendingHeading: (count: number) =>
      page.getByRole("heading", {
        name: t.group.pendingInvitations.replace("{count}", String(count)),
      }),
    cancel: page.getByRole("button", { name: t.group.cancelInvitation }),
    toasts: page.getByRole("region", { name: notificationsRegion(language) }),
  };
}

/** The WhatsApp message in Share on WhatsApp's address. */
async function sharedMessage(page: Page, language: Language = "en") {
  const href = await group(page, language).share.getAttribute("href");
  expect(href).toMatch(/^https:\/\/wa\.me\/\?text=/);
  return decodeURIComponent(new URL(href!).searchParams.get("text")!);
}

/** The signed-in member's name as Group shows it, and their group's name. */
async function memberAndGroup(page: Page) {
  const { groupId, groupName } = (await readMe(page)).memberships[0];
  const details = await (
    await page.request.get(`/api/v1/groups/${groupId}`)
  ).json();
  return { name: details.members[0].name as string, groupName };
}

test("FR-07 a member sees the group's members and buyers", async ({ page }) => {
  await signInAsSeedUser(page, "ana");
  const { t } = group(page);

  await page.goto("/group");

  await expect(
    page.getByRole("heading", { level: 1, name: "García Group" }),
  ).toBeVisible();
  // Text queries look inside the main region: while a screen streams in,
  // Next.js briefly keeps a hidden copy of it elsewhere in the page.
  const main = page.getByRole("main");
  await expect(
    main.getByText(t.group.managedBy.replace("{name}", "Ana")),
  ).toBeVisible();
  const members = page
    .getByRole("listitem")
    .filter({ hasText: /@example\.com/ });
  await expect(members).toHaveCount(2);
  await expect(members.filter({ hasText: "Ana" })).toContainText(
    "ana@example.com",
  );
  await expect(members.filter({ hasText: "Ana" })).toContainText(t.group.owner);
  await expect(members.filter({ hasText: "Rosa" })).toContainText(
    "rosa@example.com",
  );
  await expect(members.filter({ hasText: "Rosa" })).not.toContainText(
    t.group.owner,
  );
  await expect(main.getByText("+1 202 555 0103")).toBeVisible();
  await expect(main.getByText("+1 202 555 0104")).toBeVisible();
  await expect(page.getByText("Pedro")).toHaveCount(0);
});

test("T-08 a group with no buyers invites one", async ({ page }) => {
  await signUpOnboarded(page, { language: "en" });
  const { t } = group(page);

  await page.goto("/group");

  await expect(
    page.getByRole("main").getByText(t.group.noBuyers),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: t.group.inviteBuyer }),
  ).toHaveCount(2);
});

test("FR-06 a member creates a buyer invitation and shares it on WhatsApp", async ({
  page,
}) => {
  await signUpOnboarded(page, { language: "en" });
  const screen = group(page);
  await page.goto("/group");
  const { name, groupName } = await memberAndGroup(page);

  await screen.inviteBuyer.click();
  await screen.inviteeName.fill("Carlos");
  await screen.createLink.click();

  await expect(screen.link).toHaveValue(/\/invitations\/[A-Za-z0-9_-]{43}$/);
  const link = await screen.link.inputValue();
  await expect(screen.copy).toBeVisible();
  await expect(screen.sheet.getByText("Expires in 7 days")).toBeVisible();
  expect(await sharedMessage(page)).toBe(
    `Hi Carlos, ${name} invited you to ${groupName} on ComproParaTi as a buyer: ${link}`,
  );
});

test("FR-06 an invitation without a name starts its message without one", async ({
  page,
}) => {
  await signUpOnboarded(page, { language: "es" });
  const screen = group(page, "es");
  await page.goto("/group");
  const { name, groupName } = await memberAndGroup(page);

  await screen.inviteMember.click();
  await screen.createLink.click();

  await expect(screen.link).toHaveValue(/\/invitations\//);
  const link = await screen.link.inputValue();
  expect(await sharedMessage(page, "es")).toBe(
    `Hola, ${name} te invitó a ${groupName} en ComproParaTi como miembro: ${link}`,
  );
});

test("FR-06 a member copies the link", async ({
  page,
  context,
  browserName,
}) => {
  test.skip(
    browserName === "webkit",
    "WebKit doesn't let tests read the clipboard.",
  );
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await signUpOnboarded(page, { language: "en" });
  const screen = group(page);
  await page.goto("/group");
  await screen.inviteBuyer.click();
  await screen.createLink.click();
  const link = await screen.link.inputValue();

  await screen.copy.click();

  await expect(
    page.getByRole("button", { name: screen.t.group.linkCopied }),
  ).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(link);
});

test("BR-32 the invitee name stops at its limit", async ({ page }) => {
  await signUpOnboarded(page, { language: "en" });
  const screen = group(page);
  await page.goto("/group");
  await screen.inviteBuyer.click();

  await screen.inviteeName.click();
  await page.keyboard.insertText("a".repeat(101));

  await expect(screen.inviteeName).toHaveValue("a".repeat(100));
  await expect(
    screen.sheet.getByText(
      screen.t.fieldMessages.characterCount
        .replace("{count}", "100")
        .replace("{max}", "100"),
    ),
  ).toBeVisible();
});

test("T-08 a failed invitation keeps what the member typed", async ({
  page,
}) => {
  await signUpOnboarded(page, { language: "en" });
  const screen = group(page);
  await page.goto("/group");
  await screen.inviteBuyer.click();
  await screen.inviteeName.fill("Carlos");
  await page.route("**/api/v1/groups/*/invitations", (route) =>
    route.request().method() === "POST" ? route.abort() : route.continue(),
  );

  await screen.createLink.click();

  await expect(
    screen.sheet.getByRole("alert").filter({
      hasText: screen.t.common.couldNotSave,
    }),
  ).toBeVisible();
  await expect(screen.inviteeName).toHaveValue("Carlos");
});

for (const language of ["es", "en"] as const) {
  test(`AC-101 the pending invitation for Carlos (${language})`, async ({
    page,
  }) => {
    await signUpOnboarded(page, { language });
    await createInvitation(page.request, {
      type: "buyer",
      inviteeName: "Carlos",
    });
    const screen = group(page, language);

    await page.goto("/group");

    await expect(screen.pendingHeading(1)).toBeVisible();
    const row = page.getByRole("listitem").filter({ hasText: "Carlos" });
    await expect(row).toContainText(
      language === "en" ? "Invited as buyer" : "Invitado como comprador",
    );
    await expect(row).toContainText(
      language === "en" ? "Expires in 7 days" : "Expira en 7 días",
    );
  });
}

test("FR-06 a member cancels an invitation", async ({ page }) => {
  await signUpOnboarded(page, { language: "en" });
  const { path } = await createInvitation(page.request, { type: "buyer" });
  const screen = group(page);
  await page.goto("/group");
  await expect(screen.pendingHeading(1)).toBeVisible();

  await screen.cancel.click();

  await expect(
    screen.toasts.getByText(screen.t.group.invitationCancelled),
  ).toBeVisible();
  await expect(screen.cancel).toHaveCount(0);
  await page.goto(path);
  await expect(
    page.getByRole("heading", { name: screen.t.invitation.noLongerValid }),
  ).toBeVisible();
});

test("T-08 the toast closes by itself or with Close", async ({ page }) => {
  await signUpOnboarded(page, { language: "en" });
  await createInvitation(page.request, { type: "buyer" });
  await createInvitation(page.request, { type: "member" });
  const screen = group(page);
  await page.goto("/group");
  const toast = screen.toasts.getByText(screen.t.group.invitationCancelled);

  await screen.cancel.first().click();
  await expect(toast).toBeVisible();
  // Announced politely while it shows.
  await expect(
    page
      .locator('[aria-live="polite"]')
      .filter({ hasText: screen.t.group.invitationCancelled }),
  ).not.toHaveCount(0);
  await expect(toast).toBeHidden({ timeout: 8_000 });

  await screen.cancel.first().click();
  await expect(toast).toBeVisible();
  await screen.toasts
    .getByRole("button", { name: screen.t.common.close })
    .click();
  await expect(toast).toBeHidden();
});

for (const language of ["es", "en"] as const) {
  test(`T-37 the notifications region is named in the page's language (${language})`, async ({
    page,
  }) => {
    await signUpOnboarded(page, { language });
    const screen = group(page, language);

    await page.goto("/group");

    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
    // Exactly one region, named with the whole text: no English default.
    await expect(page.getByRole("region", { name: /notifica/i })).toHaveCount(
      1,
    );
    await expect(screen.toasts).toHaveAccessibleName(
      notificationsRegion(language),
    );
  });

  test(`T-37 a toast is announced after the translated word for a notification (${language})`, async ({
    page,
  }) => {
    await signUpOnboarded(page, { language });
    await createInvitation(page.request, { type: "buyer" });
    const screen = group(page, language);
    await page.goto("/group");
    await expect(screen.pendingHeading(1)).toBeVisible();

    await screen.cancel.click();

    // Radix reads its label and then the toast's text (without Close), from a
    // status element that stays for about a second.
    await expect(
      page
        .getByRole("status")
        .filter({ hasText: screen.t.group.invitationCancelled }),
    ).toHaveText(
      `${screen.t.common.notification} ${screen.t.group.invitationCancelled}`,
    );
  });

  test(`T-08 Group has no accessibility violations (${language})`, async ({
    page,
  }) => {
    await chooseLanguage(page, language);
    await signUpOnboarded(page, { language });
    await createInvitation(page.request, { type: "member" });
    const screen = group(page, language);
    await page.goto("/group");
    await expect(screen.pendingHeading(1)).toBeVisible();
    await expectNoAccessibilityViolations(page);

    await screen.inviteBuyer.click();
    await expect(screen.createLink).toBeVisible();
    await expectNoAccessibilityViolations(page);

    await screen.createLink.click();
    await expect(screen.link).toBeVisible();
    await expectNoAccessibilityViolations(page);
    await page.keyboard.press("Escape");
    await expect(screen.sheet).toHaveCount(0);

    await screen.cancel.first().click();
    await expect(
      screen.toasts.getByText(screen.t.group.invitationCancelled),
    ).toBeVisible();
    await expectNoAccessibilityViolations(page);
  });

  test(`T-17 the invite sheet after a failed save has no accessibility violations (${language})`, async ({
    page,
  }) => {
    await signUpOnboarded(page, { language });
    const screen = group(page, language);
    await page.goto("/group");
    await waitUntilHydrated(screen.inviteBuyer);
    await screen.inviteBuyer.click();
    await screen.inviteeName.fill("Carlos");
    await page.route("**/api/v1/groups/*/invitations", (route) =>
      route.request().method() === "POST" ? route.abort() : route.continue(),
    );

    await screen.createLink.click();

    await expect(
      screen.sheet.getByRole("alert").filter({
        hasText: screen.t.common.couldNotSave,
      }),
    ).toBeVisible();
    await expectNoAccessibilityViolations(page);
  });

  test(`T-17 a pending invitation after a failed cancel has no accessibility violations (${language})`, async ({
    page,
  }) => {
    await signUpOnboarded(page, { language });
    await createInvitation(page.request, { type: "buyer" });
    const screen = group(page, language);
    await page.goto("/group");
    await expect(screen.pendingHeading(1)).toBeVisible();
    await page.route("**/api/v1/invitations/*", (route) =>
      route.request().method() === "DELETE" ? route.abort() : route.continue(),
    );

    await screen.cancel.first().click();

    await expect(
      page.getByRole("main").getByRole("alert").filter({
        hasText: screen.t.common.couldNotSave,
      }),
    ).toBeVisible();
    await expectNoAccessibilityViolations(page);
  });
}

// Delivery addresses on Group (FR-27, BR-27; docs/02-UX-DESIGN.md, sections
// 2.4 and 2.7). The scenarios on the seed group only look; the others sign up
// their own member and add addresses to their group through the API.

type NewAddress = {
  label: string;
  receiverName?: string;
  phone?: string;
  address?: string;
  country?: string;
};

/** Adds an address to the signed-in member's group through the API, as the form does. */
async function addAddress(page: Page, body: NewAddress) {
  const { groupId } = (await readMe(page)).memberships[0];
  const response = await page.request.post(
    `/api/v1/groups/${groupId}/delivery-addresses`,
    {
      data: {
        receiverName: "Carmen García",
        phone: "+5351234567",
        address: "Calle Central #456 entre 1ra y 3ra",
        country: "CU",
        ...body,
      },
      headers: sameOrigin(),
    },
  );
  expect(response.status()).toBe(201);
  return (await response.json()) as { id: string };
}

function addresses(page: Page, language: Language = "en") {
  const t = messages[language];
  const main = page.getByRole("main");
  const section = main.locator("section").filter({
    has: page.getByRole("heading", { name: t.group.deliveryAddresses }),
  });
  const sheet = page.getByRole("dialog");
  return {
    t,
    section,
    titles: section.getByRole("heading", { level: 3 }),
    card: (label: string) => section.getByRole("listitem", { name: label }),
    add: section
      .getByRole("button", { name: t.group.addAddressButton })
      .first(),
    sheet,
    placeName: sheet.getByRole("textbox", { name: t.group.placeName }),
    receiverName: sheet.getByRole("textbox", { name: t.group.receiverName }),
    phoneCountry: sheet
      .getByRole("group", { name: t.group.phone })
      .getByRole("combobox"),
    phoneNumber: sheet
      .getByRole("group", { name: t.group.phone })
      .getByRole("textbox"),
    address: sheet.getByRole("textbox", { name: t.group.address, exact: true }),
    country: sheet
      .getByRole("combobox", { name: t.group.country, exact: true })
      .last(),
    save: sheet.getByRole("button", { name: t.common.save }),
    close: sheet.getByRole("button", { name: t.common.close }),
    toasts: page.getByRole("region", { name: notificationsRegion(language) }),
  };
}

/** Fills the address form; Country first, so the phone's country follows it. */
async function fillAddressForm(
  screen: ReturnType<typeof addresses>,
  values: {
    label: string;
    receiver: string;
    national: string;
    address: string;
  },
) {
  await waitUntilHydrated(screen.country);
  await screen.placeName.fill(values.label);
  await screen.receiverName.fill(values.receiver);
  await screen.country.selectOption("CU");
  await screen.phoneNumber.fill(values.national);
  await screen.address.fill(values.address);
}

for (const [user, language] of [
  ["ana", "en"],
  ["rosa", "es"],
] as const) {
  test(`FR-27 a member sees the group's addresses (${language})`, async ({
    page,
  }) => {
    await signInAs(page, `${user}@example.com`);
    const screen = addresses(page, language);

    await page.goto("/group");

    await expect(screen.titles).toHaveText(["Grandma's house", "Mom's house"]);
    const grandmas = screen.card("Grandma's house");
    await expect(grandmas).toContainText(screen.t.group.default);
    await expect(grandmas).toContainText(
      screen.t.group.receiver.replace("{name}", "Carmen García"),
    );
    await expect(grandmas).toContainText("+1 202 555 0106");
    await expect(grandmas).toContainText("123 Example Street");
    // The country's name as the browser gives it in the page's language.
    const cuba = await page.evaluate(
      (locale) =>
        new Intl.DisplayNames([locale], { type: "region" }).of("CU") ?? "",
      language,
    );
    await expect(grandmas).toContainText(cuba);
    await expect(screen.card("Mom's house")).toContainText(cuba);
    const moms = screen.card("Mom's house");
    await expect(moms).not.toContainText(screen.t.group.default);
    await expect(moms).toContainText(
      screen.t.group.receiver.replace("{name}", "Marta García"),
    );
    await expect(moms).toContainText("+1 202 555 0107");
    await expect(moms).toContainText("456 Sample Avenue");
    await expect(
      moms.getByRole("button", { name: screen.t.group.makeDefault }),
    ).toBeVisible();
    await expect(
      grandmas.getByRole("button", { name: screen.t.group.makeDefault }),
    ).toHaveCount(0);
  });
}

test("FR-27 a group with no addresses asks for one", async ({ page }) => {
  await signUpOnboarded(page, { language: "en" });
  const screen = addresses(page);

  await page.goto("/group");

  await expect(
    screen.section.getByText(screen.t.group.noAddresses),
  ).toBeVisible();
  await expect(screen.add).toBeEnabled();
});

test("FR-27 a member adds the group's first address", async ({ page }) => {
  await signUpOnboarded(page, { language: "en" });
  const screen = addresses(page);
  await page.goto("/group");

  await screen.add.click();
  await expect(screen.close).toBeFocused();
  await fillAddressForm(screen, {
    label: "Grandma's house",
    receiver: "Carmen García",
    national: "5 123 4567",
    address: "Calle Central #456\nentre 1ra y 3ra",
  });
  await screen.save.click();

  await expect(screen.sheet).toHaveCount(0);
  await expect(
    screen.toasts.getByText(screen.t.group.addressSaved),
  ).toBeVisible();
  const card = screen.card("Grandma's house");
  await expect(card).toContainText(screen.t.group.default);
  await expect(card).toContainText("+53 5 1234567");
  await expect(card).toContainText("Cuba");
});

test("FR-27 a member edits an address", async ({ page }) => {
  await signUpOnboarded(page, { language: "en" });
  await addAddress(page, { label: "Grandma's house" });
  await addAddress(page, {
    label: "Mom's house",
    receiverName: "Marta García",
    address: "Avenida 42 #1902",
  });
  const screen = addresses(page);
  await page.goto("/group");

  await screen
    .card("Mom's house")
    .getByRole("button", { name: screen.t.item.edit })
    .click();

  await expect(
    screen.sheet.getByRole("heading", { name: screen.t.group.editAddress }),
  ).toBeVisible();
  await waitUntilHydrated(screen.country);
  await expect(screen.placeName).toHaveValue("Mom's house");
  await expect(screen.receiverName).toHaveValue("Marta García");
  await expect(screen.phoneCountry).toHaveValue("CU");
  await expect(screen.address).toHaveValue("Avenida 42 #1902");
  await expect(screen.country).toHaveValue("CU");

  await screen.receiverName.fill("Rosa Martínez");
  await screen.save.click();

  await expect(
    screen.toasts.getByText(screen.t.group.addressSaved),
  ).toBeVisible();
  await expect(screen.card("Mom's house")).toContainText(
    screen.t.group.receiver.replace("{name}", "Rosa Martínez"),
  );
});

for (const language of ["es", "en"] as const) {
  test(`FR-27 Country offers every country in the user's language (${language})`, async ({
    page,
  }) => {
    await chooseLanguage(page, language);
    await signUpOnboarded(page, { language });
    const screen = addresses(page, language);
    await page.goto("/group");

    await screen.add.click();
    await waitUntilHydrated(screen.country);

    const options = await screen.country
      .locator("option")
      .evaluateAll((elements) =>
        elements.map((option) => ({
          value: (option as HTMLOptionElement).value,
          label: option.textContent ?? "",
        })),
      );
    // The placeholder, then every country with a phone numbering plan,
    // without the codes that aren't ISO 3166-1 alpha-2.
    expect(options[0]).toEqual({
      value: "",
      label: messages[language].phoneField.chooseCountry,
    });
    const countries = options.slice(1);
    expect(countries.length).toBeGreaterThan(230);
    expect(countries.map(({ value }) => value)).not.toContain("XK");
    const expected = await page.evaluate(
      ({ codes, locale }) => {
        const names = new Intl.DisplayNames([locale], { type: "region" });
        return codes
          .map((code) => names.of(code) ?? code)
          .sort((a, b) => a.localeCompare(b, locale));
      },
      { codes: countries.map(({ value }) => value), locale: language },
    );
    expect(countries.map(({ label }) => label)).toEqual(expected);

    await fillAddressForm(screen, {
      label: "Casa de la abuela",
      receiver: "Carmen García",
      national: "5 123 4567",
      address: "Calle Central #456",
    });
    await screen.country.selectOption("US");
    await screen.save.click();
    const usName = await page.evaluate(
      (locale) =>
        new Intl.DisplayNames([locale], { type: "region" }).of("US") ?? "",
      language,
    );
    await expect(screen.card("Casa de la abuela")).toContainText(usName);
  });
}

test("BR-32 empty and invalid fields are pointed out", async ({ page }) => {
  await signUpOnboarded(page, { language: "en" });
  const screen = addresses(page);
  const { t } = screen;
  await page.goto("/group");
  let posts = 0;
  page.on("request", (request) => {
    if (
      request.method() === "POST" &&
      request.url().includes("/delivery-addresses")
    ) {
      posts += 1;
    }
  });
  await screen.add.click();
  await waitUntilHydrated(screen.country);

  await screen.save.click();

  await expect(screen.placeName).toHaveAccessibleDescription(
    t.fieldMessages.nameRequired,
  );
  await expect(screen.receiverName).toHaveAccessibleDescription(
    t.fieldMessages.nameRequired,
  );
  await expect(screen.phoneNumber).toHaveAccessibleDescription(
    t.group.receiverPhoneRequired,
  );
  await expect(screen.address).toHaveAccessibleDescription(
    t.group.addressRequired,
  );
  await expect(screen.country).toHaveAccessibleDescription(
    t.phoneField.chooseCountry,
  );

  // From then on, each field is checked as the member types (FR-39).
  await fillAddressForm(screen, {
    label: "Grandma's house",
    receiver: "Carmen García",
    national: "123",
    address: "Calle Central #456",
  });
  await expect(screen.placeName).toHaveAccessibleDescription("");
  await expect(screen.receiverName).toHaveAccessibleDescription("");
  await expect(screen.address).toHaveAccessibleDescription("");
  await expect(screen.country).toHaveAccessibleDescription("");
  await expect(screen.phoneNumber).toHaveAccessibleDescription(
    t.phoneField.invalid,
  );

  await screen.save.click();
  await expect(screen.phoneNumber).toHaveAccessibleDescription(
    t.phoneField.invalid,
  );
  await expect(screen.sheet).toBeVisible();
  expect(posts).toBe(0);
});

test("BR-32 the place name and the address stop at their limits", async ({
  page,
}) => {
  await signUpOnboarded(page, { language: "en" });
  const screen = addresses(page);
  await page.goto("/group");
  await screen.add.click();
  await waitUntilHydrated(screen.placeName);

  await screen.placeName.click();
  await page.keyboard.insertText("a".repeat(101));
  await screen.address.click();
  await page.keyboard.insertText("b".repeat(501));

  await expect(screen.placeName).toHaveValue("a".repeat(100));
  await expect(screen.address).toHaveValue("b".repeat(500));
  for (const max of ["100", "500"]) {
    await expect(
      screen.sheet.getByText(
        screen.t.fieldMessages.characterCount
          .replace("{count}", max)
          .replace("{max}", max),
      ),
    ).toBeVisible();
  }
});

test("FR-27 a failed save keeps what the member typed", async ({ page }) => {
  await signUpOnboarded(page, { language: "en" });
  const screen = addresses(page);
  await page.goto("/group");
  await screen.add.click();
  await fillAddressForm(screen, {
    label: "Grandma's house",
    receiver: "Carmen García",
    national: "5 123 4567",
    address: "Calle Central #456",
  });
  // As the phone field formatted it.
  const typedPhone = await screen.phoneNumber.inputValue();
  await page.route("**/api/v1/groups/*/delivery-addresses", (route) =>
    route.request().method() === "POST" ? route.abort() : route.continue(),
  );

  await screen.save.click();

  await expect(
    screen.sheet.getByRole("alert").filter({
      hasText: screen.t.common.couldNotSave,
    }),
  ).toBeVisible();
  await expect(screen.placeName).toHaveValue("Grandma's house");
  await expect(screen.receiverName).toHaveValue("Carmen García");
  expect(typedPhone).not.toBe("");
  await expect(screen.phoneNumber).toHaveValue(typedPhone);
  await expect(screen.address).toHaveValue("Calle Central #456");
  await expect(screen.country).toHaveValue("CU");
});

test("BR-27 a member makes another address the default", async ({ page }) => {
  await signUpOnboarded(page, { language: "en" });
  await addAddress(page, { label: "Grandma's house" });
  await addAddress(page, { label: "Mom's house" });
  const screen = addresses(page);
  await page.goto("/group");

  await screen
    .card("Mom's house")
    .getByRole("button", { name: screen.t.group.makeDefault })
    .click();

  await expect(
    screen.toasts.getByText(
      screen.t.group.nowDefault.replace("{place}", "Mom's house"),
    ),
  ).toBeVisible();
  await expect(screen.titles).toHaveText(["Mom's house", "Grandma's house"]);
  await expect(screen.card("Mom's house")).toContainText(
    screen.t.group.default,
  );
  await expect(
    screen
      .card("Grandma's house")
      .getByRole("button", { name: screen.t.group.makeDefault }),
  ).toBeVisible();
});

test("FR-27 a member deletes an address", async ({ page }) => {
  await signUpOnboarded(page, { language: "en" });
  await addAddress(page, { label: "Grandma's house" });
  await addAddress(page, { label: "Mom's house" });
  const screen = addresses(page);
  const { t } = screen;
  await page.goto("/group");

  await screen
    .card("Mom's house")
    .getByRole("button", { name: t.item.delete })
    .click();

  const confirmation = page.getByRole("dialog", {
    name: t.item.deleteTitle.replace("{name}", "Mom's house"),
  });
  await expect(confirmation).toBeVisible();
  await expect(
    confirmation.getByRole("button", { name: t.common.cancel }),
  ).toBeFocused();
  await confirmation.getByRole("button", { name: t.item.delete }).click();

  await expect(screen.toasts.getByText(t.group.addressDeleted)).toBeVisible();
  await expect(screen.card("Mom's house")).toHaveCount(0);
  await expect(screen.titles).toHaveText(["Grandma's house"]);
});

test("AC-79 the default address can't be deleted while another exists", async ({
  page,
}) => {
  await signUpOnboarded(page, { language: "en" });
  await addAddress(page, { label: "Grandma's house" });
  await addAddress(page, { label: "Mom's house" });
  const screen = addresses(page);
  const { t } = screen;
  await page.goto("/group");
  const grandmas = screen.card("Grandma's house");

  await grandmas.getByRole("button", { name: t.item.delete }).click();

  await expect(
    grandmas
      .getByRole("alert")
      .filter({ hasText: t.group.chooseAnotherDefault }),
  ).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(screen.titles).toHaveText(["Grandma's house", "Mom's house"]);

  // Once another address is the default, the first can be deleted.
  await screen
    .card("Mom's house")
    .getByRole("button", { name: t.group.makeDefault })
    .click();
  await expect(screen.titles).toHaveText(["Mom's house", "Grandma's house"]);
  // The message no longer applies, so it's gone.
  await expect(
    grandmas
      .getByRole("alert")
      .filter({ hasText: t.group.chooseAnotherDefault }),
  ).toHaveCount(0);
  await grandmas.getByRole("button", { name: t.item.delete }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: t.item.delete })
    .click();
  await expect(screen.titles).toHaveText(["Mom's house"]);
});

test("AC-78 a member can't add an 11th address in Group", async ({ page }) => {
  await signUpOnboarded(page, { language: "en" });
  for (let index = 0; index < 10; index += 1) {
    await addAddress(page, { label: `Place ${index + 1}` });
  }
  const screen = addresses(page);

  await page.goto("/group");

  await expect(screen.titles).toHaveCount(10);
  await expect(screen.add).toBeDisabled();
  const limit = screen.t.group.addressLimit.replace("{max}", "10");
  await expect(screen.section.getByText(limit)).toBeVisible();
  await expect(screen.add).toHaveAccessibleDescription(limit);
});

for (const language of ["es", "en"] as const) {
  test(`T-15 the delivery addresses have no accessibility violations (${language})`, async ({
    page,
  }) => {
    await chooseLanguage(page, language);
    await signUpOnboarded(page, { language });
    await addAddress(page, { label: "Grandma's house" });
    await addAddress(page, { label: "Mom's house" });
    const screen = addresses(page, language);
    const { t } = screen;
    await page.goto("/group");
    await expect(screen.titles).toHaveCount(2);
    await expectNoAccessibilityViolations(page);

    await screen.add.click();
    await waitUntilHydrated(screen.country);
    await screen.save.click();
    await expect(screen.placeName).toHaveAccessibleDescription(
      t.fieldMessages.nameRequired,
    );
    await expectNoAccessibilityViolations(page);
    await page.keyboard.press("Escape");
    await expect(screen.sheet).toHaveCount(0);

    await screen
      .card("Mom's house")
      .getByRole("button", { name: t.item.delete })
      .click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expectNoAccessibilityViolations(page);
    await page.keyboard.press("Escape");

    await screen
      .card("Mom's house")
      .getByRole("button", { name: t.group.makeDefault })
      .click();
    await expect(
      screen.toasts.getByText(
        t.group.nowDefault.replace("{place}", "Mom's house"),
      ),
    ).toBeVisible();
    await expectNoAccessibilityViolations(page);
  });

  test(`T-17 the address form after a failed save has no accessibility violations (${language})`, async ({
    page,
  }) => {
    await signUpOnboarded(page, { language });
    const screen = addresses(page, language);
    await page.goto("/group");
    await screen.add.click();
    await fillAddressForm(screen, {
      label: "Grandma's house",
      receiver: "Carmen García",
      national: "5 123 4567",
      address: "Calle Central #456",
    });
    await page.route("**/api/v1/groups/*/delivery-addresses", (route) =>
      route.request().method() === "POST" ? route.abort() : route.continue(),
    );

    await screen.save.click();

    await expect(
      screen.sheet.getByRole("alert").filter({
        hasText: screen.t.common.couldNotSave,
      }),
    ).toBeVisible();
    await expectNoAccessibilityViolations(page);
  });

  test(`T-17 an address after a failed delete has no accessibility violations (${language})`, async ({
    page,
  }) => {
    await signUpOnboarded(page, { language });
    await addAddress(page, { label: "Grandma's house" });
    const screen = addresses(page, language);
    const { t } = screen;
    await page.goto("/group");
    await page.route("**/api/v1/delivery-addresses/*", (route) =>
      route.request().method() === "DELETE" ? route.abort() : route.continue(),
    );

    await screen
      .card("Grandma's house")
      .getByRole("button", { name: t.item.delete })
      .click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: t.item.delete })
      .click();

    await expect(
      screen.card("Grandma's house").getByRole("alert"),
    ).toContainText(t.common.couldNotSave);
    await expectNoAccessibilityViolations(page);
  });
}

// With a mouse, a browser with the customizable select draws the list a
// select opens in the page (DESIGN.md, Input Fields & Selectors, Selects).
// Escape closes only that list, as it closes the browser's own list, and a
// second Escape closes the sheet.
test.describe("with a mouse", () => {
  test.use({
    isMobile: false,
    hasTouch: false,
    viewport: { width: 1280, height: 800 },
  });

  test("T-42 Escape on an open list closes only the list", async ({ page }) => {
    await signUpOnboarded(page, { language: "en" });
    const screen = addresses(page);
    await page.goto("/group");
    test.skip(
      !(await page.evaluate(() => CSS.supports("appearance", "base-select"))),
      "This browser shows its own list.",
    );
    const isOpen = () => screen.country.evaluate((s) => s.matches(":open"));

    await screen.add.click();
    await screen.country.click();
    await expect.poll(isOpen).toBe(true);
    await page.keyboard.press("Escape");

    await expect.poll(isOpen).toBe(false);
    await expect(screen.sheet).toBeVisible();
    await expect(screen.country).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(screen.sheet).toHaveCount(0);
  });
});
