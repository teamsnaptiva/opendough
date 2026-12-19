import type { CatalogRecipe } from '../../domain/types';
import { ing, N, RAW_DOUGH_NOTE, rest, src, step, t } from '../common';

const GI_URL = 'https://ci.turkpatent.gov.tr/files/legacy/GeographicalSigns/f88e32f0-763e-42b8-9d45-146b2f0c6314.pdf';

export const T02: CatalogRecipe = {
  code: 'T02',
  category: 'turkish',
  name: t('Sürmene pidesi', 'Sürmene pide'),
  description: t(
    'Elle yuvarlak açılan, tuzu alınmış yöresel peynir ve bol tereyağıyla pişen Doğu Karadeniz pidesi. Ev fırınına uyarlanmış iki pidelik versiyon.',
    'An Eastern Black Sea pide opened round by hand and baked with desalted regional cheese and plenty of butter. A two-pide version adapted for a home oven.',
  ),
  yieldText: t('2 × 240 g hamur, yaklaşık 30 cm yuvarlak pideler', '2 × 240 g dough pieces for round pides of about 30 cm'),
  unit: 'piece',
  defaultCount: 2,
  defaultPieceWeight: 240,
  shape: { kind: 'round', diameterCm: 30 },
  flourSpec: t(
    'Ekmeklik un. Tescil belgesi un türünü değil hamurun yumuşak ve elle açılabilir olmasını tarif eder; orta-güçlü bir un uygundur.',
    'Bread flour. The registration describes a soft dough that opens by hand rather than a flour type; a medium-strong flour suits it.',
  ),
  dough: [ing('flour', 'flour', 100, N.flour), ing('water', 'water', 62, N.water), ing('salt', 'salt', 1.2, N.salt), ing('yeast', 'yeast', 0.33, N.yeast)],
  yeastType: 'fresh',
  gi: { name: 'Sürmene Pidesi', number: '553', registered: '2020-09-29', holder: 'Sürmene Esnaf ve Sanatkarlar Odası', url: GI_URL },
  sections: [
    {
      id: 'topping',
      title: t('Peynir ve tereyağı', 'Cheese and butter'),
      items: [
        {
          id: 'cheese',
          name: t('Tuzu alınmış kolot veya civil peyniri', 'Desalted kolot or civil cheese'),
          gramsPerPiece: 200,
          note: t('Tescil: pide başına 180–230 g', 'Registration: 180–230 g per pide'),
        },
        {
          id: 'butter',
          name: t('Tereyağı', 'Butter'),
          gramsPerPiece: 50,
          note: t('Tescil: pide başına 40–60 g', 'Registration: 40–60 g per pide'),
        },
      ],
    },
  ],
  temperatures: { doughC: { min: 23, max: 26 }, roomC: { min: 22, max: 26 }, bakeC: { min: 250, max: 280 } },
  bakeMinutes: { min: 10, max: 15 },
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
        adds: [{ ing: 'water' }, { ing: 'leaven' }, { ing: 'salt' }, { ing: 'flour' }],
        cue: t('Dağınık ama homojen, kuru un yok.', 'Shaggy but even, no dry flour.'),
      },
    ),
    step(
      'knead',
      'knead',
      'active',
      10,
      t('Yoğur', 'Knead'),
      t('Hamuru yumuşak, pürüzsüz ve elastik olana kadar yoğur.', 'Knead until the dough is soft, smooth and elastic.'),
      { cue: t('Hamur yapışmıyor, gerdirince kopmadan uzuyor.', 'The dough no longer sticks and stretches without tearing.') },
    ),
    step(
      'bulk',
      'bulk',
      'passive',
      [45, 60],
      t('Toplu mayalanma', 'Bulk rise'),
      t('Hamurun üstünü kapat ve ılık bir yerde mayalandır.', 'Cover the dough and let it rise somewhere warm.'),
      { cue: t('Hacmi belirgin şekilde artmış, yumuşak.', 'Clearly grown in volume and soft.') },
    ),
    step(
      'divide',
      'divide',
      'active',
      3,
      t('Bezele', 'Divide and ball'),
      t(
        'Hamuru tartarak eşit {count} parçaya ayır ve her birini yuvarlak bir bezeye toparla.',
        'Divide the dough by weight into {count} equal pieces and shape each into a round ball.',
      ),
      { cue: t('Bezelerin yüzeyi gergin, alt dikişi kapalı.', 'Taut surfaces, seams closed underneath.') },
    ),
    rest('ballrest', [20, 30], t('Bezeler gevşemiş, kolay açılıyor.', 'The balls have relaxed and open easily.')),
    step(
      'open',
      'shape',
      'active',
      3,
      t('Yuvarlak aç', 'Open round'),
      t(
        'Bezeyi unlu tezgahta elle yuvarlak aç; merkezi inceltirken çevresinde biraz daha kalın bir kenar bırak.',
        'Open the ball round by hand on a floured counter; thin the centre and leave a slightly thicker rim around it.',
      ),
      { perRound: true, cue: t('Merkez eşit inceltilmiş, kenar belirgin.', 'Evenly thin centre with a clear rim.') },
    ),
    step(
      'top',
      'top',
      'active',
      2,
      t('Peyniri yay', 'Spread the cheese'),
      t('Her pideye {adds} ufalayarak yay; kenarı boş bırak.', 'Crumble {adds} over each pide; leave the rim bare.'),
      { perRound: true, adds: [{ ing: 'topping:cheese' }] },
    ),
    step(
      'bake',
      'bake',
      'active',
      [10, 15],
      t('Pişir', 'Bake'),
      t(
        'Önceden ısıtılmış fırında, mümkünse taş üzerinde pişir; eşit kızarması için pişerken bir kez çevir. Fırından çıkınca üstüne {adds} koy.',
        'Bake in a preheated oven, on a stone if you have one; turn it once during baking so it colours evenly. Put {adds} on top as it comes out.',
      ),
      {
        perRound: true,
        adds: [{ ing: 'topping:butter' }],
        cue: t('Kenar altın renginde, peynir erimiş, alt taraf kızarık.', 'Golden rim, melted cheese, browned underside.'),
      },
    ),
  ],
  cues: [
    t('Hamur yumuşak ama yapışmıyor; elle rahat açılıyor.', 'The dough is soft but not sticky and opens easily by hand.'),
    t('Peynir tuzu alınmış ve süzülmüş; pideye su salmıyor.', 'The cheese is desalted and drained and does not make the pide wet.'),
  ],
  equipment: [
    t('Pizza taşı veya ters çevrilmiş tepsi', 'Pizza stone or an inverted baking tray'),
    t('Pide küreği veya düz tepsi', 'Pide peel or a flat tray'),
    t('Terazi', 'Scale'),
  ],
  bakeNotes: t(
    'Tescil belgesine göre Sürmene pidesi odun ateşli taş fırında 10–15 dakika pişirilir ve çevrilir; belge sıcaklık vermez. Uygulamadaki 250–280 °C aralığı ev fırını için bir varsayımdır.',
    'Per the registration, Sürmene pide bakes for 10–15 minutes in a wood-fired stone oven and is turned; the document gives no temperature. The 250–280 °C range in the app is an assumption for home ovens.',
  ),
  troubleshooting: [
    {
      problem: t('Pide çok tuzlu', 'Pide is too salty'),
      fix: t(
        'Peynirin tuzunu daha uzun süre suda bekleterek al; hamurdaki tuzu değiştirme.',
        'Soak the cheese longer to remove its salt; leave the dough salt as it is.',
      ),
    },
    {
      problem: t('Peynir yanıyor, hamur pişmiyor', 'Cheese burns before the dough is done'),
      fix: t(
        'Taşı daha uzun ön ısıt, pideyi alt rafa al; peyniri kenarlara kadar yığma.',
        'Preheat the stone longer and bake on a lower rack; do not pile the cheese up to the edge.',
      ),
    },
    {
      problem: t('Hamur açarken geri çekiliyor', 'Dough springs back when opening'),
      fix: t('Bezeleri kapalı olarak 10 dakika daha dinlendir.', 'Rest the covered balls for another 10 minutes.'),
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
      GI_URL,
      'No: 553 – Mahreç İşareti – Sürmene Pidesi',
      'Türk Patent ve Marka Kurumu',
      'registry',
      t(
        'Tescil: 50 kg una 30–32 L su, 600 g tuz, 500 g yaş maya, şeker yok; 230–250 g beze, elle yuvarlak açma; pide başına 180–230 g kolot/civil peyniri ve 40–60 g tereyağı; taş fırında 10–15 dk.',
        'Registration: 30–32 L water, 600 g salt and 500 g fresh yeast per 50 kg flour, no sugar; 230–250 g balls opened round by hand; 180–230 g kolot/civil cheese and 40–60 g butter per pide; 10–15 min in a stone oven.',
      ),
    ),
  ],
  adaptation: t(
    'Oranlar Sürmene Pidesi tescilinden (No. 553) fırıncı yüzdesine çevrildi: %62 su (60–64), %1,2 tuz, %1 yaş maya. Hesap, 1 L suyun 1 kg sayılmasıyla uygulama tarafından yapıldı. 30 cm çap ve fırın sıcaklığı belgede yoktur, ev fırını için varsayımdır. Bu tarif tescilli ürünün kendisi değil, ev mutfağı için bir uyarlamadır.',
    "The ratios are converted to baker's percentages from the Sürmene Pidesi registration (No. 553): 62 % water (60–64), 1.2 % salt, 1 % fresh yeast. The app did this arithmetic counting 1 L of water as 1 kg. The 30 cm diameter and the oven temperature are not in the document and are assumptions for a home oven. This is a home adaptation, not the registered product itself.",
  ),
  safety: [RAW_DOUGH_NOTE],
  kitchenTested: false,
};
