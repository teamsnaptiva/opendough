import { expect, test, type Page } from '@playwright/test';
import { boot, setSettings } from '../e2e/helpers';

const OUT = 'docs/screenshots';

async function shot(page: Page, name: string): Promise<void> {
  await expect(page.locator('main h1').first()).toBeVisible();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(400);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: false });
}

test('mobile screenshots', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await boot(page);
  await setSettings(page, { theme: 'light', lang: 'tr' });
  await page.goto('#/');
  await shot(page, 'mobile-home');
  await page.goto('#/recipes/P11');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.getByRole('group', { name: 'Hızlı adet' }).getByRole('button', { name: '4', exact: true }).click();
  await page.locator('#scaler-h').scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${OUT}/mobile-scaler.png` });
  await page.goto('#/recipes/T01?tab=plan');
  await page.locator('#plan-h').scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${OUT}/mobile-plan.png` });
  await page.goto('#/recipes/P11');
  await page.getByRole('button', { name: 'Hazırlamaya başla' }).click();
  await page.getByRole('button', { name: 'Başlat' }).click();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/mobile-bake-mode.png` });
  await setSettings(page, { theme: 'dark' });
  await page.goto('#/recipes');
  await shot(page, 'mobile-catalog-dark');
});

test('desktop screenshots', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await boot(page);
  await setSettings(page, { theme: 'light', lang: 'en' });
  await page.goto('#/recipes');
  await shot(page, 'desktop-catalog');
  await page.goto('#/recipes/B03');
  await page.getByRole('radio', { name: 'Poolish' }).check();
  await page.locator('#method-h').scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${OUT}/desktop-method.png` });
  await page.goto('#/recipes/T03?tab=info');
  await shot(page, 'desktop-info');
});
