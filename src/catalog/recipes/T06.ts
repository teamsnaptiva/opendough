import type { CatalogRecipe } from '../../domain/types';
import { coldSupport, ing, N, NO_COLD_YEAST_SOURCE, RAW_DOUGH_NOTE, rest, src, step, t } from '../common';

export const T06: CatalogRecipe = {
  code: 'T06',
  category: 'turkish',
  name: t('Ramazan pidesi', 'Ramadan pide'),
  description: t(
    'Yumuşak, kabarık, yuvarlak pide. Yüzeyine ıslak parmak uçlarıyla tırnak deseni basılır, yumurta sarısı ve yoğurt karışımı sürülüp susam ve çörek otu serpilir.',
    'A soft, puffy round flatbread. A finger-tip pattern is pressed into it with wet fingertips, then it is brushed with an egg-yolk and yoghurt wash and sprinkled with sesame and nigella seeds.',
  ),
  yieldText: t('2 × 400 g hamur, yaklaşık 28 cm yuvarlak pideler', '2 × 400 g dough pieces for round pides of about 28 cm'),
  unit: 'piece',
  defaultCount: 2,
  defaultPieceWeight: 400,
  shape: { kind: 'round', diameterCm: 28 },
  flourSpec: t('Ekmeklik un. Yumuşak ve kabarık bir iç için orta-güçlü un uygundur.', 'Bread flour. A medium-strong flour gives a soft, airy crumb.'),
  dough: [
    ing('flour', 'flour', 100, N.flour),
    ing('water', 'water', 65, N.water),
    ing('salt', 'salt', 1.8, N.salt),
    ing('sugar', 'sugar', 1, N.sugar),
    ing('oil', 'oil', 2, N.oil),
    ing('yeast', 'yeast', 1, N.yeast),
  ],
  yeastType: 'instant',
  sections: [
    {
      id: 'topping',
      title: t('Yüzey karışımı', 'Surface wash and seeds'),
      items: [
        { id: 'yolk', name: t('Yumurta sarısı', 'Egg yolk'), gramsPerPiece: 9 },
        { id: 'yoghurt', name: t('Yoğurt', 'Yoghurt'), gramsPerPiece: 15 },
        { id: 'sesame', name: t('Susam', 'Sesame seeds'), gramsPerPiece: 5 },
        { id: 'nigella', name: t('Çörek otu', 'Nigella seeds'), gramsPerPiece: 5 },
      ],
    },
  ],
  temperatures: { doughC: { min: 24, max: 27 }, roomC: { min: 22, max: 26 }, bakeC: { min: 200, max: 230 } },
  bakeMinutes: { min: 20, max: 25 },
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
        adds: [{ ing: 'water' }, { ing: 'sugar' }, { ing: 'leaven' }, { ing: 'flour' }, { ing: 'salt' }, { ing: 'oil' }],
        cue: t('Yumuşak, homojen ve hafif yapışkan.', 'Soft, even and slightly sticky.'),
      },
    ),
    step(
      'knead',
      'knead',
      'active',
      10,
      t('Yoğur', 'Knead'),
      t(
        'Hamuru pürüzsüz ve elastik olana kadar yoğur. Yumuşak bir hamurdur; fazla un ekleyerek sertleştirme.',
        'Knead until smooth and elastic. This is a soft dough; do not stiffen it with extra flour.',
      ),
      { cue: t('Hamur gerilince yırtılmadan ince bir zar oluşturuyor.', 'Stretched, the dough forms a thin membrane without tearing.') },
    ),
    step(
      'bulk',
      'bulk',
      'passive',
      [45, 60],
      t('Mayalandır', 'Bulk rise'),
      t('Kabın üstünü kapat ve hamuru ılık bir yerde mayalandır.', 'Cover the bowl and let the dough rise somewhere warm.'),
      { cue: t('Hacmi belirgin şekilde artmış, yumuşak ve kabarcıklı.', 'Clearly grown, soft and bubbly.') },
    ),
    step(
      'divide',
      'divide',
      'active',
      3,
      t('Böl ve yuvarla', 'Divide and round'),
      t(
        'Hamuru tartarak eşit {count} parçaya böl ve her birini gergin bir top haline getir.',
        'Divide the dough by weight into {count} equal pieces and shape each into a taut round.',
      ),
    ),
    rest('bench', 15, t('Toplar gevşemiş, kolay yayılıyor.', 'The rounds have relaxed and spread easily.')),
    step(
      'shape',
      'shape',
      'active',
      3,
      t('Yuvarlak aç', 'Shape the round'),
      t(
        "Topu yağlı kâğıt serili tepsiye al ve elinle bastırarak yaklaşık 28 cm'lik bir daireye yay.",
        'Place the round on a lined tray and press it out by hand into a circle of about 28 cm.',
      ),
      { perRound: true },
    ),
    step(
      'pattern',
      'shape',
      'active',
      2,
      t('Tırnak desenini bas', 'Press the finger pattern'),
      t(
        "Parmaklarını suya batır ve parmak uçlarının yumuşak kısmıyla (tırnakla değil) hamura basarak çizgiler ya da kareler oluştur. Hamuru delme; kenarda 2 cm'lik dokunulmamış, daha kalın bir şerit bırak.",
        'Dip your fingers in water and press lines or a grid into the dough with the soft pads of your fingertips (not your nails). Do not pierce the dough; leave a thicker, untouched 2 cm rim.',
      ),
      {
        perRound: true,
        cue: t('Desen derin ama hamur delinmemiş; kenar kabarık.', 'Deep pattern but no holes; the rim stands proud.'),
      },
    ),
    step(
      'proof',
      'proof',
      'passive',
      [15, 20],
      t('Son mayalanma', 'Final proof'),
      t('Pideleri üstü örtülü olarak kısa bir süre mayalandır.', 'Let the pides proof briefly, covered.'),
      { cue: t('Pide hafifçe kabarmış, desen hâlâ belirgin.', 'Slightly puffed, pattern still clear.') },
    ),
    step(
      'top',
      'top',
      'active',
      2,
      t('Sür ve serp', 'Brush and sprinkle'),
      t(
        'Her pide için {adds} ayır. Yumurta sarısını yoğurtla çırpıp yüzeye fırçayla sür, ardından susam ve çörek otunu serp.',
        'For each pide set out {adds}. Whisk the egg yolk with the yoghurt, brush it over the surface, then sprinkle with the sesame and nigella seeds.',
      ),
      {
        perRound: true,
        adds: [{ ing: 'topping:yolk' }, { ing: 'topping:yoghurt' }, { ing: 'topping:sesame' }, { ing: 'topping:nigella' }],
      },
    ),
    step(
      'bake',
      'bake',
      'active',
      [20, 25],
      t('Pişir', 'Bake'),
      t(
        "Önceden 230 °C'ye ısıtılmış fırında 5 dakika pişir, ardından 200 °C'ye düşürüp yaklaşık 15 dakika daha pişir.",
        'Bake for 5 minutes in an oven preheated to 230 °C, then lower to 200 °C and bake for about 15 minutes more.',
      ),
      {
        perRound: true,
        cue: t('Yüzey parlak, koyu altın renkte; altına vurunca boş ses geliyor.', 'Glossy, deep golden top; sounds hollow when tapped underneath.'),
      },
    ),
  ],
  cues: [
    t('Hamur yumuşak ve hafif yapışkan, yoğurdukça pürüzsüzleşiyor.', 'The dough is soft and slightly sticky and turns smooth with kneading.'),
    t('Pişen pidenin içi yumuşak, kabuğu ince.', 'The baked pide is soft inside with a thin crust.'),
  ],
  equipment: [
    t('Geniş tepsi ve yağlı kâğıt', 'Large baking tray and baking paper'),
    t('Pasta fırçası', 'Pastry brush'),
    t('Küçük su kabı (parmakları ıslatmak için)', 'Small bowl of water (for wetting your fingers)'),
  ],
  bakeNotes: t(
    "Ev fırını için yemek.com tarifleri 230 °C'de 5 dakika, ardından 200 °C'de yaklaşık 15 dakika ya da 200 °C'de 30 dakikaya kadar pişirmeyi önerir. Taş fırın yoksa tepsiyi fırının orta rafına koy.",
    'For a home oven the yemek.com recipes suggest 5 minutes at 230 °C, then about 15 minutes at 200 °C, or up to 30 minutes at 200 °C. Without a stone oven, bake on the middle shelf.',
  ),
  troubleshooting: [
    {
      problem: t('Desen pişince kayboluyor', 'Pattern disappears in the oven'),
      fix: t(
        'Deseni daha derin bas ve son mayalanmayı kısa tut; aşırı mayalanan hamur deseni doldurur.',
        'Press the pattern deeper and keep the final proof short; over-proofed dough fills it in.',
      ),
    },
    {
      problem: t('Hamur delindi', 'Dough got pierced'),
      fix: t('Tırnakla değil, ıslak parmak uçlarının yumuşak kısmıyla bas.', 'Press with the soft pads of wet fingertips, not your nails.'),
    },
    {
      problem: t('Pide sert ve kuru', 'Pide is hard and dry'),
      fix: t('Fazla pişmiş: süreyi kısalt ve fırından çıkınca bezle örterek dinlendir.', 'Overbaked: shorten the bake and cover it with a cloth as it cools.'),
    },
  ],
  methods: {
    baseBuild: 'direct',
    builds: {
      direct: true,
      partialBiga: { flourPct: 30, hydrationPct: 45, yeastPct: 0.33, finalYeastPct: 0.5, hours: [16, 18], tempC: [16, 18] },
      poolish: { flourPct: 30, hydrationPct: 100, yeastPct: 0.15, finalYeastPct: 0.5, hours: [12, 16], tempC: [18, 21] },
    },
    cold: coldSupport('knead', ['bulk'], [12, 24], 16, [60, 120], NO_COLD_YEAST_SOURCE),
    reasons: { fullBiga: 'fullBigaLowWater', sourdough: 'yeastedStyle', noKnead: 'noKneadNeedsWet' },
  },
  sources: [
    src(
      'https://ci.turkpatent.gov.tr/files/legacy/GeographicalSigns/dc200ac2-cd5e-4f7b-8947-e6e4b80d45fa.pdf',
      'No: 223 – Mahreç İşareti: Antep Tırnaklı Pidesi / Gaziantep Tırnaklı Pidesi / Antep Pidesi',
      'Türk Patent ve Marka Kurumu',
      'registry',
      t(
        'Tırnak tekniği: ıslak parmak uçlarının yumuşak kısmıyla, hamuru delmeden bastırılır; kenarda dokunulmamış kalın bir şerit kalır.',
        'The finger-tip technique: pressed with the soft pads of wet fingertips without piercing the dough, leaving a thicker untouched rim.',
      ),
    ),
    src(
      'https://yemek.com/tarif/ramazan-pidesi/',
      'Taş Fırından Çıkmış Gibi: Ramazan Pidesi',
      'Yemek.com',
      'recipe',
      t('Yumurta sarısı ve yoğurtlu yüzey karışımı; eşit susam ve çörek otu.', 'Egg-yolk and yoghurt wash; equal sesame and nigella seeds.'),
    ),
    src(
      'https://yemek.com/tarif/tam-olculu-ramazan-pidesi/',
      'Fırından Alınmış Gibi: Tam Ölçülü Ramazan Pidesi',
      'Yemek.com',
      'recipe',
      t('Ev fırını için pişirme sıcaklıkları ve süreleri.', 'Home-oven baking temperatures and times.'),
    ),
  ],
  adaptation: t(
    'Ramazan pidesi adıyla tescil yoktur. Bu, ev için hazırlanmış düzenlenebilir bir tariftir: tırnak tekniği Antep Tırnaklı Pidesi tesciline (No. 223), yüzey karışımı ve ev fırını pişirmesi yemek.com tariflerine dayanır. Hamur oranları uygulamanın ev uyarlamasıdır.',
    "There is no registration under the name Ramadan pide. This is an editable home recipe: the finger-tip technique follows the Antep Tırnaklı Pidesi registration (No. 223), and the wash and home-oven bake follow the yemek.com recipes. The dough ratios are the app's home adaptation.",
  ),
  safety: [
    RAW_DOUGH_NOTE,
    t(
      'Yüzeydeki yumurta sarısı fırında pişer; çiğ yumurtalı karışımın tadına bakma.',
      'The egg-yolk wash is cooked in the oven; do not taste the raw egg mixture.',
    ),
  ],
  kitchenTested: false,
};
