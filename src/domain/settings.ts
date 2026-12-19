import type { Lang } from './numbers';

export type ThemePref = 'system' | 'light' | 'dark';

export interface Settings {
  id: 'settings';
  lang: Lang;
  theme: ThemePref;
  /** false until the first launch has been handled */
  onboarded: boolean;
  defaultOvenId: string | null;
  defaultFlourId: string | null;
  currency: string;
  /** keep the screen awake in bake mode when the browser supports it */
  wakeLock: boolean;
  /** play a short sound when a step timer ends while the page is open */
  sound: boolean;
  /** last time a full backup was exported, epoch ms */
  lastBackupAt: number | null;
  /** room temperature used to adjust fermentation times; null = each recipe's reference */
  roomC: number | null;
}

export function defaultSettings(lang: Lang): Settings {
  return {
    id: 'settings',
    lang,
    theme: 'system',
    onboarded: false,
    defaultOvenId: null,
    defaultFlourId: null,
    currency: lang === 'tr' ? 'TRY' : 'USD',
    wakeLock: true,
    sound: true,
    lastBackupAt: null,
    roomC: null,
  };
}
