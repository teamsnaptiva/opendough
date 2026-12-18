import {
  base64ToBytes,
  BACKUP_FORMAT,
  BACKUP_SCHEMA_VERSION,
  bytesToBase64,
  STORE_NAMES,
  type Backup,
  type ImportPlan,
  type PhotoExport,
  type StoreName,
} from '../domain/backup';
import type { BakeSession } from '../domain/session';
import type { Settings } from '../domain/settings';
import { getDB, type StoredPhoto } from './db';
import { APP_VERSION, guard, notify } from './repo';


export async function exportBackup(): Promise<Backup> {
  const db = await getDB();
  const [recipes, versions, bakes, experiments, flours, prices, ovens, photos, settingsRec, sessionRec] = await Promise.all([
    db.getAll('recipes'),
    db.getAll('versions'),
    db.getAll('bakes'),
    db.getAll('experiments'),
    db.getAll('flours'),
    db.getAll('prices'),
    db.getAll('ovens'),
    db.getAll('photos'),
    db.get('meta', 'settings'),
    db.get('meta', 'session'),
  ]);
  const photoExports: PhotoExport[] = photos.map((p) => ({
    id: p.id,
    mime: p.mime,
    width: p.width,
    height: p.height,
    createdAt: p.createdAt,
    data: bytesToBase64(new Uint8Array(p.bytes)),
  }));
  return {
    format: BACKUP_FORMAT,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    appVersion: APP_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      recipes,
      versions,
      bakes,
      experiments,
      flours,
      prices,
      ovens,
      photos: photoExports,
      settings: settingsRec ? (settingsRec.value as Settings) : null,
      session: sessionRec ? (sessionRec.value as BakeSession) : null,
    },
  };
}

export async function existingIds(): Promise<Record<StoreName, Set<string>>> {
  const db = await getDB();
  const out = {} as Record<StoreName, Set<string>>;
  for (const s of STORE_NAMES) out[s] = new Set((await db.getAllKeys(s)) as string[]);
  return out;
}

/** Applies an import plan in ONE transaction: either everything is written or nothing is. */
export async function applyImport(plan: ImportPlan): Promise<void> {
  await guard(async () => {
    const db = await getDB();
    const tx = db.transaction([...STORE_NAMES, 'meta'], 'readwrite');
    // observe the completion promise now; on abort it rejects and the error is rethrown below
    tx.done.catch(() => undefined);
    try {
      for (const s of STORE_NAMES) {
        const store = tx.objectStore(s);
        for (const rec of plan.puts[s]) {
          if (s === 'photos') {
            const p = rec as unknown as PhotoExport;
            const bytes = base64ToBytes(p.data);
            const stored: StoredPhoto = { id: p.id, mime: p.mime, width: p.width, height: p.height, createdAt: p.createdAt, bytes: bytes.buffer };
            await (store as unknown as { put: (v: StoredPhoto) => Promise<unknown> }).put(stored);
          } else {
            await (store as unknown as { put: (v: unknown) => Promise<unknown> }).put(rec);
          }
        }
      }
      if (plan.settings) await tx.objectStore('meta').put({ key: 'settings', value: plan.settings });
      if (plan.session) await tx.objectStore('meta').put({ key: 'session', value: plan.session });
      await tx.done;
    } catch (e) {
      try {
        tx.abort();
      } catch {
        /* already aborted */
      }
      throw e;
    }
  });
  notify(...STORE_NAMES, 'settings', 'session');
}

