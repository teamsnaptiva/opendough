import { prefermentSteps } from '../../domain/method-steps';
import type { CatalogRecipe } from '../../domain/types';
import { coldSupport, fourSideFold, ing, N, RAW_DOUGH_NOTE, rest, S, src, step, t } from '../common';

export const P02: CatalogRecipe = {
  code: 'P02',
  category: 'pizza',
  name: t('Napoli contemporanea / Canotto', 'Neapolitan contemporanea / Canotto'),
  description: t(
    'Poolish ile başlayan, suyu kademeli eklenen yüksek hidrasyonlu hamur; havası kenara itilerek "bot" gibi şişkin, yüksek kenarlı pizza.',
    'A high-hydration dough started with a poolish and finished with staged water; the air is pushed to the edge for a puffy, high, "dinghy"-like rim.',
  ),
  yieldText: t('2 × 250 g beze, yaklaşık 30 cm pizzalar', '2 × 250 g balls for pizzas of about 30 cm'),
  unit: 'piece',
  defaultCount: 2,
  defaultPieceWeight: 250,
  shape: { kind: 'round', diameterCm: 30 },
  flourSpec: t('Uzun fermantasyona dayanıklı, güçlü Tip 0 veya 00 pizza unu.', 'A strong Type 0 or 00 pizza flour that tolerates long fermentation.'),
  dough: [ing('flour', 'flour', 100, N.flour00), ing('water', 'water', 70, N.water), ing('salt', 'salt', 2.3, N.salt), ing('yeast', 'yeast', 0.15, N.yeast)],
  yeastType: 'instant',
  sections: [
    {
      id: 'topping',
      title: t('Üst malzeme (öneri)', 'Topping (suggestion)'),
      items: [
        { id: 'tomato', name: t('Soyulmuş domates (ezilmiş)', 'Peeled tomatoes (crushed)'), gramsPerPiece: 70 },
        { id: 'fiordilatte', name: t('Fior di latte mozzarella', 'Fior di latte mozzarella'), gramsPerPiece: 80 },
        { id: 'basil', name: t('Taze fesleğen', 'Fresh basil'), gramsPerPiece: 3 },
        { id: 'oil', name: t('Sızma zeytinyağı', 'Extra virgin olive oil'), gramsPerPiece: 5 },
      ],
    },
  ],
  temperatures: { doughC: { min: 22, max: 25 }, roomC: { min: 20, max: 24 }, bakeC: { min: 280, max: 450 } },
  bakeMinutes: { min: 1, max: 8 },
  ovenTypes: ['stoneDeck', 'singlePizza', 'home'],
  steps: [
    ...prefermentSteps('poolish', [12, 16]),
    step(
      'mix',
      'mix',
      'active',
      10,
      t('Son hamuru karıştır', 'Mix the final dough'),
      t(
        'Kaba {adds} koy ve karıştır. Suyun bir kısmını sonraya ayırdık; gluten güçlenince eklenecek.',
        'Put {adds} in the bowl and mix. Part of the water is held back and goes in once the gluten has gained strength.',
      ),
      {
        adds: [{ ing: 'water', share: [85, 100] }, { ing: 'leaven' }, { ing: 'flour' }],
        cue: t('Homojen, orta sertlikte hamur.', 'An even dough of medium firmness.'),
      },
    ),
    rest('autolyse', 15),
    step(
      'knead',
      'knead',
      'active',
      12,
      t('Tuz ve kademeli su', 'Salt and staged water'),
      t(
        'Hamura {adds} ekle. Suyu iki üç seferde, her seferinde hamur tamamen emip yeniden pürüzsüzleşince yoğurarak yedir (bassinage).',
        'Add {adds} to the dough. Work the water in over two or three additions, each once the dough has fully absorbed the previous one and turned smooth again (bassinage).',
      ),
      {
        adds: [{ ing: 'salt' }, { ing: 'water', share: 'rest' }],
        cue: t('Hamur parlak ve elastik; su eklemesinden sonra yeniden toparlanıyor.', 'Glossy, elastic dough that comes back together after each addition.'),
      },
    ),
    rest('rest1', 20),
    fourSideFold('fold1', 1),
    rest('rest2', 20),
    fourSideFold('fold2', 1),
    step(
      'bulk',
      'bulk',
      'passive',
      [60, 90],
      t('Toplu mayalanma', 'Bulk rise'),
      t('Kabı kapat ve oda sıcaklığında ({room} °C) beklet.', 'Cover and leave at room temperature ({room} °C).'),
      { cue: t('Hacim belirgin şekilde artmış, yüzeyde kabarcıklar var.', 'Clearly grown in volume, bubbles on the surface.') },
    ),
    step(
      'divide',
      'divide',
      'active',
      5,
      t('Bezele', 'Divide and ball'),
      t(
        'Hamuru tartarak {count} eşit parçaya ayır ve gazı kaçırmadan gergin bezeler yap.',
        'Divide the dough by weight into {count} equal pieces and shape taut balls without knocking out the gas.',
      ),
      { cue: t('Bezeler pürüzsüz, alt dikiş kapalı.', 'Smooth balls with closed seams.') },
    ),
    step(
      'proof',
      'proof',
      'passive',
      [240, 360],
      t('Beze mayalanması', 'Ball proof'),
      t('Bezeleri kapalı kapta oda sıcaklığında mayalandır.', 'Proof the balls in a covered container at room temperature.'),
      { cue: t('Bezeler iyice yayılmış, hafif ve havalı.', 'The balls have spread well and feel light and airy.') },
    ),
    step(
      'open',
      'shape',
      'active',
      2,
      t('Havayı kenara iterek aç', 'Open, pushing the air to the rim'),
      t(
        "Bezeyi bol unlu tezgaha koy. Parmak uçlarınla yalnızca merkeze bastırarak havayı kenara it; 3 cm'lik kenar bandına hiç dokunma. Hamuru çevirerek genişlet, kenarı ezmeden kaldır.",
        'Set the ball on a well-floured counter. Press only the centre with your fingertips to push the air outwards; never touch the outer 3 cm band. Turn and widen the dough and lift it without flattening the rim.',
      ),
      { perRound: true, cue: t('Kenar şişkin ve yüksek, içinde hava cepleri.', 'Rim inflated and high, with air pockets inside.') },
    ),
    step(
      'top',
      'top',
      'active',
      1,
      t('Malzemeyi koy', 'Add the topping'),
      t('Her pizzaya {adds} koy; kenara malzeme gelmesin.', 'Top each pizza with {adds}; keep the rim clear.'),
      {
        perRound: true,
        adds: [{ ing: 'topping:tomato' }, { ing: 'topping:fiordilatte' }, { ing: 'topping:basil' }, { ing: 'topping:oil' }],
      },
    ),
    step(
      'bake',
      'bake',
      'active',
      [1, 8],
      t('Pişir', 'Bake'),
      t(
        "Pizza fırınında yaklaşık 450 °C'de 60–90 saniye, elektrikli ev fırınında 280–300 °C'de 7–8 dakika pişir.",
        'Bake for 60–90 seconds at about 450 °C in a pizza oven, or 7–8 minutes at 280–300 °C in an electric home oven.',
      ),
      { perRound: true, cue: t('Kenar şişmiş, altın renkte ve benekli.', 'Rim puffed, golden and spotted.') },
    ),
  ],
  cues: [
    t(
      'Poolish olgunlaştığında yüzeyi kabarcıklarla dolar ve ortası hafifçe çöker.',
      'A ripe poolish is covered in bubbles with a centre that just starts to sink.',
    ),
    t('Kademeli sudan sonra hamur yapışkan değil, parlak ve esnek.', 'After the staged water the dough is glossy and stretchy rather than sticky.'),
  ],
  equipment: [
    t('Pizza fırını veya 280 °C üzeri ev fırını ve taş', 'Pizza oven, or a home oven that reaches 280 °C with a stone'),
    t('Kapaklı mayalanma kutusu', 'Lidded proofing box'),
    t('0,01 g hassasiyetli terazi', 'Scale with 0.01 g resolution'),
  ],
  bakeNotes: t(
    "Gozney canotto hamurunu pizza fırınında yaklaşık 450 °C'de 60–90 saniye pişirir; Renato Bosco'nun tarifi elektrikli fırında 280–300 °C'de 7–8 dakika verir.",
    "Gozney bakes its canotto dough at about 450 °C for 60–90 seconds in a pizza oven; Renato Bosco's recipe gives 7–8 minutes at 280–300 °C in an electric oven.",
  ),
  troubleshooting: [
    {
      problem: t('Hamur suyu almıyor, kopuyor', 'Dough will not take the water and breaks apart'),
      fix: t(
        'Kalan suyu daha küçük parçalara böl ve gluten yeniden toparlanmadan yeni su ekleme.',
        'Split the remaining water into smaller additions and wait for the gluten to come back together before adding more.',
      ),
    },
    {
      problem: t('Kenar şişmiyor', 'Rim does not inflate'),
      fix: t('Açarken kenar bandına hiç bastırma ve bezeleri yeterince mayalandır.', 'Never press the outer band when opening, and let the balls proof fully.'),
    },
    {
      problem: t('Poolish çökmüş ve ekşi kokuyor', 'Poolish collapsed and smells sour'),
      fix: t(
        'Aşırı olgunlaşmış: bir sonraki sefer süreyi kısalt veya daha serin bir yerde beklet.',
        'Over-ripe: next time shorten the time or keep it somewhere cooler.',
      ),
    },
  ],
  methods: {
    baseBuild: 'poolish',
    builds: {
      direct: true,
      poolish: { flourPct: 30, hydrationPct: 100, yeastPct: 0.1, finalYeastPct: 0.1, hours: [12, 16], tempC: [18, 21] },
      partialBiga: { flourPct: 40, hydrationPct: 45, yeastPct: 0.33, finalYeastPct: 0.1, hours: [16, 18], tempC: [16, 18] },
      fullBiga: { flourPct: 100, hydrationPct: 45, yeastPct: 0.33, finalYeastPct: 0, hours: [16, 18], tempC: [16, 18] },
    },
    cold: coldSupport(
      'divide',
      ['proof'],
      [24, 48],
      24,
      [120, 240],
      t(
        "Scatti di Gusto'daki Renato Bosco tarifi 24 saatlik soğuk olgunlaştırma için yaklaşık %0,5 yaş maya kullanıyor. Oranı kendin gir.",
        "Renato Bosco's recipe on Scatti di Gusto uses about 0.5 % fresh yeast for a 24-hour cold maturation. Enter your own amount.",
      ),
    ),
    reasons: { sourdough: 'yeastedStyle', noKnead: 'noKneadThinDough' },
  },
  sources: [
    src(
      'https://www.scattidigusto.it/pizza-canotto-renato-bosco/',
      'Lezioni di Pizza. La ricetta del canotto di Renato Bosco',
      'Scatti di Gusto',
      'recipe',
      t(
        "Renato Bosco'nun canotto tarifi: suyun 100–150 g'ı tuzdan sonra, gluten gelişince eklenir; yüksek hidrasyon, soğuk olgunlaştırma, belirgin kenar.",
        "Renato Bosco's canotto: 100–150 g of the water goes in after the salt once the gluten has developed; high hydration, cold maturation, pronounced rim.",
      ),
    ),
    src(
      'https://us.gozney.com/blogs/recipes/canotto-style-neapolitan-dough',
      'Canotto Style Neapolitan Dough Recipe',
      'Gozney',
      'recipe',
      t(
        'Poolish ve uzun oda sıcaklığı fermantasyonu; havayı kenara iterek açma; yüksek ısıda pişirme.',
        'Poolish and a long room-temperature ferment; opening by pushing air to the rim; a high-heat bake.',
      ),
    ),
    src(
      'https://wordloaf.substack.com/p/bath-time',
      'Bath Time (On bassinage)',
      'Wordloaf (Andrew Janjigian)',
      'technique',
      t(
        "Bassinage: suyun %5–20'sini hamur güçlenene kadar ayırıp sonra kademeli eklemek.",
        'Bassinage: holding back 5–20 % of the water until the dough is strong, then adding it gradually.',
      ),
    ),
    S.weekendBakery,
    S.gozneyBiga,
  ],
  adaptation: t(
    "Ev uyarlamasıdır. %70 su ve %2,3 tuz kaynakların aralığından (Gozney yaklaşık %63, Bosco %70–75) seçildi; suyun %15'i Bosco ve Janjigian'ın önerdiği gibi sonradan eklenir. Poolish oranı ve maya miktarı Weekend Bakery tablosundaki 12 saatlik değerlere göre seçildi. İncelenen kaynakların hiçbiri canotto için katlama takvimi vermiyor; iki katlama uygulamanın kendi önerisidir.",
    "A home adaptation. The 70 % water and 2.3 % salt were chosen within the sources' range (Gozney about 63 %, Bosco 70–75 %); 15 % of the water goes in late, as Bosco and Janjigian suggest. The poolish share and yeast follow the 12-hour values in Weekend Bakery's table. None of the sources reviewed gives a fold schedule for canotto; the two folds are the app's own suggestion.",
  ),
  safety: [RAW_DOUGH_NOTE],
  kitchenTested: false,
};
