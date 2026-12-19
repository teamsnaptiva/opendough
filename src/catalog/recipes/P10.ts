import type { CatalogRecipe } from '../../domain/types';
import { coldSupport, ing, N, NO_COLD_YEAST_SOURCE, RAW_DOUGH_NOTE, S, src, step, t } from '../common';

export const P10: CatalogRecipe = {
  code: 'P10',
  category: 'pizza',
  name: t('Calzone', 'Calzone'),
  description: t(
    'İkiye katlanıp kenarı sıkıca kapatılan, fırında pişen yarım ay biçiminde dolgulu pizza. Dolgu miktarı, kapanma ve içinin ısınması kontrol edilir.',
    'An oven-baked, half-moon pizza folded over its filling with a tightly sealed edge. Filling amount, sealing and a hot centre are what to watch.',
  ),
  yieldText: t('2 × 280 g beze, yaklaşık 30 × 16 cm calzoneler', '2 × 280 g balls for calzones of about 30 × 16 cm'),
  unit: 'piece',
  defaultCount: 2,
  defaultPieceWeight: 280,
  shape: { kind: 'oval', lengthCm: 30, widthCm: 16 },
  flourSpec: t(
    'Ekmeklik veya pizza unu. Kapanırken yırtılmaması için iyi gelişmiş gluten gerekir.',
    'Bread or pizza flour. Well-developed gluten keeps it from tearing as it is sealed.',
  ),
  dough: [
    ing('flour', 'flour', 100, N.flour),
    ing('water', 'water', 63, N.water),
    ing('salt', 'salt', 2.5, N.salt),
    ing('sugar', 'sugar', 1.5, N.sugar),
    ing('yeast', 'yeast', 0.7, N.yeast),
  ],
  yeastType: 'instant',
  fillingLimitRatio: 0.8,
  sections: [
    {
      id: 'filling',
      title: t('Dolgu', 'Filling'),
      items: [
        { id: 'ricotta', name: t('Ricotta (süzülmüş)', 'Ricotta (drained)'), gramsPerPiece: 80 },
        { id: 'mozzarella', name: t('Mozzarella', 'Mozzarella'), gramsPerPiece: 70 },
        { id: 'ham', name: t('Pişmiş jambon', 'Cooked ham'), gramsPerPiece: 50 },
        { id: 'parmesan', name: t('Parmesan', 'Parmesan'), gramsPerPiece: 10 },
      ],
    },
  ],
  temperatures: { doughC: { min: 23, max: 26 }, roomC: { min: 21, max: 25 }, bakeC: { min: 204, max: 232 } },
  bakeMinutes: { min: 25, max: 30 },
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
        adds: [{ ing: 'water' }, { ing: 'sugar' }, { ing: 'leaven' }, { ing: 'flour' }, { ing: 'salt' }],
        cue: t('Dağınık ama homojen hamur.', 'Shaggy but even dough.'),
      },
    ),
    step(
      'knead',
      'knead',
      'active',
      10,
      t('Yoğur', 'Knead'),
      t('Hamuru pürüzsüz ve elastik olana kadar yoğur.', 'Knead until the dough is smooth and elastic.'),
      { cue: t('İnce gerilince yırtılmıyor.', 'Stretches thin without tearing.') },
    ),
    step(
      'bulk',
      'bulk',
      'passive',
      [60, 90],
      t('Toplu mayalanma', 'Bulk rise'),
      t('Hamuru kapalı kapta oda sıcaklığında ({room} °C) beklet.', 'Leave the dough covered at room temperature ({room} °C).'),
      { cue: t('Hacmi belirgin şekilde artmış.', 'Clearly grown in volume.') },
    ),
    step(
      'divide',
      'divide',
      'active',
      3,
      t('Bezele', 'Divide and ball'),
      t(
        'Hamuru tartarak eşit {count} bezeye ayır ve her birini gergin bir bezeye toparla.',
        'Divide the dough by weight into {count} equal pieces and shape each into a taut ball.',
      ),
    ),
    step(
      'proof',
      'proof',
      'passive',
      [30, 45],
      t('Bezeleri dinlendir', 'Rest the balls'),
      t('Bezeleri kapalı kapta dinlendir.', 'Rest the balls in a covered container.'),
      { cue: t('Bezeler gevşemiş, açarken geri çekilmiyor.', 'The balls have relaxed and do not spring back when opened.') },
    ),
    step(
      'open',
      'shape',
      'active',
      2,
      t('Aç ve doldur', 'Open and fill'),
      t(
        "Bezeyi yaklaşık 25 cm'lik yuvarlak aç. {adds} dolgusunu bir yarısına, kenarda 2 cm boşluk bırakarak koy. Dolgu soğuk ve sulu olmamalı.",
        'Open the ball into a round of about 25 cm. Put the {adds} filling on one half, leaving 2 cm clear at the edge. The filling must be cool and not wet.',
      ),
      {
        perRound: true,
        adds: [{ ing: 'filling:ricotta' }, { ing: 'filling:mozzarella' }, { ing: 'filling:ham' }, { ing: 'filling:parmesan' }],
        cue: t('Kenar bandı temiz ve kuru.', 'The edge band is clean and dry.'),
      },
    ),
    step(
      'seal',
      'shape',
      'active',
      2,
      t('Katla, mühürle, havalandır', 'Fold, seal and vent'),
      t(
        'Boş yarıyı dolgunun üzerine katla, kenarı sıkıca bastırıp kıvırarak mühürle. Üstüne buharın çıkması için 2 küçük kesik at.',
        'Fold the empty half over the filling, press the edge firmly and crimp it to seal. Cut 2 small vents on top to let steam out.',
      ),
      { perRound: true, cue: t('Kenar boyunca açık yer yok.', 'No gaps along the edge.') },
    ),
    step(
      'bake',
      'bake',
      'active',
      [25, 30],
      t('Pişir', 'Bake'),
      t(
        "King Arthur önce 232 °C'de (450 °F) 15 dakika, sonra 204 °C'de (400 °F) 15 dakika pişirir. Kabuk koyu altın olunca çıkar.",
        'King Arthur bakes at 232 °C (450 °F) for 15 minutes, then at 204 °C (400 °F) for 15 minutes. Take it out when the crust is deep golden.',
      ),
      {
        perRound: true,
        cue: t('Kabuk koyu altın; kesiklerden buhar ve kaynayan dolgu görünüyor.', 'Deep golden crust; steam and bubbling filling visible at the vents.'),
      },
    ),
    step(
      'set',
      'cool',
      'passive',
      5,
      t('Dinlendir', 'Rest'),
      t('Kesmeden önce 5 dakika dinlendir; içi çok sıcaktır.', 'Rest for 5 minutes before cutting; the inside is very hot.'),
      { perRound: true },
    ),
  ],
  cues: [
    t('Dolgu ağırlığı hamur ağırlığının belirgin şekilde altında.', 'The filling weighs clearly less than the dough.'),
    t('Pişmiş calzone hafif, içi buharla kabarmış.', 'A baked calzone feels light, puffed with steam inside.'),
  ],
  equipment: [
    t('Pizza taşı veya tepsi', 'Pizza stone or baking tray'),
    t('Pizza küreği', 'Pizza peel'),
    t('Mutfak termometresi (dolgu sıcaklığı için)', 'Kitchen thermometer (for the filling temperature)'),
  ],
  bakeNotes: t(
    "King Arthur fazla dolgunun kapanmayı engellediğini söyler ama sayı vermez. Uygulama dolgu hamurun %80'ini geçince uyarır; bu bir uygulama varsayımıdır.",
    'King Arthur says overfilling can stop a calzone from sealing but gives no number. The app warns when the filling exceeds 80 % of the dough weight; this is an app assumption.',
  ),
  troubleshooting: [
    {
      problem: t('Pişerken kenar açılıyor', 'Edge opens while baking'),
      fix: t(
        'Kenarı yağ ve dolgudan temiz tut, dolguyu azalt ve kıvırarak kapat.',
        'Keep the edge free of oil and filling, use less filling and crimp the seal.',
      ),
    },
    {
      problem: t('İçi ıslak', 'Inside is wet'),
      fix: t('Ricottayı süz ve sulu malzemeleri önceden pişirip kurut.', 'Drain the ricotta and cook down any wet ingredients first.'),
    },
    {
      problem: t('Dışı pişmiş, içi soğuk', 'Outside done, inside cold'),
      fix: t(
        'Dolguyu oda sıcaklığında koy ve ikinci aşamayı daha düşük ısıda uzat.',
        'Use the filling at room temperature and extend the lower-heat second stage.',
      ),
    },
  ],
  methods: {
    baseBuild: 'direct',
    builds: {
      direct: true,
      poolish: { flourPct: 30, hydrationPct: 100, yeastPct: 0.1, finalYeastPct: 0.3, hours: [12, 16], tempC: [18, 21] },
      partialBiga: { flourPct: 30, hydrationPct: 45, yeastPct: 0.33, finalYeastPct: 0.3, hours: [16, 18], tempC: [16, 18] },
    },
    cold: coldSupport('divide', ['proof'], [24, 48], 24, [60, 120], NO_COLD_YEAST_SOURCE),
    reasons: { fullBiga: 'fullBigaLowWater', sourdough: 'yeastedStyle', noKnead: 'noKneadNeedsWet' },
  },
  sources: [
    src(
      'https://www.kingarthurbaking.com/recipes/calzone-recipe',
      'Calzone',
      'King Arthur Baking',
      'recipe',
      t(
        'Dolgu sulu olmamalı, kenarda boşluk bırakılmalı, fazla dolgu kapanmayı engeller; sıkı kapatma, üstte kesik, 232 °C sonra 204 °C.',
        'Filling not too juicy, leave room at the edge, overfilling prevents sealing; pinch tightly, slash the top, bake at 232 °C then 204 °C.',
      ),
    ),
    src(
      'https://en.wikipedia.org/wiki/Calzone',
      'Calzone',
      'Wikipedia',
      'recipe',
      t(
        'Fırında pişen, yarım ay biçiminde katlanmış pizza; kızartılan panzerottodan farklı.',
        'An oven-baked, crescent-shaped folded pizza, distinct from the fried panzerotto.',
      ),
    ),
    S.vaSafety,
    S.weekendBakery,
    S.gozneyBiga,
  ],
  adaptation: t(
    "King Arthur hamuruna yakın bir ev uyarlamasıdır (%63 su, %2,5 tuz, %1,5 şeker). King Arthur yaklaşık 600 g'lık büyük calzoneler yapar; bu tarif 280 g'lık bezeler kullanır. Maya oranı, dolgu önerisi ve %80 dolgu sınırı bu uygulamanın seçimleridir.",
    "A home adaptation close to King Arthur's dough (63 % water, 2.5 % salt, 1.5 % sugar). King Arthur makes large calzones of about 600 g; this recipe uses 280 g balls. The yeast level, the suggested filling and the 80 % filling limit are this app's choices.",
  ),
  safety: [
    t(
      "Önceden pişirilmiş dolguları yeniden ısıtırken iç sıcaklık 74 °C'ye (165 °F) ulaşmalı (VA). Emin değilsen termometreyle ortasından ölç.",
      'Pre-cooked fillings should reach 74 °C (165 °F) when reheated (VA). If unsure, check the centre with a thermometer.',
    ),
    RAW_DOUGH_NOTE,
  ],
  kitchenTested: false,
};
