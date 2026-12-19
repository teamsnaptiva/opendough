import type { CatalogRecipe, StepDef } from '../../domain/types';
import { coldSupport, ing, N, RAW_DOUGH_NOTE, rest, S, src, step, t } from '../common';

const coilFold = (id: string): StepDef =>
  step(
    id,
    'fold',
    'active',
    2,
    t('Bobin katlama', 'Coil fold'),
    t(
      'Islak ellerle hamuru ortasından kaldır, uçlarının kendi altına katlanmasına izin ver; kabı çeyrek çevirip tekrarla.',
      'With wet hands lift the dough from the middle and let its ends fold underneath; turn the container a quarter and repeat.',
    ),
    { cue: t('Hamur her katlamada daha güçlü ve kabarcıklı.', 'The dough gets stronger and bubblier with each fold.') },
  );

export const P07: CatalogRecipe = {
  code: 'P07',
  category: 'pizza',
  name: t('Roma in teglia', 'Roman pizza in teglia'),
  description: t(
    'Yüksek hidrasyonlu, katlamalarla güçlendirilen ve yağlanmış tepside mayalanıp pişen Roma usulü tepsi pizzası (al taglio). Hamur miktarı tepsi alanından hesaplanır.',
    'Roman pan pizza (al taglio): a high-hydration dough strengthened with folds, proofed and baked in an oiled pan. The dough amount is worked out from the pan area.',
  ),
  yieldText: t('1 tepsi 30 × 40 cm, yaklaşık 648 g hamur', '1 pan of 30 × 40 cm, about 648 g of dough'),
  unit: 'pan',
  defaultCount: 1,
  defaultPieceWeight: 648,
  shape: { kind: 'pan', pan: { shape: 'rect', widthCm: 30, depthCm: 40 }, loadGPerCm2: 0.54 },
  flourSpec: t(
    'Yüksek su emebilen güçlü un. Yüksek hidrasyon ve uzun fermantasyonu taşıyabilmeli.',
    'A strong, thirsty flour that can carry high hydration and a long fermentation.',
  ),
  dough: [
    ing('flour', 'flour', 100, N.flour),
    ing('water', 'water', 80, N.water),
    ing('salt', 'salt', 2, N.salt),
    ing('oil', 'oil', 4, N.oil),
    ing('yeast', 'yeast', 0.6, N.yeast),
  ],
  yeastType: 'instant',
  sections: [
    {
      id: 'topping',
      title: t('Üst malzeme (öneri)', 'Topping (suggestion)'),
      items: [
        { id: 'sauce', name: t('Domates sosu', 'Tomato sauce'), gramsPerPiece: 180 },
        { id: 'mozzarella', name: t('Mozzarella', 'Mozzarella'), gramsPerPiece: 200 },
        { id: 'oil', name: t('Zeytinyağı', 'Olive oil'), gramsPerPiece: 10 },
      ],
    },
  ],
  temperatures: { doughC: { min: 22, max: 25 }, roomC: { min: 20, max: 25 }, bakeC: { min: 240, max: 250 } },
  bakeMinutes: { min: 12, max: 13 },
  ovenTypes: ['home', 'pan'],
  steps: [
    step(
      'mix',
      'mix',
      'active',
      5,
      t('İlk karıştırma', 'First mix'),
      t(
        'Kaba {adds} koy ve kuru un kalmayana kadar karıştır. Suyun bir kısmı sonra eklenecek.',
        'Put {adds} in a bowl and mix until no dry flour remains. Part of the water goes in later.',
      ),
      {
        adds: [{ ing: 'water', share: [90, 100] }, { ing: 'leaven' }, { ing: 'flour' }],
        cue: t('Yapışkan, dağınık hamur; kuru un yok.', 'Sticky, shaggy dough with no dry flour.'),
      },
    ),
    rest('rest1', 20),
    step(
      'water2',
      'knead',
      'active',
      5,
      t('Tuz ve kalan su', 'Salt and the remaining water'),
      t(
        'Hamura {adds} ekle; suyu azar azar, her seferinde tamamen emilmesini bekleyerek yedir.',
        'Add {adds} to the dough; work the water in a little at a time, letting each addition absorb fully.',
      ),
      {
        adds: [{ ing: 'salt' }, { ing: 'water', share: 'rest' }],
        cue: t('Su emildi, hamur yeniden bir araya geldi.', 'The water is absorbed and the dough has come back together.'),
      },
    ),
    step(
      'oil',
      'knead',
      'active',
      3,
      t('Yağı yedir', 'Work in the oil'),
      t('{adds} ekle ve hamur tamamen emene kadar karıştır.', 'Add {adds} and mix until the dough has absorbed it.'),
      { adds: [{ ing: 'oil' }], cue: t('Yüzey parlak, yağ birikintisi yok.', 'Glossy surface, no pools of oil.') },
    ),
    rest('restA', 20),
    coilFold('foldA'),
    rest('restB', 20),
    coilFold('foldB'),
    rest('restC', 20),
    coilFold('foldC'),
    step(
      'bulk',
      'bulk',
      'passive',
      [120, 180],
      t('Toplu mayalanma', 'Bulk rise'),
      t(
        'Hamuru yağlanmış kapalı kapta oda sıcaklığında ({room} °C) beklet.',
        'Leave the dough in an oiled, covered container at room temperature ({room} °C).',
      ),
      { cue: t('Hacmi belirgin artmış, yüzeyde ve kenarda büyük kabarcıklar.', 'Clearly grown, with large bubbles on top and at the sides.') },
    ),
    step(
      'pan',
      'shape',
      'active',
      3,
      t('Tepsiye al', 'Move into the pan'),
      t(
        'Tepsiyi bolca yağla. Hamuru tepsiye çevir ve parmak uçlarınla, havasını almadan kenarlara doğru nazikçe yay.',
        'Oil the pan generously. Turn the dough into it and ease it towards the edges with your fingertips without knocking out the air.',
      ),
      {
        cue: t('Hamur tepsinin büyük kısmını kaplıyor, geri çekilirse dinlenmesini bekle.', 'The dough covers most of the pan; if it pulls back, let it rest.'),
      },
    ),
    step(
      'panproof',
      'proof',
      'passive',
      [60, 120],
      t('Tepsi mayası', 'Pan proof (tepsi mayası)'),
      t(
        'Hamuru tepside kapalı olarak mayalandır; gevşedikçe köşelere kadar ikinci kez yay.',
        'Proof the dough covered in the pan; as it relaxes, ease it into the corners a second time.',
      ),
      { cue: t('Hamur köşelere ulaşmış, kabarık ve yüzeyi kabarcıklı.', 'The dough reaches the corners, puffy with a bubbly surface.') },
    ),
    step(
      'dimple',
      'shape',
      'active',
      2,
      t('Nazikçe çukurla', 'Dimple gently'),
      t(
        'Yağlı parmak uçlarıyla yüzeyi nazikçe bastır; büyük kabarcıkları patlatmadan eşit kalınlık ver.',
        'Press the surface gently with oiled fingertips, evening out the thickness without bursting the big bubbles.',
      ),
      { perRound: true },
    ),
    step(
      'bake',
      'bake',
      'active',
      10,
      t('Fırın tabanında pişir', 'Bake on the oven floor'),
      t(
        'Yüzeye {adds} yay ve tepsiyi en yüksek sıcaklıktaki fırının tabanına koy.',
        'Spread {adds} over the top and put the pan on the floor of the oven at its highest setting.',
      ),
      { perRound: true, adds: [{ ing: 'topping:sauce' }, { ing: 'topping:oil' }], cue: t('Alt taraf kızarmış ve sert.', 'Underside browned and firm.') },
    ),
    step(
      'finish',
      'bake',
      'active',
      [2, 3],
      t('Peynir ve bitiriş', 'Cheese and finish'),
      t(
        '{adds} ekle ve tepsiyi fırının orta rafına alıp peynir eriyene kadar pişir.',
        'Add {adds}, move the pan to the middle rack and bake until the cheese melts.',
      ),
      { perRound: true, adds: [{ ing: 'topping:mozzarella' }], cue: t('Peynir erimiş, kenarlar koyu altın.', 'Cheese melted, edges deep golden.') },
    ),
  ],
  cues: [
    t(
      'Yüksek hidrasyonlu hamur ilk karıştırmada çok yapışkan; katlamalarla toparlanır.',
      'The high-hydration dough is very sticky at first and comes together with the folds.',
    ),
    t('Pişmiş kesitte büyük, düzensiz gözenekler ve çıtır bir taban.', 'A baked cross-section shows large irregular holes and a crisp base.'),
  ],
  equipment: [
    t('30 × 40 cm metal tepsi', '30 × 40 cm metal pan'),
    t('Yağlanmış, kapaklı mayalanma kabı', 'Oiled, lidded proofing container'),
    t('Hamur kazıyıcı', 'Dough scraper'),
  ],
  bakeNotes: t(
    'Scatti di Gusto ev tarifi en yüksek ev fırını sıcaklığında (240–250 °C veya üstü) 10 dakika tabanda, 2–3 dakika orta rafta pişirir. Başka tepsi ölçüsünde hamur miktarı g/cm² ile yeniden hesaplanır.',
    "The Scatti di Gusto home recipe bakes at the oven's maximum (240–250 °C or more): 10 minutes on the floor, then 2–3 minutes on the middle rack. For another pan size the dough is recalculated from g/cm².",
  ),
  troubleshooting: [
    {
      problem: t('Hamur tepside köşelere ulaşmıyor', 'Dough will not reach the corners'),
      fix: t('Zorlama; 15 dakika dinlendirip tekrar yay.', 'Do not force it; rest 15 minutes and stretch again.'),
    },
    {
      problem: t('Taban soluk ve yumuşak', 'Base pale and soft'),
      fix: t('Tepsiyi fırın tabanında daha uzun tut; koyu renkli metal tepsi kullan.', 'Leave the pan on the oven floor longer; use a dark metal pan.'),
    },
    {
      problem: t('Hamur dağılıyor, şekil tutmuyor', 'Dough slackens and will not hold shape'),
      fix: t('Katlama turlarını eksiksiz yap; gerekirse bir tur daha ekle.', 'Do all the fold rounds; add one more if needed.'),
    },
  ],
  methods: {
    baseBuild: 'direct',
    builds: {
      direct: true,
      poolish: { flourPct: 30, hydrationPct: 100, yeastPct: 0.1, finalYeastPct: 0.3, hours: [12, 16], tempC: [18, 21] },
      partialBiga: { flourPct: 30, hydrationPct: 45, yeastPct: 0.33, finalYeastPct: 0.3, hours: [16, 18], tempC: [16, 18] },
      fullBiga: { flourPct: 100, hydrationPct: 45, yeastPct: 0.33, finalYeastPct: 0, hours: [16, 18], tempC: [16, 18] },
    },
    cold: coldSupport(
      'foldC',
      ['bulk'],
      [15, 24],
      24,
      [60, 120],
      t(
        "Scatti di Gusto ev tarifi yaklaşık %0,9 kuru maya ile 4–5 °C'de 15–24 saat soğuk fermantasyon kullanıyor. Oranı kendin gir.",
        'The Scatti di Gusto home recipe uses about 0.9 % dry yeast with 15–24 h of cold fermentation at 4–5 °C. Enter your own amount.',
      ),
    ),
    noKnead: {
      replaces: ['mix', 'rest1', 'water2', 'oil', 'restA', 'foldA', 'restB', 'foldB', 'restC', 'foldC', 'bulk'],
      restHours: [10, 12],
      yeastPct: 0.1,
    },
    reasons: { sourdough: 'yeastedStyle' },
  },
  sources: [
    src(
      'https://www.americastestkitchen.com/cooksillustrated/articles/1281-introducing-pizza-al-taglio',
      'Pizza al Taglio',
      "America's Test Kitchen",
      'recipe',
      t(
        "%75/80/85 hidrasyon denenip %82'de karar kılınmış; katlamalar, gece boyu soğuk fermantasyon, tepside pişirme.",
        'Tested 75/80/85 % hydration and settled on 82 %; folds, overnight cold fermentation and a pan bake.',
      ),
    ),
    src(
      'https://www.scattidigusto.it/2020/05/31/lezioni-di-pizza-la-ricetta-della-teglia-ad-alta-idratazione-a-casa/',
      'Lezioni di Pizza. La ricetta della teglia ad alta idratazione a casa',
      'Scatti di Gusto',
      'recipe',
      t(
        '30 × 40 cm tek tepsi için %80 hidrasyon, katlamalar, 15–24 saat soğuk fermantasyon, iki aşamalı pişirme.',
        'One 30 × 40 cm pan: 80 % hydration, folds, 15–24 h cold fermentation, two-stage bake.',
      ),
    ),
    src(
      'https://www.scattidigusto.it/2021/02/12/pizza-bonci-in-teglia-ricetta-originale-e-lievitazione-occhio-a-5-errori/',
      '20 cose da sapere per replicare la pizza di Bonci a casa',
      'Scatti di Gusto',
      'recipe',
      t(
        'Bonci hamuru: yaklaşık %80 su ve ikinci su ekleme, %4 yağ, %2 tuz, %0,5–0,7 kuru maya.',
        "Bonci's dough: about 80 % water plus a second addition, 4 % oil, 2 % salt, 0.5–0.7 % dry yeast.",
      ),
    ),
    S.pmqLehmann,
    S.kaNoKnead,
    S.weekendBakery,
    S.gozneyBiga,
  ],
  adaptation: t(
    "Bonci hamuruna yakın bir ev uyarlamasıdır: %80 su (sonradan eklenen kısımla), %4 yağ, %2 tuz, %0,6 maya. Tepsi yükü 0,54 g/cm² kaynakta yazılı değildir; Scatti di Gusto'nun 30 × 40 cm tarifindeki malzeme ağırlıklarından hesaplanmıştır. Standart akış aynı gün biter; kaynaklar uzun soğuk fermantasyon kullanır, bu yüzden soğuk fermantasyon seçeneği önerilir.",
    "A home adaptation close to Bonci's dough: 80 % water (including the later addition), 4 % oil, 2 % salt, 0.6 % yeast. The 0.54 g/cm² pan load is not stated in the sources; it is calculated from the ingredient weights of Scatti di Gusto's 30 × 40 cm recipe. The standard flow finishes the same day; the sources use a long cold ferment, so the cold-fermentation option is recommended.",
  ),
  safety: [RAW_DOUGH_NOTE],
  kitchenTested: false,
};
