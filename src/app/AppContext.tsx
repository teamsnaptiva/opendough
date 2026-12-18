import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Lang } from '../domain/numbers';
import { defaultSettings, type Settings } from '../domain/settings';
import { getDict, initialLang, type Dict } from '../i18n';
import { getSettings, saveSettings, subscribe } from '../storage/repo';

interface AppCtx {
  settings: Settings;
  lang: Lang;
  t: Dict;
  ready: boolean;
  /** false when IndexedDB cannot be opened (private mode, blocked storage) */
  storageOk: boolean;
  update: (patch: Partial<Settings>) => Promise<void>;
}

const Ctx = createContext<AppCtx | null>(null);

function systemDark(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches === true;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(() => defaultSettings(initialLang()));
  const [ready, setReady] = useState(false);
  const [storageOk, setStorageOk] = useState(true);
  const [dark, setDark] = useState(systemDark);

  const load = useCallback(async () => {
    try {
      const s = await getSettings(initialLang());
      setSettings(s);
      setStorageOk(true);
    } catch {
      setStorageOk(false);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    void load();
    return subscribe((stores) => {
      if (stores.has('settings')) void load();
    });
  }, [load]);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return;
    const on = () => setDark(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  const theme = settings.theme === 'system' ? (dark ? 'dark' : 'light') : settings.theme;
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.lang = settings.lang;
    const meta = document.querySelector('meta[name="theme-color"]');
    meta?.setAttribute('content', theme === 'dark' ? '#16110d' : '#fbf6ee');
  }, [theme, settings.lang]);

  const update = useCallback(
    async (patch: Partial<Settings>) => {
      const next = { ...settings, ...patch };
      setSettings(next);
      await saveSettings(next);
    },
    [settings],
  );

  const value = useMemo<AppCtx>(
    () => ({ settings, lang: settings.lang, t: getDict(settings.lang), ready, storageOk, update }),
    [settings, ready, storageOk, update],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useApp outside AppProvider');
  return c;
}

export function useT(): Dict {
  return useApp().t;
}

export function useLang(): Lang {
  return useApp().lang;
}
