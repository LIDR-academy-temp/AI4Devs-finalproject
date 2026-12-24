import { once } from 'node:events';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { card, createPlatform, platformSelector } from './support.ts';

test('a healthy receiver passes the security category, and the file says the same as the screen', async ({ page }) => {
  const name = await createPlatform(page, 'healthy');
  await page.getByRole('button', { name: 'Run all in category' }).click();
  for (const id of ['sec-valid', 'sec-invalid', 'sec-missing', 'sec-expired', 'sec-unsubscribed']) {
    await expect(card(page, id).getByText('passed')).toBeVisible();
  }

  const download = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download .md' }).click();
  const file = await readFile(await (await download).path(), 'utf8');
  expect(file).toContain(`# Stripe webhook evidence: ${name}`);
  expect(file).toContain('5 runs · 5 passed · 0 failed · 0 error');

  await page.getByRole('button', { name: 'Copy MD' }).click();
  await expect(page.getByRole('status').getByText('Evidence copied')).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  const withoutDate = (text: string) => text.replace(/^Generated \S+/m, '');
  expect(withoutDate(copied)).toBe(withoutDate(file));
});

test('a receiver that accepts bad signatures fails', async ({ page }) => {
  await createPlatform(page, 'lax_signature');
  await page.getByRole('button', { name: /Forged signature/ }).click();
  await page.getByRole('button', { name: 'Run scenario' }).click();
  await expect(card(page, 'sec-invalid').getByText('failed')).toBeVisible();
  await expect(card(page, 'sec-invalid').getByRole('row', { name: 'response_status 4xx 200 Fail' })).toBeVisible();
});

test('test data reaches the event, and invalid JSON cannot be run', async ({ page }) => {
  await createPlatform(page, 'healthy');
  const editor = page.getByLabel('Test data (JSON)');
  await editor.fill('{\n  "amount": \n}');
  await expect(page.getByText('Invalid JSON, line 3')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Run scenario' })).toBeDisabled();

  await editor.fill('{ "amount": 1234 }');
  await page.getByRole('button', { name: 'Run scenario' }).click();
  await card(page, 'sec-valid').getByRole('button', { name: 'Payload' }).click();
  await expect(card(page, 'sec-valid').getByText('"amount": 1234')).toBeVisible();

  await card(page, 'sec-valid').getByRole('button', { name: /^Resend/ }).click();
  await card(page, 'sec-valid').getByRole('button', { name: 'Response' }).click();
  await expect(card(page, 'sec-valid').getByText(/attempt 2.*resent by hand/)).toBeVisible();
});

test('two events ticked one after the other are both saved', async ({ page }) => {
  await createPlatform(page, 'healthy');
  await page.route('**/api/platforms/*', async (route) => { await new Promise((resolve) => setTimeout(resolve, 400)); await route.continue(); });
  await page.getByRole('checkbox', { name: 'charge.refunded' }).check();
  const saved = page.waitForResponse((response) => response.request().method() === 'PATCH' && Boolean(response.request().postData()?.includes('charge.dispute.created')));
  await page.getByRole('checkbox', { name: 'charge.dispute.created' }).check();
  await saved;
  await page.reload();
  await platformSelector(page).selectOption({ label: `E2E healthy ${test.info().testId}` });
  await expect(page.getByRole('checkbox', { name: 'charge.refunded' })).toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'charge.dispute.created' })).toBeChecked();
});

test('without a sandbox key, a scenario that needs Stripe ends as error, with the reason', async ({ page }) => {
  await createPlatform(page, 'healthy');
  await page.getByRole('button', { name: /^Positive/ }).click();
  await page.getByRole('button', { name: 'Run scenario' }).click();
  await expect(card(page, 'pos-card').getByText('INVALID_KEY')).toBeVisible();
});

test('the evidence of one platform never shows under another', async ({ page }) => {
  await createPlatform(page, 'healthy');
  await page.getByRole('button', { name: 'Run scenario' }).click();
  await expect(card(page, 'sec-valid').getByText('passed')).toBeVisible();
  await page.route('**/api/runs?*', async (route) => { await new Promise((resolve) => setTimeout(resolve, 1000)); await route.continue(); });
  await platformSelector(page).selectOption({ label: 'Demo: always 500' });
  await expect(card(page, 'sec-valid')).toHaveCount(0, { timeout: 500 });
  await expect(page.getByText('No runs yet')).toBeVisible();
});

test('choosing again what is already chosen does not empty the screen', async ({ page }) => {
  const name = await createPlatform(page, 'healthy');
  await expect(page.getByText('✓ Ready · Receiver')).toBeVisible();
  await page.getByRole('region', { name: 'Scenario' }).getByRole('button', { name: /^Valid signature/ }).click();
  await expect(page.getByText('✓ Ready · Receiver')).toBeVisible();
  await platformSelector(page).selectOption({ label: name });
  await expect(page.getByRole('region', { name: 'Evidence' })).toBeVisible();
});

test('the demo receiver knows the secret saved in the platform, and still rejects a forged signature', async ({ page }) => {
  await createPlatform(page, 'healthy', { secret: 'whsec_typed_by_the_tester' });
  await page.getByRole('button', { name: 'Run all in category' }).click();
  for (const id of ['sec-valid', 'sec-invalid', 'sec-missing', 'sec-expired']) await expect(card(page, id).getByText('passed')).toBeVisible();
});

test('a receiver that rejects a valid signature fails, and the screen says to check the secret', async ({ page }) => {
  const receiver = createServer((_request, response) => response.writeHead(400).end()).listen(0, '127.0.0.1');
  await once(receiver, 'listening');
  await createPlatform(page, 'other secret', { receiverUrl: `http://127.0.0.1:${(receiver.address() as AddressInfo).port}/` });
  await page.getByRole('button', { name: 'Run scenario' }).click();
  await expect(card(page, 'sec-valid').getByText('failed', { exact: true })).toBeVisible();
  await expect(card(page, 'sec-valid').getByText(/check that the platform has the same signing secret/)).toBeVisible();
  await page.getByRole('button', { name: /^Forged signature/ }).click();
  await page.getByRole('button', { name: 'Run scenario' }).click();
  await expect(card(page, 'sec-invalid').getByText('passed')).toBeVisible();
  await expect(card(page, 'sec-invalid').getByText(/same signing secret/)).toHaveCount(0);
  receiver.close();
});
