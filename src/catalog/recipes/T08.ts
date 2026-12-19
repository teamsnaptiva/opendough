import type { CatalogRecipe } from '../../domain/types';
import { ing, N, RAW_DOUGH_NOTE, rest, src, step, t } from '../common';

export const T08: CatalogRecipe = {
  code: 'T08',
  category: 'turkish',
  name: t('Simit', 'Simit'),
  description: t(
    'Sıkı, yağsız hamurdan fitil açılıp burularak halka yapılan, pekmezli suya batırılıp kavrulmuş susama bulanan çıtır simit.',
    'A crisp sesame ring made from a stiff, fat-free dough: rolled into ropes, twisted into rings, dipped in diluted grape molasses and coated in toasted sesame.',
  ),
  yieldText: t('6 × 110 g hamur, yaklaşık 16 cm halkalar', '6 × 110 g dough pieces for rings of about 16 cm'),
  unit: 'piece',
  defaultCount: 6,
  defaultPieceWeight: 110,
  shape: { kind: 'ring', diameterCm: 16 },
  flourSpec: t(
    'Ekmeklik un. Düşük hidrasyonlu sıkı bir hamurdur; un suyu tamamen çekmeli.',
    'Bread flour. This is a stiff, low-hydration dough; the flour must take up all the water.',
  ),
  dough: [
    ing('flour', 'flour', 100, N.flour),
    ing('water', 'water', 51, N.water),
    ing('salt', 'salt', 1.5, N.salt),
    ing('yeast', 'yeast', 1.7 * 0.33, N.yeast),
  ],
  yeastType: 'fresh',
  sections: [
    {
      id: 'topping',
      title: t('Pekmez banyosu ve susam', 'Molasses dip and sesame'),
      items: [
        { id: 'pekmez', name: t('Üzüm pekmezi', 'Grape molasses (pekmez)'), gramsPerPiece: 15 },
        { id: 'dipwater', name: t('Su (pekmez için)', 'Water (for the dip)'), gramsPerPiece: 15 },
        { id: 'sesame', name: t('Susam', 'Sesame seeds'), gramsPerPiece: 10 },
      ],
    },
  ],
  temperatures: { doughC: { min: 24, max: 27 }, roomC: { min: 22, max: 26 }, bakeC: { min: 200, max: 270 } },
  bakeMinutes: { min: 10, max: 30 },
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
        cue: t('Sıkı ve kuru görünümlü, ama un kalmamış.', 'Stiff and dry-looking, but no loose flour.'),
      },
    ),
    step(
      'knead',
      'knead',
      'active',
      12,
      t('Yoğur', 'Knead'),
      t(
        'Sıkı hamuru pürüzsüzleşene kadar kuvvetlice yoğur. Su ekleyip yumuşatma; simit hamuru sert olmalı.',
        'Knead the stiff dough firmly until smooth. Do not soften it with extra water; simit dough should be firm.',
      ),
      { cue: t('Pürüzsüz, sıkı ve elastik.', 'Smooth, firm and elastic.') },
    ),
    rest('bench1', 20, t('Hamur hafifçe gevşemiş.', 'The dough has relaxed a little.')),
    step(
      'divide',
      'divide',
      'active',
      3,
      t('Böl', 'Divide'),
      t(
        'Hamuru tartarak eşit {count} parçaya böl ve her birini kısa bir silindir haline getir.',
        'Divide the dough by weight into {count} equal pieces and shape each into a short cylinder.',
      ),
    ),
    rest('bench2', 10),
    step(
      'roast',
      'top',
      'active',
      8,
      t('Susamı kavur', 'Toast the sesame'),
      t('Hamur dinlenirken {adds} hafifçe kavur ve geniş bir tabağa yay.', 'While the dough rests, lightly toast {adds} and spread it on a wide plate.'),
      {
        during: 'bench1',
        adds: [{ ing: 'topping:sesame' }],
        cue: t('Susam açık altın renginde ve kokulu; yanık yok.', 'Sesame light golden and fragrant, not scorched.'),
      },
    ),
    step(
      'dip-prepare',
      'top',
      'active',
      3,
      t('Pekmez banyosunu hazırla', 'Prepare the molasses dip'),
      t('Geniş bir kapta {adds} karıştır ve ılık tut (yaklaşık 45–50 °C).', 'Stir {adds} together in a wide bowl and keep it warm (about 45–50 °C).'),
      { during: 'bench2', adds: [{ ing: 'topping:pekmez' }, { ing: 'topping:dipwater' }] },
    ),
    step(
      'rope',
      'shape',
      'active',
      [8, 12],
      t('Fitil aç ve bur', 'Roll ropes and twist'),
      t(
        'Her parçayı yaklaşık 60 cm uzunluğunda ince bir fitil haline getir, ikiye katla ve iki kolu birbirine bur. Uçlarını birleştirip bastırarak halka yap.',
        'Roll each piece into a thin rope of about 60 cm, fold it in half and twist the two strands together. Join the ends and press them to close the ring.',
      ),
      { cue: t('Burgu eşit, birleşim yeri kapalı.', 'Even twist, seam closed.') },
    ),
    step(
      'dip',
      'top',
      'active',
      5,
      t('Pekmeze batır, susama bula', 'Dip and coat'),
      t(
        'Halkaları ılık pekmezli suya batırıp süzdür, sonra her yüzünü kavrulmuş susama bastırarak bula.',
        'Dip the rings in the warm molasses water, let them drain, then press every side into the toasted sesame.',
      ),
      { cue: t('Yüzey tamamen susamla kaplı.', 'Surface completely covered in sesame.') },
    ),
    step(
      'proof',
      'proof',
      'passive',
      [15, 20],
      t('Kısa mayalanma', 'Short proof'),
      t('Simitleri yağlı kâğıt serili tepsiye diz ve kısa süre dinlendir.', 'Arrange the rings on a lined tray and let them rest briefly.'),
      { cue: t('Halkalar hafifçe kabarmış.', 'Rings slightly puffed.') },
    ),
    step(
      'bake',
      'bake',
      'active',
      [10, 30],
      t('Pişir', 'Bake'),
      t(
        "Ev fırınında 250 °C'de 10 dakika pişir, sonra 200 °C'ye düşürüp yaklaşık 20 dakika daha pişir. Fırının daha yüksek ısısı varsa tescildeki gibi 250–270 °C'de 10–12 dakika yeterlidir.",
        'In a home oven bake for 10 minutes at 250 °C, then lower to 200 °C for about 20 minutes more. If your oven runs hotter, 10–12 minutes at 250–270 °C, as in the registration, is enough.',
      ),
      { perRound: true, cue: t('Koyu kızıl kahve renkli, çıtır kabuk.', 'Deep reddish-brown, crisp crust.') },
    ),
  ],
  cues: [
    t('Hamur sıkı; parmakla bastırınca iz kalıyor ama çatlamıyor.', 'Firm dough; a fingertip leaves a dent without cracking.'),
    t('Pişen simit hafif ve çıtır, içi yumuşak.', 'The baked simit is light and crisp outside, soft inside.'),
  ],
  equipment: [
    t('Geniş tepsi ve yağlı kâğıt', 'Large baking tray and baking paper'),
    t('Pekmez banyosu için geniş kap', 'Wide bowl for the molasses dip'),
    t('Susam için tava ve geniş tabak', 'Pan and a wide plate for the sesame'),
  ],
  bakeNotes: t(
    "Ankara Simidi tescilinde (No. 235) simit 250–270 °C'de 10–12 dakika pişer; pekmez 50–60 Bx yoğunluğunda, 45–50 °C'de kullanılır ve susam 175–200 °C'de kavrulur. Ev fırını için yemek.com 250 °C'de 10 dakika, ardından 200 °C'de 20 dakika önerir.",
    'In the Ankara Simidi registration (No. 235) simit bakes at 250–270 °C for 10–12 minutes; the molasses is used at 50–60 Bx and 45–50 °C, and the sesame is toasted at 175–200 °C. For a home oven yemek.com suggests 10 minutes at 250 °C, then 20 minutes at 200 °C.',
  ),
  troubleshooting: [
    {
      problem: t('Susam tutmuyor', 'Sesame will not stick'),
      fix: t(
        'Halkalar pekmeze yeterince batırılmamış veya fazla süzülmüş; susama hemen bula.',
        'The rings were not dipped long enough or drained too long; coat them right away.',
      ),
    },
    {
      problem: t('Halka pişerken açılıyor', 'Ring opens while baking'),
      fix: t('Uçları birbirinin üzerine bindirip sıkıca bastır.', 'Overlap the ends and press them firmly together.'),
    },
    {
      problem: t('Simit yumuşak, çıtır değil', 'Simit is soft, not crisp'),
      fix: t('Hamur fazla sulu veya pişirme kısa: suyu azalt, pişirmeyi uzat.', 'The dough is too wet or the bake too short: use less water and bake longer.'),
    },
  ],
  methods: {
    baseBuild: 'direct',
    builds: { direct: true },
    reasons: {
      partialBiga: 'dippedRing',
      fullBiga: 'dippedRing',
      poolish: 'dippedRing',
      sourdough: 'dippedRing',
      coldFerment: 'dippedRing',
      noKnead: 'dippedRing',
    },
  },
  sources: [
    src(
      'https://ci.turkpatent.gov.tr/files/legacy/GeographicalSigns/8236c79c-b642-4a53-9d8d-cf76dc22db8a.pdf',
      'No: 235 – Mahreç İşareti: Ankara Simidi',
      'Türk Patent ve Marka Kurumu',
      'registry',
      t(
        "Su %50–52, yağ yok, halka başına 100–120 g hamur; 50–60 Bx pekmez 45–50 °C; halka başına yaklaşık 10 g kavrulmuş susam; 250–270 °C'de 10–12 dk.",
        'Water 50–52 %, no fat, 100–120 g dough per ring; molasses at 50–60 Bx and 45–50 °C; about 10 g toasted sesame per ring; 10–12 min at 250–270 °C.',
      ),
    ),
    src(
      'https://ci.turkpatent.gov.tr/cografi-isaretler/detay/38133',
      'Ankara Simidi | Coğrafi İşaretler',
      'Türk Patent ve Marka Kurumu',
      'registry',
      t(
        'Ankara Simidi tescil kaydı (No. 235, 05.12.2017, Ankara Ticaret Odası).',
        'Ankara Simidi registration record (No. 235, 5 Dec 2017, Ankara Chamber of Commerce).',
      ),
    ),
    src(
      'https://kureansiklopedi.com/tr/detay/ankara-simidi-63d29',
      'Ankara Simidi',
      'Kure Ansiklopedi',
      'recipe',
      t('Ankara simidinin özellikleri ve yapılışı.', 'Characteristics and making of the Ankara simit.'),
    ),
    src(
      'https://yemek.com/tarif/ankara-simidi/',
      'Çıtır Çıtır: Ankara Simidi',
      'Yemek.com',
      'recipe',
      t(
        'Ev usulü burgu ve ev fırını pişirmesi: 250 °C 10 dk, sonra 200 °C 20 dk.',
        'Home twist method and home-oven bake: 10 min at 250 °C, then 20 min at 200 °C.',
      ),
    ),
  ],
  gi: {
    name: 'Ankara Simidi',
    number: '235',
    registered: '2017-12-05',
    holder: 'Ankara Ticaret Odası',
    url: 'https://ci.turkpatent.gov.tr/cografi-isaretler/detay/38133',
  },
  adaptation: t(
    "Ankara Simidi tescilinden (No. 235) uyarlanmış ev tarifidir: su, tuz, maya ve parça ağırlığı tescile dayanır. Tescil düz bir fitilin halkaya birleştirilmesini tanımlar; ikiye katlayıp burma yöntemi yemek.com'un ev tarifinden alınmıştır. Halka çapı uygulamanın varsayımıdır. Bu tarif tescilli ürünün kendisi değildir.",
    "A home recipe adapted from the Ankara Simidi registration (No. 235): water, salt, yeast and piece weight follow the registration. The registration describes a straight rope joined into a ring; the fold-and-twist method comes from yemek.com's home recipe. The ring diameter is the app's assumption. This recipe is not the registered product itself.",
  ),
  safety: [RAW_DOUGH_NOTE],
  kitchenTested: false,
};
