import { expect, test } from '@playwright/test';

test('[R-LIVE-01] the published site loads every asset under /opendough/', async ({ page }) => {
  const failures: string[] = [];
  page.on('response', (r) => {
    if (r.url().includes('/opendough/') && r.status() >= 400) failures.push(`${r.status()} ${r.url()}`);
  });
  page.on('pageerror', (e) => failures.push(e.message));
  await page.goto('');
  await expect(page).toHaveURL(/#\/recipes\/P11\?welcome=1/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Üç saatlik ev pizzası');
  await page.goto('#/recipes');
  await expect(page.locator('.recipe-card')).toHaveCount(22);
  for (const img of await page.locator('.recipe-card img').all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  }
  const manifest = await page.request.get('manifest.webmanifest');
  expect(manifest.status()).toBe(200);
  for (const icon of ['pwa-192.png', 'pwa-512.png', 'favicon.png', 'apple-touch-icon.png']) expect((await page.request.get(icon)).status()).toBe(200);
  expect(failures).toEqual([]);
});

test('[R-LIVE-02] deep links survive a refresh on the published site', async ({ page }) => {
  await page.goto('#/recipes/P03?tab=plan');
  await expect(page.getByRole('tab', { name: 'Plan' })).toHaveAttribute('aria-selected', 'true');
  await page.reload();
  await expect(page.getByRole('tab', { name: 'Plan' })).toHaveAttribute('aria-selected', 'true');
  await page.goto('#/bakes');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pişirim günlüğü');
});

test('[R-LIVE-03] the published site reopens offline with records and the timer', async ({ page, context }) => {
  await page.goto('#/settings');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await page.goto('#/recipes/P11');
  await page.getByRole('button', { name: 'Reçete olarak kaydet' }).click();
  await page.getByRole('dialog').getByLabel('Reçete adı').fill('Canlı test');
  await page.getByRole('dialog').getByRole('button', { name: 'Kaydet' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Canlı test');
  await page.getByRole('button', { name: 'Hazırlamaya başla' }).click();
  await page.getByRole('button', { name: 'Başlat' }).click();
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('timer')).toBeVisible();
  await page.goto('#/my');
  await expect(page.getByRole('link', { name: /Canlı test/ }).first()).toBeVisible();
  await page.goto('#/recipes/B02');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await context.setOffline(false);
});
