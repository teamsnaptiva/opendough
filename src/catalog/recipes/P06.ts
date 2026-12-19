import type { CatalogRecipe } from '../../domain/types';
import { coldSupport, ing, N, RAW_DOUGH_NOTE, S, src, step, t } from '../common';

export const P06: CatalogRecipe = {
  code: 'P06',
  category: 'pizza',
  name: t('Roma tonda', 'Roman tonda'),
  description: t(
    'Oklavayla kâğıt inceliğinde açılan, kenarsız, düşük hamur yüklü ve çıtır ("scrocchiarella") tabanlı yuvarlak Roma pizzası. Hamurdaki yağ gevrekliğe katkı verir.',
    'Round Roman pizza rolled paper-thin with a rolling pin: no raised rim, a low dough load and a crisp ("scrocchiarella") base. Oil in the dough adds to the crunch.',
  ),
  yieldText: t('2 × 180 g beze, yaklaşık 30 cm ince pizzalar', '2 × 180 g balls for thin pizzas of about 30 cm'),
  unit: 'piece',
  defaultCount: 2,
  defaultPieceWeight: 180,
  shape: { kind: 'round', diameterCm: 30 },
  flourSpec: t(
    'Orta güçte un. Silvio Cicchi orta güçte un önerir; çok güçlü un oklavada geri çekilir.',
    'Medium-strength flour. Silvio Cicchi recommends a medium-strength flour; a very strong flour springs back under the rolling pin.',
  ),
  dough: [
    ing('flour', 'flour', 100, N.flour),
    ing('water', 'water', 58, N.water),
    ing('salt', 'salt', 2.2, N.salt),
    ing('oil', 'oil', 2, N.oil),
    ing('yeast', 'yeast', 0.15, N.yeast),
  ],
  yeastType: 'instant',
  sections: [
    {
      id: 'topping',
      title: t('Üst malzeme (öneri)', 'Topping (suggestion)'),
      items: [
        { id: 'sauce', name: t('Domates sosu', 'Tomato sauce'), gramsPerPiece: 60 },
        { id: 'mozzarella', name: t('Mozzarella', 'Mozzarella'), gramsPerPiece: 70 },
        { id: 'oil', name: t('Zeytinyağı', 'Olive oil'), gramsPerPiece: 5 },
      ],
    },
  ],
  temperatures: { doughC: { min: 22, max: 25 }, roomC: { min: 20, max: 25 }, bakeC: { min: 250, max: 320 } },
  bakeMinutes: { min: 3, max: 8 },
  ovenTypes: ['home', 'stoneDeck', 'singlePizza'],
  steps: [
    step(
      'mix',
      'mix',
      'active',
      5,
      t('Karıştır', 'Mix'),
      t('Kaba {adds} koy ve kuru un kalmayana kadar karıştır.', 'Put {adds} in a bowl and mix until no dry flour remains.'),
      {
        adds: [{ ing: 'water' }, { ing: 'leaven' }, { ing: 'flour' }, { ing: 'salt' }],
        cue: t('Sıkı, dağınık bir hamur; kuru un yok.', 'A firm, shaggy dough with no dry flour.'),
      },
    ),
    step(
      'knead',
      'knead',
      'active',
      10,
      t('Yağı ekle ve yoğur', 'Add the oil and knead'),
      t('Hamura {adds} ekle ve pürüzsüz, sıkı bir hamur olana kadar yoğur.', 'Add {adds} to the dough and knead until smooth and firm.'),
      {
        adds: [{ ing: 'oil' }],
        cue: t('Düşük hidrasyonlu hamur pürüzsüz, yapışmıyor.', 'The low-hydration dough is smooth and not sticky.'),
      },
    ),
    step(
      'bulk',
      'bulk',
      'passive',
      120,
      t('Toplu mayalanma', 'Bulk rise'),
      t('Hamuru kapalı kapta oda sıcaklığında ({room} °C) beklet.', 'Leave the dough covered at room temperature ({room} °C).'),
      { cue: t('Hacmi hafifçe artmış, yüzeyi gevşemiş.', 'Slightly grown, the surface has relaxed.') },
    ),
    step(
      'divide',
      'divide',
      'active',
      3,
      t('Bezele', 'Divide and ball'),
      t(
        'Hamuru tartarak eşit {count} bezeye ayır ve her birini sıkı bir bezeye toparla.',
        'Divide the dough by weight into {count} equal pieces and shape each into a tight ball.',
      ),
      { cue: t('Bezelerin yüzeyi gergin, dikişi altta.', 'Taut surfaces, seams underneath.') },
    ),
    step(
      'proof',
      'proof',
      'passive',
      [240, 360],
      t('Bezeleri mayalandır', 'Proof the balls'),
      t(
        'Bezeleri kapalı kapta mayalandır. Silvio Cicchi aynı gün toplam 6–8 saatlik fermantasyon kullanır.',
        'Proof the balls in a covered container. Silvio Cicchi uses a same-day fermentation of 6–8 hours in total.',
      ),
      {
        cue: t('Bezeler yumuşamış ve biraz büyümüş; oklavada geri çekilmiyor.', 'Balls softened and grown a little; they no longer spring back under the pin.'),
      },
    ),
    step(
      'roll',
      'shape',
      'active',
      3,
      t('Oklavayla kâğıt inceliğinde aç', 'Roll paper-thin'),
      t(
        'Bezeyi unlu tezgahta önce elle düzleştir, sonra oklavayla kenara kadar kâğıt inceliğinde aç. Tondada kabarık kenar bırakılmaz.',
        'Flatten the ball by hand on a floured counter, then roll it paper-thin right to the edge with a rolling pin. A tonda has no raised rim.',
      ),
      { perRound: true, cue: t('Taban her yerde eşit ve çok ince, kenar kabarık değil.', 'Evenly very thin everywhere, no puffy rim.') },
    ),
    step(
      'top',
      'top',
      'active',
      1,
      t('Hafif malzeme', 'Light topping'),
      t(
        'Her pizzaya {adds} koy; ince tabanı ağırlaştırmamak için az malzeme kullan.',
        'Top each pizza with {adds}; keep it light so the thin base stays crisp.',
      ),
      { perRound: true, adds: [{ ing: 'topping:sauce' }, { ing: 'topping:mozzarella' }, { ing: 'topping:oil' }] },
    ),
    step(
      'bake',
      'bake',
      'active',
      [3, 8],
      t('Çıtır pişir', 'Bake crisp'),
      t(
        "Önceden ısıtılmış taş veya çelik üzerinde pişir. Dishcrawl yaklaşık 300 °C'de 3 dakika pişirir; ev fırınında süre daha uzundur.",
        'Bake on a preheated stone or steel. Dishcrawl bakes at about 300 °C for 3 minutes; a home oven takes longer.',
      ),
      { perRound: true, cue: t('Taban baştan sona sert ve çıtır, kenarlar hafif kızarık.', 'Base firm and crisp throughout, edges lightly browned.') },
    ),
  ],
  cues: [
    t('Hamur %58 hidrasyonda sıkı ve kuru dokunuşlu.', 'At 58 % hydration the dough is firm and dry to the touch.'),
    t('Açılmış taban ışığa tutulunca neredeyse saydam.', 'The rolled base is almost translucent against the light.'),
  ],
  equipment: [
    t('Oklava', 'Rolling pin'),
    t('Pizza taşı veya çeliği', 'Pizza stone or steel'),
    t('Pizza küreği', 'Pizza peel'),
    t('0,01 g hassasiyetli terazi (düşük maya oranı için)', 'Scale with 0.01 g resolution (for the small yeast amount)'),
  ],
  bakeNotes: t(
    'İncelenen kaynaklar tonda çapı vermiyor; 30 cm bu uygulamanın varsayımıdır. Düşük hamur yükü ve yüksek ısı çıtırlığı belirler.',
    "The sources reviewed give no tonda diameter; 30 cm is this app's assumption. A low dough load and high heat give the crunch.",
  ),
  troubleshooting: [
    {
      problem: t('Oklavada geri çekiliyor', 'Springs back under the pin'),
      fix: t('Bezeleri 20–30 dakika daha dinlendir; gerekirse daha zayıf un kullan.', 'Rest the balls another 20–30 minutes; use a weaker flour if needed.'),
    },
    {
      problem: t('Taban çıtır değil, yumuşak', 'Base soft rather than crisp'),
      fix: t('Daha ince aç, malzemeyi azalt ve taşı daha uzun ön ısıt.', 'Roll thinner, use less topping and preheat the stone longer.'),
    },
    {
      problem: t('Taban kabarcık yapıyor', 'Base blisters into bubbles'),
      fix: t('Açtıktan sonra tabanı çatalla birkaç yerden del.', 'Dock the rolled base with a fork in a few places.'),
    },
  ],
  methods: {
    baseBuild: 'direct',
    builds: {
      direct: true,
      partialBiga: { flourPct: 30, hydrationPct: 45, yeastPct: 0.33, finalYeastPct: 0.1, hours: [16, 18], tempC: [16, 18] },
      poolish: { flourPct: 30, hydrationPct: 100, yeastPct: 0.1, finalYeastPct: 0.1, hours: [12, 16], tempC: [18, 21] },
    },
    cold: coldSupport(
      'divide',
      ['proof'],
      [18, 24],
      20,
      [180, 240],
      t(
        'Dishcrawl yaklaşık %0,15 kuru maya ile 20 saat buzdolabı ve 4 saat oda sıcaklığı kullanıyor. Oranı kendin gir.',
        'Dishcrawl uses about 0.15 % dry yeast with 20 h in the fridge and 4 h at room temperature. Enter your own amount.',
      ),
    ),
    reasons: { fullBiga: 'fullBigaLowWater', sourdough: 'yeastedStyle', noKnead: 'noKneadThinDough' },
  },
  sources: [
    src(
      'https://en.wikipedia.org/wiki/Roman_pizza',
      'Roman pizza',
      'Wikipedia',
      'recipe',
      t(
        'Tonda: ince tabanlı yuvarlak Roma pizzası; hamurdaki yağ çıtır tabana katkı verir.',
        'Tonda: thin-based round Roman pizza; oil in the dough adds to the crisp base.',
      ),
    ),
    src(
      'https://dishcrawl.com/tonda-romana-recipe/',
      'Tonda Romana (aka Scrocchiarella) Pizza Dough Recipe',
      'Dishcrawl',
      'recipe',
      t(
        "Düşük hidrasyon (%56), az zeytinyağı, oklavayla kâğıt inceliğinde açma, yaklaşık 300 °C'de 3 dk.",
        'Low hydration (56 %), a little olive oil, rolled paper-thin, about 3 min at roughly 300 °C.',
      ),
    ),
    src(
      'https://www.silviocicchi.com/pizzachef/pizza-alla-romana-ricetta-della-scrocchiarella/?lang=en',
      'Pizza alla Romana Recipe scrocchiarella',
      'Silvio Cicchi',
      'recipe',
      t(
        'Orta güçte un, %60 hidrasyon, hamurda yağ, 250 g bezeler, aynı gün 6–8 saat.',
        'Medium-strength flour, 60 % hydration, oil in the dough, 250 g balls, 6–8 h the same day.',
      ),
    ),
    S.weekendBakery,
    S.gozneyBiga,
  ],
  adaptation: t(
    'Kaynaklardaki aralıkların ortasında bir ev uyarlamasıdır: %58 su (%56–60), %2,2 tuz (%2,0–2,4), %2 yağ (%1,1–3,2) ve %0,15 maya. 180 g beze ve 30 cm çap bu uygulamanın seçimidir; kaynaklar çap vermez. Geleneksel standart değildir.',
    "A home adaptation in the middle of the source ranges: 58 % water (56–60 %), 2.2 % salt (2.0–2.4 %), 2 % oil (1.1–3.2 %) and 0.15 % yeast. The 180 g ball and 30 cm diameter are this app's choices; the sources give no diameter. Not a traditional standard.",
  ),
  safety: [RAW_DOUGH_NOTE],
  kitchenTested: false,
};
