import type { CatalogRecipe } from '../../domain/types';
import { ing, N, RAW_DOUGH_NOTE, S, src, step, t } from '../common';

export const P08: CatalogRecipe = {
  code: 'P08',
  category: 'pizza',
  name: t('Chicago deep dish', 'Chicago deep dish'),
  description: t(
    'Tereyağlı, mısır unlu hamurun derin kalıbın kenarlarına kadar bastırıldığı yüksek kenarlı pizza. Katman sırası ters: önce peynir, sonra iç malzeme, en üste sos.',
    'A tall-sided pizza with a buttery cornmeal dough pressed up the sides of a deep pan. The layers go in reverse: cheese first, then the filling, then sauce on top.',
  ),
  yieldText: t('1 kalıp, 28 cm (11 inç) derin kalıp, yaklaşık 616 g hamur', '1 pan, 28 cm (11 in) deep-dish pan, about 616 g of dough'),
  unit: 'pan',
  defaultCount: 1,
  defaultPieceWeight: 616,
  shape: { kind: 'pan', pan: { shape: 'circle', diameterCm: 28 }, loadGPerCm2: 1.0 },
  flourSpec: t(
    'Ekmeklik veya çok amaçlı un ile ince mısır unu. Mısır unu dokuya hafif kumlu bir gevreklik verir.',
    'Bread or all-purpose flour plus fine cornmeal. The cornmeal gives a slightly sandy crunch.',
  ),
  dough: [
    ing('flour', 'flour', 94, N.breadFlour),
    ing('cornmeal', 'flour', 6, N.cornmeal),
    ing('water', 'water', 70, N.water),
    ing('salt', 'salt', 2, N.salt),
    ing('yeast', 'yeast', 1, N.yeast),
    ing('butter', 'fat', 13, N.butter),
    ing('oil', 'oil', 7.7, N.oil),
  ],
  yeastType: 'instant',
  sections: [
    {
      id: 'filling',
      title: t('İç katman', 'Filling layer'),
      items: [
        { id: 'mozzarella', name: t('Dilim mozzarella', 'Sliced mozzarella'), gramsPerPiece: 250 },
        { id: 'sausage', name: t('Pişmiş İtalyan sosisi', 'Cooked Italian sausage'), gramsPerPiece: 150 },
      ],
    },
    {
      id: 'topping',
      title: t('Üst katman', 'Top layer'),
      items: [
        { id: 'sauce', name: t('Ezilmiş domates sosu', 'Crushed tomato sauce'), gramsPerPiece: 280 },
        { id: 'parmesan', name: t('Parmesan', 'Parmesan'), gramsPerPiece: 20 },
      ],
    },
  ],
  temperatures: { doughC: { min: 23, max: 26 }, roomC: { min: 21, max: 25 }, bakeC: { min: 218, max: 222 } },
  bakeMinutes: { min: 20, max: 32 },
  ovenTypes: ['home', 'pan'],
  steps: [
    step(
      'mix',
      'mix',
      'active',
      5,
      t('Karıştır', 'Mix'),
      t('Kaba {adds} koy ve homojen bir hamur olana kadar karıştır.', 'Put {adds} in a bowl and mix into an even dough.'),
      {
        adds: [{ ing: 'flour' }, { ing: 'cornmeal' }, { ing: 'water' }, { ing: 'salt' }, { ing: 'leaven' }, { ing: 'butter' }, { ing: 'oil' }],
        cue: t('Yumuşak, yağlı ve hafif kumlu bir hamur.', 'A soft, rich, slightly sandy dough.'),
      },
    ),
    step(
      'knead',
      'knead',
      'active',
      5,
      t('Kısa yoğur', 'Knead briefly'),
      t(
        'Hamuru yalnızca pürüzsüzleşene kadar kısa yoğur. Bu yağlı hamurda uzun yoğurma gevrek dokuyu sertleştirir.',
        'Knead only until smooth. Long kneading toughens the tender, crumbly texture of this rich dough.',
      ),
      { cue: t('Pürüzsüz, yumuşak ve yağlı dokunuşlu.', 'Smooth, soft and buttery to the touch.') },
    ),
    step(
      'bulk',
      'bulk',
      'passive',
      [60, 90],
      t('Mayalandır', 'Rise'),
      t('Hamuru kapalı kapta oda sıcaklığında ({room} °C) beklet.', 'Leave the dough covered at room temperature ({room} °C).'),
      { cue: t('Hacmi yaklaşık iki katına çıkmış.', 'About doubled in volume.') },
    ),
    step(
      'press',
      'shape',
      'active',
      4,
      t('Kalıba bastır', 'Press into the pan'),
      t(
        'Kalıbı tereyağıyla yağla. Hamuru tabana yay ve kenarlara doğru yaklaşık 4 cm yüksekliğe kadar bastır.',
        'Butter the pan. Spread the dough over the base and press it about 4 cm up the sides.',
      ),
      { cue: t('Taban ve kenarlar eşit kalınlıkta, delik yok.', 'Base and sides even in thickness, no holes.') },
    ),
    step(
      'layer',
      'top',
      'active',
      4,
      t('Katmanla: peynir, iç malzeme, sos', 'Layer: cheese, filling, sauce'),
      t(
        'Sırayla yerleştir: önce {adds}. Sonra sosu en üste yay ve üzerine parmesan serp.',
        'Layer in order: first {adds}. Then spread the sauce over the top and sprinkle with Parmesan.',
      ),
      {
        perRound: true,
        adds: [{ ing: 'filling:mozzarella' }, { ing: 'filling:sausage' }, { ing: 'topping:sauce' }, { ing: 'topping:parmesan' }],
        cue: t('Peynir hamura değiyor, sos en üstte.', 'Cheese touches the dough, sauce on top.'),
      },
    ),
    step(
      'bake',
      'bake',
      'active',
      [20, 32],
      t('Alt rafta pişir', 'Bake on a low rack'),
      t(
        "Önceden 220 °C'ye (425 °F) ısıtılmış fırının alt rafında, kenar kabuğu altın rengine dönene kadar pişir.",
        'Bake on a low rack of an oven preheated to 220 °C (425 °F) until the crust at the sides is golden.',
      ),
      { perRound: true, cue: t('Kenar kabuğu altın, sos koyulaşmış ve kabarcıklı.', 'Side crust golden, sauce thickened and bubbling.') },
    ),
    step(
      'set',
      'cool',
      'passive',
      [5, 10],
      t('Kesmeden dinlendir', 'Rest before cutting'),
      t(
        'Kesmeden önce kalıpta 5–10 dakika dinlendir; peynir biraz toparlanır ve dilimler dağılmaz.',
        'Rest in the pan for 5–10 minutes before cutting so the cheese sets and the slices hold together.',
      ),
      { perRound: true },
    ),
  ],
  cues: [
    t('Pişmiş kenar kabuğu gevrek ve kat kat.', 'The baked side crust is crisp and flaky.'),
    t('Dilim kesince peynir katmanı akmadan duruyor.', 'When cut, the cheese layer holds without running.'),
  ],
  equipment: [
    t('28 cm (11 inç) derin pizza kalıbı veya derin kek kalıbı', '28 cm (11 in) deep-dish pan or a deep cake pan'),
    t('Tava (sosisi önceden pişirmek için)', 'Frying pan (to pre-cook the sausage)'),
  ],
  bakeNotes: t(
    "America's Test Kitchen ve King Arthur fırının alt rafında 220 °C'de (425 °F) 20–32 dakika pişirir. Kalıp yükü yaklaşık 1,0 g/cm² (kenarlar dahil) King Arthur tarifinden hesaplanmıştır, kaynakta yazmaz.",
    "America's Test Kitchen and King Arthur bake on a low rack at 220 °C (425 °F) for 20–32 minutes. The pan load of about 1.0 g/cm² (sides included) is calculated from King Arthur's recipe and is not stated in the source.",
  ),
  troubleshooting: [
    {
      problem: t('Taban hamur kalıyor', 'Base stays doughy'),
      fix: t(
        'Alt rafta pişir, koyu renkli metal kalıp kullan ve iç malzemeyi kurut.',
        'Bake on the lowest rack, use a dark metal pan and keep the filling dry.',
      ),
    },
    {
      problem: t('Kenarlar aşağı kayıyor', 'Sides slump down'),
      fix: t('Hamuru kenarlara bastırdıktan sonra 10 dakika dinlendir, sonra doldur.', 'Rest the dough 10 minutes after pressing it up the sides, then fill.'),
    },
    {
      problem: t('Dilimler sulu', 'Slices are watery'),
      fix: t('Sosu önceden koyulaştır ve sebzelerin suyunu süz.', 'Thicken the sauce beforehand and drain any vegetables.'),
    },
  ],
  methods: {
    baseBuild: 'direct',
    builds: { direct: true },
    reasons: {
      partialBiga: 'enrichedShort',
      fullBiga: 'enrichedShort',
      poolish: 'enrichedShort',
      sourdough: 'enrichedShort',
      coldFerment: 'enrichedShort',
      noKnead: 'enrichedShort',
    },
  },
  sources: [
    src(
      'https://www.americastestkitchen.com/cooksillustrated/recipes/5033-chicago-style-deep-dish-pizza',
      'Chicago-Style Deep-Dish Pizza',
      "America's Test Kitchen",
      'recipe',
      t(
        'Mısır unlu, tereyağlı hamur; yağlanmış 9 inçlik kalıp; sıra: hamur, mozzarella, üstte sos, parmesan; 220 °C.',
        'Cornmeal and butter dough; oiled 9-inch pans; order: dough, mozzarella, sauce on top, Parmesan; 220 °C.',
      ),
    ),
    src(
      'https://www.kingarthurbaking.com/recipes/chicago-style-deep-dish-pizza-recipe',
      'Chicago-Style Deep Dish Pizza',
      'King Arthur Baking',
      'recipe',
      t(
        '11 inçlik derin kalıp; tereyağı, zeytinyağı ve mısır unu; katmanlar: peynir, pişmiş sosis, üstte sos.',
        '11-inch deep-dish pan; butter, olive oil and cornmeal; layers: cheese, cooked sausage, sauce on top.',
      ),
    ),
    S.pmqLehmann,
    S.vaSafety,
  ],
  adaptation: t(
    'King Arthur tarifinin ağırlıklarından hesaplanan oranlara yakın bir uyarlamadır: %6 mısır unu, %70 su, %13 tereyağı, %7,7 yağ. Tuz ve maya oranları bu uygulamanın seçimidir. 1,0 g/cm² kalıp yükü kaynakta yazmaz, hesaplanmıştır.',
    "An adaptation close to the ratios calculated from King Arthur's ingredient weights: 6 % cornmeal, 70 % water, 13 % butter, 7.7 % oil. The salt and yeast levels are this app's choices. The 1.0 g/cm² pan load is calculated, not stated in the source.",
  ),
  safety: [
    t(
      'Sosisi kalıba koymadan önce tamamen pişir (kıyma ürünleri için 71 °C); fırındaki süre çiğ sosisi güvenle pişirmeye yetmeyebilir (VA).',
      'Cook the sausage through before it goes in the pan (71 °C for ground-meat products); the bake may not be enough to cook raw sausage safely (VA).',
    ),
    RAW_DOUGH_NOTE,
  ],
  kitchenTested: false,
};
