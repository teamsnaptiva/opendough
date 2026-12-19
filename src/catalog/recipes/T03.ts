import type { CatalogRecipe } from '../../domain/types';
import { COOKED_MINCE_NOTE, ing, N, RAW_DOUGH_NOTE, rest, S, src, step, t } from '../common';

const GI_URL = 'https://ci.turkpatent.gov.tr/files/legacy/GeographicalSigns/119.pdf';

export const T03: CatalogRecipe = {
  code: 'T03',
  category: 'turkish',
  name: t('Bafra pidesi', 'Bafra pide'),
  description: t(
    'Kavrulmuş kıyma ve soğanla doldurulup ince uzun, kapalı bir biçimde pişirilen, tereyağıyla servis edilen Samsun pidesi. Ev fırınına sığacak şekilde kısaltılmış uyarlama.',
    'A Samsun pide filled with fried mince and onion, baked in a thin, long, closed shape and served with butter. Shortened to fit a home oven.',
  ),
  yieldText: t('2 × 180 g hamur, yaklaşık 45 × 6 cm kapalı pideler', '2 × 180 g dough pieces for closed pides of about 45 × 6 cm'),
  unit: 'piece',
  defaultCount: 2,
  defaultPieceWeight: 180,
  shape: { kind: 'oval', lengthCm: 45, widthCm: 6 },
  flourSpec: t(
    'Ekmeklik un. Çok ince ve uzun açılacağı için esnek, yırtılmayan bir hamur gerekir.',
    'Bread flour. The dough is stretched very long and thin, so it needs to be supple and tear-resistant.',
  ),
  dough: [ing('flour', 'flour', 100, N.flour), ing('water', 'water', 60, N.water), ing('salt', 'salt', 0.5, N.salt), ing('yeast', 'yeast', 0.165, N.yeast)],
  yeastType: 'fresh',
  gi: { name: 'Bafra Pidesi', number: '119', registered: '2009-11-18', holder: 'Bafra Ticaret ve Sanayi Odası', url: GI_URL },
  fillingLimitRatio: 0.8,
  sections: [
    {
      id: 'filling',
      title: t('Kıymalı iç harç', 'Minced-meat filling'),
      items: [
        {
          id: 'mince',
          name: t('Dana kıyma', 'Ground beef'),
          gramsPerPiece: 78,
          note: t('Tescil: pide başına 75–80 g kavrulmuş kıyma', 'Registration: 75–80 g fried mince per pide'),
        },
        {
          id: 'onion',
          name: t('Kuru soğan', 'Onion'),
          gramsPerPiece: 50,
          note: t('Tescil: pide başına 50 g', 'Registration: 50 g per pide'),
        },
      ],
    },
    {
      id: 'topping',
      title: t('Tereyağı', 'Butter'),
      items: [
        {
          id: 'butter',
          name: t('Tereyağı (pişince)', 'Butter (after baking)'),
          gramsPerPiece: 18,
          note: t('Tescil: 15–20 g, içine ve üstüne', 'Registration: 15–20 g, inside and on top'),
        },
      ],
    },
  ],
  temperatures: { doughC: { min: 23, max: 26 }, roomC: { min: 22, max: 26 }, bakeC: { min: 260, max: 280 } },
  bakeMinutes: { min: 15, max: 20 },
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
      { cue: t('Gerdirince ince bir zar oluşturuyor.', 'Stretches into a thin membrane.') },
    ),
    rest('rest1', 30),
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
    step(
      'longrest',
      'proof',
      'passive',
      90,
      t('Uzun dinlenme', 'Long rest'),
      t(
        'Bezeleri kapalı olarak dinlendir. Tescildeki düşük tuz ve maya oranıyla hamur yavaş gelişir.',
        "Rest the balls covered. With the registration's low salt and yeast levels the dough develops slowly.",
      ),
      { cue: t('Bezeler gevşemiş, yumuşak ve uzatılınca geri çekilmiyor.', 'The balls are relaxed and soft and do not spring back when stretched.') },
    ),
    step(
      'filling-cook',
      'filling',
      'active',
      20,
      t('Harcı kavur', 'Fry the filling'),
      t(
        'Bezeler dinlenirken {adds} ile harcı hazırla. Kıymayı suyunu çekip tamamen pişene kadar kavur, soğanı ekleyip yumuşat.',
        'While the balls rest, make the filling from {adds}. Fry the mince until its liquid is gone and it is cooked through, then add the onion and soften it.',
      ),
      {
        during: 'longrest',
        adds: [{ ing: 'filling:mince' }, { ing: 'filling:onion' }],
        cue: t('Kıymada pembe kalmamış, tavada su yok.', 'No pink left in the mince, no liquid in the pan.'),
      },
    ),
    step(
      'filling-cool',
      'filling',
      'passive',
      30,
      t('Harcı soğut', 'Cool the filling'),
      t('Harcı sığ bir kaba yayarak soğut.', 'Spread the filling in a shallow dish to cool.'),
      { during: 'longrest', cue: t('Harç oda sıcaklığında.', 'Filling at room temperature.') },
    ),
    step(
      'shape',
      'shape',
      'active',
      4,
      t('İnce uzun aç ve kapat', 'Stretch long and close'),
      t(
        'Bezeyi unlu tezgahta ince, uzun bir şerit halinde aç. Soğumuş harcı şeridin ortası boyunca yay, iki uzun kenarı harcın üzerine kapatıp bastırarak ince, uzun ve kapalı bir pide biçimi ver.',
        'Stretch the ball on a floured counter into a thin, long strip. Spread the cooled filling along the middle, fold both long edges over it and press them together into a thin, long, closed pide.',
      ),
      { perRound: true, cue: t('Harç tamamen kapalı, kalınlık boydan boya eşit.', 'Filling fully enclosed, even thickness end to end.') },
    ),
    step(
      'bake',
      'bake',
      'active',
      [15, 20],
      t('Pişir', 'Bake'),
      t(
        'Önceden ısıtılmış fırında yüzey kızarana kadar pişir. Fırından çıkınca {adds} içine ve üstüne sür.',
        'Bake in a preheated oven until the surface is browned. As it comes out, brush {adds} inside and on top.',
      ),
      {
        perRound: true,
        adds: [{ ing: 'topping:butter' }],
        cue: t('Yüzey altın-kahverengi, alt taraf çıtır.', 'Golden-brown surface, crisp underside.'),
      },
    ),
  ],
  cues: [
    t('Düşük tuz ve mayayla hamur yavaş ama belirgin şekilde yumuşar.', 'With little salt and yeast the dough softens slowly but noticeably.'),
    t('Uzun şerit açılırken yırtılmıyor.', 'The long strip stretches without tearing.'),
  ],
  equipment: [
    t('Uzun tezgah', 'Long work surface'),
    t('Tava ve sığ soğutma kabı', 'Frying pan and shallow cooling dish'),
    t('Fırın taşı veya ters çevrilmiş tepsi', 'Baking stone or inverted tray'),
  ],
  bakeNotes: t(
    "Tescil belgesine göre Bafra pidesi 2x2 fırınlarda 270 °C'de yaklaşık 15–20 dakika pişirilir, ardından içine ve üstüne tereyağı eklenir.",
    'Per the registration, Bafra pide bakes in 2x2 ovens at 270 °C for about 15–20 minutes, then butter is added inside and on top.',
  ),
  troubleshooting: [
    {
      problem: t('Şerit açarken yırtılıyor', 'Strip tears when stretching'),
      fix: t(
        'Bezeleri daha uzun dinlendir; hamuru bir seferde değil, birkaç aşamada uzat.',
        'Rest the balls longer; stretch in several stages rather than all at once.',
      ),
    },
    {
      problem: t('Pide fırına sığmıyor', 'Pide does not fit the oven'),
      fix: t(
        'Fırın profilini gir; uygulama sığan en büyük hamur ağırlığını ve adedi önerir.',
        'Enter your oven profile; the app suggests the largest dough weight and count that fit.',
      ),
    },
    {
      problem: t('Harç kuru', 'Filling is dry'),
      fix: t(
        'Kıymayı yalnızca pişene kadar kavur ve tereyağını pişer pişmez ekle.',
        'Fry the mince only until done and add the butter as soon as it comes out.',
      ),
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
      'Coğrafi İşaret Tescil Belgesi – Tescil No 119 – Bafra Pidesi',
      'Türk Patent ve Marka Kurumu',
      'registry',
      t(
        "Tescil: 50 kg una 30 L su, 250 g tuz, 250 g yaş maya; 180 g hamur; pide başına 75–80 g kavrulmuş dana kıyma ve 50 g soğan; 70–75 × 3–4 cm bitmiş ölçü; 270 °C'de 15–20 dk; 15–20 g tereyağı.",
        'Registration: 30 L water, 250 g salt and 250 g fresh yeast per 50 kg flour; 180 g dough; 75–80 g fried beef mince and 50 g onion per pide; 70–75 × 3–4 cm finished size; 15–20 min at 270 °C; 15–20 g butter.',
      ),
    ),
    src(
      'https://www.bafra.bel.tr/Sayfa/5fc09f8dfdcac104104ae3d2/Bafra-Pidesi-Nokulu-ve-Lokumu',
      'Bafra Pidesi, Nokulu ve Lokumu',
      'Bafra Belediyesi',
      'recipe',
      t('Bafra pidesinin yöresel tanıtımı.', 'Local introduction to Bafra pide.'),
    ),
    src(
      'https://www.hurriyet.com.tr/kelebek/lezzetli-hayat/samsun-pidesi-mi-trabzon-pidesi-mi-42373192',
      'Samsun pidesi mi Trabzon pidesi mi?',
      'Hürriyet Kelebek',
      'recipe',
      t('Samsun (Bafra) ve Trabzon pidelerinin biçim farkları.', 'Shape differences between Samsun (Bafra) and Trabzon pides.'),
    ),
    S.vaSafety,
    S.whoFiveKeys,
    S.tobSafety,
  ],
  adaptation: t(
    "Oranlar Bafra Pidesi tescilinden (No. 119) fırıncı yüzdesine çevrildi: %60 su, %0,5 tuz, %0,5 yaş maya. Hesap, 1 L suyun 1 kg sayılmasıyla uygulama tarafından yapıldı. Tescilde bitmiş pide 70–75 × 3–4 cm'dir; ev fırınına sığması için benzer alanda 45 × 6 cm'lik bir biçim varsayıldı. Bu tarif tescilli ürün değil, ev mutfağı uyarlamasıdır; tescil ürünü eğitimli Bafra pide ustalarına ve 2x2 fırınlara bağlar.",
    "The ratios are converted to baker's percentages from the Bafra Pidesi registration (No. 119): 60 % water, 0.5 % salt, 0.5 % fresh yeast. The app did this arithmetic counting 1 L of water as 1 kg. The registered finished pide is 70–75 × 3–4 cm; to fit a home oven a 45 × 6 cm shape of similar area is assumed. This is a home adaptation, not the registered product, which the registration ties to trained Bafra pide masters and 2x2 ovens.",
  ),
  safety: [COOKED_MINCE_NOTE, RAW_DOUGH_NOTE],
  kitchenTested: false,
};
