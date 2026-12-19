import { z } from 'zod';
import type { Bake, Experiment } from './bakes';
import type { Flour, PriceEntry } from './costing';
import type { OvenProfile } from './ovens';
import {
  bakeSchema,
  experimentSchema,
  flourSchema,
  ovenSchema,
  photoExportSchema,
  priceSchema,
  recipeSchema,
  sessionSchema,
  settingsSchema,
  versionSchema,
} from './schemas';
import type { BakeSession } from './session';
import type { Settings } from './settings';
import type { RecipeVersion, SavedRecipe } from './versions';

/**
 * Full JSON backup. Photos are embedded as base64 so a backup restores everything on another device.
 * Importing is two-phase: parse + validate + preview first, then an atomic write (storage layer).
 * A file that fails any check is rejected as a whole and the current data is left untouched.
 */

export const BACKUP_FORMAT = 'opendough-backup';
export const BACKUP_SCHEMA_VERSION = 1;

export interface PhotoExport {
  id: string;
  mime: 'image/jpeg' | 'image/webp' | 'image/png';
  width: number;
  height: number;
  createdAt: number;
  data: string;
}

export interface BackupData {
  recipes: SavedRecipe[];
  versions: RecipeVersion[];
  bakes: Bake[];
  experiments: Experiment[];
  flours: Flour[];
  prices: PriceEntry[];
  ovens: OvenProfile[];
  photos: PhotoExport[];
  settings: Settings | null;
  session: BakeSession | null;
}

export interface Backup {
  format: typeof BACKUP_FORMAT;
  schemaVersion: number;
  appVersion: string;
  exportedAt: string;
  data: BackupData;
}

const backupSchema = z.object({
  format: z.literal(BACKUP_FORMAT),
  schemaVersion: z.literal(BACKUP_SCHEMA_VERSION),
  appVersion: z.string(),
  exportedAt: z.string(),
  data: z.object({
    recipes: z.array(recipeSchema),
    versions: z.array(versionSchema),
    bakes: z.array(bakeSchema),
    experiments: z.array(experimentSchema),
    flours: z.array(flourSchema),
    prices: z.array(priceSchema),
    ovens: z.array(ovenSchema),
    photos: z.array(photoExportSchema),
    settings: settingsSchema.nullable(),
    session: sessionSchema.nullable(),
  }),
});

export type BackupError =
  | { code: 'json' }
  | { code: 'format' }
  | { code: 'newerVersion'; version: number }
  | { code: 'schema'; issues: string[] }
  | { code: 'integrity'; issues: string[] };

export type ParseBackupResult = { ok: true; backup: Backup } | { ok: false; error: BackupError };

/** Older backup layouts are upgraded here before validation. Version 1 is the first published layout. */
const MIGRATIONS: Record<number, (raw: Record<string, unknown>) => Record<string, unknown>> = {};

function migrate(raw: Record<string, unknown>): Record<string, unknown> {
  let cur = raw;
  let v = typeof cur.schemaVersion === 'number' ? cur.schemaVersion : 0;
  while (v < BACKUP_SCHEMA_VERSION && MIGRATIONS[v]) {
    cur = MIGRATIONS[v]!(cur);
    v = cur.schemaVersion as number;
  }
  return cur;
}

export function parseBackup(text: string): ParseBackupResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: { code: 'json' } };
  }
  if (typeof raw !== 'object' || raw === null || (raw as { format?: unknown }).format !== BACKUP_FORMAT) {
    return { ok: false, error: { code: 'format' } };
  }
  const version = (raw as { schemaVersion?: unknown }).schemaVersion;
  if (typeof version === 'number' && version > BACKUP_SCHEMA_VERSION) {
    return { ok: false, error: { code: 'newerVersion', version } };
  }
  const migrated = migrate(raw as Record<string, unknown>);
  const res = backupSchema.safeParse(migrated);
  if (!res.success) {
    return {
      ok: false,
      error: { code: 'schema', issues: res.error.issues.slice(0, 20).map((i) => `${i.path.join('.')}: ${i.message}`) },
    };
  }
  const backup = res.data as Backup;
  const integrity = checkIntegrity(backup.data);
  if (integrity.length) return { ok: false, error: { code: 'integrity', issues: integrity } };
  return { ok: true, backup };
}

/** Cross-record checks: every version belongs to a recipe, every current version exists, photos exist. */
export function checkIntegrity(d: BackupData): string[] {
  const issues: string[] = [];
  const recipeIds = new Set(d.recipes.map((r) => r.id));
  const versionIds = new Set(d.versions.map((v) => v.id));
  const photoIds = new Set(d.photos.map((p) => p.id));
  const dup = (name: string, ids: string[]) => {
    const seen = new Set<string>();
    for (const i of ids) {
      if (seen.has(i)) issues.push(`${name}: duplicate id ${i}`);
      seen.add(i);
    }
  };
  dup(
    'recipes',
    d.recipes.map((r) => r.id),
  );
  dup(
    'versions',
    d.versions.map((v) => v.id),
  );
  dup(
    'bakes',
    d.bakes.map((b) => b.id),
  );
  dup(
    'photos',
    d.photos.map((p) => p.id),
  );
  for (const r of d.recipes) if (!versionIds.has(r.currentVersionId)) issues.push(`recipe ${r.id}: missing current version`);
  for (const v of d.versions) {
    if (!recipeIds.has(v.recipeId)) issues.push(`version ${v.id}: unknown recipe`);
    if (v.parentId && !versionIds.has(v.parentId)) issues.push(`version ${v.id}: missing parent`);
  }
  for (const b of d.bakes) for (const p of b.photoIds) if (!photoIds.has(p)) issues.push(`bake ${b.id}: missing photo ${p}`);
  return issues;
}

import { STORE_NAMES, type StoreName } from './stores';
export { STORE_NAMES, type StoreName };

export interface Conflict {
  store: StoreName;
  id: string;
  label: string;
}

export interface ImportPreview {
  counts: Record<StoreName, number>;
  conflicts: Conflict[];
  hasSettings: boolean;
  hasSession: boolean;
}

function labelFor(store: StoreName, rec: Record<string, unknown>): string {
  const pick = (k: string) => (typeof rec[k] === 'string' ? (rec[k] as string) : '');
  switch (store) {
    case 'recipes':
      return pick('name');
    case 'versions':
      return `#${String(rec.number ?? '')} ${pick('note')}`.trim();
    case 'bakes':
      return `${pick('recipeName')} ${pick('date').slice(0, 10)}`.trim();
    case 'experiments':
      return pick('title');
    case 'flours':
      return `${pick('brand')} ${pick('name')}`.trim();
    case 'prices':
      return pick('label');
    case 'ovens':
      return pick('name');
    case 'photos':
      return pick('id');
  }
}

/** Compare a parsed backup with the ids already stored, per store. */
export function previewImport(b: Backup, existing: Record<StoreName, Set<string>>): ImportPreview {
  const counts = {} as Record<StoreName, number>;
  const conflicts: Conflict[] = [];
  for (const s of STORE_NAMES) {
    const list = b.data[s] as unknown as Record<string, unknown>[];
    counts[s] = list.length;
    for (const rec of list) {
      const rid = rec.id as string;
      if (existing[s].has(rid)) conflicts.push({ store: s, id: rid, label: labelFor(s, rec) });
    }
  }
  return { counts, conflicts, hasSettings: b.data.settings !== null, hasSession: b.data.session !== null };
}

/**
 * Conflict resolution:
 * - keep: the stored record stays, the imported one is skipped
 * - replace: the imported record overwrites the stored one (asks for confirmation in the UI)
 * - duplicate: the imported record is added under a new id (recipes bring their versions along)
 */
export type Resolution = 'keep' | 'replace' | 'duplicate';

export interface ImportPlan {
  puts: Record<StoreName, Record<string, unknown>[]>;
  settings: Settings | null;
  session: BakeSession | null;
}

export function planImport(
  b: Backup,
  existing: Record<StoreName, Set<string>>,
  resolve: (c: Conflict) => Resolution,
  newId: () => string,
  includeSettings: boolean,
): ImportPlan {
  const puts = {} as ImportPlan['puts'];
  for (const s of STORE_NAMES) puts[s] = [];
  const recipeIdMap = new Map<string, string>();
  const versionIdMap = new Map<string, string>();
  const photoIdMap = new Map<string, string>();
  const decide = (store: StoreName, rec: { id: string }, label: string): Resolution | 'new' =>
    existing[store].has(rec.id) ? resolve({ store, id: rec.id, label }) : 'new';

  for (const r of b.data.recipes) {
    const d = decide('recipes', r, r.name);
    if (d === 'keep') continue;
    if (d === 'duplicate') recipeIdMap.set(r.id, newId());
    else recipeIdMap.set(r.id, r.id);
  }
  for (const v of b.data.versions) {
    const target = recipeIdMap.get(v.recipeId);
    if (!target) continue; // recipe kept: its versions stay as stored
    const dupRecipe = target !== v.recipeId;
    if (dupRecipe || existing.versions.has(v.id)) {
      const dv = dupRecipe ? 'duplicate' : decide('versions', v, `#${v.number}`);
      if (dv === 'keep') continue;
      versionIdMap.set(v.id, dv === 'duplicate' ? newId() : v.id);
    } else versionIdMap.set(v.id, v.id);
  }
  for (const v of b.data.versions) {
    const nid = versionIdMap.get(v.id);
    if (!nid) continue;
    puts.versions.push({
      ...v,
      id: nid,
      recipeId: recipeIdMap.get(v.recipeId)!,
      parentId: v.parentId ? (versionIdMap.get(v.parentId) ?? v.parentId) : null,
    });
  }
  for (const r of b.data.recipes) {
    const nid = recipeIdMap.get(r.id);
    if (!nid) continue;
    puts.recipes.push({
      ...r,
      id: nid,
      name: nid !== r.id ? `${r.name} (2)` : r.name,
      currentVersionId: versionIdMap.get(r.currentVersionId) ?? r.currentVersionId,
    });
  }
  for (const p of b.data.photos) {
    const d = decide('photos', p, p.id);
    if (d === 'keep') continue;
    const nid = d === 'duplicate' ? newId() : p.id;
    photoIdMap.set(p.id, nid);
    puts.photos.push({ ...p, id: nid });
  }
  const simple = <T extends { id: string }>(store: StoreName, list: T[], label: (x: T) => string, fix?: (x: T) => T) => {
    for (const x of list) {
      const d = decide(store, x, label(x));
      if (d === 'keep') continue;
      const rec = fix ? fix(x) : x;
      puts[store].push({ ...rec, id: d === 'duplicate' ? newId() : x.id });
    }
  };
  simple(
    'bakes',
    b.data.bakes,
    (x) => x.recipeName,
    (x) => ({
      ...x,
      recipeId: x.recipeId ? (recipeIdMap.get(x.recipeId) ?? x.recipeId) : null,
      versionId: x.versionId ? (versionIdMap.get(x.versionId) ?? x.versionId) : null,
      photoIds: x.photoIds.map((p) => photoIdMap.get(p) ?? p),
    }),
  );
  simple('experiments', b.data.experiments, (x) => x.title);
  simple('flours', b.data.flours, (x) => `${x.brand} ${x.name}`);
  simple('prices', b.data.prices, (x) => x.label);
  simple('ovens', b.data.ovens, (x) => x.name);
  return {
    puts,
    settings: includeSettings ? b.data.settings : null,
    session: includeSettings ? b.data.session : null,
  };
}

// ---- base64 helpers (browser and test environments) ----

export function bytesToBase64(bytes: Uint8Array): string {
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  return btoa(bin);
}

export function base64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const bin = atob(b64);
  const out = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
