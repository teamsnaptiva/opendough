import type { CatalogRecipe } from '../../domain/types';
import { COOKED_MINCE_NOTE, homeFlow, ing, N, RAW_DOUGH_NOTE, S, src, step, t } from '../common';

export const T01: CatalogRecipe = {
  code: 'T01',
  category: 'turkish',
  reference: true,
  name: t('Trabzon usulü kapalı kıymalı pide', 'Trabzon-style closed minced-meat pide'),
  description: t(
    '%62 hidrasyonlu hamurun ince oval açılıp önceden pişirilmiş ve soğutulmuş kıymalı harçla kapatıldığı ev usulü kapalı pide. Kenarlar sıkıca mühürlenir.',
    'A home-style closed pide: a 62 % hydration dough opened into a thin oval and sealed around a pre-cooked, cooled minced-meat filling.',
  ),
  yieldText: t('2 × 247 g hamur, yaklaşık 38 × 14 cm kapalı pideler', '2 × 247 g dough pieces for closed pides of about 38 × 14 cm'),
  unit: 'piece',
  defaultCount: 2,
  defaultPieceWeight: 247,
  shape: { kind: 'oval', lengthCm: 38, widthCm: 14 },
  flourSpec: t(
    'Ekmeklik un. İnce açılıp yırtılmadan kapanabilmesi için orta-güçlü bir un uygundur.',
    'Bread flour. A medium-strong flour opens thin and closes without tearing.',
  ),
  dough: [ing('flour', 'flour', 100, N.flour), ing('water', 'water', 62, N.water), ing('salt', 'salt', 2, N.salt), ing('yeast', 'yeast', 2 / 3, N.yeast)],
  yeastType: 'instant',
  fillingLimitRatio: 1,
  sections: [
    {
      id: 'filling',
      title: t('Kıymalı iç harç', 'Minced-meat filling'),
      items: [
        { id: 'mince', name: t('Dana kıyma', 'Ground beef'), gramsPerPiece: 130 },
        { id: 'onion', name: t('Kuru soğan', 'Onion'), gramsPerPiece: 50 },
        { id: 'pepper', name: t('Sivri biber', 'Green pepper'), gramsPerPiece: 15 },
        { id: 'salt', name: t('Tuz', 'Salt'), gramsPerPiece: 2 },
        { id: 'blackpepper', name: t('Karabiber', 'Black pepper'), gramsPerPiece: 0.5 },
      ],
    },
    {
      id: 'topping',
      title: t('Yüzey', 'Surface'),
      items: [
        { id: 'egg', name: t('Yumurta (çırpılmış)', 'Egg (beaten)'), gramsPerPiece: 10 },
        { id: 'butter', name: t('Tereyağı (pişince)', 'Butter (after baking)'), gramsPerPiece: 10 },
      ],
    },
  ],
  temperatures: { doughC: { min: 23, max: 26 }, roomC: { min: 22, max: 26 }, bakeC: { min: 250, max: 300 } },
  bakeMinutes: { min: 12, max: 20 },
  ovenTypes: ['home', 'stoneDeck'],
  steps: [
    ...homeFlow({
      mixMinutes: 5,
      autolyseMinutes: 15,
      kneadMinutes: 10,
      rests: [30, 30],
      foldMinutes: 1,
      divideMinutes: 3,
      proof: [45, 60],
      pieceWord: t('parçaya', 'pieces'),
    }),
    step(
      'filling-cook',
      'filling',
      'active',
      20,
      t('Harcı pişir', 'Cook the filling'),
      t(
        'Hamur dinlenirken {adds} ile harcı hazırla. Kıymayı tavada suyunu çekip tamamen pişene kadar kavur, sebzeleri ekleyip yumuşat.',
        'While the dough rests, make the filling from {adds}. Fry the mince until its liquid has evaporated and it is cooked through, then add the vegetables and soften them.',
      ),
      {
        during: 'rest1',
        adds: [{ ing: 'filling:mince' }, { ing: 'filling:onion' }, { ing: 'filling:pepper' }, { ing: 'filling:salt' }, { ing: 'filling:blackpepper' }],
        cue: t('Kıymada pembe kalmamış, tavada su yok.', 'No pink left in the mince, no liquid in the pan.'),
      },
    ),
    step(
      'filling-cool',
      'filling',
      'passive',
      30,
      t('Harcı soğut', 'Cool the filling'),
      t(
        'Harcı sığ bir kaba yayarak soğut. Sıcak harç hamuru yumuşatır ve mühürlemeyi zorlaştırır.',
        'Spread the filling in a shallow dish to cool. Warm filling softens the dough and makes sealing difficult.',
      ),
      { during: 'rest2', cue: t('Harç ılık değil, oda sıcaklığında.', 'Filling no longer warm, at room temperature.') },
    ),
    step(
      'open',
      'shape',
      'active',
      3,
      t('İnce oval aç ve doldur', 'Open thin and fill'),
      t(
        'Hamuru unlu tezgahta yaklaşık 45 × 25 cm ince bir ovale aç. Soğumuş harcı kenarlarda 3 cm boşluk bırakarak ortaya yay.',
        'Open the dough on a floured counter into a thin oval of about 45 × 25 cm. Spread the cooled filling down the middle, leaving 3 cm clear at the edges.',
      ),
      { perRound: true, cue: t('Hamur eşit inceltilmiş, yırtık yok.', 'Evenly thin dough, no tears.') },
    ),
    step(
      'seal',
      'shape',
      'active',
      2,
      t('Kapat ve mühürle', 'Close and seal'),
      t(
        'Uzun kenarları harcın üzerine kapatıp birleşim yerini bastırarak mühürle, uçları bükerek kapat. Yüzeye {adds} sür ve buharın çıkması için birkaç küçük delik aç.',
        'Fold the long sides over the filling, press the seam to seal it and twist the ends closed. Brush the surface with {adds} and prick a few small holes to let steam out.',
      ),
      { perRound: true, adds: [{ ing: 'topping:egg' }], cue: t('Dikişler kapalı, harç görünmüyor.', 'Seams closed, no filling showing.') },
    ),
    step(
      'bake',
      'bake',
      'active',
      [12, 20],
      t('Pişir', 'Bake'),
      t(
        'Önceden ısıtılmış fırında, mümkünse taş üzerinde, yüzey kızarıp alt taraf pişene kadar pişir. Fırından çıkınca üstüne {adds} sür.',
        'Bake in a preheated oven, on a stone if you have one, until the top is browned and the base is cooked. Brush with {adds} as it comes out.',
      ),
      {
        perRound: true,
        adds: [{ ing: 'topping:butter' }],
        cue: t('Yüzey koyu altın, alt taraf kızarık ve sert.', 'Deep golden top, browned and firm underside.'),
      },
    ),
  ],
  cues: [
    t(
      'Hamur %62 hidrasyonda sıkıca ama elastik; açarken geri çekilmiyor.',
      'At 62 % hydration the dough is firm but elastic and does not spring back when opened.',
    ),
    t('Harç kuru ve soğuk; hamura su salmıyor.', 'The filling is dry and cool and does not weep into the dough.'),
  ],
  equipment: [
    t('Oklava veya geniş tezgah', 'Rolling pin or a large counter'),
    t('Tava (harç için) ve sığ soğutma kabı', 'Frying pan (for the filling) and a shallow cooling dish'),
    t('Pizza taşı veya ters çevrilmiş tepsi', 'Pizza stone or an inverted baking tray'),
  ],
  bakeNotes: t(
    "Derepazarı Pidesi tescilinde (No. 324) kapalı kıymalı pide 270–300 °C'de 12–20 dakika pişirilir. Ev fırınında en yüksek sıcaklığı kullan ve alt tarafın pişmesini kontrol et.",
    "In the Derepazarı Pidesi registration (No. 324) the closed minced-meat pide bakes at 270–300 °C for 12–20 minutes. Use your home oven's highest setting and check that the underside is done.",
  ),
  troubleshooting: [
    {
      problem: t('Pişerken dikiş açılıyor', 'Seam opens in the oven'),
      fix: t(
        'Harç sıcak veya yağlı olabilir: tamamen soğut, kenarlara yağ bulaştırma ve dikişi daha geniş bastır.',
        'The filling may be warm or greasy: cool it fully, keep fat off the edges and press a wider seam.',
      ),
    },
    {
      problem: t('Alt taraf hamur kalıyor', 'Underside stays doughy'),
      fix: t('Taşı en az 45 dakika ön ısıt ve hamuru daha ince aç.', 'Preheat the stone for at least 45 minutes and open the dough thinner.'),
    },
    {
      problem: t('Harç kuru ve sert', 'Filling is dry and hard'),
      fix: t(
        'Kıymayı yalnızca pişene kadar kavur; fazla kavurma suyu tamamen alır.',
        'Cook the mince only until done; over-frying drives off all its moisture.',
      ),
    },
  ],
  methods: {
    baseBuild: 'direct',
    builds: { direct: true },
    reasons: {
      partialBiga: 'sameDayFlow',
      fullBiga: 'sameDayFlow',
      poolish: 'sameDayFlow',
      sourdough: 'sameDayFlow',
      coldFerment: 'sameDayFlow',
      noKnead: 'noKneadNeedsWet',
    },
  },
  sources: [
    src(
      'https://ci.turkpatent.gov.tr/cografi-isaretler/14945',
      'Trabzon Kıymalı Pidesi (coğrafi işaret başvurusu)',
      'Türk Patent ve Marka Kurumu',
      'registry',
      t(
        'Trabzon Kıymalı Pidesi için 13.10.2026 tarihli başvuru (C2026/000244); tescil edilmemiş, yayımlanmış tanım yok.',
        'Application of 13 Oct 2026 for Trabzon Kıymalı Pidesi (C2026/000244); not registered, no published description.',
      ),
    ),
    src(
      'https://ci.turkpatent.gov.tr/files/legacy/GeographicalSigns/6ea04159-bea2-4680-8030-5c686d7732e0.pdf',
      'No: 324 – Mahreç İşareti – Derepazarı Pidesi',
      'Türk Patent ve Marka Kurumu',
      'registry',
      t(
        "Komşu Rize'nin tescilli kapalı kıymalı pidesi: önceden pişirilmiş harç, hava almayacak şekilde mühürleme, 270–300 °C'de 12–20 dk.",
        "Neighbouring Rize's registered closed minced-meat pide: pre-cooked filling, airtight sealing, 12–20 min at 270–300 °C.",
      ),
    ),
    src(
      'https://www.hurriyet.com.tr/kelebek/lezzetli-hayat/samsun-pidesi-mi-trabzon-pidesi-mi-42373192',
      'Samsun pidesi mi Trabzon pidesi mi?',
      'Hürriyet Kelebek',
      'recipe',
      t('Karadeniz pide çeşitleri ve kapalı biçimler.', 'Black Sea pide variants and closed shapes.'),
    ),
    S.vaSafety,
    S.whoFiveKeys,
    S.tobSafety,
  ],
  adaptation: t(
    "Belirtimdeki iki parçalık ev reçetesidir (300 g un, 186 g su, 6 g tuz, 2 g instant maya). Trabzon kıymalı pidesi için tescil yoktur, yalnızca 2026'da yapılmış bir başvuru vardır. Kapatma ve pişmiş harç kuralları komşu Derepazarı tesciline dayanır. Bu tarif resmî bir Trabzon tanımı değildir.",
    'The two-piece home recipe from the specification (300 g flour, 186 g water, 6 g salt, 2 g instant yeast). Trabzon minced-meat pide has no registration, only an application filed in 2026. The closing and cooked-filling rules follow the neighbouring Derepazarı registration. This recipe is not an official Trabzon definition.',
  ),
  safety: [COOKED_MINCE_NOTE, RAW_DOUGH_NOTE],
  kitchenTested: false,
};
