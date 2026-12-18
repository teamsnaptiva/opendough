import { prefermentSteps } from '../../domain/method-steps';
import type { CatalogRecipe } from '../../domain/types';
import { coldSupport, fourSideFold, ing, N, NO_COLD_YEAST_SOURCE, RAW_DOUGH_NOTE, rest, S, src, step, t } from '../common';

export const B03: CatalogRecipe = {
  code: 'B03',
  category: 'bread',
  name: t('Ciabatta', 'Ciabatta'),
  description: t(
    'Bigayla yapılan, çok ıslak, iri ve düzensiz gözenekli İtalyan ekmeği. Hamur nazikçe bölünür, gazı alınmadan şekil verilir ve buharla pişirilir.',
    'A very wet Italian bread made with a biga, with a large, irregular crumb. The dough is divided gently, shaped without degassing and baked with steam.',
  ),
  yieldText: t('2 × 410 g somun, yaklaşık 28 × 11 cm', '2 × 410 g loaves of about 28 × 11 cm'),
  unit: 'loaf',
  defaultCount: 2,
  defaultPieceWeight: 410,
  shape: { kind: 'loaf', lengthCm: 28, widthCm: 11 },
  flourSpec: t(
    'Ekmeklik un. Yüksek suyu ve uzun fermantasyonu taşıyacak güçlü bir un gerekir.',
    'Bread flour. A strong flour is needed to carry the high water and long fermentation.',
  ),
  dough: [
    ing('flour', 'flour', 100, N.flour),
    ing('water', 'water', 76, N.water),
    ing('salt', 'salt', 2, N.salt),
    ing('yeast', 'yeast', 0.4, N.yeast),
  ],
  yeastType: 'instant',
  sections: [],
  temperatures: { doughC: { min: 24, max: 26 }, roomC: { min: 21, max: 25 }, bakeC: { min: 230, max: 240 } },
  bakeMinutes: { min: 20, max: 25 },
  ovenTypes: ['home', 'stoneDeck'],
  steps: [
    ...prefermentSteps('partialBiga', [14, 16]),
    step(
      'mix',
      'mix',
      'active',
      5,
      t('Son hamuru karıştır', 'Mix the final dough'),
      t(
        'Kaba {adds} koy ve kuru un kalmayana kadar karıştır. Suyun bir kısmı sonraya kalır.',
        'Put {adds} in a bowl and mix until no dry flour remains. Part of the water is added later.',
      ),
      {
        adds: [{ ing: 'water', share: [90, 100] }, { ing: 'leaven' }, { ing: 'flour' }],
        cue: t('Yapışkan, dağınık ama homojen.', 'Sticky and shaggy but even.'),
      },
    ),
    rest('autolyse', 20),
    step(
      'add',
      'knead',
      'active',
      5,
      t('Tuz, kalan su ve yoğurma', 'Salt, remaining water and kneading'),
      t(
        'Hamura {adds} ekle. Suyu azar azar yedirerek hamuru tezgahta kaldırıp vurarak ve katlayarak çalış.',
        'Add {adds} to the dough. Work the water in a little at a time, lifting, slapping and folding the dough on the counter.',
      ),
      {
        adds: [{ ing: 'salt' }, { ing: 'water', share: 'rest' }],
        cue: t('Islak ama tezgahtan toparlanarak kalkıyor.', 'Wet, but it gathers and lifts off the counter.'),
      },
    ),
    fourSideFold('fold1', 2),
    rest('rest1', 30),
    fourSideFold('fold2', 2),
    rest('rest2', 30),
    fourSideFold('fold3', 2),
    step(
      'bulk',
      'bulk',
      'passive',
      [30, 60],
      t('Toplu fermantasyonu tamamla', 'Finish the bulk fermentation'),
      t('Kabı kapat ve hamurun kabarıp hafiflemesini bekle.', 'Cover the bowl and let the dough rise and turn airy.'),
      { cue: t('Hacmi neredeyse iki katına çıkmış, yüzeyde iri kabarcıklar.', 'Nearly doubled, large bubbles on the surface.') },
    ),
    step(
      'turnout',
      'divide',
      'active',
      2,
      t('Nazikçe dök', 'Turn out gently'),
      t(
        'Tezgahı bolca unla ve hamuru kabı ters çevirerek, kendi ağırlığıyla yavaşça dökülmesine izin vererek çıkar.',
        'Flour the counter generously and tip the bowl over, letting the dough slide out slowly under its own weight.',
      ),
    ),
    step(
      'divide',
      'divide',
      'active',
      3,
      t('Gazını almadan böl', 'Divide without degassing'),
      t(
        'Hamur kazıyıcıyla, bastırmadan tek hamlede keserek eşit {count} parçaya böl. Parçaları hafifçe katlayıp dikdörtgen yap; hamuru söndürme.',
        'Cut the dough into {count} equal pieces with a bench scraper in single strokes, without pressing. Fold each loosely into a rectangle; do not deflate it.',
      ),
      { cue: t('Kesik yüzeylerde iri kabarcıklar görünüyor.', 'Large bubbles visible on the cut faces.') },
    ),
    step(
      'proof',
      'proof',
      'passive',
      [30, 45],
      t('Bez üzerinde mayalandır', 'Proof on a couche'),
      t(
        'Parçaları dikiş yukarı gelecek şekilde unlanmış bezin üzerine koy ve bezi aralarında kıvırarak destekle.',
        'Place the pieces seam-up on a floured couche, folding the cloth between them for support.',
      ),
      { cue: t('Somunlar hafif ve kabarık; parmakla dokunulunca yumuşak.', 'Loaves light and puffy; soft to the touch.') },
    ),
    step(
      'flip',
      'shape',
      'active',
      2,
      t('Çevir', 'Flip'),
      t(
        'Somunları pişirme kağıdına ya da küreğe çevir; böylece unlu ve iri kabarcıklı yüz üste gelir.',
        'Flip the loaves onto baking paper or a peel so the floured, bubbly side faces up.',
      ),
      { perRound: true },
    ),
    step(
      'bake',
      'bake',
      'active',
      [20, 25],
      t('Buharla pişir', 'Bake with steam'),
      t(
        'Önceden ısıtılmış taş üzerinde 230–240 °C\'de pişir. İlk 10 dakika buhar ver (fırının altındaki tepsiye sıcak su dök); sonra buharı boşaltıp kabuk koyulaşana kadar 10–15 dakika daha pişir.',
        'Bake on a preheated stone at 230–240 °C. Give steam for the first 10 minutes (pour hot water into a tray at the bottom of the oven), then vent the steam and bake 10–15 minutes more until the crust darkens.',
      ),
      { perRound: true, cue: t('Kabuk ince, altın kahve; altına vurunca boş ses.', 'Thin, golden-brown crust; sounds hollow underneath.') },
    ),
    step(
      'cool',
      'cool',
      'passive',
      30,
      t('Soğut', 'Cool'),
      t('Somunları tel ızgarada soğut.', 'Cool the loaves on a rack.'),
      { perRound: true },
    ),
  ],
  cues: [
    t('Biga kullanıma hazır olduğunda hacmi artmış ve içi lifli.', 'When ready, the biga has grown and is stringy inside.'),
    t('Islak hamur katlamalarla güç kazanıp toparlanıyor.', 'The wet dough gains strength and gathers with each fold.'),
  ],
  equipment: [
    t('Hamur kazıyıcı', 'Bench scraper'),
    t('Mayalanma bezi (keten veya pamuk)', 'Proofing couche (linen or cotton)'),
    t('Pizza taşı ve buhar için metal tepsi', 'Baking stone and a metal tray for steam'),
  ],
  bakeNotes: t(
    'King Arthur Baking\'in profesyonel ciabatta formülü buharla pişirme kullanır. Fırın sıcaklığı ve buhar süresi uygulamanın ev uyarlamasıdır.',
    'King Arthur Baking\'s professional ciabatta formula bakes with steam. The oven temperature and steam timing are the app\'s home adaptation.',
  ),
  troubleshooting: [
    {
      problem: t('Hamur yayılıp düzleşiyor', 'Dough spreads flat'),
      fix: t('Toplu fermantasyonda bir katlama daha ekle ve bölerken hamuru söndürme.', 'Add another fold during bulk and avoid deflating the dough when dividing.'),
    },
    {
      problem: t('Gözenekler küçük', 'Small, tight crumb'),
      fix: t('Hamuru daha nazik taşı; bastırmak gazı alır.', 'Handle the dough more gently; pressing knocks out the gas.'),
    },
    {
      problem: t('Kabuk soluk ve kalın', 'Pale, thick crust'),
      fix: t('İlk dakikalarda buhar ver, sonra buharı boşaltıp pişirmeyi tamamla.', 'Give steam at the start, then vent it and finish the bake.'),
    },
  ],
  methods: {
    baseBuild: 'partialBiga',
    builds: {
      direct: true,
      partialBiga: { flourPct: 30, hydrationPct: 60, yeastPct: 0.1, finalYeastPct: 0.4, hours: [14, 16], tempC: [20, 22] },
      poolish: { flourPct: 30, hydrationPct: 100, yeastPct: 0.1, finalYeastPct: 0.4, hours: [12, 16], tempC: [18, 21] },
      fullBiga: { flourPct: 100, hydrationPct: 55, yeastPct: 0.1, finalYeastPct: 0.3, hours: [14, 16], tempC: [18, 20] },
    },
    cold: coldSupport('fold3', ['bulk'], [12, 24], 16, [60, 120], NO_COLD_YEAST_SOURCE),
    noKnead: {
      replaces: ['mix', 'autolyse', 'add', 'fold1', 'rest1', 'fold2', 'rest2', 'fold3', 'bulk'],
      restHours: [10, 12],
      yeastPct: 0.1,
    },
    reasons: { sourdough: 'yeastedStyle' },
  },
  sources: [
    src(
      'https://www.kingarthurbaking.com/pro/formulas/ciabatta',
      'Ciabatta',
      'King Arthur Baking',
      'recipe',
      t(
        'Profesyonel formül: genel hidrasyon %76; unun %30\'u %60 hidrasyonlu ve %0,1 mayalı bigada, oda sıcaklığında yaklaşık 16 saat; buharla pişirme.',
        'Professional formula: 76 % overall hydration; 30 % of the flour in a 60 % hydration biga with 0.1 % yeast, about 16 h at room temperature; baked with steam.',
      ),
    ),
    src(
      'https://www.kingarthurbaking.com/recipes/rustic-italian-ciabatta-recipe',
      'Rustic Italian Ciabatta Recipe',
      'King Arthur Baking',
      'recipe',
      t('Ev tarifi: yaklaşık %75 genel hidrasyon ve ön mayalı hamur.', 'Home recipe: about 75 % overall hydration with a preferment.'),
    ),
    S.kaPreferment,
  ],
  adaptation: t(
    'Genel hidrasyon ve biga King Arthur Baking\'in profesyonel ciabatta formülüne dayanır. Tuz oranı, son hamur mayası, katlama planı ve pişirme sıcaklığı uygulamanın ev uyarlamasıdır.',
    'The overall hydration and the biga follow King Arthur Baking\'s professional ciabatta formula. The salt level, final-dough yeast, fold schedule and baking temperature are the app\'s home adaptation.',
  ),
  safety: [RAW_DOUGH_NOTE],
  kitchenTested: false,
};
