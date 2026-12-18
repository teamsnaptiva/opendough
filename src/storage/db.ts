import { openDB, type DBSchema, type IDBPDatabase, type IDBPTransaction, type StoreNames } from 'idb';
import type { Bake, Experiment } from '../domain/bakes';
import type { Flour, PriceEntry } from '../domain/costing';
import type { OvenProfile } from '../domain/ovens';
import type { BakeSession } from '../domain/session';
import type { Settings } from '../domain/settings';
import type { RecipeVersion, SavedRecipe } from '../domain/versions';

export const DB_NAME = 'opendough';
/**
 * Schema history:
 *  1: recipes, versions, bakes, photos, meta (settings + running bake session)
 *  2: experiments, flours, prices, ovens; date and code indexes on bakes
 * Upgrades only ever add stores and indexes; existing records are never deleted.
 */
export const DB_VERSION = 2;

export interface StoredPhoto {
  id: string;
  mime: 'image/jpeg' | 'image/webp' | 'image/png';
  width: number;
  height: number;
  createdAt: number;
  bytes: ArrayBuffer;
}

export type MetaRecord = Settings | (BakeSession & { key: 'session' });

export interface OpenDoughDB extends DBSchema {
  recipes: { key: string; value: SavedRecipe; indexes: { updatedAt: number } };
  versions: { key: string; value: RecipeVersion; indexes: { recipeId: string } };
  bakes: { key: string; value: Bake; indexes: { date: string; code: string } };
  photos: { key: string; value: StoredPhoto };
  meta: { key: string; value: { key: string; value: unknown } };
  experiments: { key: string; value: Experiment };
  flours: { key: string; value: Flour };
  prices: { key: string; value: PriceEntry };
  ovens: { key: string; value: OvenProfile };
}

export type StoreKey = 'recipes' | 'versions' | 'bakes' | 'photos' | 'meta' | 'experiments' | 'flours' | 'prices' | 'ovens';

let dbPromise: Promise<IDBPDatabase<OpenDoughDB>> | null = null;

export function upgradeSchema(
  db: IDBPDatabase<OpenDoughDB>,
  oldVersion: number,
  tx: IDBPTransaction<OpenDoughDB, StoreNames<OpenDoughDB>[], 'versionchange'>,
): void {
  if (oldVersion < 1) {
    const recipes = db.createObjectStore('recipes', { keyPath: 'id' });
    recipes.createIndex('updatedAt', 'updatedAt');
    const versions = db.createObjectStore('versions', { keyPath: 'id' });
    versions.createIndex('recipeId', 'recipeId');
    db.createObjectStore('bakes', { keyPath: 'id' });
    db.createObjectStore('photos', { keyPath: 'id' });
    db.createObjectStore('meta', { keyPath: 'key' });
  }
  if (oldVersion < 2) {
    db.createObjectStore('experiments', { keyPath: 'id' });
    db.createObjectStore('flours', { keyPath: 'id' });
    db.createObjectStore('prices', { keyPath: 'id' });
    db.createObjectStore('ovens', { keyPath: 'id' });
    const bakes = tx.objectStore('bakes');
    if (!bakes.indexNames.contains('date')) bakes.createIndex('date', 'date');
    if (!bakes.indexNames.contains('code')) bakes.createIndex('code', 'code');
  }
}

export function getDB(): Promise<IDBPDatabase<OpenDoughDB>> {
  if (!dbPromise) {
    dbPromise = openDB<OpenDoughDB>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion, _newVersion, tx) {
        upgradeSchema(db, oldVersion, tx);
      },
      blocking() {
        // a newer version of the app was opened in another tab: let it upgrade
        void dbPromise?.then((db) => db.close());
        dbPromise = null;
        window.dispatchEvent(new CustomEvent('opendough:db-blocking'));
      },
      terminated() {
        dbPromise = null;
      },
    }).catch((e: unknown) => {
      dbPromise = null;
      throw e;
    });
  }
  return dbPromise;
}

/** Test helper: forget the cached connection (and close it). */
export async function resetDBConnection(): Promise<void> {
  if (dbPromise) {
    try {
      (await dbPromise).close();
    } catch {
      /* connection already gone */
    }
  }
  dbPromise = null;
}
