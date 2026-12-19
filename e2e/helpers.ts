import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

export const CODES = [
  'P01',
  'P02',
  'P03',
  'P04',
  'P05',
  'P06',
  'P07',
  'P08',
  'P09',
  'P10',
  'P11',
  'T01',
  'T02',
  'T03',
  'T04',
  'T05',
  'T06',
  'T07',
  'T08',
  'B01',
  'B02',
  'B03',
] as const;

/** Opens the app once so the database and settings exist, and marks onboarding as done. */
export async function boot(page: Page): Promise<void> {
  await page.goto('#/settings');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await setSettings(page, { onboarded: true });
}

/** Writes settings straight into IndexedDB (the same record the app uses), then reloads. */
export async function setSettings(page: Page, patch: Record<string, unknown>): Promise<void> {
  await page.evaluate(async (p) => {
    const db = await new Promise<IDBDatabase>((res, rej) => {
      const r = indexedDB.open('opendough');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    const tx = db.transaction('meta', 'readwrite');
    const st = tx.objectStore('meta');
    const cur = await new Promise<Record<string, unknown> | undefined>((res) => {
      const g = st.get('settings');
      g.onsuccess = () => res((g.result as { value?: Record<string, unknown> } | undefined)?.value);
    });
    const base = {
      id: 'settings',
      lang: 'tr',
      theme: 'system',
      onboarded: true,
      defaultOvenId: null,
      defaultFlourId: null,
      currency: 'TRY',
      wakeLock: true,
      sound: true,
      lastBackupAt: null,
      roomC: null,
    };
    st.put({ key: 'settings', value: { ...base, ...cur, ...p } });
    await new Promise((res) => (tx.oncomplete = res));
    db.close();
  }, patch);
  await page.waitForLoadState('networkidle');
  await page.reload();
  await page.waitForLoadState('networkidle');
}

export async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    const widest = [...document.querySelectorAll('body *')]
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0)
      .reduce((m, r) => Math.max(m, r.right), 0);
    return { scroll: doc.scrollWidth, client: doc.clientWidth, widest };
  });
  expect(overflow.scroll, `scrollWidth ${overflow.scroll} > ${overflow.client}`).toBeLessThanOrEqual(overflow.client);
}

export async function expectAccessible(page: Page): Promise<void> {
  const res = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  const summary = res.violations.map(
    (v) =>
      `${v.id}: ${v.nodes
        .map((n) => n.target.join(' '))
        .slice(0, 3)
        .join(' | ')}`,
  );
  expect(summary).toEqual([]);
}

/** Collects same-origin responses that failed (missing assets under the sub-path, for example). */
export function trackFailures(page: Page): string[] {
  const failures: string[] = [];
  page.on('response', (r) => {
    if (r.url().startsWith('http://localhost') && r.status() >= 400) failures.push(`${r.status()} ${r.url()}`);
  });
  page.on('pageerror', (e) => failures.push(`pageerror ${e.message}`));
  return failures;
}
