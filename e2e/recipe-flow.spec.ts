import { expect, test } from '@playwright/test';
import { boot, CODES, trackFailures } from './helpers';

test.describe('[R-GATE-1] every recipe: choose → scale → complete steps → save → reload → reopen', () => {
  for (const code of CODES) {
    test(`${code}`, async ({ page }) => {
      await boot(page);
      const failures = trackFailures(page);
      await page.goto(`#/recipes/${code}`);
      const h1 = page.getByRole('heading', { level: 1 });
      await expect(h1).toBeVisible();
      const total = page.locator('.stat', { hasText: 'Toplam hamur' }).locator('.value');
      const before = await total.textContent();

      // scale with a count shortcut that differs from the default and check the amounts update immediately
      const quick = page.getByRole('group', { name: 'Hızlı adet' });
      const target = (await quick.getByRole('button', { name: '4', exact: true }).getAttribute('aria-pressed')) === 'true' ? '6' : '4';
      await quick.getByRole('button', { name: target, exact: true }).click();
      await expect(total).not.toHaveText(before ?? '');

      // save as a named recipe
      await page.getByRole('button', { name: 'Reçete olarak kaydet' }).click();
      const dialog = page.getByRole('dialog');
      await dialog.getByLabel('Reçete adı').fill(`E2E ${code}`);
      await dialog.getByRole('button', { name: 'Kaydet' }).click();
      await expect(page).toHaveURL(/#\/my\//);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(`E2E ${code}`);

      // start preparing and complete every step
      await page.getByRole('button', { name: 'Hazırlamaya başla' }).click();
      await expect(page).toHaveURL(/#\/bake$/);
      for (let i = 0; i < 200; i++) {
        const done = page.getByRole('heading', { name: 'Tüm adımlar tamamlandı. Afiyet olsun!' });
        if (await done.isVisible()) break;
        await page.getByRole('button', { name: 'Adımı bitir', exact: true }).click();
      }
      await expect(page.getByRole('heading', { name: 'Tüm adımlar tamamlandı. Afiyet olsun!' })).toBeVisible();

      // log the bake, reload and reopen everything
      await page.getByRole('link', { name: 'Sonucu günlüğe kaydet' }).click();
      await expect(page).toHaveURL(/#\/bakes\/new/);
      await page.getByRole('button', { name: 'Kaydet', exact: true }).click();
      await expect(page).toHaveURL(/#\/bakes\/[0-9a-f-]+$/);
      await page.reload();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(`E2E ${code}`);
      await page.goto('#/my');
      await page
        .getByRole('link', { name: `E2E ${code}` })
        .first()
        .click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(`E2E ${code}`);
      await expect(page.getByLabel(/^Adet \(/)).toHaveValue(target);
      expect(failures).toEqual([]);
    });
  }
});
