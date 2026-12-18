import type { CatalogRecipe } from '../../domain/types';
import { ing, N, RAW_DOUGH_NOTE, S, src, step, t } from '../common';

export const P01: CatalogRecipe = {
  code: 'P01',
  category: 'pizza',
  name: t('Klasik Napoli', 'Classic Neapolitan'),
  description: t(
    'Yalnızca un, su, tuz ve mayayla yapılan doğrudan hamur; elle açılan, 1–2 cm kabarık kenarlı, ince merkezli ve çok yüksek ısıda bir buçuk dakikada pişen pizza.',
    'A direct dough of only flour, water, salt and yeast; opened by hand with a 1–2 cm raised rim and a thin centre, baked in about a minute and a half at very high heat.',
  ),
  yieldText: t('2 × 250 g beze, yaklaşık 30 cm pizzalar', '2 × 250 g balls for pizzas of about 30 cm'),
  unit: 'piece',
  defaultCount: 2,
  defaultPieceWeight: 250,
  shape: { kind: 'round', diameterCm: 30 },
  flourSpec: t(
    'Tip 00 yumuşak buğday unu. AVPN kuralları yalnızca un, su, tuz ve maya kullanılmasına izin verir; yağ ve şeker girmez.',
    'Type 00 soft wheat flour. The AVPN rules allow only flour, water, salt and yeast; no fat or sugar.',
  ),
  dough: [
    ing('flour', 'flour', 100, N.flour00),
    ing('water', 'water', 62, N.water),
    ing('salt', 'salt', 2.8, N.salt),
    ing('yeast', 'yeast', 0.056, N.yeast),
  ],
  yeastType: 'fresh',
  sections: [
    {
      id: 'topping',
      title: t('Üst malzeme (Margherita önerisi)', 'Topping (Margherita suggestion)'),
      items: [
        { id: 'tomato', name: t('Soyulmuş domates (ezilmiş)', 'Peeled tomatoes (crushed)'), gramsPerPiece: 70 },
        { id: 'fiordilatte', name: t('Fior di latte mozzarella', 'Fior di latte mozzarella'), gramsPerPiece: 80 },
        { id: 'basil', name: t('Taze fesleğen', 'Fresh basil'), gramsPerPiece: 3 },
        { id: 'oil', name: t('Sızma zeytinyağı', 'Extra virgin olive oil'), gramsPerPiece: 5 },
      ],
    },
  ],
  temperatures: { doughC: { min: 23, max: 25 }, roomC: { min: 22, max: 25 }, bakeC: { min: 400, max: 485 } },
  bakeMinutes: { min: 1, max: 2 },
  ovenTypes: ['stoneDeck', 'singlePizza', 'home'],
  steps: [
    step(
      'mix',
      'mix',
      'active',
      10,
      t('Karıştır', 'Mix'),
      t(
        'Kaba sırayla {adds} ekle: önce su ve tuz, ardından unun yaklaşık onda biri, maya ve kalan un. Hamur toparlanana kadar karıştır.',
        'Add {adds} to the bowl in this order: water and salt first, then about a tenth of the flour, the yeast and the rest of the flour. Mix until the dough comes together.',
      ),
      {
        adds: [
          { ing: 'water' },
          { ing: 'salt' },
          { ing: 'flour', share: [1, 10] },
          { ing: 'leaven' },
          { ing: 'flour', share: 'rest' },
        ],
        cue: t('Kuru un kalmamış, hamur kabın kenarlarından ayrılıyor.', 'No dry flour left; the dough pulls away from the sides of the bowl.'),
      },
    ),
    step(
      'knead',
      'knead',
      'active',
      10,
      t('Yoğur', 'Knead'),
      t('Hamuru pürüzsüz ve elastik olana kadar yoğur.', 'Knead until the dough is smooth and elastic.'),
      { cue: t('Yüzey pürüzsüz, hafif yapışkan; gerince kopmadan uzuyor.', 'Smooth, slightly tacky surface; it stretches without tearing.') },
    ),
    step(
      'bulk',
      'bulk',
      'passive',
      120,
      t('Toplu mayalanma (puntata)', 'Bulk rise (puntata)'),
      t('Hamuru üstü kapalı olarak oda sıcaklığında ({room} °C) dinlendir.', 'Rest the dough, covered, at room temperature ({room} °C).'),
      { cue: t('Hamur gevşemiş ve hafifçe kabarmış.', 'The dough has relaxed and risen slightly.') },
    ),
    step(
      'divide',
      'divide',
      'active',
      5,
      t('Bezele (staglio)', 'Divide and ball (staglio)'),
      t(
        'Hamuru tartarak {count} eşit parçaya ayır ve her birini alttan kapanan gergin bir bezeye toparla.',
        'Divide the dough by weight into {count} equal pieces and shape each into a taut ball sealed underneath.',
      ),
      { cue: t('Bezeler pürüzsüz ve kubbeli.', 'Smooth, domed balls.') },
    ),
    step(
      'proof',
      'proof',
      'passive',
      [240, 360],
      t('Beze mayalanması (appretto)', 'Ball proof (appretto)'),
      t(
        'Bezeleri kapalı kapta yaklaşık {room} °C\'de mayalandır. AB GTÖ tanımı bu aşama için 25 °C\'de 4–6 saat verir.',
        'Proof the balls in a covered container at about {room} °C. The EU TSG specification gives 4–6 hours at 25 °C for this stage.',
      ),
      {
        cue: t('Bezeler yayılmış ve yumuşak; parmak izi yavaşça geri geliyor.', 'Balls have spread and feel soft; a dent springs back slowly.'),
      },
    ),
    step(
      'open',
      'shape',
      'active',
      2,
      t('Elle aç', 'Open by hand'),
      t(
        'Bezeyi unlu tezgahta parmak uçlarınla merkezden kenara doğru bastırarak aç; havayı kenara it. Oklava kullanma. Kenarda 1–2 cm kabarık bir kenar (cornicione) bırak, merkez yaklaşık 0,3 cm kalınlıkta olsun.',
        'Open the ball on a floured counter by pressing with your fingertips from the centre outwards, pushing the air to the edge. Do not use a rolling pin. Leave a raised 1–2 cm rim (cornicione) with a centre about 0.3 cm thick.',
      ),
      { perRound: true, cue: t('Kenar kabarık, merkez ince ve eşit.', 'Puffy rim, thin and even centre.') },
    ),
    step(
      'top',
      'top',
      'active',
      1,
      t('Malzemeyi koy', 'Add the topping'),
      t('Her pizzaya {adds} koy; kenarı boş bırak.', 'Top each pizza with {adds}; leave the rim bare.'),
      {
        perRound: true,
        adds: [{ ing: 'topping:tomato' }, { ing: 'topping:fiordilatte' }, { ing: 'topping:basil' }, { ing: 'topping:oil' }],
      },
    ),
    step(
      'bake',
      'bake',
      'active',
      [1, 2],
      t('Yüksek ısıda pişir', 'Bake at high heat'),
      t(
        'Çok sıcak fırında 60–90 saniye pişir, pizzayı kürekle çevirerek her tarafının eşit pişmesini sağla.',
        'Bake for 60–90 seconds in a very hot oven, turning the pizza with a peel so it cooks evenly.',
      ),
      {
        perRound: true,
        cue: t('Kenar kabarık ve benekli, merkez yumuşak ve nemli.', 'Rim puffed and leopard-spotted, centre soft and moist.'),
      },
    ),
  ],
  cues: [
    t('Hamur yağsız ve şekersiz olduğu için yüzeyi mat ve ipeksi.', 'With no fat or sugar the dough has a matt, silky surface.'),
    t('Mayalanan bezeler hafifçe yayılır ve elle kolay açılır.', 'Proofed balls spread slightly and open easily by hand.'),
  ],
  equipment: [
    t('400 °C üzerine çıkabilen taş tabanlı veya tek pizzalık fırın', 'A stone-deck or single-pizza oven that reaches over 400 °C'),
    t('Pizza küreği ve çevirme küreği', 'Pizza peel and turning peel'),
    t('0,01 g hassasiyetli terazi (maya miktarı çok küçük)', 'Scale with 0.01 g resolution (the yeast amount is tiny)'),
  ],
  bakeNotes: t(
    'AVPN 2024 kuralları taban için 380–430 °C ve kubbe için yaklaşık 485 °C, 60–90 saniye pişirme verir. Ev fırınları bu sıcaklıklara ulaşmaz; uygulama fırın profilin bu aralığın altındaysa uyarır.',
    'The AVPN 2024 rules give a floor of 380–430 °C and a dome of about 485 °C, baking for 60–90 seconds. Home ovens do not reach these temperatures; the app warns when your oven profile falls below this range.',
  ),
  troubleshooting: [
    {
      problem: t('Kenar kabarmıyor', 'Rim does not puff'),
      fix: t('Açarken kenara bastırma; havayı merkezden kenara it. Fırın yeterince sıcak olmayabilir.', 'Do not press the rim when opening; push the air from the centre outwards. The oven may not be hot enough.'),
    },
    {
      problem: t('Merkez yırtılıyor', 'Centre tears'),
      fix: t('Bezeler yeterince mayalanmamış veya fazla gergin: mayalanmayı uzat.', 'The balls are under-proofed or too tight: proof longer.'),
    },
    {
      problem: t('Merkez ıslak ve sulu', 'Centre is wet and soupy'),
      fix: t('Domatesi süz ve mozzarellanın suyunu önceden akıt; malzemeyi azalt.', 'Drain the tomatoes and let the mozzarella shed its liquid first; use less topping.'),
    },
  ],
  methods: {
    baseBuild: 'direct',
    builds: { direct: true },
    reasons: {
      partialBiga: 'classicDirect',
      fullBiga: 'classicDirect',
      poolish: 'classicDirect',
      sourdough: 'classicDirect',
      coldFerment: 'classicDirect',
      noKnead: 'noKneadThinDough',
    },
  },
  sources: [
    src(
      'https://www.pizzanapoletana.org/public/pdf/Disciplinare-2024-ENG.pdf',
      'AVPN International Regulations – Method of production (Disciplinare 2024)',
      'Associazione Verace Pizza Napoletana (AVPN)',
      'registry',
      t(
        'Yalnızca un, su, tuz ve mayayla doğrudan hamur; 1–2 cm kabarık kenar, ince merkez; çok sıcak fırında 60–90 saniye pişirme.',
        'Direct dough of only flour, water, salt and yeast; a 1–2 cm raised rim and thin centre; baked 60–90 seconds in a very hot oven.',
      ),
    ),
    src(
      'https://www.legislation.gov.uk/eur/2010/97/annex/II',
      'Commission Regulation (EU) No 97/2010, Annex II – Pizza Napoletana (TSG)',
      'legislation.gov.uk (The National Archives)',
      'registry',
      t(
        'AB GTÖ tanımı: hamur oranları, 2 saat toplu ve 4–6 saat beze mayalanması, beze ağırlığı ve pişirme koşulları.',
        'EU TSG specification: dough proportions, a 2-hour bulk and 4–6-hour ball proof, ball weight and baking conditions.',
      ),
    ),
    S.kaYeastRef,
  ],
  adaptation: t(
    'Oranlar AVPN ve AB GTÖ aralıklarından seçilmiş bir ev uyarlamasıdır: %62 su (AVPN 1,6–1,8 kg una 1 L su), %2,8 tuz (AVPN litre başına 40–60 g), yaş maya yaklaşık %0,17 (GTÖ litre başına 3 g). 250 g beze ve 30 cm çap bu aralıkların içindedir. Ev fırınında gerçek Napoli pişirmesi mümkün değildir.',
    'A home adaptation chosen from the AVPN and EU TSG ranges: 62 % water (AVPN 1 L water per 1.6–1.8 kg flour), 2.8 % salt (AVPN 40–60 g per litre), fresh yeast about 0.17 % (TSG 3 g per litre). The 250 g ball and 30 cm diameter fall within those ranges. A true Neapolitan bake is not possible in a home oven.',
  ),
  safety: [RAW_DOUGH_NOTE],
  kitchenTested: false,
};
