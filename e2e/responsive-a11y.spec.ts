import { expect, test } from '@playwright/test';
import { boot, expectAccessible, expectNoHorizontalOverflow, setSettings } from './helpers';

const WIDTHS = [320, 390, 768, 1440] as const;
const LANGS = ['tr', 'en'] as const;
const THEMES = ['light', 'dark'] as const;

const ALL_PAGES = [
  '#/',
  '#/recipes',
  '#/recipes/P11',
  '#/recipes/P11?tab=plan',
  '#/recipes/P11?tab=steps',
  '#/recipes/P11?tab=info',
  '#/recipes/T01',
  '#/recipes/P07',
  '#/my',
  '#/bakes',
  '#/experiments',
  '#/insights',
  '#/pantry',
  '#/ovens',
  '#/settings',
  '#/more',
  '#/bake',
];

const AXE_PAGES = ['#/', '#/recipes', '#/recipes/P11', '#/recipes/P11?tab=plan', '#/recipes/T01?tab=info', '#/settings', '#/bakes/new?code=P03'];

for (const width of WIDTHS) {
  for (const lang of LANGS) {
    for (const theme of THEMES) {
      test(`[R-UI-01] ${width}px ${lang} ${theme}: no horizontal overflow and no axe violations`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await boot(page);
        await setSettings(page, { lang, theme });
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await expect(page.locator('html')).toHaveAttribute('lang', lang);
        for (const url of ALL_PAGES) {
          await page.goto(url);
          await expect(page.locator('main#main')).toBeVisible();
          await page.waitForLoadState('networkidle');
          await expectNoHorizontalOverflow(page);
          if (AXE_PAGES.includes(url)) await expectAccessible(page);
        }
      });
    }
  }
}

test('[R-UI-02] keyboard: skip link, tabs with arrow keys and visible focus', async ({ page, browserName }) => {
  await boot(page);
  await page.goto('#/recipes/P11');
  const skip = page.getByRole('link', { name: 'İçeriğe geç' });
  // Safari moves Tab focus to links only when "Press Tab to highlight each item" is on; focus it directly there
  if (browserName === 'webkit') await skip.focus();
  else await page.keyboard.press('Tab');
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main#main')).toBeFocused();
  const formulaTab = page.getByRole('tab', { name: 'Formül' });
  await formulaTab.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Plan' })).toBeFocused();
  await expect(page.getByRole('tab', { name: 'Plan' })).toHaveAttribute('aria-selected', 'true');
  const outline = await page.getByRole('tab', { name: 'Plan' }).evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(outline).not.toBe('none');
  // all interactive controls have an accessible name
  const unnamed = await page.evaluate(
    () =>
      [...document.querySelectorAll('button, a[href], input, select, textarea')]
        .filter((el) => (el as HTMLElement).offsetParent !== null)
        .filter((el) => {
          const e = el as HTMLElement;
          const label = e.getAttribute('aria-label') || e.textContent?.trim() || (e.id && document.querySelector(`label[for="${e.id}"]`)?.textContent?.trim());
          return !label && !e.closest('label');
        }).length,
  );
  expect(unnamed).toBe(0);
});

test('[R-UI-03] touch targets are at least 44px on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await boot(page);
  await page.goto('#/recipes/P11');
  const small = await page.evaluate(
    () =>
      [...document.querySelectorAll('.btn:not(.btn-sm), .bottomnav a, .step-btn, .input, .select')]
        .map((el) => el.getBoundingClientRect())
        .filter((r) => r.width > 0 && r.height > 0 && r.height < 43.5).length,
  );
  expect(small).toBe(0);
});
