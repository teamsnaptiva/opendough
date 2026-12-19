import type { CatalogRecipe } from '../../domain/types';
import { coldSupport, homeFlow, ing, N, RAW_DOUGH_NOTE, S, src, step, t } from '../common';

export const P03: CatalogRecipe = {
  code: 'P03',
  category: 'pizza',
  reference: true,
  name: t('New York', 'New York style'),
  description: t(
    'Yağlı ve hafif şekerli hamurla, eşit inceltilmiş, katlanabilir tabanlı geniş dilimli pizza. Ev versiyonu iki bezelik başlangıç örneğidir.',
    'A pizza with an oiled, lightly sweetened dough and an evenly thin, foldable base cut into wide slices. The home version is a two-ball starter example.',
  ),
  yieldText: t('2 × 253 g beze, yaklaşık 30 cm pizzalar, 8 dilim', '2 × 253 g balls for pizzas of about 30 cm, 8 slices'),
  unit: 'piece',
  defaultCount: 2,
  defaultPieceWeight: 253,
  shape: { kind: 'round', diameterCm: 30 },
  slices: 8,
  flourSpec: t(
    'Yüksek proteinli ekmeklik un. New York pizzacıları genellikle yüksek glutenli un kullanır (Wikipedia).',
    'High-protein bread flour. New York pizzerias usually use high-gluten flour (Wikipedia).',
  ),
  dough: [
    ing('flour', 'flour', 100, N.flour),
    ing('water', 'water', 63, N.water),
    ing('salt', 'salt', 2, N.salt),
    ing('yeast', 'yeast', 2 / 3, N.yeast),
    ing('oil', 'oil', 2, N.oil),
    ing('sugar', 'sugar', 1, N.sugar),
  ],
  yeastType: 'instant',
  sections: [
    {
      id: 'topping',
      title: t('Üst malzeme (öneri)', 'Topping (suggestion)'),
      items: [
        { id: 'sauce', name: t('Pişmemiş domates sosu', 'Uncooked tomato sauce'), gramsPerPiece: 80 },
        { id: 'mozzarella', name: t('Rendelenmiş az nemli mozzarella', 'Shredded low-moisture mozzarella'), gramsPerPiece: 110 },
        { id: 'parmesan', name: t('Parmesan', 'Parmesan'), gramsPerPiece: 8 },
      ],
    },
  ],
  temperatures: { doughC: { min: 22, max: 25 }, roomC: { min: 21, max: 25 }, bakeC: { min: 250, max: 300 } },
  bakeMinutes: { min: 6, max: 10 },
  ovenTypes: ['home', 'stoneDeck', 'singlePizza'],
  steps: [
    ...homeFlow({
      mixMinutes: 5,
      autolyseMinutes: 15,
      kneadMinutes: 10,
      rests: [20, 20, 20],
      foldMinutes: 1,
      divideMinutes: 3,
      proof: [60, 90],
      firstAdds: [{ ing: 'sugar' }],
      lateAdds: [{ ing: 'oil' }],
      pieceWord: t('bezeye', 'balls'),
    }),
    step(
      'open',
      'shape',
      'active',
      3,
      t('Eşit incelt', 'Stretch evenly thin'),
      t(
        'Bezeyi unlu tezgahta parmak uçlarıyla düzleştir, sonra elinin üstünde çevirerek gerdir. Tabanı merkezden kenara kadar eşit inceltip yalnızca ince bir kenar bırak; merkez kenardan ince kalmamalı.',
        'Flatten the ball with your fingertips on a floured counter, then stretch it over your knuckles while turning. Keep the base evenly thin from centre to edge with only a narrow rim; the centre should not be thinner than the edge.',
      ),
      { perRound: true, cue: t('Işığa tutunca eşit yarı saydam, delik yok.', 'Evenly translucent against the light, no holes.') },
    ),
    step(
      'top',
      'top',
      'active',
      1,
      t('Sos ve peynir', 'Sauce and cheese'),
      t('Her pizzaya {adds} koy; sosu ince ve eşit yay.', 'Top each pizza with {adds}; spread the sauce thin and even.'),
      { perRound: true, adds: [{ ing: 'topping:sauce' }, { ing: 'topping:mozzarella' }, { ing: 'topping:parmesan' }] },
    ),
    step(
      'bake',
      'bake',
      'active',
      [6, 10],
      t('Pişir', 'Bake'),
      t(
        'Önceden ısıtılmış taş veya çelik üzerinde pişir. King Arthur ev fırını için 260 °C (500 °F) ve sonda ızgara kullanır; altı benekli kızarınca çıkar.',
        'Bake on a preheated stone or steel. King Arthur uses 260 °C (500 °F) in a home oven with the broiler at the end; take it out when the underside is spotted brown.',
      ),
      {
        perRound: true,
        cue: t('Dilim ucundan tutunca ortadan katlanıyor ama kırılmıyor.', 'Held by the crust, a slice folds down the middle without cracking.'),
      },
    ),
  ],
  cues: [
    t('Yağ yedirildikten sonra hamur parlak ve ipeksi.', 'Once the oil is in, the dough is glossy and silky.'),
    t('Mayalanan bezeler yumuşak ve hafif kubbeli.', 'Proofed balls are soft and slightly domed.'),
  ],
  equipment: [
    t('Pizza taşı veya çeliği', 'Pizza stone or steel'),
    t('Pizza küreği', 'Pizza peel'),
    t('0,1 g hassasiyetli terazi', 'Scale with 0.1 g resolution'),
  ],
  bakeNotes: t(
    'New York pizzacıları 45–60 cm pizzaları 8 geniş dilime keser (Wikipedia). Ev versiyonunda 30 cm pizza 8 dilime bölünür; uygulama dilim genişliğini gösterir.',
    'New York pizzerias cut 45–60 cm pies into 8 wide slices (Wikipedia). The home version cuts a 30 cm pie into 8 slices; the app shows the slice width.',
  ),
  troubleshooting: [
    {
      problem: t('Dilim katlanınca kırılıyor', 'Slice cracks when folded'),
      fix: t(
        'Fazla pişmiş veya çok kurumuş: süreyi kısalt ya da yağ oranını biraz artır.',
        'Overbaked or too dry: shorten the bake or raise the oil a little.',
      ),
    },
    {
      problem: t('Orta kısım ıslak kalıyor', 'Centre stays soggy'),
      fix: t('Sosu inceltip azalt; taşı daha uzun ön ısıt.', 'Use less, thinner sauce; preheat the stone longer.'),
    },
    {
      problem: t('Hamur yağı emmiyor', 'Dough will not take the oil'),
      fix: t(
        'Yağı ancak gluten geliştikten sonra, yoğurmanın sonunda ve azar azar ekle.',
        'Add the oil only once the gluten has developed, at the end of kneading and a little at a time.',
      ),
    },
  ],
  methods: {
    baseBuild: 'direct',
    builds: {
      direct: true,
      partialBiga: { flourPct: 30, hydrationPct: 45, yeastPct: 0.33, finalYeastPct: 0.2, hours: [16, 18], tempC: [16, 18] },
      poolish: { flourPct: 30, hydrationPct: 100, yeastPct: 0.15, finalYeastPct: 0.2, hours: [12, 16], tempC: [18, 21] },
    },
    cold: coldSupport(
      'divide',
      ['proof'],
      [24, 72],
      24,
      [120, 180],
      t(
        "King Arthur'ın New York tarifi çok az instant maya (360 g una 1/4 çay kaşığı) kullanıp oda sıcaklığında 8–10 saat ya da buzdolabında 3 güne kadar bekletiyor. Oranı kendin gir.",
        "King Arthur's New York recipe uses very little instant yeast (1/4 tsp per 360 g flour) for 8–10 h at room temperature or up to 3 days in the fridge. Enter your own amount.",
      ),
    ),
    reasons: { fullBiga: 'fullBigaLowWater', sourdough: 'yeastedStyle', noKnead: 'noKneadNeedsWet' },
  },
  sources: [
    src(
      'https://www.kingarthurbaking.com/recipes/new-york-style-pizza-recipe',
      'New York-Style Pizza Recipe',
      'King Arthur Baking',
      'recipe',
      t(
        'Ev için New York hamuru: şeker ve yağ içerir, 13 inçlik pizzalar için 300 g bezeler, 260 °C ve ızgara.',
        'Home New York dough with sugar and oil, 300 g balls for 13-inch pies, 260 °C plus the broiler.',
      ),
    ),
    src(
      'https://en.wikipedia.org/wiki/New_York%E2%80%93style_pizza',
      'New York–style pizza',
      'Wikipedia',
      'recipe',
      t('Geniş, katlanabilir dilimler; yüksek glutenli un.', 'Wide, foldable slices; high-gluten flour.'),
    ),
    S.kaBakersPct,
    S.weekendBakery,
    S.gozneyBiga,
  ],
  adaptation: t(
    "Belirtimdeki iki bezelik başlangıç örneğidir (300 g un, 189 g su, 6 g tuz, 2 g instant maya, 6 g yağ, 3 g şeker). King Arthur'ın tarifi daha düşük su ve daha yüksek tuz, şeker ve yağ kullanır; bu ev versiyonu P11 akışını paylaşır, şekeri ilk suya ve yağı yoğurmanın sonuna ekler. Geleneksel standart değildir.",
    "The two-ball starter example from the specification (300 g flour, 189 g water, 6 g salt, 2 g instant yeast, 6 g oil, 3 g sugar). King Arthur's recipe uses less water and more salt, sugar and oil; this home version shares the P11 flow, adding the sugar with the first water and the oil at the end of kneading. Not a traditional standard.",
  ),
  safety: [RAW_DOUGH_NOTE],
  kitchenTested: false,
};
