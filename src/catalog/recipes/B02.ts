import { prefermentSteps } from '../../domain/method-steps';
import type { CatalogRecipe } from '../../domain/types';
import { ing, N, RAW_DOUGH_NOTE, rest, S, src, step, t } from '../common';

const foldSet = (n: number) =>
  step(
    `fold${n}`,
    'fold',
    'active',
    2,
    t(`Germe ve katlama (${n}/4)`, `Stretch and fold (${n}/4)`),
    t(
      'Islak elle hamurun bir kenarını yukarı gerip merkeze katla; kabı çevirerek dört kenar için tekrarla.',
      'With a wet hand, stretch one side of the dough up and fold it to the centre; turn the bowl and repeat on all four sides.',
    ),
    { cue: t('Hamur her sette daha güçlü ve pürüzsüz.', 'The dough gets stronger and smoother with each set.') },
  );

export const B02: CatalogRecipe = {
  code: 'B02',
  category: 'bread',
  name: t('Ekşi mayalı köy ekmeği', 'Sourdough country loaf'),
  description: t(
    'Aktif levainle mayalanan, katlamalı toplu fermantasyon, gergin şekillendirme ve gece boyu soğuk son mayalanmayla yapılan çıtır kabuklu köy ekmeği. Kapaklı tencerede kesik atılarak pişer.',
    'A crusty country loaf leavened with an active levain: bulk fermentation with folds, a taut shape and an overnight cold proof, then scored and baked in a covered pot.',
  ),
  yieldText: t('1 somun, yaklaşık 869 g hamur', '1 loaf, about 869 g of dough'),
  unit: 'loaf',
  defaultCount: 1,
  defaultPieceWeight: 869,
  shape: { kind: 'loaf', lengthCm: 24, widthCm: 14 },
  flourSpec: t(
    'Ekmeklik un. Uzun fermantasyonu taşıyacak güçlü bir un uygundur; istersen bir kısmını tam buğday unuyla değiştirip suyu artırabilirsin.',
    'Bread flour. A strong flour carries the long fermentation; you can swap part of it for whole wheat and raise the water.',
  ),
  dough: [ing('flour', 'flour', 100, N.flour), ing('water', 'water', 72, N.water), ing('salt', 'salt', 1.8, N.salt)],
  yeastType: 'none',
  sections: [],
  temperatures: {
    doughC: { min: 25, max: 26 },
    roomC: { min: 23, max: 26 },
    bakeC: { min: 230, max: 250 },
    fridgeC: { min: 3, max: 4 },
  },
  bakeMinutes: { min: 40, max: 45 },
  ovenTypes: ['home', 'stoneDeck'],
  steps: [
    ...prefermentSteps('sourdough', [5, 6]),
    step(
      'mix',
      'mix',
      'active',
      5,
      t('Un ve suyu karıştır', 'Mix flour and water'),
      t(
        'Kaba {adds} koy ve kuru un kalmayana kadar karıştır. Suyun küçük bir kısmını sonraya ayır.',
        'Put {adds} in a bowl and mix until no dry flour remains. Hold back a little of the water for later.',
      ),
      {
        adds: [{ ing: 'flour' }, { ing: 'water', share: [95, 100] }],
        cue: t('Dağınık ama homojen, kuru un yok.', 'Shaggy but even, no dry flour.'),
      },
    ),
    step(
      'autolyse',
      'autolyse',
      'passive',
      [30, 60],
      t('Otoliz', 'Autolyse'),
      t('Kabın üstünü kapat ve un ile suyu dinlendir.', 'Cover the bowl and let the flour and water rest.'),
      { cue: t('Hamur gevşemiş ve daha pürüzsüz.', 'The dough has relaxed and looks smoother.') },
    ),
    step(
      'add',
      'knead',
      'active',
      5,
      t('Levain ve tuzu ekle', 'Add levain and salt'),
      t(
        'Hamura {adds} ekle. Islak elle sıkıştırıp katlayarak tamamen dağılana kadar çalış.',
        'Add {adds} to the dough. Squeeze and fold with a wet hand until everything is fully worked in.',
      ),
      {
        adds: [{ ing: 'leaven' }, { ing: 'salt' }, { ing: 'water', share: 'rest' }],
        cue: t('Levain ve tuz görünmüyor, hamur bir bütün.', 'No visible levain or salt; the dough is uniform.'),
      },
    ),
    foldSet(1),
    rest('rest1', 28),
    foldSet(2),
    rest('rest2', 28),
    foldSet(3),
    rest('rest3', 28),
    foldSet(4),
    step(
      'bulk',
      'bulk',
      'passive',
      [120, 180],
      t('Toplu fermantasyonu tamamla', 'Finish the bulk fermentation'),
      t(
        "Kabı kapat ve hamuru yaklaşık 25–26 °C'de bekletmeye devam et. Süre sıcaklığa göre değişir; hamuru takip et.",
        'Cover the bowl and keep the dough at about 25–26 °C. The time depends on temperature; watch the dough.',
      ),
      {
        cue: t(
          'Hacim yaklaşık yarı yarıya artmış, yüzey kubbeli ve kenarlarda kabarcıklar var; kap sallanınca hamur titriyor.',
          'Volume up by about half, domed surface with bubbles at the edges; the dough jiggles when you shake the bowl.',
        ),
      },
    ),
    step(
      'preshape',
      'divide',
      'active',
      3,
      t('Ön şekil', 'Pre-shape'),
      t(
        'Hamuru hafif unlu tezgaha al ve hamur kazıyıcıyla gevşek bir topa çevir.',
        'Turn the dough onto a lightly floured counter and round it loosely with a bench scraper.',
      ),
    ),
    rest('bench', 30, t('Top yayılmış ve gevşemiş.', 'The round has spread and relaxed.')),
    step(
      'shape',
      'shape',
      'active',
      3,
      t('Son şekil', 'Final shape'),
      t(
        'Hamuru katlayarak gergin bir somun yap ve dikişi yukarı gelecek şekilde unlanmış mayalanma sepetine yerleştir.',
        'Fold the dough into a taut loaf and place it seam-up in a floured proofing basket.',
      ),
      { cue: t('Yüzey gergin, dikiş kapalı.', 'Taut surface, closed seam.') },
    ),
    step(
      'retard',
      'proof',
      'passive',
      [960, 960],
      t('Soğuk son mayalanma', 'Cold final proof'),
      t("Sepeti kapat ve buzdolabında yaklaşık 3 °C'de 16 saat beklet.", 'Cover the basket and leave it in the fridge at about 3 °C for 16 hours.'),
      { cue: t('Hafifçe kabarmış; bastırınca iz yavaşça geri geliyor.', 'Slightly risen; a fingertip dent springs back slowly.') },
    ),
    step(
      'score',
      'shape',
      'active',
      1,
      t('Kesik at', 'Score'),
      t(
        'Somunu soğuk haliyle pişirme kağıdına çevir ve keskin bir jiletle yaklaşık 1 cm derinliğinde tek, uzun bir kesik at.',
        'Turn the cold loaf out onto baking paper and score it with a sharp blade: one long cut about 1 cm deep.',
      ),
      { perRound: true },
    ),
    step(
      'bake',
      'bake',
      'active',
      [40, 45],
      t('Kapaklı tencerede pişir', 'Bake in a covered pot'),
      t(
        "Önceden fırında ısıtılmış kapaklı tencereye al. 250 °C'de 20 dakika kapaklı, ardından kapağı açıp 230 °C'de 20–25 dakika koyu kahve renk alana kadar pişir.",
        'Lower it into the preheated covered pot. Bake for 20 minutes at 250 °C with the lid on, then uncover and bake at 230 °C for 20–25 minutes until deep brown.',
      ),
      { perRound: true, cue: t('Kabuk koyu kahve, kesik açılmış; altına vurunca boş ses.', 'Deep brown crust, open score; sounds hollow underneath.') },
    ),
    step(
      'cool',
      'cool',
      'passive',
      60,
      t('Soğut', 'Cool'),
      t(
        'Ekmeği tel ızgarada en az 1 saat soğut; içi soğurken pişmeye devam eder.',
        'Cool the loaf on a rack for at least an hour; the crumb is still setting.',
      ),
      { perRound: true },
    ),
  ],
  cues: [
    t('Levain kullanmadan önce en az iki katına çıkmış ve kabarcıklı olmalı.', 'Before use the levain should be at least doubled and bubbly.'),
    t('Toplu fermantasyon sonunda hamur hafif, kabarcıklı ve canlı.', 'At the end of bulk the dough feels light, bubbly and alive.'),
  ],
  equipment: [
    t('Aktif ekşi maya (başlangıç mayası)', 'Active sourdough starter'),
    t('Mayalanma sepeti veya bezle kaplı kase', 'Proofing basket or a cloth-lined bowl'),
    t('Kapaklı döküm tencere', 'Covered cast-iron pot'),
    t('Hamur kazıyıcı ve jilet', 'Bench scraper and a blade'),
  ],
  bakeNotes: t(
    'Pişirme sıcaklıkları ve kapaklı tencere süresi uygulamanın uyarlamasıdır. The Perfect Loaf hedef hamur sıcaklığını 78 °F (yaklaşık 25,5 °C) ve son mayalanmayı 38 °F (yaklaşık 3 °C) buzdolabında 16 saat olarak verir.',
    "The baking temperatures and covered-pot times are the app's adaptation. The Perfect Loaf gives a target dough temperature of 78 °F (about 25.5 °C) and a 16-hour cold proof at 38 °F (about 3 °C).",
  ),
  troubleshooting: [
    {
      problem: t('Ekmek yayıldı, kabarmadı', 'Loaf spread and did not rise'),
      fix: t(
        'Toplu fermantasyon yetersiz veya fazla olabilir; levainin zirvede olduğundan emin ol ve hamuru takip et.',
        'Bulk may have been too short or too long; make sure the levain is at its peak and watch the dough.',
      ),
    },
    {
      problem: t('İçi yoğun ve nemli', 'Dense, gummy crumb'),
      fix: t('Toplu fermantasyonu uzat ve ekmeği tamamen soğumadan kesme.', 'Extend bulk fermentation and do not slice before the loaf has cooled.'),
    },
    {
      problem: t('Kesik açılmıyor', 'Score does not open'),
      fix: t(
        'Daha gergin şekillendir, kesiği daha kararlı at ve ilk 20 dakika kapağı kapalı tut.',
        'Shape tighter, score more decisively and keep the lid on for the first 20 minutes.',
      ),
    },
  ],
  methods: {
    baseBuild: 'sourdough',
    builds: {
      sourdough: {
        levainPct: 15,
        feed: { starter: 1, flour: 2, water: 2 },
        starterHydrationPct: 100,
        finalYeastPct: 0,
        hours: [5, 6],
        tempC: [23, 25],
      },
    },
    reasons: {
      direct: 'sourdoughOnly',
      partialBiga: 'sourdoughOnly',
      fullBiga: 'sourdoughOnly',
      poolish: 'sourdoughOnly',
      coldFerment: 'alreadyCold',
      noKnead: 'sourdoughOnly',
    },
  },
  sources: [
    src(
      'https://www.theperfectloaf.com/beginners-sourdough-bread/',
      "Beginner's Sourdough Bread",
      'The Perfect Loaf',
      'recipe',
      t(
        "%72 hidrasyon, %1,8 tuz; 1:2:2 beslenen %100 hidrasyonlu levain, ön mayalanan un %7,5; hedef hamur 78 °F; 38 °F'de 16 saat soğuk son mayalanma.",
        '72 % hydration, 1.8 % salt; a 1:2:2 levain at 100 % hydration with 7.5 % pre-fermented flour; target dough 78 °F; 16-hour cold proof at 38 °F.',
      ),
    ),
    S.kaFeeding,
    S.kaDdt,
    S.kaPreferment,
  ],
  adaptation: t(
    "Oranlar ve levain The Perfect Loaf'un başlangıç ekşi maya tarifine dayanır: ön mayalanan un %7,5 ve %100 hidrasyon, unun %15'i kadar levain demektir. Katlama sayısı ve aralıkları, kapaklı tencere sıcaklıkları ve süreleri uygulamanın ev uyarlamasıdır.",
    "The ratios and levain follow The Perfect Loaf's beginner's sourdough: 7.5 % pre-fermented flour at 100 % hydration means a levain of 15 % of the flour. The number and spacing of folds and the covered-pot temperatures and times are the app's home adaptation.",
  ),
  safety: [RAW_DOUGH_NOTE],
  kitchenTested: false,
};
