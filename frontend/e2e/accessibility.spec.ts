import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { setLocalePreference } from './support';

const WCAG_2_1_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function findViolations(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_2_1_AA).analyze();
  return violations.map((violation) => `${violation.id}: ${violation.help}`);
}

for (const locale of ['es', 'en'] as const) {
  test(`no hay incumplimientos detectables en ${locale}`, async ({ page, context, baseURL }) => {
    await setLocalePreference(context, baseURL, locale);
    await page.goto('/');

    expect(await findViolations(page)).toEqual([]);
  });
}

test('el análisis detecta e identifica un incumplimiento', async ({ page }) => {
  // Página estática con un único defecto: una imagen sin texto alternativo.
  await page.setContent(
    '<!doctype html><html lang="en"><head><title>Test</title></head><body><main><img></main></body></html>',
  );

  expect(await findViolations(page)).toContainEqual(expect.stringContaining('image-alt'));
});
