import { STORE_NAMES } from '../domain/stores';
import type { Bake, Experiment } from '../domain/bakes';
import type { Flour, PriceEntry } from '../domain/costing';
import type { OvenProfile } from '../domain/ovens';
import type { BakeSession } from '../domain/session';
import { defaultSettings, type Settings } from '../domain/settings';
import type { RecipeVersion, SavedRecipe } from '../domain/versions';
import { getDB, type StoredPhoto } from './db';

export const APP_VERSION = '1.0.0';

/** A write failed. `quota` means the browser refused to store more data; nothing was saved. */
export class StorageError extends Error {
  constructor(
    public readonly kind: 'quota' | 'unavailable' | 'unknown',
    cause: unknown,
  ) {
    super(kind);
    this.cause = cause;
  }
}

export function isQuotaError(e: unknown): boolean {
  if (!(e instanceof Error) && !(e instanceof DOMException)) return false;
  const name = (e as { name?: string }).name ?? '';
  const code = (e as { code?: number }).code;
  return name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED' || code === 22 || code === 1014;
}

function wrap(e: unknown): StorageError {
  if (e instanceof StorageError) return e;
  if (isQuotaError(e)) return new StorageError('quota', e);
  const inner = (e as { inner?: unknown; cause?: unknown })?.cause;
  if (inner && isQuotaError(inner)) return new StorageError('quota', e);
  if ((e as { name?: string })?.name === 'InvalidStateError') return new StorageError('unavailable', e);
  return new StorageError('unknown', e);
}

export async function guard<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    throw wrap(e);
  }
}

// ---------- change notification (same tab + other tabs) ----------

type Listener = (stores: Set<string>) => void;
const listeners = new Set<Listener>();
const channel: BroadcastChannel | null = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('opendough-db') : null;

channel?.addEventListener('message', (ev: MessageEvent<string[]>) => {
  const set = new Set(ev.data);
  for (const l of listeners) l(set);
});

export function subscribe(l: Listener): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function notify(...stores: string[]): void {
  const set = new Set(stores);
  for (const l of listeners) l(set);
  channel?.postMessage(stores);
}

// ---------- settings and session ----------

export async function getSettings(fallbackLang: Settings['lang']): Promise<Settings> {
  const db = await getDB();
  const rec = await db.get('meta', 'settings');
  if (!rec) return defaultSettings(fallbackLang);
  return { ...defaultSettings(fallbackLang), ...(rec.value as Settings) };
}

export async function saveSettings(s: Settings): Promise<void> {
  await guard(async () => {
    const db = await getDB();
    await db.put('meta', { key: 'settings', value: s });
  });
  notify('settings');
}

export async function getSession(): Promise<BakeSession | null> {
  const db = await getDB();
  const rec = await db.get('meta', 'session');
  return rec ? (rec.value as BakeSession) : null;
}

export async function saveSession(s: BakeSession): Promise<void> {
  await guard(async () => {
    const db = await getDB();
    await db.put('meta', { key: 'session', value: s });
  });
  notify('session');
}

export async function clearSession(): Promise<void> {
  const db = await getDB();
  await db.delete('meta', 'session');
  notify('session');
}

// ---------- recipes and versions (versions are append-only) ----------

export async function listRecipes(): Promise<SavedRecipe[]> {
  const db = await getDB();
  const all = await db.getAll('recipes');
  return all.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function getSavedRecipe(id: string): Promise<SavedRecipe | undefined> {
  return (await getDB()).get('recipes', id);
}

export async function getVersion(id: string): Promise<RecipeVersion | undefined> {
  return (await getDB()).get('versions', id);
}

export async function listVersions(recipeId: string): Promise<RecipeVersion[]> {
  const db = await getDB();
  const list = await db.getAllFromIndex('versions', 'recipeId', recipeId);
  return list.sort((a, b) => a.number - b.number);
}

export async function listAllVersions(): Promise<RecipeVersion[]> {
  return (await getDB()).getAll('versions');
}

/** Saves a recipe and one new version together. Existing versions are never overwritten. */
export async function saveRecipeWithVersion(recipe: SavedRecipe, version: RecipeVersion): Promise<void> {
  await guard(async () => {
    const db = await getDB();
    const tx = db.transaction(['recipes', 'versions'], 'readwrite');
    tx.done.catch(() => undefined);
    const existing = await tx.objectStore('versions').get(version.id);
    if (existing) throw new Error('version already exists');
    await tx.objectStore('versions').add(version);
    await tx.objectStore('recipes').put(recipe);
    await tx.done;
  });
  notify('recipes', 'versions');
}

/** Name, favourite and archive flags only; versions are untouched. */
export async function updateRecipeMeta(id: string, patch: Partial<Pick<SavedRecipe, 'name' | 'favorite' | 'archived'>>): Promise<void> {
  await guard(async () => {
    const db = await getDB();
    const tx = db.transaction('recipes', 'readwrite');
    const cur = await tx.store.get(id);
    if (!cur) throw new Error('recipe not found');
    await tx.store.put({ ...cur, ...patch, updatedAt: Date.now() });
    await tx.done;
  });
  notify('recipes');
}

/** Deletes a recipe and its versions. Bakes keep their own snapshot and stay. */
export async function deleteRecipe(id: string): Promise<void> {
  await guard(async () => {
    const db = await getDB();
    const tx = db.transaction(['recipes', 'versions'], 'readwrite');
    const keys = await tx.objectStore('versions').index('recipeId').getAllKeys(id);
    for (const k of keys) await tx.objectStore('versions').delete(k);
    await tx.objectStore('recipes').delete(id);
    await tx.done;
  });
  notify('recipes', 'versions');
}

// ---------- bakes and photos ----------

export async function listBakes(): Promise<Bake[]> {
  const db = await getDB();
  const all = await db.getAll('bakes');
  return all.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}

export async function getBake(id: string): Promise<Bake | undefined> {
  return (await getDB()).get('bakes', id);
}

/** Saves a bake together with any new photos in one transaction. */
export async function saveBake(bake: Bake, newPhotos: StoredPhoto[] = [], removedPhotoIds: string[] = []): Promise<void> {
  await guard(async () => {
    const db = await getDB();
    const tx = db.transaction(['bakes', 'photos'], 'readwrite');
    for (const p of newPhotos) await tx.objectStore('photos').put(p);
    for (const id of removedPhotoIds) await tx.objectStore('photos').delete(id);
    await tx.objectStore('bakes').put(bake);
    await tx.done;
  });
  notify('bakes', 'photos');
}

export async function deleteBake(id: string): Promise<void> {
  await guard(async () => {
    const db = await getDB();
    const tx = db.transaction(['bakes', 'photos', 'experiments'], 'readwrite');
    const b = await tx.objectStore('bakes').get(id);
    if (b) for (const p of b.photoIds) await tx.objectStore('photos').delete(p);
    await tx.objectStore('bakes').delete(id);
    const exps = await tx.objectStore('experiments').getAll();
    for (const e of exps) {
      if (e.bakeIds.includes(id)) await tx.objectStore('experiments').put({ ...e, bakeIds: e.bakeIds.filter((x) => x !== id) });
    }
    await tx.done;
  });
  notify('bakes', 'photos', 'experiments');
}

export async function getPhoto(id: string): Promise<StoredPhoto | undefined> {
  return (await getDB()).get('photos', id);
}

// ---------- simple collections ----------

type Simple = 'experiments' | 'flours' | 'prices' | 'ovens';
type SimpleValue = { experiments: Experiment; flours: Flour; prices: PriceEntry; ovens: OvenProfile };

export async function listAll<S extends Simple>(store: S): Promise<SimpleValue[S][]> {
  const db = await getDB();
  return (await db.getAll(store)) as SimpleValue[S][];
}

export async function putItem<S extends Simple>(store: S, value: SimpleValue[S]): Promise<void> {
  await guard(async () => {
    const db = await getDB();
    await db.put(store, value as never);
  });
  notify(store);
}

export async function deleteItem(store: Simple, id: string): Promise<void> {
  await guard(async () => {
    const db = await getDB();
    await db.delete(store, id);
  });
  notify(store);
}

/** Removes every record (used by "delete all data" in settings, after confirmation). */
export async function clearAll(): Promise<void> {
  await guard(async () => {
    const db = await getDB();
    const tx = db.transaction([...STORE_NAMES, 'meta'], 'readwrite');
    for (const s of [...STORE_NAMES, 'meta'] as const) await tx.objectStore(s).clear();
    await tx.done;
  });
  notify(...STORE_NAMES, 'settings', 'session');
}

export interface StorageInfo {
  usage: number | null;
  quota: number | null;
  persisted: boolean | null;
}

export async function storageInfo(): Promise<StorageInfo> {
  const nav = typeof navigator !== 'undefined' ? navigator : null;
  if (!nav?.storage?.estimate) return { usage: null, quota: null, persisted: null };
  const est = await nav.storage.estimate();
  const persisted = nav.storage.persisted ? await nav.storage.persisted() : null;
  return { usage: est.usage ?? null, quota: est.quota ?? null, persisted };
}

export async function requestPersistence(): Promise<boolean> {
  const nav = typeof navigator !== 'undefined' ? navigator : null;
  if (!nav?.storage?.persist) return false;
  return nav.storage.persist();
}
