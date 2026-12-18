import type { Build } from './preferments';
import type { L10n, StepDef } from './types';

/**
 * Shared step templates for the preparation methods. Recipes keep their own shaping and baking
 * steps; these templates replace or add the fermentation stages a method changes.
 * Tokens: {adds} {hours} {temp} {fridge} {room}
 */

const PF_MIX: Record<Exclude<Build, 'direct'>, { title: L10n; text: L10n; cue: L10n }> = {
  partialBiga: {
    title: { tr: 'Bigayı karıştır', en: 'Mix the biga' },
    text: {
      tr: '{adds} ile kaba, nemli parçalı bir biga karıştır. Pürüzsüz hamur yapmaya çalışma; un tamamen ıslansın yeter. Bigaya tuz girmez.',
      en: 'Mix {adds} into a rough, shaggy biga. Do not knead it smooth; it only needs all the flour hydrated. Biga takes no salt.',
    },
    cue: { tr: 'Kuru un kalmamış, iri ve nemli topaklar.', en: 'No dry flour left, large damp clumps.' },
  },
  fullBiga: {
    title: { tr: '%100 bigayı karıştır', en: 'Mix the 100 % biga' },
    text: {
      tr: 'Unun tamamını {adds} ile kaba, nemli parçalar halinde karıştır. Bütün un bu aşamada fermente olur; bigaya tuz girmez.',
      en: 'Mix all of the flour with {adds} into rough, damp pieces. All the flour ferments at this stage; biga takes no salt.',
    },
    cue: { tr: 'Kuru un kalmamış, iri ve nemli topaklar.', en: 'No dry flour left, large damp clumps.' },
  },
  poolish: {
    title: { tr: 'Poolish karıştır', en: 'Mix the poolish' },
    text: {
      tr: '{adds} ile akışkan, topaksız bir poolish karıştır. Poolish eşit ağırlıkta un ve sudan oluşur, tuz girmez.',
      en: 'Stir {adds} into a loose, lump-free poolish. A poolish is equal weights of flour and water, with no salt.',
    },
    cue: { tr: 'Kalın krep hamuru kıvamında, kuru un yok.', en: 'Thick pancake-batter consistency, no dry flour.' },
  },
  sourdough: {
    title: { tr: 'Levaini besle', en: 'Build the levain' },
    text: {
      tr: 'Levain için {adds} karıştır. Kavanozun üzerine seviyeyi işaretle ki yükselişi görebilesin.',
      en: 'For the levain, mix {adds}. Mark the level on the jar so you can see the rise.',
    },
    cue: { tr: 'Homojen, koyu bir macun.', en: 'An even, thick paste.' },
  },
};

const PF_REST: Record<Exclude<Build, 'direct'>, { title: L10n; text: L10n; cue: L10n }> = {
  partialBiga: {
    title: { tr: 'Biga fermantasyonu', en: 'Biga fermentation' },
    text: { tr: 'Kabı kapat, yaklaşık {temp} °C\'de {hours} saat beklet.', en: 'Cover and leave at about {temp} °C for {hours} hours.' },
    cue: { tr: 'Hacmi artmış, içi lifli ve hafif alkol kokulu.', en: 'Grown in volume, stringy inside, with a light alcohol smell.' },
  },
  fullBiga: {
    title: { tr: 'Biga fermantasyonu', en: 'Biga fermentation' },
    text: { tr: 'Kabı kapat, yaklaşık {temp} °C\'de {hours} saat beklet.', en: 'Cover and leave at about {temp} °C for {hours} hours.' },
    cue: { tr: 'Hacmi artmış, içi lifli ve hafif alkol kokulu.', en: 'Grown in volume, stringy inside, with a light alcohol smell.' },
  },
  poolish: {
    title: { tr: 'Poolish fermantasyonu', en: 'Poolish fermentation' },
    text: { tr: 'Kabı kapat, yaklaşık {temp} °C\'de {hours} saat beklet.', en: 'Cover and leave at about {temp} °C for {hours} hours.' },
    cue: {
      tr: 'Yüzey kabarcıklarla dolu, ortası hafifçe çökmeye başlamış.',
      en: 'Surface covered in bubbles, the centre just starting to sink.',
    },
  },
  sourdough: {
    title: { tr: 'Levain olgunlaşması', en: 'Levain ripening' },
    text: { tr: 'Kabı kapat, yaklaşık {temp} °C\'de {hours} saat beklet.', en: 'Cover and leave at about {temp} °C for {hours} hours.' },
    cue: { tr: 'En az iki katına çıkmış, kubbeli ve kabarcıklı.', en: 'At least doubled, domed and bubbly.' },
  },
};

export function prefermentSteps(build: Exclude<Build, 'direct'>, hours: readonly [number, number]): StepDef[] {
  const adds =
    build === 'sourdough'
      ? [{ ing: 'levain:starter' }, { ing: 'levain:flour' }, { ing: 'levain:water' }]
      : [{ ing: 'pf:flour' }, { ing: 'pf:water' }, { ing: 'pf:yeast' }];
  const mix = PF_MIX[build];
  const rest = PF_REST[build];
  return [
    { id: 'pf-mix', phase: 'preferment', kind: 'active', minutes: [5, 5], title: mix.title, text: mix.text, cue: mix.cue, adds },
    {
      id: 'pf-rest',
      phase: 'preferment',
      kind: 'passive',
      minutes: [hours[0] * 60, hours[1] * 60],
      title: rest.title,
      text: rest.text,
      cue: rest.cue,
    },
  ];
}

export function noKneadSteps(hours: readonly [number, number], doughIds: string[]): StepDef[] {
  return [
    {
      id: 'nk-mix',
      phase: 'mix',
      kind: 'active',
      minutes: [5, 5],
      title: { tr: 'Yoğurmadan karıştır', en: 'Mix without kneading' },
      text: {
        tr: '{adds} bir kapta kuru un kalmayana kadar spatula ya da ıslak elle karıştır. Yoğurma.',
        en: 'Stir {adds} in a bowl with a spatula or wet hand until no dry flour remains. Do not knead.',
      },
      adds: doughIds.map((ing) => ({ ing })),
      cue: { tr: 'Yapışkan, dağınık ama homojen hamur.', en: 'Sticky, shaggy but even dough.' },
    },
    {
      id: 'nk-rest',
      phase: 'bulk',
      kind: 'passive',
      minutes: [hours[0] * 60, hours[1] * 60],
      title: { tr: 'Uzun oda sıcaklığı dinlenmesi', en: 'Long room-temperature rest' },
      text: {
        tr: 'Kabı kapat, serin oda sıcaklığında ({room} °C) {hours} saat beklet. Gluten bu sürede yoğurmadan gelişir.',
        en: 'Cover and leave at cool room temperature ({room} °C) for {hours} hours. The gluten develops without kneading.',
      },
      cue: {
        tr: 'Hacmi en az iki katına çıkmış, yüzeyi kabarcıklı, kenarları kaptan hafifçe ayrılıyor.',
        en: 'At least doubled, bubbly surface, edges pulling slightly away from the bowl.',
      },
    },
    {
      id: 'nk-fold',
      phase: 'fold',
      kind: 'active',
      minutes: [2, 2],
      title: { tr: 'Katlayarak toparla', en: 'Fold to gather' },
      text: {
        tr: 'Hamuru hafif unlu tezgaha al, dört kenarından merkeze katlayıp toparla.',
        en: 'Turn the dough onto a lightly floured counter and fold the four sides to the centre.',
      },
    },
  ];
}

export function coldSteps(hours: readonly [number, number], temper: readonly [number, number]): StepDef[] {
  return [
    {
      id: 'cold',
      phase: 'bulk',
      kind: 'passive',
      minutes: [hours[0] * 60, hours[1] * 60],
      title: { tr: 'Soğuk fermantasyon', en: 'Cold fermentation' },
      text: {
        tr: 'Hamuru hava almayan kapalı kapta buzdolabına ({fridge} °C) koy ve {hours} saat beklet.',
        en: 'Put the dough in an airtight container in the fridge ({fridge} °C) for {hours} hours.',
      },
      cue: {
        tr: 'Yavaşça kabarmış, altında küçük kabarcıklar görünüyor.',
        en: 'Slowly risen, small bubbles visible underneath.',
      },
    },
    {
      id: 'temper',
      phase: 'proof',
      kind: 'passive',
      minutes: temper,
      title: { tr: 'Oda sıcaklığına getir', en: 'Bring to room temperature' },
      text: {
        tr: 'Buzdolabından çıkar, kapağı kapalı olarak oda sıcaklığına gelmesini bekle.',
        en: 'Take it out of the fridge and let it come to room temperature, still covered.',
      },
      cue: {
        tr: 'Hamur soğuk değil, parmakla bastırınca iz yavaşça geri geliyor.',
        en: 'The dough no longer feels cold; a fingertip dent springs back slowly.',
      },
    },
  ];
}
