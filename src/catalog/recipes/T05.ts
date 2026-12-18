import type { CatalogRecipe } from '../../domain/types';
import { ing, N, RAW_DOUGH_NOTE, rest, S, src, step, t } from '../common';

const GI_PDF = 'https://ci.turkpatent.gov.tr/files/legacy/GeographicalSigns/15ca6dc3-1463-44f6-a6e2-23950ef6b7b1.pdf';

const RAW_MEAT_NOTE = t(
  'Lahmacunun harcı çiğ kıymadır. İnce yayılan et katmanı tamamen pişene ve hiç pembe kalmayana kadar pişir; termometreyle ölçüyorsan kıyma için 71 °C (160 °F) hedefle (VA, WHO). Harcı pişirene kadar buzdolabında tut.',
  'Lahmacun topping is raw minced meat. Bake until the thin meat layer is cooked through with no pink left; if you measure, aim for 71 °C (160 °F) for ground meat (VA, WHO). Keep the topping in the fridge until baking.',
);

export const T05: CatalogRecipe = {
  code: 'T05',
  category: 'turkish',
  name: t('Lahmacun', 'Lahmacun'),
  description: t(
    'Kâğıt inceliğinde açılan oval hamura çiğ kıymalı harcın kenara kadar ince yayılıp çok sıcak fırında kısa sürede pişirildiği lahmacun. Ev fırınına uyarlanmış altı adetlik versiyon.',
    'Lahmacun: a paper-thin oval of dough spread to the edge with a thin raw minced-meat topping and baked briefly in a very hot oven. A six-piece version adapted for a home oven.',
  ),
  yieldText: t('6 × 55 g hamur, yaklaşık 34 × 21 cm oval lahmacunlar', '6 × 55 g dough pieces for oval lahmacuns of about 34 × 21 cm'),
  unit: 'piece',
  defaultCount: 6,
  defaultPieceWeight: 55,
  shape: { kind: 'oval', lengthCm: 34, widthCm: 21 },
  flourSpec: t(
    'Ekmeklik un. Çok ince açılıp yırtılmaması için esnek bir hamur gerekir.',
    'Bread flour. The dough must be supple enough to roll very thin without tearing.',
  ),
  dough: [
    ing('flour', 'flour', 100, N.flour),
    ing('water', 'water', 58, N.water),
    ing('salt', 'salt', 1.5, N.salt),
    ing('yeast', 'yeast', 0.2, N.yeast),
  ],
  yeastType: 'instant',
  gi: {
    name: 'Antep Lahmacunu / Gaziantep Lahmacunu',
    number: '236',
    registered: '2017-11-20',
    holder: 'Gaziantep Ticaret Borsası',
    url: GI_PDF,
  },
  sections: [
    {
      id: 'topping',
      title: t('Çiğ kıymalı harç', 'Raw minced-meat topping'),
      items: [
        {
          id: 'mince',
          name: t('Kuzu-dana karışık kıyma', 'Mixed lamb and beef mince'),
          gramsPerPiece: 50,
          note: t('Antep tescili: harcın %35–40\'ı kuzu eti', 'Antep registration: 35–40 % of the topping is lamb'),
        },
        { id: 'onion', name: t('Kuru soğan', 'Onion'), gramsPerPiece: 15 },
        { id: 'tomato', name: t('Domates', 'Tomato'), gramsPerPiece: 15 },
        { id: 'paste', name: t('Biber salçası', 'Pepper paste'), gramsPerPiece: 6 },
        { id: 'parsley', name: t('Maydanoz', 'Parsley'), gramsPerPiece: 5 },
        { id: 'redpepper', name: t('Kırmızı tatlı biber', 'Sweet red pepper'), gramsPerPiece: 4 },
      ],
    },
  ],
  temperatures: { doughC: { min: 23, max: 26 }, roomC: { min: 22, max: 26 }, bakeC: { min: 250, max: 350 } },
  bakeMinutes: { min: 3, max: 10 },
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
      t('Hamuru pürüzsüz ve esnek olana kadar yoğur.', 'Knead until the dough is smooth and supple.'),
      { cue: t('Gerdirince ince bir zar oluşturuyor.', 'Stretches into a thin membrane.') },
    ),
    step(
      'bulk',
      'bulk',
      'passive',
      60,
      t('Dinlendir', 'Rest'),
      t(
        'Hamurun üstünü kapatıp dinlendir. Az mayalı bu hamurda amaç kabarma değil, açılmayı kolaylaştırmaktır.',
        'Cover the dough and let it rest. With this little yeast the aim is not rise but easier rolling.',
      ),
      { cue: t('Hamur gevşemiş, hafifçe kabarmış.', 'The dough has relaxed and risen only slightly.') },
    ),
    step(
      'divide',
      'divide',
      'active',
      6,
      t('Bezele', 'Divide and ball'),
      t(
        'Hamuru tartarak eşit {count} parçaya ayır ve her birini küçük bir bezeye toparla.',
        'Divide the dough by weight into {count} equal pieces and shape each into a small ball.',
      ),
    ),
    rest('ballrest', 20, t('Bezeler gevşemiş, kolay açılıyor.', 'The balls have relaxed and roll easily.')),
    step(
      'topping-prep',
      'filling',
      'active',
      15,
      t('Harcı hazırla', 'Make the topping'),
      t(
        'Bezeler dinlenirken {adds} ile harcı hazırla: sebzeleri çok ince doğra, kıyma ve salçayla iyice karıştır. Kullanana kadar buzdolabında tut.',
        'While the balls rest, make the topping from {adds}: chop the vegetables very finely and mix well with the mince and paste. Keep it in the fridge until use.',
      ),
      {
        during: 'ballrest',
        adds: [
          { ing: 'topping:mince' },
          { ing: 'topping:onion' },
          { ing: 'topping:tomato' },
          { ing: 'topping:paste' },
          { ing: 'topping:parsley' },
          { ing: 'topping:redpepper' },
        ],
        cue: t('Harç macun kıvamında, sebzeler ince ve eşit dağılmış.', 'Paste-like topping with finely chopped, evenly mixed vegetables.'),
      },
    ),
    step(
      'roll',
      'shape',
      'active',
      2,
      t('Kâğıt inceliğinde aç', 'Roll paper thin'),
      t(
        'Bezeyi oklavayla en fazla 3 mm kalınlıkta, yaklaşık 34 × 21 cm\'lik bir ovale aç.',
        'Roll the ball with a rolling pin into an oval of about 34 × 21 cm, no more than 3 mm thick.',
      ),
      { perRound: true, cue: t('Hamur ışığı geçirecek kadar ince ve eşit.', 'Thin enough to let light through, and even.') },
    ),
    step(
      'top',
      'top',
      'active',
      1,
      t('Harcı yay', 'Spread the topping'),
      t(
        'Her lahmacuna {adds} karışımını kenara kadar ince ve eşit yay; kalın bırakma.',
        'Spread the mixture of {adds} thinly and evenly over each lahmacun right to the edge; do not leave it thick.',
      ),
      {
        perRound: true,
        adds: [
          { ing: 'topping:mince' },
          { ing: 'topping:onion' },
          { ing: 'topping:tomato' },
          { ing: 'topping:paste' },
          { ing: 'topping:parsley' },
          { ing: 'topping:redpepper' },
        ],
      },
    ),
    step(
      'bake',
      'bake',
      'active',
      [3, 10],
      t('Pişir', 'Bake'),
      t(
        'Mümkün olan en sıcak fırında, taş veya fırın tabanında pişir. Et katmanı tamamen pişip pembe kalmayınca ve kenarlar kızarınca çıkar.',
        'Bake in the hottest oven you can, on a stone or the oven floor. Take it out once the meat layer is cooked through with no pink and the edges are browned.',
      ),
      {
        perRound: true,
        cue: t('Et katmanında pembe yok, kenarlar çıtır ama lahmacun hâlâ katlanabiliyor.', 'No pink in the meat, crisp edges, but the lahmacun still folds.'),
      },
    ),
  ],
  cues: [
    t('Taban milimetrik ince, harç kenara kadar yayılmış.', 'A base just millimetres thin, topping spread to the edge.'),
    t('Pişmiş lahmacun sıcakken rulo yapılabiliyor.', 'The baked lahmacun can be rolled up while hot.'),
  ],
  equipment: [
    t('İnce oklava', 'Thin rolling pin'),
    t('Fırın taşı veya ters çevrilmiş tepsi', 'Baking stone or inverted tray'),
    t('Pide küreği veya ince tepsi', 'Peel or thin tray'),
  ],
  bakeNotes: t(
    'Antep tescilinde lahmacun 300–350 °C\'de 3–4 dakikada pişer. Ev fırınında 250 °C\'de, fırın tabanında 7–10 dakika (yemek.com). Her durumda et katmanının tamamen pişmesi esastır.',
    'In the Antep registration lahmacun bakes in 3–4 minutes at 300–350 °C. In a home oven, 7–10 minutes at 250 °C on the oven floor (yemek.com). Either way the meat layer must be cooked through.',
  ),
  troubleshooting: [
    {
      problem: t('Lahmacun kuruyup kırılıyor', 'Lahmacun dries out and cracks'),
      fix: t('Fırını daha sıcak çalıştır ve süreyi kısalt; düşük ısıda uzun pişirme tabanı kurutur.', 'Run the oven hotter for less time; a long bake at low heat dries the base.'),
    },
    {
      problem: t('Ortası ıslak kalıyor', 'Centre stays wet'),
      fix: t('Domatesi ve soğanı süzerek ince doğra; harcı daha ince yay.', 'Drain and chop the tomato and onion finely; spread the topping thinner.'),
    },
    {
      problem: t('Hamur açarken büzülüyor', 'Dough shrinks back when rolling'),
      fix: t('Bezeleri 10 dakika daha dinlendir.', 'Rest the balls for another 10 minutes.'),
    },
  ],
  methods: {
    baseBuild: 'direct',
    builds: { direct: true },
    reasons: {
      partialBiga: 'thinNoRise',
      fullBiga: 'thinNoRise',
      poolish: 'thinNoRise',
      sourdough: 'thinNoRise',
      coldFerment: 'thinNoRise',
      noKnead: 'thinNoRise',
    },
  },
  sources: [
    src(
      GI_PDF,
      'No: 236 – Mahreç İşareti: Antep Lahmacunu / Gaziantep Lahmacunu',
      'Türk Patent ve Marka Kurumu',
      'registry',
      t(
        'Antep tescili: taban en fazla 3 mm; 50–55 g hamur ve 90–100 g çiğ harç; 20–22 × 34–36 cm oval; harcın %35–40\'ı kuzu; 300–350 °C\'de 3–4 dk.',
        'Antep registration: base at most 3 mm; 50–55 g dough and 90–100 g raw topping; 20–22 × 34–36 cm oval; 35–40 % lamb in the topping; 3–4 min at 300–350 °C.',
      ),
    ),
    src(
      'https://ci.turkpatent.gov.tr/cografi-isaretler/detay/38260',
      'Antep Lahmacunu / Gaziantep Lahmacunu',
      'Türk Patent ve Marka Kurumu',
      'registry',
      t(
        'Tescil kaydı (No. 236, 20.11.2017, Gaziantep Ticaret Borsası); AB coğrafi işaret koruması PGI-TR-03044.',
        'Registry entry (No. 236, 20 Nov 2017, Gaziantep Commodity Exchange); EU protection PGI-TR-03044.',
      ),
    ),
    src(
      'https://ci.turkpatent.gov.tr/files/legacy/GeographicalSigns/353.pdf',
      'No: 353 – Mahreç İşareti: Urfa (Şanlıurfa) Lahmacunu (Kıymalı Ekmeği)',
      'Türk Patent ve Marka Kurumu',
      'registry',
      t('Urfa tescili: mayasız hamur, bitmiş üründe en az %35 kıyma.', 'Urfa registration: unleavened dough, at least 35 % mince in the finished product.'),
    ),
    src(
      'https://yemek.com/tarif/lahmacun/',
      'Evde Taş Fırın Lezzetinde: Lahmacun',
      'Yemek.com',
      'recipe',
      t('Ev fırınında 250 °C\'de fırın tabanında 7–10 dakika pişirme.', 'Home bake at 250 °C on the oven floor for 7–10 minutes.'),
    ),
    S.vaSafety,
    S.whoFiveKeys,
  ],
  adaptation: t(
    'Parça ağırlığı, harç miktarı, biçim ve incelik Antep Lahmacunu tescilinden (No. 236) alındı. Tescil belgesindeki hamur miktarları baskı hatası gibi göründüğü için oran olarak kullanılmadı; %58 su, %1,5 tuz ve %0,2 instant maya ev mutfağı için uygulamanın varsayımıdır. Urfa tescili (No. 353) mayasız hamur tanımlar; maya oranını sıfıra çekebilirsin. Bu tarif tescilli ürün değil, ev uyarlamasıdır.',
    'Piece weight, topping amount, shape and thinness come from the Antep Lahmacunu registration (No. 236). The dough quantities printed in that document look like typos, so they are not used as ratios; 58 % water, 1.5 % salt and 0.2 % instant yeast are the app\'s assumptions for a home kitchen. The Urfa registration (No. 353) describes an unleavened dough; you can set the yeast to zero. This is a home adaptation, not the registered product.',
  ),
  safety: [RAW_MEAT_NOTE, RAW_DOUGH_NOTE],
  kitchenTested: false,
};
