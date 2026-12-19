import type { CatalogRecipe } from '../../domain/types';
import { homeFlow, ing, N, RAW_DOUGH_NOTE, S, step, t } from '../common';

export const P11: CatalogRecipe = {
  code: 'P11',
  category: 'pizza',
  reference: true,
  name: t('Üç saatlik ev pizzası', 'Three-hour home pizza'),
  description: t(
    'Aynı gün biten, %67 hidrasyonlu, elle yoğrulan hızlı ev pizzası. Tek pizzalık kapaklı fırın akışına göre kurgulandı; bezeler sıra gelene kadar kapalı bekler.',
    'A quick, hand-kneaded home pizza at 67 % hydration that finishes the same day. Built around a single-pizza lidded oven: the balls wait covered until their turn.',
  ),
  yieldText: t('2 × 254,5 g beze, yaklaşık 28 cm pizzalar', '2 × 254.5 g balls for pizzas of about 28 cm'),
  unit: 'piece',
  defaultCount: 2,
  defaultPieceWeight: 254.5,
  shape: { kind: 'round', diameterCm: 28 },
  flourSpec: t(
    'Ekmeklik veya pizza unu. Elle yoğurmaya uygun, orta güçte bir un yeterli; paketteki protein değerini un arşivine kaydet.',
    'Bread or pizza flour. A medium-strength flour that is easy to knead by hand is enough; record the protein value from the package in the flour archive.',
  ),
  dough: [ing('flour', 'flour', 100, N.flour), ing('water', 'water', 67, N.water), ing('salt', 'salt', 2, N.salt), ing('yeast', 'yeast', 2 / 3, N.yeast)],
  yeastType: 'instant',
  sections: [
    {
      id: 'topping',
      title: t('Üst malzeme (öneri)', 'Topping (suggestion)'),
      items: [
        { id: 'sauce', name: t('Domates sosu', 'Tomato sauce'), gramsPerPiece: 70 },
        { id: 'mozzarella', name: t('Mozzarella', 'Mozzarella'), gramsPerPiece: 90 },
        { id: 'oil', name: t('Zeytinyağı', 'Olive oil'), gramsPerPiece: 5 },
      ],
    },
  ],
  temperatures: {
    doughC: { min: 23, max: 26 },
    roomC: { min: 22, max: 26 },
    bakeC: { min: 250, max: 400 },
  },
  bakeMinutes: { min: 3, max: 8 },
  ovenTypes: ['singlePizza', 'home', 'stoneDeck'],
  steps: [
    ...homeFlow({
      mixMinutes: 5,
      autolyseMinutes: 15,
      kneadMinutes: 10,
      rests: [20, 20, 20],
      foldMinutes: 1,
      divideMinutes: 3,
      proof: [60, 90],
      pieceWord: t('bezeye', 'balls'),
    }),
    step(
      'open',
      'shape',
      'active',
      2,
      t('Elle aç', 'Open by hand'),
      t(
        'Bezeyi hafifçe unla, fazla unu silkele. Kenarlarda 2 cm bırakarak parmak uçlarınla merkezden dışa doğru elle aç. Sırası gelmeyen bezeler kapalı kalsın.',
        'Dust the ball lightly with flour and shake off the excess. Open it by hand with your fingertips from the centre outwards, leaving a 2 cm rim. Keep the balls that are not up yet covered.',
      ),
      { perRound: true, cue: t('Merkez ince ve eşit, kenar kabarık.', 'Even, thin centre with a puffy rim.') },
    ),
    step(
      'top',
      'top',
      'active',
      1,
      t('Malzemeyi koy', 'Add the topping'),
      t('Her pizzaya {adds} koy; kenar bandını boş bırak.', 'Top each pizza with {adds}; leave the rim bare.'),
      { perRound: true, adds: [{ ing: 'topping:sauce' }, { ing: 'topping:mozzarella' }, { ing: 'topping:oil' }] },
    ),
    step(
      'bake',
      'bake',
      'active',
      [3, 8],
      t('Pişir', 'Bake'),
      t(
        'Cihazın kılavuzuna göre önceden ısıtılmış fırında pişir. Süre cihaza göre değişir; kenar kabarıp altı benekli kızarınca çıkar.',
        'Bake in the oven preheated as its manual says. Time depends on the appliance; take it out once the rim has puffed and the underside is spotted brown.',
      ),
      { perRound: true, cue: t('Kenar altın renginde, peynir erimiş ve kabarcıklı.', 'Golden rim, cheese melted and bubbling.') },
    ),
  ],
  cues: [
    t('Yoğurma sonunda hamur pürüzsüz ve hafif yapışkan.', 'After kneading the dough is smooth and slightly tacky.'),
    t('Katlamalar arasında hamur gevşiyor ve hacmi artıyor.', 'Between folds the dough relaxes and grows.'),
    t('Mayalanan beze yumuşak; bastırınca iz yavaşça geri geliyor.', 'A proofed ball is soft; a dent springs back slowly.'),
  ],
  equipment: [
    t('0,1 g hassasiyetli terazi (maya için)', 'Scale with 0.1 g resolution (for the yeast)'),
    t('Geniş karıştırma kabı ve kapaklı mayalanma kabı', 'Large mixing bowl and a lidded proofing container'),
    t('Tek pizzalık kapaklı elektrikli fırın veya taşlı ev fırını', 'Single-pizza lidded electric oven or a home oven with a stone'),
    t('Pizza küreği', 'Pizza peel'),
  ],
  bakeNotes: t(
    'Ön ısıtma süresi ve sıcaklık cihaza göre değişir; cihazın kılavuzunu esas al ve pişmeyi gözle kontrol et. Uygulamadaki sıcaklık aralığı yalnızca bir varsayımdır.',
    'Preheat time and temperature vary by appliance; follow its manual and judge doneness by eye. The temperature range in the app is only an assumption.',
  ),
  troubleshooting: [
    {
      problem: t('Beze açarken geri çekiliyor', 'Ball springs back when opening'),
      fix: t('Gluten gergin: bezeyi kapalı olarak 10–15 dakika daha dinlendir.', 'The gluten is tight: rest the covered ball for another 10–15 minutes.'),
    },
    {
      problem: t('Bezeler 90 dakikada kabarmadı', 'Balls have not risen after 90 minutes'),
      fix: t(
        'Ortam soğuk olabilir; daha ılık bir yere al ve süreyi uzat. Bir sonraki denemede hedef hamur sıcaklığı hesaplayıcısını kullan.',
        'The room may be cold; move them somewhere warmer and wait longer. Next time use the dough-temperature calculator.',
      ),
    },
    {
      problem: t('Taban soluk, üst yanık', 'Pale base, burnt top'),
      fix: t(
        'Taşın ısınması için ön ısıtmayı uzat; kapaklı cihazlarda üst ve alt ısıyı kılavuza göre dengele.',
        'Preheat longer so the stone heats through; on lidded appliances balance top and bottom heat per the manual.',
      ),
    },
    {
      problem: t('Hamur çok yapışkan', 'Dough is very sticky'),
      fix: t(
        'İkinci su eklemesini bir önceki tamamen emilmeden yapma; katlamalarda elini hafifçe ıslat.',
        'Do not add the second water before the first is absorbed; wet your hands slightly when folding.',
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
      noKnead: 'sameDayFlow',
    },
  },
  sources: [S.kaBakersPct, S.kaPizzaCrust, S.kaInstantYeast, S.kaYeastGuide],
  adaptation: t(
    "İki bezelik, düzenlenebilir hızlı bir ev reçetesidir; geleneksel bir standart veya doğrulanmış profesyonel formül değildir. %67 su ve %2 tuz King Arthur Baking'in fırıncı yüzdesi örneğindeki (%66 su, %2 tuz) yalın ekmek oranlarına yakındır; aynı gün akışı, instant mayalı pizza hamuru örneğine dayanır.",
    "An editable quick home recipe for two balls, not a traditional standard or a verified professional formula. The 67 % water and 2 % salt sit close to the lean bread in King Arthur Baking's baker's-percentage example (66 % water, 2 % salt); the same-day flow follows their instant-yeast pizza dough.",
  ),
  safety: [RAW_DOUGH_NOTE],
  kitchenTested: false,
};
