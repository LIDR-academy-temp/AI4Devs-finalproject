import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { card, createPlatform, listener } from './support.ts';

/**
 * The main flow from start to end, as a tester does it. Everything is real except Stripe:
 * browser -> API -> SDK -> simulated Stripe -> CLI process -> ingest -> receiver -> verdict -> file.
 */
test('main flow: register a platform, run scenarios of every kind and export the evidence', async ({ page }) => {
  const name = await test.step('register a platform: the listener starts by itself', async () => {
    const created = await createPlatform(page, 'healthy', { apiKey: 'sk_test_simulated' });
    await expect(listener(page).getByRole('status')).toHaveText('Ready');
    await expect(page.getByText('•••• ated')).toBeVisible();
    await listener(page).getByRole('button', { name: 'Logs' }).click();
    await expect(listener(page).getByText('Your webhook signing secret is whsec_***')).toBeVisible();
    return created;
  });

  await test.step('a card payment goes to Stripe and comes back as a webhook', async () => {
    await page.getByRole('button', { name: /^Positive/ }).click();
    await page.getByRole('button', { name: 'Run scenario' }).click();
    await expect(card(page, 'pos-card').getByText('passed')).toBeVisible();
    await card(page, 'pos-card').getByRole('button', { name: 'Stripe API' }).click();
    await expect(card(page, 'pos-card').getByText('POST /v1/payment_intents → 200')).toBeVisible();
  });

  await test.step('a refund needs one more event: the preflight says it, and subscribing restarts the listener', async () => {
    await page.getByRole('button', { name: /^Edge cases/ }).click();
    await page.getByRole('button', { name: /^Full refund/ }).click();
    await expect(page.getByText('Subscribe the platform to charge.refunded')).toBeVisible();
    await page.getByRole('checkbox', { name: 'charge.refunded' }).check();
    await expect(page.getByText('✓ Ready · Subscribed events')).toBeVisible();
    await expect(page.getByText('✓ Ready · Stripe CLI listener')).toBeVisible();
    await page.getByRole('button', { name: 'Run scenario' }).click();
    await expect(card(page, 'edge-refund-full').getByText('passed')).toBeVisible();
  });

  await test.step('a month passes in seconds with a test clock', async () => {
    await page.getByRole('button', { name: /^Positive/ }).click();
    await page.getByRole('button', { name: /^Monthly renewal/ }).click();
    await page.getByLabel(/^Start date/).fill('2027-01-31');
    await page.getByRole('button', { name: 'Run scenario' }).click();
    await expect(card(page, 'pos-renewal').getByText('passed')).toBeVisible();
    await expect(card(page, 'pos-renewal').getByRole('row', { name: /billing_reason = "subscription_cycle"/ })).toBeVisible();
  });

  await test.step('forged, expired and missing signatures are rejected', async () => {
    await page.getByRole('button', { name: /^Security/ }).click();
    await page.getByRole('button', { name: 'Run all in category' }).click();
    for (const id of ['sec-valid', 'sec-invalid', 'sec-missing', 'sec-expired', 'sec-unsubscribed']) await expect(card(page, id).getByText('passed')).toBeVisible();
  });

  await test.step('the history can be filtered by category', async () => {
    const filter = page.getByLabel('Filter by category or scenario');
    await filter.selectOption({ label: 'All in Positive' });
    await expect(card(page, 'sec-valid')).toHaveCount(0);
    await expect(card(page, 'pos-renewal')).toBeVisible();
    await filter.selectOption({ label: 'Every category and scenario' });
    await expect(card(page, 'sec-valid')).toBeVisible();
  });

  await test.step('the evidence has everything, and no secret', async () => {
    const download = page.waitForEvent('download');
    await page.getByRole('link', { name: 'Download .md' }).click();
    const file = await readFile(await (await download).path(), 'utf8');
    expect(file).toContain(`# Stripe webhook evidence: ${name}`);
    expect(file).toContain('8 runs · 8 passed · 0 failed · 0 error');
    expect(file).toContain('Stripe was simulated on this machine');
    expect(file).toContain('`POST /v1/refunds` → 200');
    expect(file).not.toMatch(/sk_test_\w|whsec_\w|_secret_simulated/);
  });
});

test('a receiver that breaks fails with a real Stripe event too', async ({ page }) => {
  await createPlatform(page, 'broken_500', { apiKey: 'sk_test_simulated' });
  await expect(listener(page).getByRole('status')).toHaveText('Ready');
  await page.getByRole('button', { name: /^Negative/ }).click();
  await page.getByRole('button', { name: 'Run scenario' }).click();
  await expect(card(page, 'neg-refused').getByText('failed', { exact: true })).toBeVisible();
  await expect(card(page, 'neg-refused').getByRole('row', { name: 'response_status 2xx 500 Fail' })).toBeVisible();
});

test('a key that Stripe rejects is explained, and nothing is blamed on the receiver', async ({ page }) => {
  await createPlatform(page, 'healthy', { apiKey: 'sk_test_rejected' });
  await expect(listener(page).getByRole('status')).toHaveText('Failed');
  await expect(listener(page).getByText(/rejected the key/)).toBeVisible();
  await page.getByRole('button', { name: /^Positive/ }).click();
  await page.getByRole('button', { name: 'Run scenario' }).click();
  await expect(card(page, 'pos-card').getByText('LISTENER_NOT_READY')).toBeVisible();
});
