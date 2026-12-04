import { expect, test } from '@playwright/test';
import { catalogs, setLocalePreference } from './support';

for (const locale of ['es', 'en'] as const) {
  test(`muestra la página en ${locale} según la preferencia guardada`, async ({
    page,
    context,
    baseURL,
  }) => {
    await setLocalePreference(context, baseURL, locale);
    await page.goto('/');

    const messages = catalogs[locale];
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await expect(page).toHaveTitle(messages.metadata.title);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(messages.home.heading);
    await expect(page.getByText(messages.home.message)).toBeVisible();
  });
}

test.describe('sin preferencia válida', () => {
  // El idioma del navegador todavía no se tiene en cuenta: llegará con E8.
  test.use({ locale: 'es-ES' });

  test('sin preferencia guardada se muestra en inglés', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(catalogs.en.home.heading);
  });

  test('con una preferencia no admitida se muestra en inglés', async ({
    page,
    context,
    baseURL,
  }) => {
    await setLocalePreference(context, baseURL, 'fr');
    const response = await page.goto('/');

    expect(response?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });
});
