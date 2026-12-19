import type { IngredientRole } from '../domain/formula';
import type { AddRef, CatalogIngredient, ColdSupport, L10n, Phase, ReasonKey, Source, StepDef } from '../domain/types';

/** Shared building blocks for the catalog: ingredient names, step helpers, sources and reasons. */

export const t = (tr: string, en: string): L10n => ({ tr, en });

export const N = {
  flour: t('Un', 'Flour'),
  breadFlour: t('Ekmeklik un', 'Bread flour'),
  flour00: t('Tip 00 un', 'Type 00 flour'),
  semola: t('Durum buğdayı irmiği (semola)', 'Durum semolina (semola)'),
  cornmeal: t('Mısır unu', 'Cornmeal'),
  water: t('Su', 'Water'),
  salt: t('Tuz', 'Salt'),
  yeast: t('Maya', 'Yeast'),
  oil: t('Zeytinyağı', 'Olive oil'),
  sugar: t('Şeker', 'Sugar'),
  butter: t('Tereyağı', 'Butter'),
} as const;

export function ing(id: string, role: IngredientRole, pct: number, name: L10n): CatalogIngredient {
  return { id, role, pct, name };
}

export function step(
  id: string,
  phase: Phase,
  kind: 'active' | 'passive',
  minutes: readonly [number, number] | number,
  title: L10n,
  text: L10n,
  opts: { adds?: AddRef[]; cue?: L10n; during?: string; perRound?: boolean } = {},
): StepDef {
  const m = typeof minutes === 'number' ? ([minutes, minutes] as const) : minutes;
  return { id, phase, kind, minutes: m, title, text, ...opts };
}

export const rest = (id: string, minutes: readonly [number, number] | number, cue?: L10n): StepDef =>
  step(id, 'rest', 'passive', minutes, t('Dinlendir', 'Rest'), t('Hamurun üstünü kapatıp dinlendir.', 'Cover the dough and let it rest.'), cue ? { cue } : {});

export const fourSideFold = (id: string, minutes = 1): StepDef =>
  step(
    id,
    'fold',
    'active',
    minutes,
    t('Dört kenardan katla', 'Four-side fold'),
    t(
      'Hamurun bir kenarını tutup gerdir ve merkeze katla; kabı çevirerek dört kenar için tekrarla.',
      'Lift one side of the dough, stretch it and fold it to the centre; turn the bowl and repeat on all four sides.',
    ),
    { cue: t('Hamur her katlamada daha sıkı ve pürüzsüz.', 'The dough feels tighter and smoother after each fold.') },
  );

/**
 * The home-pizza flow from the specification (P11), shared by P03 and T01:
 * first water + yeast + flour → rest → salt and the remaining water in two additions while kneading →
 * rests and four-side folds → divide → covered proof. Water is split 185/201 and the remainder.
 */
export interface HomeFlowOptions {
  mixMinutes: number;
  autolyseMinutes: number;
  kneadMinutes: number;
  /** rests between and after folds: e.g. [20, 20, 20] with two folds */
  rests: number[];
  foldMinutes: number;
  divideMinutes: number;
  proof: readonly [number, number];
  /** extra ingredients that go in with the first water (e.g. sugar) */
  firstAdds?: AddRef[];
  /** ingredients worked in at the end of kneading (e.g. oil) */
  lateAdds?: AddRef[];
  pieceWord: L10n;
}

export function homeFlow(o: HomeFlowOptions): StepDef[] {
  const steps: StepDef[] = [];
  steps.push(
    step(
      'mix',
      'mix',
      'active',
      o.mixMinutes,
      t('İlk karıştırma', 'First mix'),
      t('Kaba {adds} koy ve kuru un kalmayana kadar karıştır.', 'Put {adds} in a bowl and mix until no dry flour remains.'),
      {
        adds: [{ ing: 'water', share: [185, 201] }, ...(o.firstAdds ?? []), { ing: 'leaven' }, { ing: 'flour' }],
        cue: t('Dağınık ama homojen, kuru un yok.', 'Shaggy but even, no dry flour.'),
      },
    ),
    rest('autolyse', o.autolyseMinutes),
    step(
      'knead',
      'knead',
      'active',
      o.kneadMinutes,
      t('Tuz, kalan su ve yoğurma', 'Salt, remaining water and kneading'),
      t(
        'Hamurun üzerine {adds} ekle; suyu iki seferde, bir önceki tamamen emilince yedirerek yoğur.',
        'Add {adds} to the dough; work the water in over two additions, each once the previous one is absorbed, while kneading.',
      ),
      {
        adds: [{ ing: 'salt' }, { ing: 'water', share: 'rest' }],
        cue: t('Hamur kaba yapışmayı bırakıyor, yüzeyi pürüzsüzleşiyor.', 'The dough stops sticking to the bowl and the surface turns smooth.'),
      },
    ),
  );
  if (o.lateAdds && o.lateAdds.length) {
    steps.push(
      step(
        'late',
        'knead',
        'active',
        2,
        t('Yağı yedir', 'Work in the oil'),
        t(
          'Yoğurmanın sonunda {adds} ekle ve hamur tamamen emene kadar yoğur.',
          'At the end of kneading, add {adds} and knead until the dough has absorbed it.',
        ),
        { adds: o.lateAdds, cue: t('Yüzey parlak, yağ birikintisi yok.', 'Glossy surface, no pools of oil.') },
      ),
    );
  }
  o.rests.forEach((m, i) => {
    steps.push(rest(`rest${i + 1}`, m));
    if (i < o.rests.length - 1) steps.push(fourSideFold(`fold${i + 1}`, o.foldMinutes));
  });
  steps.push(
    step(
      'divide',
      'divide',
      'active',
      o.divideMinutes,
      t('Bezele', 'Divide and ball'),
      t(
        `Hamuru tartarak eşit {count} ${o.pieceWord.tr} ayır ve her birini gergin yüzeyli bir bezeye toparla.`,
        `Divide the dough by weight into {count} equal ${o.pieceWord.en} and shape each into a taut ball.`,
      ),
      { cue: t('Bezelerin alt dikişi kapalı, yüzeyi gergin.', 'Seams closed underneath, surfaces taut.') },
    ),
    step(
      'proof',
      'proof',
      'passive',
      o.proof,
      t('Kapalı kapta mayalandır', 'Proof covered'),
      t(
        'Bezeleri kapalı kapta mayalandır. Süre ortam sıcaklığına göre değişir; zamanı değil hamuru takip et.',
        'Proof the balls in a covered container. The time depends on room temperature; watch the dough, not the clock.',
      ),
      {
        cue: t(
          'Bezeler belirgin şekilde büyümüş, yumuşak; parmakla bastırınca iz yavaşça geri geliyor ve rahat açılıyor.',
          'Balls clearly grown and soft; a fingertip dent springs back slowly and they open easily.',
        ),
      },
    ),
  );
  return steps;
}

export function coldSupport(
  insertAfter: string,
  replaces: string[],
  hours: readonly [number, number],
  defaultHours: number,
  temper: readonly [number, number],
  hint: L10n,
): ColdSupport {
  return { insertAfter, replaces, hours, defaultHours, temperMinutes: temper, fridgeC: [3, 5], hint };
}

export const NO_COLD_YEAST_SOURCE = t(
  'İncelenen kaynaklar bu tarif için soğuk fermantasyon maya oranı vermiyor. Buzdolabı sıcaklığına ve süreye göre kendi oranını gir; uygulama tahmin etmez.',
  'The sources reviewed give no cold-fermentation yeast level for this recipe. Enter your own based on your fridge and timing; the app does not guess.',
);

const CHECKED = '2026-12-19';

export function src(url: string, title: string, publisher: string, kind: Source['kind'], supports: L10n): Source {
  return { url, title, publisher, kind, supports, checked: CHECKED };
}

/** Pages that were opened and read during the catalog research (see docs/SOURCES.md). */
export const S = {
  kaBakersPct: src(
    'https://www.kingarthurbaking.com/pro/reference/bakers-percentage',
    "Baker's Percentage",
    'King Arthur Baking',
    'technique',
    t(
      'Fırıncı yüzdesi: her malzeme unun yüzdesi olarak (örnek ekmek %66 su, %2 tuz).',
      "Baker's percentage: every ingredient as a percentage of flour (example bread 66 % water, 2 % salt).",
    ),
  ),
  kaInstantYeast: src(
    'https://www.kingarthurbaking.com/blog/2022/08/15/active-dry-versus-instant-yeast',
    'Active dry vs. instant yeast: Why we prefer instant',
    'King Arthur Baking',
    'technique',
    t('Instant maya doğrudan una karıştırılabilir.', 'Instant yeast can be mixed straight into the flour.'),
  ),
  kaYeastGuide: src(
    'https://www.kingarthurbaking.com/blog/2023/05/10/guide-to-baking-with-yeast',
    'The comprehensive guide to baking with yeast',
    'King Arthur Baking',
    'technique',
    t('Sıcaklık ve tuzun mayalanma süresine etkisi.', 'How temperature and salt affect rising time.'),
  ),
  kaPizzaCrust: src(
    'https://www.kingarthurbaking.com/recipes/pizza-crust-recipe',
    'Pizza Crust Recipe',
    'King Arthur Baking',
    'recipe',
    t(
      'Instant mayalı, aynı gün yaklaşık 1 saat + 90 dakikada hazırlanan pizza hamuru.',
      'Instant-yeast pizza dough ready the same day in about 1 hour + 90 minutes.',
    ),
  ),
  kaYeastRef: src(
    'https://www.kingarthurbaking.com/pro/reference/yeast',
    'Yeast',
    'King Arthur Baking',
    'technique',
    t('Dönüşüm: aktif kuru = yaş × 0,4; instant = yaş × 0,33.', 'Conversion: active dry = fresh × 0.4; instant = fresh × 0.33.'),
  ),
  kaDdt: src(
    'https://www.kingarthurbaking.com/pro/reference/dough-temperature',
    'Dough Temperature',
    'King Arthur Baking',
    'technique',
    t('Hedef hamur sıcaklığı için su sıcaklığı formülü.', 'Water-temperature formula for a desired dough temperature.'),
  ),
  kaPreferment: src(
    'https://www.kingarthurbaking.com/pro/reference/preferment',
    'Preferment',
    'King Arthur Baking',
    'technique',
    t(
      'Biga, poolish ve levain tanımları; poolish %100 hidrasyon, bigada tuz yok.',
      'Biga, poolish and levain definitions; poolish at 100 % hydration, no salt in biga.',
    ),
  ),
  weekendBakery: src(
    'https://www.weekendbakery.com/posts/more-artisan-bread-baking-tips-poolish-biga/',
    'Artisan bread baking tips: Poolish & biga',
    'Weekend Bakery',
    'technique',
    t(
      'Poolish 1:1 un-su; süreye göre instant maya oranları (12 saate kadar %0,1–0,2).',
      'Poolish 1:1 flour to water; instant yeast by time (up to 12 h: 0.1–0.2 %).',
    ),
  ),
  gozneyBiga: src(
    'https://gozney.com/blogs/recipes/100-biga-pizza-dough-recipe',
    '100% Biga Pizza Dough Recipe',
    'Gozney',
    'recipe',
    t("%100 biga: un %100, su %45, maya %1; 16–18 °C'de 16–18 saat.", '100 % biga: flour 100 %, water 45 %, yeast 1 %; 16–18 h at 16–18 °C.'),
  ),
  scattiBiga: src(
    'https://www.scattidigusto.it/2017/01/27/lezioni-di-pizza-biga-vincente/',
    'Lezioni di Pizza. Le 10 regole per preparare la biga vincente',
    'Scatti di Gusto',
    'technique',
    t('Biga: su %44, maya %1; kısa biga 16 saat, ideal 18–19 °C.', 'Biga: 44 % water, 1 % yeast; short biga 16 h, ideal 18–19 °C.'),
  ),
  kaFeeding: src(
    'https://www.kingarthurbaking.com/blog/2025/03/13/sourdough-feeding-ratios',
    'Baking trials: Testing different sourdough feeding ratios',
    'King Arthur Baking',
    'technique',
    t('Besleme oranları: 1:1:1 yaklaşık 4–6 saatte, 1:2:2 yaklaşık 8 saatte zirve.', 'Feeding ratios: 1:1:1 peaks in about 4–6 h, 1:2:2 in about 8 h.'),
  ),
  kaNoKnead: src(
    'https://www.kingarthurbaking.com/recipes/absolutely-no-knead-crusty-chewy-bread-recipe',
    'Absolutely No-Knead Crusty-Chewy Bread Recipe',
    'King Arthur Baking',
    'technique',
    t(
      'Yoğurmasız: çok az instant maya, serin oda sıcaklığında 10–12 saat dinlenme.',
      'No-knead: very little instant yeast, 10–12 h rest at cool room temperature.',
    ),
  ),
  kaRefrigerate: src(
    'https://www.kingarthurbaking.com/blog/2021/09/28/how-to-refrigerate-bread-dough-to-bake-later',
    'Can you refrigerate bread dough and bake it later?',
    'King Arthur Baking',
    'technique',
    t(
      'Oda sıcaklığındaki mayalanmanın yerine 8–12 saat buzdolabı; sonra ısınma süresi.',
      'Swap a room-temperature rise for 8–12 h in the fridge, then warm up before shaping.',
    ),
  ),
  pmqLehmann: src(
    'https://www.pmq.com/in-lehmanns-terms-2',
    "In Lehmann's terms",
    'PMQ Pizza Magazine',
    'technique',
    t('Hamur miktarını yüzey alanına göre (birim alana düşen hamur) ölçekleme.', 'Scaling dough by surface area (dough per unit area).'),
  ),
  vaSafety: src(
    'https://www.va.gov/files/2023-10/Cooking%20Safely.pdf',
    'Cooking Safely',
    'U.S. Department of Veterans Affairs',
    'safety',
    t(
      'Kıyma için güvenli iç sıcaklık 71 °C (160 °F); artıklar 74 °C (165 °F); 2 saat kuralı.',
      'Safe internal temperature for ground meat 71 °C (160 °F); leftovers 74 °C (165 °F); the 2-hour rule.',
    ),
  ),
  whoFiveKeys: src(
    'https://www.who.int/docs/librariesprovider2/default-document-library/5keys_en.pdf',
    'Five keys to safer food',
    'World Health Organization',
    'safety',
    t(
      "Gıdayı 70 °C'ye kadar pişirmek; kıymaya özel dikkat; pişmiş gıdayı 2 saatten fazla oda sıcaklığında bırakmamak.",
      'Cook food to 70 °C; minced meat needs special attention; do not leave cooked food at room temperature over 2 hours.',
    ),
  ),
  tobSafety: src(
    'https://guvenilirgida.tarimorman.gov.tr/Haber/Detay/15501',
    'Evde gıda güvenilirliği için 4 adım',
    'T.C. Tarım ve Orman Bakanlığı',
    'safety',
    t(
      'Pişmiş gıdayı 2 saat içinde soğut (32 °C üzerinde 1 saat), sığ kaplar, buzdolabı 4 °C veya altı.',
      'Cool cooked food within 2 hours (1 hour above 32 °C), shallow containers, fridge at 4 °C or below.',
    ),
  ),
  fdaFlour: src(
    'https://www.fda.gov/food/buy-store-serve-safe-food/handling-flour-safely-what-you-need-know',
    'Handling Flour Safely: What You Need to Know',
    'U.S. Food and Drug Administration',
    'safety',
    t(
      'Çiğ un, hamur veya karışımı tadına bakma; güvenli yol pişirmektir.',
      'Never eat or taste raw flour, dough or batter; cooking is the reliable way to make it safe.',
    ),
  ),
  cdcDough: src(
    'https://www.cdc.gov/food-safety/foods/no-raw-dough.html',
    'Raw Flour and Dough',
    'U.S. Centers for Disease Control and Prevention',
    'safety',
    t('Un mikroplardan arındırılmamıştır; mikroplar ancak pişirmeyle ölür.', 'Flour is not treated to kill germs; they are killed only by baking or cooking.'),
  ),
} as const;

/** General safety note that applies to every dough. */
export const RAW_DOUGH_NOTE = t(
  'Çiğ hamur veya unun tadına bakma; un ancak pişirilince güvenli hale gelir (FDA, CDC).',
  'Do not taste raw dough or flour; flour is only made safe by baking (FDA, CDC).',
);

export const COOKED_MINCE_NOTE = t(
  'Kıymalı harcı önceden tamamen pişir (kıyma için 71 °C). Hamura sarmadan önce sığ bir kapta soğut; pişmiş harcı oda sıcaklığında 2 saatten fazla bekletme (VA, WHO, Tarım ve Orman Bakanlığı).',
  'Cook the minced-meat filling through first (71 °C for ground meat). Cool it in a shallow container before wrapping; never keep cooked filling at room temperature for more than 2 hours (VA, WHO, Turkish Ministry of Agriculture).',
);

export const REASONS: Record<ReasonKey, L10n> = {
  sameDayFlow: t(
    'Bu tarif birkaç saatte biten, aynı gün akışı olarak tanımlandı. Ön maya, uzun dinlenme veya buzdolabı aşaması eklemek tarifin amacını ortadan kaldırır; uzun fermantasyon için New York (P03) veya Napoli contemporanea (P02) tarifini kullan.',
    'This recipe is defined as a same-day flow that finishes in a few hours. A preferment, a long rest or a fridge stage would defeat its purpose; for long fermentation use New York (P03) or Neapolitan contemporanea (P02).',
  ),
  classicDirect: t(
    'Klasik Napoli tanımı (AVPN kuralları ve AB GTÖ tescili) doğrudan hamur ve oda sıcaklığında fermantasyonla yapılır. Ön maya veya soğuk fermantasyon için Napoli contemporanea (P02) tarifini kullan.',
    'The classic Neapolitan definition (AVPN rules and the EU TSG registration) uses a direct dough fermented at room temperature. For preferments or cold fermentation use Neapolitan contemporanea (P02).',
  ),
  yeastedStyle: t(
    'Bu stilin süreleri ve maya miktarı ticari mayaya göre kurulu. Ekşi maya kullanınca fermantasyon süreleri, asitlik ve doku tamamen değişir; ekşi mayalı akış ayrı bir tarif gerektirir (bkz. B02, B01).',
    "This style's timings and yeast level are built around commercial yeast. Sourdough changes fermentation times, acidity and texture entirely and needs its own recipe (see B02, B01).",
  ),
  sourdoughOnly: t(
    'Bu ekmek aktif ekşi mayayla (levain) tanımlanır. Ticari mayalı ön maya veya doğrudan hamur tarifin karakterini ve zamanlamasını değiştirir.',
    'This bread is defined by an active sourdough levain. A commercial-yeast preferment or a direct dough would change its character and timing.',
  ),
  panFlatbread: t(
    'Bazlama tavada pişen, kısa mayalanan yumuşak bir yassı ekmektir. Uzun ön maya veya soğuk fermantasyon fazla gaz ve asitlik üretir, tavada iç pişmeyi zorlaştırır.',
    'Bazlama is a soft, briefly risen flatbread cooked in a pan. A long preferment or cold fermentation adds too much gas and acidity and makes the centre harder to cook through in a pan.',
  ),
  dippedRing: t(
    'Simit hamuru sıkı ve düşük hidrasyonludur; pekmez banyosu ve hızlı şekillendirme için kısa, kontrollü mayalanma ister. Uzun fermantasyon halkaların şeklini ve pekmez tutunmasını bozar.',
    'Simit dough is stiff and low in hydration; the molasses dip and quick shaping need a short, controlled rise. Long fermentation spoils the ring shape and how the molasses clings.',
  ),
  thinNoRise: t(
    'Lahmacun tabanı neredeyse hiç kabarmadan, birkaç milimetre inceliğinde açılır. Ön mayanın, uzun ya da soğuk fermantasyonun getirdiği gaz bu üründe istenmez; Urfa tescili mayasız hamur tanımlar.',
    'Lahmacun dough is opened a few millimetres thin with almost no rise. The gas from a preferment or long or cold fermentation is unwanted here; the Urfa registration even describes an unleavened dough.',
  ),
  noKneadNeedsWet: t(
    'Yoğurmasız yöntemde gluten zamanla ve yüksek hidrasyonla gelişir (King Arthur örneği yaklaşık %100 su). Bu hamurun hidrasyonu yoğurmadan yeterli gelişim için düşük.',
    "In the no-knead method the gluten develops over time with high hydration (King Arthur's example is about 100 % water). This dough is too low in hydration to develop without kneading.",
  ),
  noKneadThinDough: t(
    'Bu stil ince ve eşit açılmak için güçlü, elastik bir gluten ağı ister. Yoğurmasız yöntem bu hamurda açarken yırtılma ve düzensiz kalınlık riski yaratır.',
    'This style needs a strong, elastic gluten network to open thin and even. Without kneading, this dough is likely to tear and open unevenly.',
  ),
  regionalSameDay: t(
    'Bu yöresel ürünün tescil belgesindeki ya da kaynaktaki tanımı aynı gün, kısa dinlenmelerle biten ticari mayalı bir hamurdur. Ön maya veya soğuk fermantasyon bu tanımın dışına çıkar.',
    'The registration or source for this regional product describes a same-day, commercially leavened dough with short rests. A preferment or cold fermentation would step outside that definition.',
  ),
  enrichedShort: t(
    'Yağ ve tereyağı oranı yüksek bu hamur kısa mayalanmayla hazırlanır. Uzun ön maya, soğuk fermantasyon veya yoğurmasız yöntem gevrek ve katmanlı dokuyu bozar.',
    'This dough is rich in oil and butter and is made with a short rise. A long preferment, cold fermentation or the no-knead method would spoil its crumbly, layered texture.',
  ),
  fullBigaLowWater: t(
    '%100 bigada suyun büyük bölümü (%45 civarı) ön mayada bağlanır. Bu hamurun düşük hidrasyonunda son hamura tuz, şeker ve yağı dağıtacak kadar su kalmaz.',
    "In a 100 % biga most of the water (around 45 %) is locked in the preferment. At this dough's low hydration too little water is left for the final dough to dissolve the salt, sugar and oil.",
  ),
  alreadyCold: t(
    'Bu tarifin standart akışı zaten uzun bir buzdolabı aşaması içeriyor; ayrıca soğuk fermantasyon eklemek aynı aşamayı ikiler.',
    "This recipe's standard flow already includes a long fridge stage; adding cold fermentation again would duplicate it.",
  ),
};

export const NO_KNEAD_DIRECT_ONLY = t(
  'Yoğurmasız yöntem bu uygulamada yalnızca doğrudan hamurla tanımlı; ön mayalı hamurlarda ilk karıştırmanın yerine geçmez.',
  'In this app the no-knead method is defined for direct doughs only; it does not replace the first mix of a preferment dough.',
);
