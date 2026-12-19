import type { CatalogRecipe } from '../../domain/types';
import { coldSupport, fourSideFold, ing, N, RAW_DOUGH_NOTE, rest, S, src, step, t } from '../common';

export const B01: CatalogRecipe = {
  code: 'B01',
  category: 'bread',
  name: t('Focaccia', 'Focaccia'),
  description: t(
    'Yüksek hidrasyonlu, zeytinyağlı, kabarık ve iri gözenekli tepsi ekmeği. Tepside uzun dinlenir, yağlı parmaklarla çukurlanır ve üstüne yağ ile pul tuz gelir.',
    'A high-hydration, olive-oil pan bread with a tall, open crumb. It rests long in the pan, is dimpled with oiled fingers and finished with oil and flaky salt.',
  ),
  yieldText: t('1 tepsi, 23 × 23 cm, yaklaşık 680 g hamur', '1 pan, 23 × 23 cm, about 680 g of dough'),
  unit: 'pan',
  defaultCount: 1,
  defaultPieceWeight: 680,
  shape: { kind: 'pan', pan: { shape: 'rect', widthCm: 23, depthCm: 23 }, loadGPerCm2: 1.3 },
  flourSpec: t(
    'Çok amaçlı veya ekmeklik un. Yüksek suyu taşıyacak orta-güçlü bir un uygundur.',
    'All-purpose or bread flour. A medium-strong flour carries the high water content.',
  ),
  dough: [
    ing('flour', 'flour', 100, N.flour),
    ing('water', 'water', 79, N.water),
    ing('salt', 'salt', 2.5, N.salt),
    ing('sugar', 'sugar', 1.4, N.sugar),
    ing('oil', 'oil', 5, N.oil),
    ing('yeast', 'yeast', 0.83, N.yeast),
  ],
  yeastType: 'instant',
  sections: [
    {
      id: 'topping',
      title: t('Yüzey', 'Surface'),
      items: [
        { id: 'oil', name: t('Zeytinyağı (tepsi ve yüzey)', 'Olive oil (pan and top)'), gramsPerPiece: 26 },
        { id: 'flakysalt', name: t('Pul tuz', 'Flaky salt'), gramsPerPiece: 3 },
        {
          id: 'rosemary',
          name: t('Biberiye (isteğe bağlı)', 'Rosemary (optional)'),
          gramsPerPiece: 2,
          note: t('Kaynakta yok; isteğe bağlı öneri.', 'Not in the source; an optional suggestion.'),
        },
      ],
    },
  ],
  temperatures: { doughC: { min: 24, max: 26 }, roomC: { min: 22, max: 26 }, bakeC: { min: 220, max: 230 } },
  bakeMinutes: { min: 20, max: 25 },
  ovenTypes: ['home', 'pan'],
  steps: [
    step(
      'mix',
      'mix',
      'active',
      5,
      t('Karıştır', 'Stir together'),
      t(
        'Kaba {adds} koy ve spatulayla kuru un kalmayana kadar karıştır. Hamur çok yumuşak ve yapışkan olacak; yoğurmaya çalışma.',
        'Put {adds} in a bowl and stir with a spatula until no dry flour remains. The dough will be very soft and sticky; do not try to knead it.',
      ),
      {
        adds: [{ ing: 'water' }, { ing: 'leaven' }, { ing: 'sugar' }, { ing: 'flour' }, { ing: 'salt' }, { ing: 'oil' }],
        cue: t('Islak, yapışkan ve dağınık bir hamur.', 'A wet, sticky, shaggy dough.'),
      },
    ),
    rest('rest1', 30),
    fourSideFold('fold1', 2),
    rest('rest2', 30),
    fourSideFold('fold2', 2),
    rest('rest3', 30),
    fourSideFold('fold3', 2),
    step(
      'bulk',
      'bulk',
      'passive',
      60,
      t('Toplu fermantasyon', 'Bulk fermentation'),
      t('Kabın üstünü kapat ve hamurun kabarmasını bekle.', 'Cover the bowl and let the dough rise.'),
      { cue: t('Hacmi belirgin şekilde artmış, yüzeyde kabarcıklar var.', 'Clearly grown, with bubbles on the surface.') },
    ),
    step(
      'pan',
      'shape',
      'active',
      3,
      t('Tepsiye al', 'Move to the pan'),
      t(
        'Tepsiyi yüzey yağının bir kısmıyla yağla. Hamuru yağlı ellerle tepsiye aktar, kenarlara doğru hafifçe yay; geri çekilirse zorlamadan bırak.',
        'Oil the pan with part of the surface oil. Transfer the dough with oiled hands and coax it towards the corners; if it springs back, leave it for now.',
      ),
    ),
    step(
      'panrest',
      'proof',
      'passive',
      [120, 180],
      t('Tepside dinlenme', 'Rest in the pan'),
      t(
        'Tepsiyi kapat ve hamuru ılık oda sıcaklığında tepside mayalandır. Bu sürede hamur kendiliğinden köşelere yayılır.',
        'Cover the pan and let the dough rise in it at warm room temperature. It spreads to the corners on its own.',
      ),
      { cue: t('Hamur tepsiyi doldurmuş, kabarık ve iri kabarcıklı.', 'The dough fills the pan, puffy with large bubbles.') },
    ),
    step(
      'dimple',
      'shape',
      'active',
      2,
      t('Çukurla', 'Dimple'),
      t(
        'Parmaklarını yağla ve hamura tabana kadar bastırarak derin çukurlar aç.',
        'Oil your fingertips and press deep dimples into the dough all the way to the bottom of the pan.',
      ),
      { cue: t('Çukurlar derin ama hamur sönmemiş.', 'Deep dimples, but the dough has not collapsed.') },
    ),
    step('top', 'top', 'active', 1, t('Yağ ve tuz', 'Oil and salt'), t('Yüzeye {adds} serp.', 'Finish the surface with {adds}.'), {
      adds: [{ ing: 'topping:oil' }, { ing: 'topping:flakysalt' }, { ing: 'topping:rosemary' }],
    }),
    step(
      'bake',
      'bake',
      'active',
      [20, 25],
      t('Pişir', 'Bake'),
      t(
        'Önceden ısıtılmış fırının alt-orta rafında, üstü altın rengi ve altı kızarık olana kadar pişir.',
        'Bake on a lower-middle shelf of the preheated oven until golden on top and browned underneath.',
      ),
      { perRound: true, cue: t('Alt yüz çıtır ve kızarık, üst altın renkli.', 'Crisp, browned bottom and a golden top.') },
    ),
    step(
      'cool',
      'cool',
      'passive',
      10,
      t('Dinlendir', 'Cool'),
      t(
        "Focaccia'yı tepsiden çıkarıp tel ızgarada dinlendir ki altı nemlenmesin.",
        'Lift the focaccia out of the pan onto a rack so the bottom does not steam.',
      ),
      { perRound: true },
    ),
  ],
  cues: [
    t('Katlamalarla birlikte ıslak hamur toparlanıp güçleniyor.', 'With each fold the wet dough gathers and gains strength.'),
    t('Pişmiş focaccianın içi iri ve düzensiz gözenekli.', 'The baked focaccia has a large, irregular crumb.'),
  ],
  equipment: [
    t('23 × 23 cm tepsi (veya uygulamada kendi tepsi ölçün)', '23 × 23 cm pan (or enter your own pan size in the app)'),
    t('Spatula ve geniş kap', 'Spatula and a large bowl'),
  ],
  bakeNotes: t(
    'Fırın sıcaklığı uygulamanın varsayımıdır; tepsi büyüdükçe hamur yükünü (g/cm²) koruyarak hamur miktarını ölçekle.',
    "The oven temperature is the app's assumption; for a larger pan, scale the dough by keeping the dough load (g/cm²) the same.",
  ),
  troubleshooting: [
    {
      problem: t('Hamur tepsiye yayılmıyor', 'Dough will not spread in the pan'),
      fix: t('Gluten gergin: 15–20 dakika daha bekle, sonra tekrar yay.', 'The gluten is tight: wait 15–20 minutes more, then spread again.'),
    },
    {
      problem: t('Gözenekler küçük ve sıkı', 'Crumb is tight and small'),
      fix: t('Tepside dinlenmeyi uzat ve çukurlarken hamuru fazla bastırıp söndürme.', 'Give it a longer pan rest and do not deflate it when dimpling.'),
    },
    {
      problem: t('Alt yüz soluk', 'Pale bottom'),
      fix: t('Tepsiyi alt rafa al veya metal tepsi kullan.', 'Move the pan to a lower shelf or use a metal pan.'),
    },
  ],
  methods: {
    baseBuild: 'direct',
    builds: {
      direct: true,
      poolish: { flourPct: 30, hydrationPct: 100, yeastPct: 0.1, finalYeastPct: 0.4, hours: [12, 16], tempC: [18, 21] },
      partialBiga: { flourPct: 30, hydrationPct: 50, yeastPct: 0.33, finalYeastPct: 0.4, hours: [16, 18], tempC: [16, 18] },
      fullBiga: { flourPct: 100, hydrationPct: 45, yeastPct: 0.33, finalYeastPct: 0, hours: [16, 18], tempC: [16, 18] },
      sourdough: {
        levainPct: 20,
        feed: { starter: 1, flour: 2, water: 2 },
        starterHydrationPct: 100,
        finalYeastPct: 0,
        hours: [6, 8],
        tempC: [24, 26],
      },
    },
    cold: coldSupport(
      'fold3',
      ['bulk'],
      [8, 24],
      16,
      [60, 90],
      t(
        "King Arthur bu focaccia'yı tarifin kendi maya oranıyla 8–24 saat buzdolabında bekletip ardından 2–3 saat tepside mayalandırıyor. Oranı kendin gir.",
        "King Arthur refrigerates this focaccia for 8–24 hours with the recipe's own yeast, then gives it a 2–3 hour pan rise. Enter your own amount.",
      ),
    ),
    noKnead: {
      replaces: ['mix', 'rest1', 'fold1', 'rest2', 'fold2', 'rest3', 'fold3', 'bulk'],
      restHours: [10, 12],
      yeastPct: 0.1,
    },
    reasons: {},
  },
  sources: [
    src(
      'https://www.kingarthurbaking.com/recipes/big-and-bubbly-focaccia-recipe',
      'Big and Bubbly Focaccia Recipe',
      'King Arthur Baking',
      'recipe',
      t(
        'Yaklaşık %79 su, %2,5 tuz, %1,4 şeker, %0,83 instant maya, %5 yağ; 8–24 saat buzdolabı ve 2–3 saat tepside mayalanma; yüzeyde yağ ve pul tuz.',
        'About 79 % water, 2.5 % salt, 1.4 % sugar, 0.83 % instant yeast, 5 % oil; 8–24 h in the fridge and a 2–3 h pan rise; oil and flaky salt on top.',
      ),
    ),
    S.kaRefrigerate,
    S.kaFeeding,
    S.kaNoKnead,
  ],
  adaptation: t(
    "Oranlar King Arthur Baking'in Big and Bubbly Focaccia tarifinden hesaplanmıştır. Tepsi yükü (yaklaşık 1,3 g/cm²) sayfada verilmez; tarifin hamur ağırlığı ve 23 × 23 cm tepsiden bizim hesapladığımız değerdir. Tarif tuzlu su (salamura) kullanmaz; biberiye kaynakta olmayan isteğe bağlı bir öneridir. Fırın sıcaklığı uygulamanın varsayımıdır.",
    "The ratios are worked out from King Arthur Baking's Big and Bubbly Focaccia. The dough load (about 1.3 g/cm²) is not stated on the page; we derived it from the recipe's dough weight and a 23 × 23 cm pan. The recipe uses no brine; rosemary is an optional suggestion not in the source. The oven temperature is the app's assumption.",
  ),
  safety: [RAW_DOUGH_NOTE],
  kitchenTested: false,
};
