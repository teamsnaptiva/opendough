import type { Lang } from '../domain/numbers';
import type { L10n } from '../domain/types';
import { en } from './en';
import { tr, type Dict } from './tr';

export type { Dict };

const DICTS: Record<Lang, Dict> = { tr, en };

export function getDict(lang: Lang): Dict {
  return DICTS[lang];
}

/** Language for a first visit: Turkish by default, English when the browser clearly prefers it. */
export function initialLang(): Lang {
  if (typeof navigator === 'undefined') return 'tr';
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
  const first = (langs[0] ?? 'tr').toLowerCase();
  return first.startsWith('en') ? 'en' : 'tr';
}

export function l(v: L10n, lang: Lang): string {
  return v[lang];
}
