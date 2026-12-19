import { expect, test, type Page } from '@playwright/test';
import { boot } from './helpers';

async function logBake(page: Page, code: string, overall: string | null): Promise<string> {
  await page.goto(`#/bakes/new?code=${code}`);
  if (overall !== null) await page.getByLabel('Genel').fill(overall);
  await page.getByRole('button', { name: 'Kaydet', exact: true }).click();
  await expect(page).toHaveURL(/#\/bakes\/[0-9a-f-]+$/);
  return page.url().split('#/bakes/')[1]!;
}

test('[R-FLOW-02] choose a style on the home screen; search and filter the catalog', async ({ page }) => {
  await boot(page);
  await page.goto('#/');
  await page.getByRole('list', { name: 'Pide ve Türk hamurları' }).getByRole('link', { name: 'Lahmacun' }).click();
  await expect(page).toHaveURL(/#\/recipes\/T05/);
  await page.goto('#/recipes');
  await expect(page.getByText('22 tarif')).toBeVisible();
  await page.getByLabel('Tarif ara').fill('lahmacun');
  await expect(page.getByText('1 tarif')).toBeVisible();
  await page.getByLabel('Tarif ara').fill('');
  await page.getByRole('radio', { name: 'Ekmek' }).click();
  await expect(page.getByRole('radio', { name: 'Ekmek' })).toBeChecked();
  await expect(page.getByText('3 tarif')).toBeVisible();
  await page.getByRole('radio', { name: 'Tümü' }).click();
  await expect(page.getByRole('radio', { name: 'Tümü' })).toBeChecked();
  await page.getByText('Filtreler').click();
  await page.getByLabel('Yöntem').selectOption('sourdough');
  await expect(page.locator('.recipe-card')).toHaveCount(2);
  await page.getByLabel('Yöntem').selectOption('noKnead');
  await expect(page.locator('.recipe-card').first()).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Yöntem')).toHaveValue('noKnead');
  await page.getByRole('button', { name: 'Filtreleri temizle' }).click();
  await expect(page.getByText('22 tarif')).toBeVisible();
});

test('[R-FLOW-03] Turkish decimal comma, 2/4/6 shortcuts and instant amounts', async ({ page }) => {
  await boot(page);
  await page.goto('#/recipes/P11');
  const total = page.locator('.stat', { hasText: 'Toplam hamur' }).locator('.value');
  await expect(total).toHaveText('509 g');
  await expect(page.locator('.stat', { hasText: 'Parça başına' }).locator('.value')).toHaveText('254,5 g');
  await page.getByRole('group', { name: 'Hızlı adet' }).getByRole('button', { name: '6', exact: true }).click();
  await expect(total).toHaveText('1.527 g');
  await page.getByRole('group', { name: 'Hızlı adet' }).getByRole('button', { name: '4', exact: true }).click();
  const row = (name: string) => page.getByRole('table', { name: 'Tüm formül' }).getByRole('row', { name: new RegExp(`^${name}`) });
  await expect(row('Un')).toContainText('600 g');
  await expect(row('Su')).toContainText('402 g');
  await expect(row('Tuz')).toContainText('12 g');
  await expect(row('instant maya')).toContainText('4 g');
  await page.getByLabel('Parça ağırlığı (g)').fill('250,5');
  await expect(total).toHaveText('1.002 g');
  await page.getByLabel(/^Adet \(/).fill('0');
  await expect(page.getByText('Bu değer çok küçük.')).toBeVisible();
  await page.getByLabel(/^Adet \(/).fill('2,5');
  await expect(page.getByText('Tam sayı olmalı.')).toBeVisible();
  await expect(total).toHaveText('1.002 g');
});

test('[R-OVEN-02] oven profiles: fit check, suggestions and rounds', async ({ page }) => {
  await boot(page);
  await page.goto('#/ovens');
  await page.getByRole('button', { name: 'Fırın ekle' }).first().click();
  const d = page.getByRole('dialog');
  await d.getByLabel('Fırın adı').fill('Küçük kapaklı fırın');
  await d.getByLabel('Tür').selectOption('singlePizza');
  await d.getByRole('radio', { name: 'Yuvarlak' }).check();
  await d.getByLabel('Çap (cm)').fill('26');
  await d.getByLabel('En yüksek sıcaklık (°C)').fill('350');
  await d.getByRole('button', { name: 'Kaydet' }).click();
  await expect(page.getByText('Küçük kapaklı fırın')).toBeVisible();
  await expect(page.getByText('Varsayılan fırın')).toBeVisible();
  await page.goto('#/recipes/P11?tab=plan');
  await expect(page.getByText(/Fırına sığmıyor/)).toBeVisible();
  await page.getByRole('button', { name: /Öneriyi uygula: .* g$/ }).click();
  await expect(page.getByText(/fırına sığıyor/)).toBeVisible();
  await expect(page.getByText('2 tur · Aynı anda 1 adet')).toBeVisible();
  await expect(page.getByText(/Ön ısıtmayı .* civarında başlat/)).toBeVisible();
  await page.goto('#/recipes/P01?tab=plan');
  await expect(page.getByText(/Fırının en yüksek sıcaklığı 350 °C/)).toBeVisible();
});

test('[R-COST-02] flour archive and prices give dough and portion cost per currency', async ({ page }) => {
  await boot(page);
  await page.goto('#/pantry');
  await page.getByRole('button', { name: 'Un ekle' }).click();
  let d = page.getByRole('dialog');
  await d.getByLabel('Marka').fill('Değirmen');
  await d.getByLabel('Un adı').fill('Pizza unu');
  await d.getByLabel('Protein (%)').fill('12,5');
  await d.getByLabel('Paket (g)').fill('1000');
  await d.getByLabel('Fiyat').fill('60');
  await d.getByRole('button', { name: 'Kaydet' }).click();
  await expect(page.getByText(/W değeri/)).toHaveCount(0);
  await page.getByRole('button', { name: 'Varsayılan yap' }).click();
  await page.getByRole('button', { name: 'Fiyat ekle' }).click();
  d = page.getByRole('dialog');
  await d.getByLabel('Malzeme').selectOption('salt');
  await d.getByLabel('Fiyat').fill('20');
  await d.getByRole('button', { name: 'Kaydet' }).click();
  await page.getByRole('button', { name: 'Fiyat ekle' }).click();
  d = page.getByRole('dialog');
  await d.getByLabel('Malzeme').selectOption('yeast:instant');
  await d.getByLabel('Paket miktarı').fill('100');
  await d.getByLabel('Birim', { exact: true }).selectOption('g');
  await d.getByLabel('Fiyat').fill('5');
  await d.getByLabel('Para birimi').selectOption('EUR');
  await d.getByRole('button', { name: 'Kaydet' }).click();
  await page.goto('#/recipes/P11');
  const cost = page.locator('section', { has: page.getByRole('heading', { name: 'Maliyet' }) });
  await expect(cost.getByRole('row', { name: /TRY/ })).toContainText('18,12');
  await expect(cost.getByRole('row', { name: /EUR/ })).toBeVisible();
  await expect(cost.getByText('Farklı para birimleri ayrı toplanır, birbirine eklenmez.')).toBeVisible();
  await expect(cost.getByText(/Fiyatı girilmemiş: .*Domates sosu/)).toBeVisible();
});

test('[R-BAKE-02] per-pizza notes, empty scores, comparison, experiments and insights', async ({ page }) => {
  await boot(page);
  await page.goto('#/bakes/new?code=P11');
  await page.getByLabel('Genel').fill('7');
  await page.getByRole('button', { name: 'Parça ekle' }).click();
  await page.getByRole('button', { name: 'Parça ekle' }).click();
  await page.getByLabel('Malzemeler').first().fill('Margarita');
  await page.getByLabel('Tat notu').first().fill('Tuzu iyi');
  await page.getByLabel('Malzemeler').nth(1).fill('Sucuklu');
  await page.getByRole('row', { name: /^Tuz/ }).getByRole('textbox').fill('7');
  await page.getByLabel('Bir sonraki denemede değiştireceğim şey').fill('Suyu %68 yap');
  await page.getByRole('button', { name: 'Kaydet', exact: true }).click();
  await expect(page.getByText('Margarita')).toBeVisible();
  await expect(page.getByText('Sucuklu')).toBeVisible();
  await expect(page.getByText(/Tuz: 6 g → 7 g/)).toBeVisible();
  await expect(page.getByText('Puanlanmadı').first()).toBeVisible();
  const first = page.url().split('#/bakes/')[1]!;
  const second = await logBake(page, 'P03', null);
  const third = await logBake(page, 'P11', '9');

  await page.goto('#/insights');
  await expect(page.getByText('n = 2').first()).toBeVisible();
  await page.getByText('Tabloyu göster').first().click();
  await expect(page.getByRole('table', { name: 'Zaman içinde puan' }).getByRole('row')).toHaveCount(3);
  await expect(page.getByText(/korelasyon neden-sonuç ilişkisi değildir/)).toBeVisible();

  await page.goto(`#/bakes/compare?a=${first}&b=${second}`);
  await expect(page.getByRole('heading', { name: 'Pişirim karşılaştırma' })).toBeVisible();
  await expect(page.getByRole('row', { name: /^Genel/ })).toContainText('7');
  await expect(page.getByRole('row', { name: /^Genel/ })).toContainText('Puanlanmadı');

  await page.goto('#/experiments');
  await page.getByRole('button', { name: 'Yeni deney' }).first().click();
  const d = page.getByRole('dialog');
  await d.getByLabel('Başlık').fill('Hidrasyon denemesi');
  await d.getByLabel('Hedef değişken').fill('Su %67 → %70');
  await d.getByLabel('Beklenen sonuç').fill('Daha hafif kenar');
  await d.getByRole('button', { name: 'Kaydet' }).click();
  await page.getByText('Hidrasyon denemesi').click();
  await page.getByLabel('Pişirim bağla').selectOption(first);
  await page.getByRole('button', { name: 'Ekle' }).click();
  await page.getByLabel('Pişirim bağla').selectOption(third);
  await page.getByRole('button', { name: 'Ekle' }).click();
  await expect(page.getByRole('button', { name: 'Pişirimleri karşılaştır' })).toBeVisible();
});

test('[R-PLAN-04] a warmer room shortens fermentation in the plan, the steps and bake mode', async ({ page }) => {
  await boot(page);
  await page.goto('#/recipes/P11?tab=plan');
  await expect(page.getByText('Tarifin referans ortamı 24 °C; süreler değiştirilmedi.')).toBeVisible();
  await page.getByLabel('Ortam sıcaklığı (°C)').fill('33');
  await page.getByLabel('Ortam sıcaklığı (°C)').blur();
  await expect(page.getByText(/hız ×2/)).toBeVisible();
  await page.getByRole('tab', { name: 'Adımlar' }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Kapalı kapta mayalandır' })).toContainText('30–45 dk');
  await page.getByRole('button', { name: 'Hazırlamaya başla' }).click();
  for (let i = 0; i < 9; i++) await page.getByRole('button', { name: 'Adımı bitir', exact: true }).click();
  await expect(page.getByRole('heading', { name: /Kapalı kapta mayalandır/ })).toBeVisible();
  await expect(page.getByText('Planlanan 30 dk')).toBeVisible();
});

test('[R-YEAST-03] the yeast guide fills cold-fermentation yeast only when chosen', async ({ page }) => {
  await boot(page);
  await page.goto('#/recipes/P03');
  await page.getByRole('radio', { name: 'Soğuk fermantasyon' }).check();
  await expect(page.getByLabel(/Soğuk fermantasyon mayası/)).toHaveValue('');
  await page.getByText('Maya rehberi').click();
  await page.getByRole('button', { name: 'Kullan: Buzdolabında 48 saat' }).click();
  await expect(page.getByLabel(/Soğuk fermantasyon mayası/)).toHaveValue('0,08');
  await page.getByRole('button', { name: 'Hazırlamaya başla' }).click();
  await expect(page).toHaveURL(/#\/bake$/);
});

test('[R-PLAN-07] the plan exports to a calendar file', async ({ page }) => {
  await boot(page);
  await page.goto('#/recipes/T01?tab=plan');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Takvime aktar (.ics)' }).click()]);
  expect(download.suggestedFilename()).toMatch(/\.ics$/);
  const { readFileSync } = await import('node:fs');
  const ics = readFileSync(await download.path(), 'utf8');
  expect(ics).toContain('BEGIN:VCALENDAR');
  expect((ics.match(/BEGIN:VEVENT/g) ?? []).length).toBeGreaterThan(10);
  expect(ics).toContain('Harcı pişir');
});
