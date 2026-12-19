import type { CatalogRecipe } from '../../domain/types';
import { coldSupport, ing, N, RAW_DOUGH_NOTE, S, src, step, t } from '../common';

export const P04: CatalogRecipe = {
  code: 'P04',
  category: 'pizza',
  name: t('New Haven (apizza)', 'New Haven style (apizza)'),
  description: t(
    'Yağsız, şekersiz hamurla yapılan, çok ince ve oval açılan, tabanı ve kenarı kömür fırını gibi kararıncaya kadar kızaran, dişe gelen ve çiğnemesi bol pizza.',
    'A lean dough with no oil or sugar, stretched very thin into an oval, baked until the base and rim char as in a coal oven, with a chewy bite.',
  ),
  yieldText: t('2 × 200 g beze, yaklaşık 34 × 24 cm oval pizzalar', '2 × 200 g balls for oval pizzas of about 34 × 24 cm'),
  unit: 'piece',
  defaultCount: 2,
  defaultPieceWeight: 200,
  shape: { kind: 'oval', lengthCm: 34, widthCm: 24 },
  flourSpec: t('Yüksek proteinli ekmeklik un; uzun soğuk fermantasyona dayanıklı olmalı.', 'High-protein bread flour that can handle a long cold ferment.'),
  dough: [ing('flour', 'flour', 100, N.breadFlour), ing('water', 'water', 63, N.water), ing('salt', 'salt', 2.5, N.salt), ing('yeast', 'yeast', 0.4, N.yeast)],
  yeastType: 'instant',
  sections: [
    {
      id: 'topping',
      title: t('Üst malzeme ("tomato pie" önerisi)', 'Topping ("tomato pie" suggestion)'),
      items: [
        { id: 'tomato', name: t('Ezilmiş domates', 'Crushed tomatoes'), gramsPerPiece: 80 },
        { id: 'pecorino', name: t('Rendelenmiş pecorino veya parmesan', 'Grated pecorino or parmesan'), gramsPerPiece: 15 },
        { id: 'oil', name: t('Zeytinyağı', 'Olive oil'), gramsPerPiece: 8 },
        { id: 'oregano', name: t('Kuru kekik', 'Dried oregano'), gramsPerPiece: 1 },
      ],
    },
  ],
  temperatures: { doughC: { min: 22, max: 25 }, roomC: { min: 20, max: 24 }, bakeC: { min: 260, max: 340 } },
  bakeMinutes: { min: 7, max: 10 },
  ovenTypes: ['home', 'stoneDeck'],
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
        cue: t('Sıkı, dağınık hamur.', 'A firm, shaggy dough.'),
      },
    ),
    step(
      'knead',
      'knead',
      'active',
      10,
      t('Yoğur', 'Knead'),
      t('Hamuru pürüzsüz ve elastik olana kadar yoğur.', 'Knead until the dough is smooth and elastic.'),
      { cue: t('İnce bir zar gibi gerilebiliyor.', 'It stretches into a thin membrane.') },
    ),
    step(
      'bulk',
      'bulk',
      'passive',
      120,
      t('Toplu mayalanma', 'Bulk rise'),
      t('Kabı kapat ve oda sıcaklığında ({room} °C) beklet.', 'Cover and leave at room temperature ({room} °C).'),
      { cue: t('Hacim yaklaşık iki katı.', 'About doubled in volume.') },
    ),
    step(
      'divide',
      'divide',
      'active',
      3,
      t('Bezele', 'Divide and ball'),
      t('Hamuru tartarak {count} eşit parçaya ayır ve gergin bezeler yap.', 'Divide the dough by weight into {count} equal pieces and shape taut balls.'),
      { cue: t('Bezeler pürüzsüz ve sıkı.', 'Smooth, tight balls.') },
    ),
    step(
      'proof',
      'proof',
      'passive',
      [60, 120],
      t('Beze mayalanması', 'Ball proof'),
      t('Bezeleri kapalı kapta oda sıcaklığında mayalandır.', 'Proof the balls in a covered container at room temperature.'),
      { cue: t('Bezeler yumuşamış ve hafifçe yayılmış.', 'The balls have softened and spread a little.') },
    ),
    step(
      'open',
      'shape',
      'active',
      3,
      t('İnce oval aç', 'Stretch into a thin oval'),
      t(
        'Bezeyi unlu tezgahta düzleştir ve elle gererek çok ince, düzensiz bir ovale aç; yalnızca dar bir kenar bırak.',
        'Flatten the ball on a floured counter and stretch it by hand into a very thin, irregular oval with only a narrow rim.',
      ),
      { perRound: true, cue: t('Hamur neredeyse yarı saydam, kenar ince.', 'Almost translucent dough with a thin rim.') },
    ),
    step(
      'top',
      'top',
      'active',
      1,
      t('Hafif malzeme', 'Light topping'),
      t('Her pizzaya {adds} koy; malzemeyi az tut.', 'Top each pizza with {adds}; keep it light.'),
      {
        perRound: true,
        adds: [{ ing: 'topping:tomato' }, { ing: 'topping:pecorino' }, { ing: 'topping:oil' }, { ing: 'topping:oregano' }],
      },
    ),
    step(
      'bake',
      'bake',
      'active',
      [7, 10],
      t('Kızart', 'Bake to a char'),
      t(
        "King Arthur'ın ev yöntemiyle önceden ısıtılmış çelik üzerinde 260 °C'de pişir ve son dakikalarda ızgarayı aç; alt ve üst yer yer kararınca çıkar.",
        "Following King Arthur's home method, bake on a preheated steel at 260 °C and switch on the broiler for the last minutes; take it out when the top and bottom are charred in spots.",
      ),
      { perRound: true, cue: t('Taban ve kenarda kömürleşmiş benekler, iç kısım çiğnemesi bol.', 'Charred spots on the base and rim, chewy inside.') },
    ),
  ],
  cues: [
    t('Soğuk fermantasyondan çıkan hamur kabarcıklı ve hafif ekşi kokulu.', 'Dough out of a cold ferment is bubbly and smells slightly tangy.'),
    t('Açılmış hamur ışığı geçiriyor ama yırtılmıyor.', 'Stretched dough lets light through without tearing.'),
  ],
  equipment: [
    t('Pizza çeliği veya taşı', 'Pizza steel or stone'),
    t('Izgara (üst rezistans) özellikli fırın', 'Oven with a broiler (top element)'),
    t('Uzun pizza küreği (oval pizza için)', 'Long pizza peel (for the oval shape)'),
  ],
  bakeNotes: t(
    'New Haven pizzacıları kömür fırınında 340 °C üzerinde pişirir (Wikipedia). King Arthur ev için çelik ve ızgarayla 260 °C kullanır; uygulamanın standart akışı aynı gün biter, ancak kaynak 48 saat ve üzeri soğuk fermantasyon önerir.',
    "New Haven pizzerias bake in coal ovens above 340 °C (Wikipedia). King Arthur uses a steel and broiler at 260 °C at home; the app's standard flow finishes the same day, but the source recommends 48 hours or more of cold fermentation.",
  ),
  troubleshooting: [
    {
      problem: t('Kararma yok, taban soluk', 'No char, pale base'),
      fix: t(
        'Çeliği en az 45 dakika ön ısıt ve pizzayı ızgaraya daha yakın raf seviyesine al.',
        'Preheat the steel for at least 45 minutes and move the pizza to a rack closer to the broiler.',
      ),
    },
    {
      problem: t('Hamur açarken geri çekiliyor', 'Dough springs back when stretching'),
      fix: t(
        'Bezeleri 15 dakika daha dinlendir; soğuk fermantasyonlu hamuru tamamen ısınmadan açma.',
        'Rest the balls 15 more minutes; do not stretch cold-fermented dough until it has fully warmed up.',
      ),
    },
    {
      problem: t('Taban sert ve kuru', 'Base is hard and dry'),
      fix: t('Pişirme süresini kısalt; ince hamur çok çabuk kurur.', 'Shorten the bake; thin dough dries out very quickly.'),
    },
  ],
  methods: {
    baseBuild: 'direct',
    builds: {
      direct: true,
      poolish: { flourPct: 30, hydrationPct: 100, yeastPct: 0.15, finalYeastPct: 0.2, hours: [12, 16], tempC: [18, 21] },
      partialBiga: { flourPct: 30, hydrationPct: 45, yeastPct: 0.33, finalYeastPct: 0.2, hours: [16, 18], tempC: [16, 18] },
    },
    cold: coldSupport(
      'divide',
      ['proof'],
      [48, 96],
      48,
      [120, 180],
      t(
        "King Arthur'ın New Haven tarifi 48 saat ve üzeri soğuk fermantasyon için yaklaşık %0,4 instant maya kullanıyor. Oranı kendin gir.",
        "King Arthur's New Haven recipe uses about 0.4 % instant yeast for a cold ferment of 48 hours or more. Enter your own amount.",
      ),
    ),
    reasons: { fullBiga: 'fullBigaLowWater', sourdough: 'yeastedStyle', noKnead: 'noKneadThinDough' },
  },
  sources: [
    src(
      'https://www.kingarthurbaking.com/recipes/new-haven-style-pizza-recipe',
      'New Haven-Style Pizza Recipe',
      'King Arthur Baking',
      'recipe',
      t(
        'Kömür fırını New Haven pizzasının ev uyarlaması: yağsız hamur, uzun soğuk fermantasyon, çok ince açma, çelik ve ızgarayla kararan alt ve üst.',
        'Home take on coal-oven New Haven pizza: lean dough, long cold ferment, stretched very thin, charred top and bottom with a steel and broiler.',
      ),
    ),
    src(
      'https://en.wikipedia.org/wiki/New_Haven%E2%80%93style_pizza',
      'New Haven–style pizza',
      'Wikipedia',
      'recipe',
      t(
        '"Apizza": ince, çoğunlukla uzunca, kömür fırınında kararan çiğnemesi bol hamur; 1925, Frank Pepe.',
        '"Apizza": thin, often oblong, charred chewy crust from coal ovens; Frank Pepe, 1925.',
      ),
    ),
    S.weekendBakery,
    S.gozneyBiga,
  ],
  adaptation: t(
    "Ev uyarlamasıdır. %63 su, %2,5 tuz, %0,4 instant maya ve 200 g bezeler King Arthur'ın tarifinden hesaplanan oranlara yakındır. King Arthur pizzayı yuvarlak açar; oval biçim Wikipedia'daki tanımdan alındı. Uygulamanın standart akışı aynı gün bitecek şekilde kısaltıldı; kaynağa yakın sonuç için soğuk fermantasyonu seç.",
    "A home adaptation. The 63 % water, 2.5 % salt, 0.4 % instant yeast and 200 g balls are close to the proportions worked out from King Arthur's recipe. King Arthur shapes a round pizza; the oval follows the Wikipedia description. The app's standard flow is shortened to finish the same day; choose cold fermentation for a result closer to the source.",
  ),
  safety: [RAW_DOUGH_NOTE],
  kitchenTested: false,
};
