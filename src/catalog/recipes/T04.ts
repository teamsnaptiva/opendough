import type { CatalogRecipe } from '../../domain/types';
import { COOKED_MINCE_NOTE, ing, N, RAW_DOUGH_NOTE, rest, S, src, step, t } from '../common';

export const T04: CatalogRecipe = {
  code: 'T04',
  category: 'turkish',
  name: t('Açık Karadeniz pidesi', 'Open Black Sea pide'),
  description: t(
    'Kenarları içe katlanıp uçları sıkıştırılarak kayık biçimi verilen, pişmiş kıymalı harcın katlanan kenara kadar yayıldığı açık pide. İsteğe bağlı yumurta pişmenin sonunda kırılır.',
    'An open, boat-shaped pide: the long edges fold inwards, the ends are pinched, and the cooked minced-meat filling is spread right up to the folded rim. An optional egg goes on near the end.',
  ),
  yieldText: t('2 × 220 g hamur, yaklaşık 40 × 16 cm kayık pideler', '2 × 220 g dough pieces for boat pides of about 40 × 16 cm'),
  unit: 'piece',
  defaultCount: 2,
  defaultPieceWeight: 220,
  shape: { kind: 'oval', lengthCm: 40, widthCm: 16 },
  flourSpec: t(
    'Ekmeklik un. Kenarların katlanıp şeklini koruması için orta-güçlü bir un uygundur.',
    'Bread flour. A medium-strong flour lets the folded edges hold their shape.',
  ),
  dough: [ing('flour', 'flour', 100, N.flour), ing('water', 'water', 65, N.water), ing('salt', 'salt', 1.5, N.salt), ing('yeast', 'yeast', 0.5, N.yeast)],
  yeastType: 'instant',
  fillingLimitRatio: 1,
  sections: [
    {
      id: 'filling',
      title: t('Kıymalı iç harç', 'Minced-meat filling'),
      items: [
        { id: 'mince', name: t('Dana kıyma', 'Ground beef'), gramsPerPiece: 100 },
        { id: 'onion', name: t('Kuru soğan', 'Onion'), gramsPerPiece: 30 },
        { id: 'pepper', name: t('Sivri biber', 'Green pepper'), gramsPerPiece: 15 },
        { id: 'tomato', name: t('Domates', 'Tomato'), gramsPerPiece: 15 },
      ],
    },
    {
      id: 'topping',
      title: t('Yüzey', 'Surface'),
      items: [
        { id: 'egg', name: t('Yumurta (isteğe bağlı)', 'Egg (optional)'), gramsPerPiece: 25 },
        { id: 'butter', name: t('Tereyağı', 'Butter'), gramsPerPiece: 15 },
      ],
    },
  ],
  temperatures: { doughC: { min: 23, max: 26 }, roomC: { min: 22, max: 26 }, bakeC: { min: 250, max: 300 } },
  bakeMinutes: { min: 8, max: 20 },
  ovenTypes: ['home', 'stoneDeck'],
  steps: [
    step(
      'mix',
      'mix',
      'active',
      5,
      t('Karıştır', 'Mix'),
      t('Kaba {adds} koy ve kuru un kalmayana kadar karıştır.', 'Put {adds} in a bowl and mix until no dry flour remains.'),
      { adds: [{ ing: 'water' }, { ing: 'leaven' }, { ing: 'salt' }, { ing: 'flour' }], cue: t('Kuru un yok.', 'No dry flour.') },
    ),
    step(
      'knead',
      'knead',
      'active',
      10,
      t('Yoğur', 'Knead'),
      t('Hamuru pürüzsüz ve elastik olana kadar yoğur.', 'Knead until the dough is smooth and elastic.'),
      { cue: t('Hamur kaba yapışmıyor, yüzeyi pürüzsüz.', 'The dough no longer sticks to the bowl and is smooth.') },
    ),
    step(
      'bulk',
      'bulk',
      'passive',
      [45, 60],
      t('Toplu mayalanma', 'Bulk rise'),
      t('Hamurun üstünü kapat ve ılık bir yerde mayalandır.', 'Cover the dough and let it rise somewhere warm.'),
      { cue: t('Hacmi belirgin şekilde artmış.', 'Clearly grown in volume.') },
    ),
    step(
      'filling-cook',
      'filling',
      'active',
      20,
      t('Harcı pişir', 'Cook the filling'),
      t(
        'Hamur mayalanırken {adds} ile harcı hazırla. Kıymayı suyunu çekip tamamen pişene kadar kavur, sebzeleri ekleyip yumuşat.',
        'While the dough rises, make the filling from {adds}. Fry the mince until its liquid has evaporated and it is cooked through, then add the vegetables and soften them.',
      ),
      {
        during: 'bulk',
        adds: [{ ing: 'filling:mince' }, { ing: 'filling:onion' }, { ing: 'filling:pepper' }, { ing: 'filling:tomato' }],
        cue: t('Kıymada pembe kalmamış, tavada su yok.', 'No pink left in the mince, no liquid in the pan.'),
      },
    ),
    step(
      'divide',
      'divide',
      'active',
      3,
      t('Bezele', 'Divide and ball'),
      t(
        'Hamuru tartarak eşit {count} parçaya ayır ve her birini gergin bir bezeye toparla.',
        'Divide the dough by weight into {count} equal pieces and shape each into a taut ball.',
      ),
    ),
    rest('ballrest', [20, 30], t('Bezeler gevşemiş, kolay açılıyor.', 'The balls have relaxed and open easily.')),
    step(
      'filling-cool',
      'filling',
      'passive',
      30,
      t('Harcı soğut', 'Cool the filling'),
      t('Harcı sığ bir kaba yayarak soğut.', 'Spread the filling in a shallow dish to cool.'),
      { during: 'ballrest', cue: t('Harç ılık değil, oda sıcaklığında.', 'Filling no longer warm, at room temperature.') },
    ),
    step(
      'shape',
      'shape',
      'active',
      3,
      t('Kayık biçimi ver', 'Shape the boat'),
      t(
        'Bezeyi uzun bir oval olarak aç. Uzun kenarları bir parmak genişliğinde (1–2 cm) içe katla ve iki ucu sıkıştırarak kayık biçimi ver. Soğumuş harcı katlanan kenara kadar eşit yay.',
        "Open the ball into a long oval. Fold the long edges inwards by a finger's width (1–2 cm) and pinch both ends to form a boat. Spread the cooled filling evenly up to the folded rim.",
      ),
      { perRound: true, cue: t('Kenarlar kalkık ve kapalı, harç eşit dağılmış.', 'Raised, closed edges with evenly spread filling.') },
    ),
    step(
      'bake',
      'bake',
      'active',
      [8, 20],
      t('Pişir', 'Bake'),
      t(
        'Fırının en yüksek ayarında, mümkünse taş üzerinde pişir. İstersen son birkaç dakikada ortasına {adds} kır ve beyazı pişene kadar beklet.',
        "Bake at your oven's highest setting, on a stone if you have one. If you like, crack {adds} into the middle for the last few minutes and bake until the white is set.",
      ),
      {
        perRound: true,
        adds: [{ ing: 'topping:egg' }],
        cue: t('Kenarlar kızarık, alt taraf pişmiş, yumurta beyazı katılaşmış.', 'Browned edges, cooked underside, egg white set.'),
      },
    ),
    step(
      'butter',
      'top',
      'active',
      1,
      t('Tereyağı', 'Butter'),
      t('Fırından çıkan pidenin kenarlarına {adds} sür ve sıcak servis et.', 'Brush the edges of the hot pide with {adds} and serve hot.'),
      { perRound: true, adds: [{ ing: 'topping:butter' }] },
    ),
  ],
  cues: [
    t('Katlanan kenarlar pişerken açılmıyor.', 'The folded edges stay closed while baking.'),
    t('Harç kuru ve soğuk; hamuru ıslatmıyor.', 'The filling is dry and cool and does not wet the dough.'),
  ],
  equipment: [
    t('Fırın taşı veya ters çevrilmiş tepsi', 'Baking stone or inverted tray'),
    t('Tava ve sığ soğutma kabı', 'Frying pan and shallow cooling dish'),
    t('Pide küreği veya düz tepsi', 'Pide peel or flat tray'),
  ],
  bakeNotes: t(
    "Tescilli yakın örneklerde açık pide yüksek ısıda pişer: Ordu pidesi 250–350 °C'de 8–10 dk, Derepazarı pidesi 270–300 °C'de 12–20 dk. Ev fırınında en yüksek ayarı kullan ve alt tarafı kontrol et.",
    "In the related registered pides the open pide bakes hot: Ordu pide 8–10 min at 250–350 °C, Derepazarı pide 12–20 min at 270–300 °C. Use your home oven's highest setting and check the underside.",
  ),
  troubleshooting: [
    {
      problem: t('Kenarlar pişerken açılıyor', 'Edges unfold while baking'),
      fix: t(
        'Katlamayı daha sıkı bastır ve uçları iyice sıkıştır; kenara yağ bulaştırma.',
        'Press the fold harder and pinch the ends well; keep fat off the edges.',
      ),
    },
    {
      problem: t('Orta kısım hamur kalıyor', 'Middle stays doughy'),
      fix: t('Harcı daha ince yay ve taşı daha uzun ön ısıt.', 'Spread the filling thinner and preheat the stone longer.'),
    },
    {
      problem: t('Yumurta pişmeden pide yanıyor', 'Pide burns before the egg sets'),
      fix: t('Yumurtayı pişmenin son 3–4 dakikasında ekle.', 'Add the egg only for the last 3–4 minutes.'),
    },
  ],
  methods: {
    baseBuild: 'direct',
    builds: { direct: true },
    reasons: {
      partialBiga: 'regionalSameDay',
      fullBiga: 'regionalSameDay',
      poolish: 'regionalSameDay',
      sourdough: 'regionalSameDay',
      coldFerment: 'regionalSameDay',
      noKnead: 'noKneadNeedsWet',
    },
  },
  sources: [
    src(
      'https://ci.turkpatent.gov.tr/files/legacy/GeographicalSigns/6ea04159-bea2-4680-8030-5c686d7732e0.pdf',
      'No: 324 – Mahreç İşareti – Derepazarı Pidesi',
      'Türk Patent ve Marka Kurumu',
      'registry',
      t(
        "Açık kıymalı Derepazarı pidesi: 250–270 g hamur, 60 × 20 cm, en az 200 g harç, kenarlar parmak genişliğinde katlanır, 270–300 °C'de 12–20 dk.",
        "Open minced-meat Derepazarı pide: 250–270 g dough, 60 × 20 cm, at least 200 g filling, edges folded a finger's width, 12–20 min at 270–300 °C.",
      ),
    ),
    src(
      'https://ci.turkpatent.gov.tr/files/legacy/GeographicalSigns/89b6e729-95d4-47f0-8431-f0eedfd56483.pdf',
      'No: 1324 – Mahreç İşareti – Ordu Pidesi / Ordu Yağlısı',
      'Türk Patent ve Marka Kurumu',
      'registry',
      t(
        "Ordu pidesi: %50–80 su, %1–2 tuz, %2–2,5 yaş maya; 200 g hamur, 100–150 g harç; kenarlar 1–2 cm içe katlanır; 250–350 °C'de 8–10 dk.",
        'Ordu pide: 50–80 % water, 1–2 % salt, 2–2.5 % fresh yeast; 200 g dough, 100–150 g filling; edges folded in 1–2 cm; 8–10 min at 250–350 °C.',
      ),
    ),
    S.vaSafety,
    S.whoFiveKeys,
    S.tobSafety,
  ],
  adaptation: t(
    'Bu adla tescilli bir ürün yoktur. Oranlar ve kayık biçimi iki tescilli Karadeniz pidesinden (Derepazarı No. 324, Ordu No. 1324) uyarlandı: %65 su ve %1,5 tuz bu belgelerin aralıklarındadır. %0,5 instant maya, belgelerdeki %1–2,5 yaş mayanın yaklaşık karşılığıdır. 40 × 16 cm biçim ev fırını için küçültülmüş bir varsayımdır. Tescilli ürünlerden biri değil, ev mutfağı için genel bir açık pidedir.',
    'No product is registered under this name. The ratios and the boat shape are adapted from two registered Black Sea pides (Derepazarı No. 324, Ordu No. 1324): 65 % water and 1.5 % salt fall within their ranges. 0.5 % instant yeast roughly matches their 1–2.5 % fresh yeast. The 40 × 16 cm shape is a scaled-down assumption for a home oven. This is a generic home open pide, not one of the registered products.',
  ),
  safety: [COOKED_MINCE_NOTE, RAW_DOUGH_NOTE],
  kitchenTested: false,
};
