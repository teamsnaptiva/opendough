import type { CatalogRecipe } from '../../domain/types';
import { ing, N, RAW_DOUGH_NOTE, rest, S, src, step, t } from '../common';

export const T07: CatalogRecipe = {
  code: 'T07',
  category: 'turkish',
  name: t('Bazlama', 'Bazlama'),
  description: t(
    'Kuru, iyice ısıtılmış tavada pişen yumuşak, kabarık yassı ekmek. Üstü kabarcıklanınca çevrilir; merkezin tam pişmesi için hamur fazla kalın açılmaz.',
    'A soft, puffy flatbread cooked in a dry, well-preheated pan. It is flipped when the top bubbles, and opened thin enough for the centre to cook through.',
  ),
  yieldText: t('4 × 160 g hamur, yaklaşık 18 cm (tatlı tabağı boyu) bazlamalar', '4 × 160 g dough pieces for bazlamas of about 18 cm (dessert-plate size)'),
  unit: 'piece',
  defaultCount: 4,
  defaultPieceWeight: 160,
  shape: { kind: 'round', diameterCm: 18 },
  flourSpec: t(
    'Ekmeklik veya çok amaçlı un. Yumuşak ama yapışmayan bir hamur hedeflenir.',
    'Bread or all-purpose flour. Aim for a soft dough that does not stick.',
  ),
  dough: [
    ing('flour', 'flour', 100, N.flour),
    ing('water', 'water', 62, N.water),
    ing('salt', 'salt', 1.2, N.salt),
    ing('sugar', 'sugar', 1, N.sugar),
    ing('yeast', 'yeast', 0.8, N.yeast),
  ],
  yeastType: 'instant',
  sections: [],
  temperatures: { doughC: { min: 24, max: 27 }, roomC: { min: 22, max: 26 }, bakeC: { min: 220, max: 250 } },
  bakeMinutes: { min: 6, max: 8 },
  ovenTypes: ['pan'],
  steps: [
    step(
      'mix',
      'mix',
      'active',
      5,
      t('Karıştır', 'Mix'),
      t('Kaba {adds} koy ve kuru un kalmayana kadar karıştır.', 'Put {adds} in a bowl and mix until no dry flour remains.'),
      {
        adds: [{ ing: 'water' }, { ing: 'sugar' }, { ing: 'leaven' }, { ing: 'flour' }, { ing: 'salt' }],
        cue: t('Yumuşak, homojen bir hamur.', 'A soft, even dough.'),
      },
    ),
    step(
      'knead',
      'knead',
      'active',
      8,
      t('Yoğur', 'Knead'),
      t('Hamuru yumuşak, pürüzsüz ve ele yapışmayan kıvama gelene kadar yoğur.', 'Knead until the dough is soft, smooth and no longer sticks to your hands.'),
      { cue: t('Yumuşak ama yapışmıyor.', 'Soft but not sticky.') },
    ),
    step(
      'bulk',
      'bulk',
      'passive',
      [45, 60],
      t('Mayalandır', 'Bulk rise'),
      t('Kabın üstünü kapat ve hamuru ılık bir yerde mayalandır.', 'Cover the bowl and let the dough rise somewhere warm.'),
      { cue: t('Hacmi belirgin şekilde artmış.', 'Clearly grown in volume.') },
    ),
    step(
      'divide',
      'divide',
      'active',
      3,
      t('Böl ve yuvarla', 'Divide and round'),
      t(
        'Hamuru tartarak eşit {count} parçaya böl ve her birini top haline getir.',
        'Divide the dough by weight into {count} equal pieces and shape each into a round.',
      ),
    ),
    rest('bench', 15, t('Toplar gevşemiş, kolay açılıyor.', 'The rounds have relaxed and open easily.')),
    step(
      'preheat-pan',
      'bake',
      'active',
      5,
      t('Tavayı ısıt', 'Heat the pan'),
      t(
        'Kalın tabanlı, yağsız bir tavayı orta-yüksek ateşte iyice ısıt. Soğuk tavada bazlama kabarmaz ve içi çiğ kalır.',
        'Heat a heavy, ungreased pan over medium-high heat until thoroughly hot. In a cold pan the bazlama will not puff and the centre stays raw.',
      ),
      {
        during: 'bench',
        cue: t('Tavaya serpilen birkaç damla su hemen cızırdayıp buharlaşıyor.', 'A few drops of water flicked on the pan sizzle and vanish at once.'),
      },
    ),
    step(
      'open',
      'shape',
      'active',
      1,
      t('Aç', 'Open'),
      t(
        'Topu elle veya oklavayla yaklaşık 1,5 cm kalınlığında, tavaya sığacak bir daireye aç. Daha kalın açarsan merkez pişmeyebilir.',
        'Press or roll the round into a circle about 1.5 cm thick that fits your pan. Any thicker and the centre may not cook.',
      ),
      { perRound: true },
    ),
    step(
      'cook1',
      'bake',
      'active',
      3,
      t('İlk yüzü pişir', 'Cook the first side'),
      t(
        'Bazlamayı kuru tavaya koy ve yaklaşık 3 dakika pişir; üst yüzeyde kabarcıklar oluşunca çevir.',
        'Lay the bazlama in the dry pan and cook for about 3 minutes; flip it once bubbles form on top.',
      ),
      { perRound: true, cue: t('Üstte kabarcıklar, alt yüz benekli kızarmış.', 'Bubbles on top, underside spotted brown.') },
    ),
    step(
      'cook2',
      'bake',
      'active',
      [3, 5],
      t('Çevir ve merkezi kontrol et', 'Flip and check the centre'),
      t(
        'Çevirip diğer yüzü yaklaşık 3 dakika pişir. Ortasına bastır: yaylanıp geri gelmeli, ıslak hamur hissi olmamalı. Emin değilsen son dakikada tavanın kapağını kapat.',
        'Flip and cook the other side for about 3 minutes. Press the centre: it should spring back with no wet, doughy feel. If unsure, cover the pan with a lid for the last minute.',
      ),
      { perRound: true, cue: t('Kenardan bakınca içi beyaz ve lifli, hamur değil.', 'Seen from the edge, the inside is white and airy, not doughy.') },
    ),
    step(
      'wrap',
      'cool',
      'active',
      1,
      t('Bezle sar', 'Wrap in a cloth'),
      t('Pişen bazlamaları temiz bir bezle sararak yumuşak kalmalarını sağla.', 'Wrap the cooked bazlamas in a clean cloth to keep them soft.'),
      { perRound: true },
    ),
  ],
  cues: [
    t('Pişerken bazlama tavada balon gibi kabarıyor.', 'The bazlama puffs up like a balloon in the pan.'),
    t('İki yüzü de benekli altın renginde.', 'Both sides are spotted golden.'),
  ],
  equipment: [
    t('Kalın tabanlı döküm tava veya sac', 'Heavy cast-iron pan or griddle (sac)'),
    t('Oklava (isteğe bağlı)', 'Rolling pin (optional)'),
    t('Temiz pamuklu bez', 'Clean cotton cloth'),
  ],
  bakeNotes: t(
    "Kızılcahamam Bazlaması tescilinde (No. 400) bazlama 250 °C'lik sacda pişirilir, üstü kabarcıklanınca çevrilir ve iki yüzü 15 dakika içinde pişer. Ev tavasında yemek.com her yüz için yaklaşık 3 dakika önerir. Tava sıcaklığını ocak ayarıyla ölçemediğin için kabarcık ve renk işaretlerini takip et.",
    'In the Kızılcahamam Bazlaması registration (No. 400) bazlama is cooked on a sac at 250 °C, flipped when the top bubbles, with both sides done within 15 minutes. In a home pan yemek.com suggests about 3 minutes per side. Since a hob setting does not tell you the pan temperature, follow the bubble and colour cues.',
  ),
  troubleshooting: [
    {
      problem: t('Bazlamanın ortası çiğ kalıyor', 'Centre stays raw'),
      fix: t(
        'Hamuru daha ince aç, tavayı daha iyi ısıt ve son dakikada kapağı kapat.',
        'Open the dough thinner, heat the pan more and cover it for the last minute.',
      ),
    },
    {
      problem: t('Dışı yanıyor, içi pişmiyor', 'Outside burns before the inside cooks'),
      fix: t('Ateşi orta seviyeye indir; tava çok sıcak.', 'Lower the heat to medium; the pan is too hot.'),
    },
    {
      problem: t('Bazlama kabarmıyor', 'Bazlama does not puff'),
      fix: t('Tava yeterince ısınmamış veya hamur yeterince mayalanmamış.', 'The pan was not hot enough or the dough had not risen enough.'),
    },
  ],
  methods: {
    baseBuild: 'direct',
    builds: { direct: true },
    reasons: {
      partialBiga: 'panFlatbread',
      fullBiga: 'panFlatbread',
      poolish: 'panFlatbread',
      sourdough: 'panFlatbread',
      coldFerment: 'panFlatbread',
      noKnead: 'panFlatbread',
    },
  },
  sources: [
    src(
      'https://ci.turkpatent.gov.tr/files/legacy/GeographicalSigns/400.pdf',
      'No: 400 – Mahreç İşareti: Kızılcahamam Bazlaması',
      'Türk Patent ve Marka Kurumu',
      'registry',
      t(
        "Yaklaşık %1 tuz ve %0,26 yaş maya, yumuşak hamur; 250 °C'lik sacda pişirme, üstü kabarcıklanınca çevirme, iki yüz 15 dakikada.",
        'About 1 % salt and 0.26 % fresh yeast, a soft dough; cooked on a sac at 250 °C, flipped when the top bubbles, both sides within 15 minutes.',
      ),
    ),
    src(
      'https://yemek.com/tarif/tavada-bazlama',
      'Hamuru Puf Puf: Tavada Bazlama',
      'Yemek.com',
      'recipe',
      t(
        'Tavada ev usulü: tatlı tabağı büyüklüğü, iyi ısıtılmış tavada her yüz yaklaşık 3 dakika.',
        'Home pan method: dessert-plate size, about 3 minutes per side in a well-preheated pan.',
      ),
    ),
    src(
      'https://yemek.com/bazlamanin-puf-noktalari/',
      'İçi Tam Kıvamında Pişsin, Kocaman Kabarsın: Bazlamanın Püf Noktaları',
      'Yemek.com',
      'technique',
      t(
        'Tavada pişen bazlamanın ortası çiğ kalabilir; ince açma ve iyi ısıtılmış tava.',
        'Pan-cooked bazlama can stay raw in the centre; open it thin and heat the pan well.',
      ),
    ),
    S.fdaFlour,
    S.cdcDough,
  ],
  adaptation: t(
    "Genel adıyla bazlama için tescil yoktur. Tuz oranı Kızılcahamam Bazlaması tesciline (No. 400) yakındır; tescil geleneksel zamanlamayla yaklaşık %0,26 yaş maya kullanır, bu ev uyarlaması ise kısa bir mayalanma için %0,8 instant maya kullanır. Tava süreleri yemek.com'a dayanır.",
    'Bazlama under its generic name has no registration. The salt level is close to the Kızılcahamam Bazlaması registration (No. 400); the registration uses about 0.26 % fresh yeast with traditional timing, while this home adaptation uses 0.8 % instant yeast for a short rise. The pan times follow yemek.com.',
  ),
  safety: [
    RAW_DOUGH_NOTE,
    t(
      'Tavada pişen ekmekte merkezin tamamen pişmesi gerekir; içi hamur kalan bazlamayı tavaya geri koy (FDA, CDC).',
      'A pan-cooked bread must be cooked through to the centre; put a bazlama that is still doughy inside back in the pan (FDA, CDC).',
    ),
  ],
  kitchenTested: false,
};
