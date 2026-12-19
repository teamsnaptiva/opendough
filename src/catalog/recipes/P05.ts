import type { CatalogRecipe } from '../../domain/types';
import { coldSupport, ing, N, NO_COLD_YEAST_SOURCE, RAW_DOUGH_NOTE, rest, S, src, step, t } from '../common';

export const P05: CatalogRecipe = {
  code: 'P05',
  category: 'pizza',
  name: t('Detroit', 'Detroit style'),
  description: t(
    'Yağlanmış dikdörtgen tepside mayalanan yüksek hidrasyonlu, kabarık pizza. Peynir tepsinin kenarlarına kadar yayılıp karamelize bir kenar oluşturur, sos peynirin üstüne şeritler halinde gelir.',
    'A puffy, high-hydration pizza proofed in an oiled rectangular pan. Cheese goes right to the pan edges to form a caramelised crust and the sauce goes on top of the cheese in stripes.',
  ),
  yieldText: t('1 tepsi (23 × 33 cm), yaklaşık 455 g hamur', '1 pan (23 × 33 cm), about 455 g dough'),
  unit: 'pan',
  defaultCount: 1,
  defaultPieceWeight: 455,
  shape: { kind: 'pan', pan: { shape: 'rect', widthCm: 23, depthCm: 33 }, loadGPerCm2: 0.6 },
  flourSpec: t('Ekmeklik un.', 'Bread flour.'),
  dough: [
    ing('flour', 'flour', 100, N.breadFlour),
    ing('water', 'water', 75, N.water),
    ing('salt', 'salt', 2, N.salt),
    ing('yeast', 'yeast', 0.8, N.yeast),
    ing('oil', 'oil', 4, N.oil),
  ],
  yeastType: 'instant',
  sections: [
    {
      id: 'topping',
      title: t('Üst malzeme (tepsi başına)', 'Topping (per pan)'),
      items: [
        {
          id: 'cheese',
          name: t('Küp doğranmış brick peyniri, beyaz çedar veya mozzarella', 'Cubed brick cheese, white cheddar or mozzarella'),
          gramsPerPiece: 220,
        },
        { id: 'pepperoni', name: t('Pepperoni', 'Pepperoni'), gramsPerPiece: 60 },
        { id: 'sauce', name: t('Domates sosu', 'Tomato sauce'), gramsPerPiece: 150 },
        { id: 'panoil', name: t('Tepsi yağı', 'Oil for the pan'), gramsPerPiece: 15 },
      ],
    },
  ],
  temperatures: { doughC: { min: 23, max: 26 }, roomC: { min: 22, max: 26 }, bakeC: { min: 250, max: 260 } },
  bakeMinutes: { min: 12, max: 25 },
  ovenTypes: ['home', 'pan'],
  steps: [
    step(
      'mix',
      'mix',
      'active',
      5,
      t('Karıştır', 'Mix'),
      t(
        'Kaba {adds} koy ve spatulayla kuru un kalmayana kadar karıştır. Hamur çok yapışkandır; yoğurmaya çalışma.',
        'Put {adds} in a bowl and stir with a spatula until no dry flour remains. The dough is very sticky; do not try to knead it.',
      ),
      {
        adds: [{ ing: 'water' }, { ing: 'leaven' }, { ing: 'flour' }, { ing: 'salt' }, { ing: 'oil' }],
        cue: t('Islak, yapışkan ve homojen hamur.', 'A wet, sticky, even dough.'),
      },
    ),
    rest('rest1', 30, t('Hamur gevşemiş ve hafif kabarmış.', 'The dough has relaxed and risen slightly.')),
    step(
      'pan',
      'shape',
      'active',
      2,
      t('Tepsiye al', 'Move to the pan'),
      t(
        'Tepsiyi {adds} ile yağla, hamuru ortasına koy ve parmak uçlarınla bastırarak yayabildiğin kadar yay. Köşelere ulaşmasa da zorlama.',
        'Oil the pan with {adds}, set the dough in the middle and press it out with your fingertips as far as it goes. Do not force it if it will not reach the corners yet.',
      ),
      { adds: [{ ing: 'topping:panoil' }], cue: t('Hamur geri çekiliyorsa dinlenmeye bırak.', 'If the dough springs back, let it rest.') },
    ),
    rest('rest2', 20),
    step(
      'stretch',
      'shape',
      'active',
      2,
      t('Köşelere kadar yay', 'Stretch into the corners'),
      t(
        'Gevşeyen hamuru parmak uçlarınla tepsinin dört köşesine ve kenarlarına kadar it.',
        'Push the relaxed dough into all four corners and along the edges with your fingertips.',
      ),
      { cue: t('Hamur tepsinin tabanını tamamen kaplıyor.', 'The dough covers the whole base of the pan.') },
    ),
    step(
      'proof',
      'proof',
      'passive',
      [60, 90],
      t('Tepside mayalandır', 'Proof in the pan'),
      t('Tepsinin üstünü kapat ve oda sıcaklığında ({room} °C) mayalandır.', 'Cover the pan and proof at room temperature ({room} °C).'),
      { cue: t('Hamur kabarık, yüzeyde kabarcıklar, belirgin şekilde yükselmiş.', 'Puffy dough with surface bubbles, clearly risen.') },
    ),
    step(
      'top',
      'top',
      'active',
      3,
      t('Peynir, malzeme ve sos', 'Cheese, toppings and sauce'),
      t(
        'Önce {adds} sırasıyla diz: peyniri tepsinin kenarlarına değecek şekilde kenara kadar yay, malzemeyi üstüne koy, sosu peynirin üstüne iki şerit halinde dök.',
        'Layer {adds} in that order: spread the cheese right up to and against the pan edges, add the toppings, then pour the sauce over the cheese in two stripes.',
      ),
      {
        perRound: true,
        adds: [{ ing: 'topping:cheese' }, { ing: 'topping:pepperoni' }, { ing: 'topping:sauce' }],
        cue: t('Peynir tepsi kenarına değiyor; sos şeritleri görünür.', 'The cheese touches the pan edges; the sauce stripes are visible.'),
      },
    ),
    step(
      'bake',
      'bake',
      'active',
      [12, 25],
      t('Pişir', 'Bake'),
      t(
        "Önceden 260 °C'ye ısıtılmış fırının alt rafında pişir. Peynir kenarda koyu kahverengi bir kabuk oluşturunca çıkar ve pizzayı hemen bir spatulayla tepsiden ayır.",
        'Bake on the lowest rack of an oven preheated to 260 °C. Take it out once the cheese has formed a dark brown crust at the edges and lift the pizza out of the pan with a spatula straight away.',
      ),
      {
        perRound: true,
        cue: t('Kenarda karamelize, çıtır peynir kabuğu; taban altın renkte.', 'Caramelised, crisp cheese crust at the edges; golden base.'),
      },
    ),
  ],
  cues: [
    t('Hamur kaşıkla karıştırılacak kadar ıslak.', 'The dough is wet enough to stir with a spoon.'),
    t('Tepsi mayalanmasının sonunda hamur hacmi belirgin şekilde artmış.', 'By the end of the pan proof the dough has clearly grown.'),
  ],
  equipment: [
    t('23 × 33 cm metal tepsi (koyu renkli çelik veya alüminyum)', '23 × 33 cm metal pan (dark steel or aluminium)'),
    t('Metal spatula', 'Metal spatula'),
    t('Spatula veya hamur kazıyıcı', 'Spatula or dough scraper'),
  ],
  bakeNotes: t(
    "America's Test Kitchen 260 °C'de (500 °F) yaklaşık 15 dakika, King Arthur ön pişirme dahil toplam 22–26 dakika verir. Koyu metal tepsi kenar kabuğunu hızlandırır.",
    "America's Test Kitchen bakes at 260 °C (500 °F) for about 15 minutes; King Arthur gives 22–26 minutes in total including a par-bake. A dark metal pan speeds up the cheese crust.",
  ),
  troubleshooting: [
    {
      problem: t('Hamur tepsiye yapışıyor', 'Dough sticks to the pan'),
      fix: t(
        'Tepsiyi daha bol yağla ve pişince bekletmeden spatulayla kenarları ayır.',
        'Oil the pan more generously and free the edges with a spatula as soon as it comes out.',
      ),
    },
    {
      problem: t('Kenarda peynir kabuğu oluşmuyor', 'No cheese crust at the edges'),
      fix: t('Peyniri tepsinin kenarına değecek şekilde koy ve alt rafta pişir.', 'Place the cheese against the pan edges and bake on the lowest rack.'),
    },
    {
      problem: t('İç kısım hamur kalıyor', 'Centre stays doughy'),
      fix: t(
        'Sosu azalt ve pişirmeyi birkaç dakika uzat; tepsi yükünü (g/cm²) düşür.',
        'Use less sauce and bake a few minutes longer; lower the pan load (g/cm²).',
      ),
    },
  ],
  methods: {
    baseBuild: 'direct',
    builds: {
      direct: true,
      poolish: { flourPct: 25, hydrationPct: 100, yeastPct: 0.15, finalYeastPct: 0.4, hours: [12, 16], tempC: [18, 21] },
      partialBiga: { flourPct: 30, hydrationPct: 50, yeastPct: 0.33, finalYeastPct: 0.4, hours: [16, 18], tempC: [16, 18] },
      fullBiga: { flourPct: 100, hydrationPct: 45, yeastPct: 0.33, finalYeastPct: 0, hours: [16, 18], tempC: [16, 18] },
    },
    cold: coldSupport('rest1', [], [12, 48], 24, [60, 120], NO_COLD_YEAST_SOURCE),
    noKnead: { replaces: ['mix', 'rest1'], restHours: [10, 12], yeastPct: 0.1 },
    reasons: { sourdough: 'yeastedStyle' },
  },
  sources: [
    src(
      'https://www.kingarthurbaking.com/recipes/weeknight-detroit-pizza-recipe',
      'Weeknight Detroit Pizza Recipe',
      'King Arthur Baking',
      'recipe',
      t(
        'Yüksek hidrasyonlu, yağlı tepside hazırlanan hamur; tepsi kenarına kadar brick peyniri, peynirin üstüne şerit şerit sos; 23 × 33 cm tepsi.',
        'High-hydration dough in an oiled pan; brick cheese against the pan edges, sauce spooned over the cheese in stripes; 9 × 13 in pan.',
      ),
    ),
    src(
      'https://www.americastestkitchen.com/recipes/9775-detroit-style-pizza/print',
      'Detroit-Style Pizza',
      "America's Test Kitchen",
      'recipe',
      t(
        "Peynir tepsi kenarına kadar, üstte üç şerit sos; 260 °C'de yaklaşık 15 dakika.",
        'Cheese to the pan edges and three strips of sauce on top; about 15 minutes at 260 °C.',
      ),
    ),
    src(
      'https://en.wikipedia.org/wiki/Detroit-style_pizza',
      'Detroit-style pizza',
      'Wikipedia',
      'recipe',
      t(
        'Mavi çelik tepsiler, kenara kadar brick peyniri ve karamelize kenar, üstte "yarış şeridi" sos.',
        'Blue-steel trays, brick cheese to the edges for a caramelised frico, sauce on top in "racing stripes".',
      ),
    ),
    S.kaNoKnead,
    S.pmqLehmann,
  ],
  adaptation: t(
    "Ev uyarlamasıdır. %75 su, %4 yağ ve 23 × 33 cm tepsi King Arthur ve America's Test Kitchen tariflerine dayanır; sıkça anılan 25 × 35 cm tepsi incelenen kaynaklarda doğrulanmadı. Tepsi yükü (0,6 g/cm²) hiçbir kaynakta verilmiyor, uygulamanın varsayımıdır ve düzenlenebilir. Yoğurmasız seçenekteki %0,1 maya King Arthur'ın yoğurmasız ekmeğindeki oranı (600 g una 1/4 çay kaşığı) izler.",
    "A home adaptation. The 75 % water, 4 % oil and 23 × 33 cm pan come from the King Arthur and America's Test Kitchen recipes; the often-quoted 10 × 14 in pan was not confirmed in the sources reviewed. The pan load (0.6 g/cm²) is not stated by any source; it is an app assumption and can be edited. The 0.1 % yeast in the no-knead option follows King Arthur's no-knead bread (1/4 tsp per 600 g flour).",
  ),
  safety: [RAW_DOUGH_NOTE],
  kitchenTested: false,
};
