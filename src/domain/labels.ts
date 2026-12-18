import type { Build } from './preferments';
import type { L10n, Process } from './types';
import type { YeastType } from './yeast';

export const BUILD_LABELS: Record<Build, L10n> = {
  direct: { tr: 'Doğrudan hamur', en: 'Direct dough' },
  partialBiga: { tr: 'Kısmi biga', en: 'Partial biga' },
  fullBiga: { tr: '%100 biga', en: '100 % biga' },
  poolish: { tr: 'Poolish', en: 'Poolish' },
  sourdough: { tr: 'Ekşi maya (levain)', en: 'Sourdough (levain)' },
};

export const PROCESS_LABELS: Record<Process, L10n> = {
  standard: { tr: 'Standart (yoğurarak)', en: 'Standard (kneaded)' },
  noKnead: { tr: 'Yoğurmasız', en: 'No-knead' },
  coldFerment: { tr: 'Soğuk fermantasyon', en: 'Cold fermentation' },
};

export const YEAST_LABELS: Record<YeastType, L10n> = {
  instant: { tr: 'Instant maya', en: 'Instant yeast' },
  activeDry: { tr: 'Aktif kuru maya', en: 'Active dry yeast' },
  fresh: { tr: 'Yaş maya', en: 'Fresh yeast' },
};
