import { IDBFactory } from 'fake-indexeddb';
import { openDB } from 'idb';
import { beforeEach, describe, expect, it } from 'vitest';
import { getRecipe } from '../src/catalog';
import { BACKUP_FORMAT, bytesToBase64, parseBackup, planImport, STORE_NAMES, type Backup, type StoreName } from '../src/domain/backup';
import { defaultConfig } from '../src/domain/compute';
import { createRecipe, addVersion } from '../src/domain/versions';
import { en } from '../src/i18n/en';
import { tr } from '../src/i18n/tr';
import { DB_NAME, getDB, resetDBConnection } from '../src/storage/db';
import { applyImport, existingIds, exportBackup } from '../src/storage/backup';
import { deleteRecipe, getSession, isQuotaError, listRecipes, listVersions, saveRecipeWithVersion, saveSession, StorageError } from '../src/storage/repo';
import { createSession } from '../src/features/recipe/session';

beforeEach(async () => {
  await resetDBConnection();
  globalThis.indexedDB = new IDBFactory();
});

describe('[R-DATA-01] IndexedDB migration keeps old records', () => {
  it('upgrades a version 1 database without losing data', async () => {
    const v1 = await openDB(DB_NAME, 1, {
      upgrade(db) {
        db.createObjectStore('recipes', { keyPath: 'id' }).createIndex('updatedAt', 'updatedAt');
        db.createObjectStore('versions', { keyPath: 'id' }).createIndex('recipeId', 'recipeId');
        db.createObjectStore('bakes', { keyPath: 'id' });
        db.createObjectStore('photos', { keyPath: 'id' });
        db.createObjectStore('meta', { keyPath: 'key' });
      },
    });
    const r = getRecipe('P11');
    const { recipe, version } = createRecipe({ recipe: 'r1', version: 'v1' }, 'Old pizza', defaultConfig(r), 'from v1', 1);
    await v1.put('recipes', recipe);
    await v1.put('versions', version);
    v1.close();

    const db = await getDB();
    expect(db.version).toBe(2);
    expect([...db.objectStoreNames].sort()).toEqual(['bakes', 'experiments', 'flours', 'meta', 'ovens', 'photos', 'prices', 'recipes', 'versions']);
    expect((await listRecipes()).map((x) => x.name)).toEqual(['Old pizza']);
    expect((await listVersions('r1'))[0]!.note).toBe('from v1');
  });
});

describe('[R-VER-02] versions are append-only in storage', () => {
  it('refuses to overwrite an existing version', async () => {
    const r = getRecipe('P11');
    const { recipe, version } = createRecipe({ recipe: 'r1', version: 'v1' }, 'A', defaultConfig(r), '', 1);
    await saveRecipeWithVersion(recipe, version);
    await expect(saveRecipeWithVersion(recipe, { ...version, note: 'changed' })).rejects.toBeInstanceOf(StorageError);
    expect((await listVersions('r1'))[0]!.note).toBe('');
    const next = addVersion(recipe, [version], 'v2', defaultConfig(r), 'second', 'edit', 'v1', 2);
    await saveRecipeWithVersion(next.recipe, next.version);
    expect((await listVersions('r1')).map((v) => v.number)).toEqual([1, 2]);
    await deleteRecipe('r1');
    expect(await listVersions('r1')).toEqual([]);
  });
});

describe('[R-BACKUP-02] export, import and atomic failure', () => {
  async function seed(): Promise<void> {
    const r = getRecipe('P11');
    const { recipe, version } = createRecipe({ recipe: 'r1', version: 'v1' }, 'Mine', defaultConfig(r), '', 1);
    await saveRecipeWithVersion(recipe, version);
    const db = await getDB();
    await db.put('photos', { id: 'ph1', mime: 'image/jpeg', width: 2, height: 2, createdAt: 1, bytes: new Uint8Array([1, 2, 3, 250]).buffer });
  }

  it('exports photos as base64 and restores them byte for byte', async () => {
    await seed();
    const b = await exportBackup();
    expect(b.data.photos[0]!.data).toBe(bytesToBase64(new Uint8Array([1, 2, 3, 250])));
    const text = JSON.stringify(b);
    await resetDBConnection();
    globalThis.indexedDB = new IDBFactory();
    const parsed = parseBackup(text);
    if (!parsed.ok) throw new Error('parse');
    const ex = await existingIds();
    await applyImport(
      planImport(
        parsed.backup,
        ex,
        () => 'keep',
        () => 'x',
        true,
      ),
    );
    const again = await exportBackup();
    expect(again.data.recipes).toEqual(b.data.recipes);
    expect(again.data.versions).toEqual(b.data.versions);
    expect(again.data.photos).toEqual(b.data.photos);
  });

  it('a failing write rolls back the whole import', async () => {
    await seed();
    const before = await exportBackup();
    const bad: Backup = {
      format: BACKUP_FORMAT,
      schemaVersion: 1,
      appVersion: '1.0.0',
      exportedAt: new Date().toISOString(),
      data: {
        ...before.data,
        recipes: [{ ...before.data.recipes[0]!, id: 'r2', name: 'New' }],
        versions: [{ ...before.data.versions[0]!, id: 'v2', recipeId: 'r2' }],
      },
    };
    const ex = await existingIds();
    const plan = planImport(
      bad,
      ex,
      () => 'replace',
      () => 'y',
      false,
    );
    // a record without a key makes the transaction fail part-way through
    plan.puts.flours.push({ notAKey: true });
    await expect(applyImport(plan)).rejects.toBeInstanceOf(StorageError);
    const after = await exportBackup();
    expect(after.data.recipes).toEqual(before.data.recipes);
    expect(after.data.versions).toEqual(before.data.versions);
  });
});

describe('[R-TIMER-02] the running session is stored and survives reloads', () => {
  it('stores the session with absolute times', async () => {
    const r = getRecipe('P11');
    const s = createSession(r, defaultConfig(r), 'P11', { kind: 'catalog', code: 'P11' }, 1, 1000);
    await saveSession(s);
    await resetDBConnection();
    const back = await getSession();
    expect(back).toEqual(s);
  });
});

describe('[R-DATA-02] quota errors are recognised', () => {
  it('classifies the DOMException names browsers use', () => {
    expect(isQuotaError(new DOMException('full', 'QuotaExceededError'))).toBe(true);
    expect(isQuotaError(Object.assign(new Error('x'), { name: 'NS_ERROR_DOM_QUOTA_REACHED' }))).toBe(true);
    expect(isQuotaError(new Error('other'))).toBe(false);
  });
});

function keysOf(o: unknown, prefix = ''): string[] {
  if (typeof o !== 'object' || o === null) return [prefix];
  return Object.entries(o as Record<string, unknown>).flatMap(([k, v]) => keysOf(v, prefix ? `${prefix}.${k}` : k));
}

function strings(o: unknown): string[] {
  if (typeof o === 'string') return [o];
  if (typeof o !== 'object' || o === null) return [];
  return Object.values(o as Record<string, unknown>).flatMap(strings);
}

describe('[R-I18N-01] Turkish and English dictionaries match', () => {
  it('have exactly the same keys', () => {
    expect(keysOf(en).sort()).toEqual(keysOf(tr).sort());
  });
  it('have no empty strings', () => {
    for (const s of [...strings(tr), ...strings(en)]) expect(s.trim()).not.toBe('');
  });
  it('function entries return text in both languages', () => {
    expect(tr.common.pieces(2)).toBe('2 adet');
    expect(en.common.pieces(2)).toBe('2 pieces');
  });
});

describe('store list', () => {
  it('covers every backup store', () => {
    const names: StoreName[] = ['recipes', 'versions', 'bakes', 'experiments', 'flours', 'prices', 'ovens', 'photos'];
    expect(STORE_NAMES).toEqual(names);
  });
});
