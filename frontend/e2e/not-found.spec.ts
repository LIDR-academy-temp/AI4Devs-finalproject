import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { catalogs, findLayoutProblems, setLocalePreference } from './support';

for (const locale of ['es', 'en'] as const) {
  test(`una dirección que no existe avisa en ${locale} y permite volver al inicio`, async ({
    page,
    context,
    baseURL,
  }) => {
    await setLocalePreference(context, baseURL, locale);
    await page.setViewportSize({ width: 360, height: 800 });
    const response = await page.goto('/no-existe');

    const messages = catalogs[locale];
    expect(response?.status()).toBe(404);
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await expect(page).toHaveTitle(messages.notFound.title);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(messages.notFound.heading);
    await expect(page.getByText('This page could not be found.')).toHaveCount(0);

    for (const width of [360, 768, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      expect(await findLayoutProblems(page)).toEqual([]);
    }
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(violations.map((violation) => violation.id)).toEqual([]);

    await page.getByRole('link', { name: messages.notFound.backHome }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(messages.home.heading);
  });
}
