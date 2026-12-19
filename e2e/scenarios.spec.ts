import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';
import { getRecipe } from '../src/catalog';
import { defaultConfig } from '../src/domain/compute';
import { createRecipe } from '../src/domain/versions';
import { boot, trackFailures } from './helpers';

async function saveCatalogRecipe(page: Page, code: string, name: string): Promise<void> {
  await page.goto(`#/recipes/${code}`);
  await page.getByRole('button', { name: 'Reçete olarak kaydet' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Reçete adı').fill(name);
  await dialog.getByRole('button', { name: 'Kaydet' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
}

test('[R-FLOW-01] first launch goes to the first recipe with a welcome', async ({ page }) => {
  await page.goto('');
  await expect(page).toHaveURL(/#\/recipes\/P11\?welcome=1/);
  await expect(page.getByText("OpenDough'a hoş geldin")).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Üç saatlik ev pizzası');
});

test('[R-VER-03] salt 4 g → 6 g shows +2 g and +0.67 pp; the earlier bake keeps its copy', async ({ page }) => {
  await boot(page);
  await page.goto('#/recipes/P11');
  await page.getByRole('radio', { name: 'Un miktarı' }).check();
  await page.getByLabel('Toplam un (g)').fill('300');
  await page.getByLabel('Tuz', { exact: true }).fill('1,3333333');
  await page.getByLabel('Tuz', { exact: true }).blur();
  await page.getByRole('button', { name: 'Reçete olarak kaydet' }).click();
  await page.getByRole('dialog').getByLabel('Reçete adı').fill('Tuz denemesi');
  await page.getByRole('dialog').getByRole('button', { name: 'Kaydet' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tuz denemesi');
  const recipeUrl = page.url();

  // bake with version 1
  await page.getByRole('button', { name: 'Pişirim kaydet' }).click();
  await page.getByRole('button', { name: 'Kaydet', exact: true }).click();
  await expect(page).toHaveURL(/#\/bakes\/[0-9a-f-]+$/);
  const bakeUrl = page.url();
  await expect(page.getByRole('row', { name: /Tuz/ })).toContainText('4 g');

  // version 2 with 2 % salt
  await page.goto(recipeUrl);
  await page.getByLabel('Tuz', { exact: true }).fill('2');
  await page.getByLabel('Tuz', { exact: true }).blur();
  await expect(page.getByText('Kaydedilmemiş değişiklikler var').first()).toBeVisible();
  await page.getByRole('button', { name: 'Yeni sürüm kaydet' }).first().click();
  await page.getByRole('dialog').getByLabel('Değişiklik notu').fill('tuz arttı');
  await page.getByRole('dialog').getByRole('button', { name: 'Kaydet' }).click();
  await expect(page.getByText('Sürüm 2 kaydedildi.')).toBeVisible();

  await page.getByText(/Sürüm geçmişi/).click();
  await page.getByRole('link', { name: 'İki sürümü karşılaştır' }).click();
  const salt = page.getByRole('row', { name: /^Tuz/ });
  await expect(salt).toContainText('+2');
  await expect(salt).toContainText('+0,67');
  await expect(page.getByText('Adet ve toplam un değişmedi.')).toBeVisible();

  await page.goto(bakeUrl);
  await expect(page.getByRole('row', { name: /Tuz/ })).toContainText('4 g');
});

test('[R-DATA-03] an invalid backup file is rejected and existing data stays', async ({ page }) => {
  await boot(page);
  await saveCatalogRecipe(page, 'P03', 'Kalıcı reçete');
  await page.goto('#/settings');
  await page.getByTestId('import-json').setInputFiles({
    name: 'bad.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ format: 'opendough-backup', schemaVersion: 1, data: { recipes: 'x' } })),
  });
  await expect(page.getByText(/geçerli bir OpenDough yedeği değil/)).toBeVisible();
  await page.getByTestId('import-json').setInputFiles({ name: 'broken.json', mimeType: 'application/json', buffer: Buffer.from('{not json') });
  await expect(page.getByText(/JSON olarak okunamadı/)).toBeVisible();
  await page.goto('#/my');
  await expect(page.getByRole('link', { name: /Kalıcı reçete/ }).first()).toBeVisible();
});

test('[R-DATA-04] a full storage quota keeps the form and reports it', async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { __quota: boolean }).__quota = false;
    for (const name of ['put', 'add'] as const) {
      const orig = IDBObjectStore.prototype[name];
      IDBObjectStore.prototype[name] = function (this: IDBObjectStore, ...args: unknown[]) {
        if ((window as unknown as { __quota: boolean }).__quota) throw new DOMException('Quota exceeded', 'QuotaExceededError');
        return (orig as (...a: unknown[]) => IDBRequest).apply(this, args);
      } as typeof orig;
    }
  });
  await boot(page);
  await page.goto('#/recipes/P01');
  await page.evaluate(() => ((window as unknown as { __quota: boolean }).__quota = true));
  await page.getByRole('button', { name: 'Reçete olarak kaydet' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Reçete adı').fill('Kota denemesi');
  await dialog.getByRole('button', { name: 'Kaydet' }).click();
  await expect(page.getByText(/depolama alanı doldu/)).toBeVisible();
  await expect(dialog.getByLabel('Reçete adı')).toHaveValue('Kota denemesi');
  await page.evaluate(() => ((window as unknown as { __quota: boolean }).__quota = false));
  await dialog.getByRole('button', { name: 'Kaydet' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kota denemesi');
});

test('[R-TIMER-03] late start, overdue step and reload keep the timer', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-19T10:00:00+03:00') });
  await boot(page);
  await page.goto('#/recipes/P11');
  await page.getByRole('button', { name: 'Hazırlamaya başla' }).click();
  await expect(page).toHaveURL(/#\/bake$/);
  await page.getByRole('button', { name: 'Başlat' }).click();
  await expect(page.getByRole('timer')).toHaveText('05:00');
  await page.clock.fastForward('02:00');
  await expect(page.getByRole('timer')).toHaveText('03:00');
  await page.reload();
  await expect(page.getByRole('timer')).toHaveText(/^0(3:00|2:5\d)$/);
  await page.clock.fastForward('04:00');
  await expect(page.getByText('Süre doldu')).toBeVisible();
  await expect(page.getByRole('timer')).toHaveText(/^\+01:0\d$/);
  await page.getByRole('button', { name: 'Adımı bitir' }).click();
  // the user starts the next step 7 minutes late: its end counts from the real start
  await page.clock.fastForward('07:00');
  await page.getByRole('button', { name: 'Başlat' }).click();
  await expect(page.getByRole('timer')).toHaveText(/^1(5:00|4:5\d)$/);
  await expect(page.getByText(/Tahmini başlangıç bugün 10:28/)).toBeVisible();
  await page.reload();
  await expect(page.getByRole('timer')).toHaveText(/^1(5:00|4:5\d)$/);
  await expect(page.getByText(/Tarayıcı kapalıyken veya arka planda alarm çalacağı garanti edilmez/)).toBeVisible();
});

test('[R-PLAN-03] planning back from an impossible serving time shows the earliest window', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-19T10:00:00+03:00') });
  await boot(page);
  await page.goto('#/recipes/P11?tab=plan');
  await page.getByRole('radio', { name: 'Servis saatinden geriye planla' }).check();
  await page.getByLabel('Servis zamanı').fill('2026-12-19T11:00');
  await expect(page.getByText(/artık mümkün değil/)).toBeVisible();
  await expect(page.getByText(/en erken bugün 12:47 ile bugün 13:27/)).toBeVisible();
  await page.getByLabel('Servis zamanı').fill('2026-12-19T20:00');
  await expect(page.getByText(/En erken bugün 16:33, en geç bugün 17:13 başla/)).toBeVisible();
});

test('[R-METHOD-03] unsupported methods explain why; cold fermentation needs a yeast value', async ({ page }) => {
  await boot(page);
  await page.goto('#/recipes/P11');
  await expect(page.getByRole('radio', { name: 'Poolish' })).toHaveCount(0);
  await page.getByText('Bu tarifle uygun olmayan yöntemler').click();
  await expect(page.getByText(/Poolish/).first()).toBeVisible();
  await expect(page.getByText(/aynı gün akışı olarak tanımlandı/).first()).toBeVisible();
  await page.goto('#/recipes/P03');
  await page.getByRole('radio', { name: 'Soğuk fermantasyon' }).check();
  await expect(page.getByText(/maya oranını sen girmelisin/).first()).toBeVisible();
  await page.getByRole('button', { name: 'Hazırlamaya başla' }).click();
  await expect(page.getByText('Hazırlığa başlamadan önce hataları düzelt.')).toBeVisible();
  await page.getByRole('radio', { name: 'Poolish' }).check();
  await expect(page.getByRole('heading', { name: 'Ön maya' })).toBeVisible();
});

test('[R-PWA-01] deep links and refresh work under /opendough/', async ({ page }) => {
  await boot(page);
  const failures = trackFailures(page);
  await page.goto('#/recipes/P03?tab=plan');
  await expect(page.getByRole('tab', { name: 'Plan' })).toHaveAttribute('aria-selected', 'true');
  await page.reload();
  await expect(page.getByRole('tab', { name: 'Plan' })).toHaveAttribute('aria-selected', 'true');
  await page.goto('index.html#/bakes');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pişirim günlüğü');
  const imgOk = await page.goto('illustrations/P01.webp');
  expect(imgOk?.status()).toBe(200);
  expect(failures).toEqual([]);
});

test('[R-DATA-05] upgrading from an older database version keeps the records', async ({ page }) => {
  const r = getRecipe('P11');
  const { recipe, version } = createRecipe({ recipe: 'old-r', version: 'old-v' }, 'Eski kayıt', defaultConfig(r), 'v1', 1);
  await page.goto('favicon.png');
  await page.evaluate(
    async ({ recipe, version }) => {
      const db = await new Promise<IDBDatabase>((res, rej) => {
        const req = indexedDB.open('opendough', 1);
        req.onupgradeneeded = () => {
          const d = req.result;
          d.createObjectStore('recipes', { keyPath: 'id' }).createIndex('updatedAt', 'updatedAt');
          d.createObjectStore('versions', { keyPath: 'id' }).createIndex('recipeId', 'recipeId');
          d.createObjectStore('bakes', { keyPath: 'id' });
          d.createObjectStore('photos', { keyPath: 'id' });
          d.createObjectStore('meta', { keyPath: 'key' });
        };
        req.onsuccess = () => res(req.result);
        req.onerror = () => rej(req.error);
      });
      const tx = db.transaction(['recipes', 'versions', 'meta'], 'readwrite');
      tx.objectStore('recipes').put(recipe);
      tx.objectStore('versions').put(version);
      tx.objectStore('meta').put({
        key: 'settings',
        value: {
          id: 'settings',
          lang: 'tr',
          theme: 'light',
          onboarded: true,
          defaultOvenId: null,
          defaultFlourId: null,
          currency: 'TRY',
          wakeLock: true,
          sound: true,
          lastBackupAt: null,
        },
      });
      await new Promise((res) => (tx.oncomplete = res));
      db.close();
    },
    { recipe, version },
  );
  await page.goto('#/my');
  await expect(page.getByRole('link', { name: /Eski kayıt/ }).first()).toBeVisible();
  const v = await page.evaluate(
    () =>
      new Promise<number>((res) => {
        const req = indexedDB.open('opendough');
        req.onsuccess = () => {
          res(req.result.version);
          req.result.close();
        };
      }),
  );
  expect(v).toBe(2);
});

test('[R-DATA-06] JSON backup with a photo restores identical records', async ({ page }) => {
  await boot(page);
  await page.goto('#/bakes/new?code=P11');
  await expect(page.getByRole('heading', { level: 1, name: 'Yeni pişirim' })).toBeVisible();
  const png = await sharp({ create: { width: 640, height: 480, channels: 3, background: { r: 200, g: 90, b: 30 } } })
    .png()
    .toBuffer();
  await page.locator('input[type="file"]').setInputFiles({ name: 'pizza.png', mimeType: 'image/png', buffer: png });
  await expect(page.locator('.photo img')).toHaveCount(1);
  await page.getByLabel('Genel').fill('8');
  await page.getByRole('textbox', { name: 'Notlar', exact: true }).fill('Fotoğraflı deneme');
  await page.getByRole('button', { name: 'Kaydet', exact: true }).click();
  await expect(page).toHaveURL(/#\/bakes\/[0-9a-f-]+$/);
  await expect(page.locator('.photo img')).toHaveCount(1);

  await page.goto('#/settings');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'JSON yedeği indir' }).click()]);
  const file = await download.path();
  const first = JSON.parse(readFileSync(file, 'utf8'));
  expect(first.data.photos).toHaveLength(1);
  expect(first.data.bakes).toHaveLength(1);

  await page.getByRole('button', { name: 'Tüm verileri sil' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Tüm verileri sil' }).click();
  await expect(page.getByText('Tüm veriler silindi.')).toBeVisible();
  await page.goto('#/bakes');
  await expect(page.getByText('Henüz pişirim kaydın yok.')).toBeVisible();

  await page.goto('#/settings');
  await page.getByTestId('import-json').setInputFiles(file);
  await expect(page.getByRole('heading', { name: 'İçe aktarma önizlemesi' })).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'İçe aktar' }).click();
  await expect(page.getByText('İçe aktarma tamamlandı.')).toBeVisible();

  const [download2] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'JSON yedeği indir' }).click()]);
  const second = JSON.parse(readFileSync(await download2.path(), 'utf8'));
  expect(second.data.bakes).toEqual(first.data.bakes);
  expect(second.data.photos).toEqual(first.data.photos);
  await page.goto(`#/bakes/${first.data.bakes[0].id}`);
  await expect(page.locator('.photo img')).toHaveCount(1);
  await expect(page.getByText('Fotoğraflı deneme')).toBeVisible();
});

test('[R-MD-02] a downloaded Markdown recipe imports back as a new recipe', async ({ page }) => {
  await boot(page);
  await page.goto('#/recipes/T01');
  await page.getByRole('group', { name: 'Hızlı adet' }).getByRole('button', { name: '6', exact: true }).click();
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Markdown indir' }).click()]);
  const md = readFileSync(await download.path(), 'utf8');
  expect(md).toContain('# Trabzon usulü kapalı kıymalı pide');
  expect(md).toContain('| Su |');
  await page.goto('#/settings');
  await page.getByTestId('import-md').setInputFiles({ name: 'tarif.md', mimeType: 'text/markdown', buffer: Buffer.from(md) });
  await page.getByRole('dialog').getByRole('button', { name: 'İçe aktar' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Trabzon usulü kapalı kıymalı pide');
  await expect(page.getByLabel(/^Adet \(/)).toHaveValue('6');
});

test.describe('[R-PWA-02] offline reopen after the first load', () => {
  test.use({ serviceWorkers: 'allow' });
  test('catalog, records, photos and the timer work without network', async ({ page, context }) => {
    await page.goto('#/settings');
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await page.reload();
    await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
    await saveCatalogRecipe(page, 'B02', 'Çevrimdışı ekmek');
    await page.getByRole('button', { name: 'Hazırlamaya başla' }).click();
    await page.getByRole('button', { name: 'Başlat' }).click();

    await context.setOffline(true);
    await page.reload();
    await expect(page.getByRole('timer')).toBeVisible();
    await page.goto('#/recipes');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tarifler');
    const loaded = await page
      .locator('.recipe-card img')
      .first()
      .evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0);
    expect(loaded).toBe(true);
    await page.goto('#/my');
    await expect(page.getByRole('link', { name: /Çevrimdışı ekmek/ }).first()).toBeVisible();
    await page.goto('#/recipes/P09');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await context.setOffline(false);
  });
});
