import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';

/** Each test uses its own platform, so they can run at the same time. */
export async function createPlatform(page: Page, mode: string, options: { apiKey?: string; secret?: string; receiverUrl?: string } = {}) {
  const secret = options.secret ?? (await readFile(`${process.env.E2E_DATA_DIR}/demo-receiver.secret`, 'utf8')).trim();
  const name = `E2E ${mode} ${test.info().testId}`;
  await page.goto('/');
  await page.getByRole('button', { name: 'New platform' }).click();
  await page.getByLabel('Name').fill(name);
  await page.getByLabel('Receiver URL').fill(options.receiverUrl ?? `http://localhost:4300/webhooks/${mode}`);
  await page.getByLabel(/Signing secret \(whsec_/).fill(secret);
  if (options.apiKey) await page.getByLabel(/^Sandbox key/).fill(options.apiKey);
  await page.getByRole('button', { name: 'Save platform' }).click();
  await expect(platformSelector(page).locator('option:checked')).toHaveText(name);
  await expect(page.getByText('✓ Ready · Receiver')).toBeVisible();
  return name;
}

export const platformSelector = (page: Page) => page.getByLabel('Platform', { exact: true }).getByRole('combobox');
export const listener = (page: Page) => page.getByRole('region', { name: 'Stripe CLI listener' });
export const card = (page: Page, scenario: string) => page.getByTestId(`run-${scenario}`);
