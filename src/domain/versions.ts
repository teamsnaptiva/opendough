import { computeRecipe, type Line } from './compute';
import type { CatalogRecipe, L10n, RecipeConfig } from './types';

/**
 * Recipe versions are immutable. Editing produces a new version with a parent link and a change note;
 * reverting copies an older configuration into a NEW version; branching continues from an older version.
 */

export interface SavedRecipe {
  id: string;
  name: string;
  code: RecipeConfig['code'];
  createdAt: number;
  updatedAt: number;
  currentVersionId: string;
  archived: boolean;
  favorite: boolean;
}

export type VersionKind = 'create' | 'edit' | 'branch' | 'revert';

export interface RecipeVersion {
  id: string;
  recipeId: string;
  number: number;
  parentId: string | null;
  createdAt: number;
  note: string;
  kind: VersionKind;
  config: RecipeConfig;
}

export function cloneConfig(c: RecipeConfig): RecipeConfig {
  return structuredClone(c);
}

export function createRecipe(
  ids: { recipe: string; version: string },
  name: string,
  config: RecipeConfig,
  note: string,
  now: number,
): { recipe: SavedRecipe; version: RecipeVersion } {
  const version: RecipeVersion = {
    id: ids.version,
    recipeId: ids.recipe,
    number: 1,
    parentId: null,
    createdAt: now,
    note,
    kind: 'create',
    config: cloneConfig(config),
  };
  const recipe: SavedRecipe = {
    id: ids.recipe,
    name: name.trim(),
    code: config.code,
    createdAt: now,
    updatedAt: now,
    currentVersionId: version.id,
    archived: false,
    favorite: false,
  };
  return { recipe, version };
}

function nextNumber(versions: RecipeVersion[]): number {
  return versions.reduce((m, v) => Math.max(m, v.number), 0) + 1;
}

/** New version on top of `parentId` (the current version for a plain edit, an older one for a branch). */
export function addVersion(
  recipe: SavedRecipe,
  versions: RecipeVersion[],
  versionId: string,
  config: RecipeConfig,
  note: string,
  kind: Exclude<VersionKind, 'create'>,
  parentId: string,
  now: number,
): { recipe: SavedRecipe; version: RecipeVersion } {
  if (!versions.some((v) => v.id === parentId)) throw new Error('parent version not found');
  const version: RecipeVersion = {
    id: versionId,
    recipeId: recipe.id,
    number: nextNumber(versions),
    parentId,
    createdAt: now,
    note,
    kind,
    config: cloneConfig(config),
  };
  return { recipe: { ...recipe, currentVersionId: versionId, updatedAt: now }, version };
}

/** Revert = a new version that copies the target's configuration; history stays intact. */
export function revertTo(
  recipe: SavedRecipe,
  versions: RecipeVersion[],
  targetId: string,
  versionId: string,
  note: string,
  now: number,
): { recipe: SavedRecipe; version: RecipeVersion } {
  const target = versions.find((v) => v.id === targetId);
  if (!target) throw new Error('target version not found');
  return addVersion(recipe, versions, versionId, target.config, note, 'revert', recipe.currentVersionId, now);
}

export function ancestry(versions: RecipeVersion[], id: string): RecipeVersion[] {
  const byId = new Map(versions.map((v) => [v.id, v]));
  const out: RecipeVersion[] = [];
  let cur = byId.get(id);
  const seen = new Set<string>();
  while (cur && !seen.has(cur.id)) {
    out.push(cur);
    seen.add(cur.id);
    cur = cur.parentId ? byId.get(cur.parentId) : undefined;
  }
  return out;
}

export interface DiffRow {
  id: string;
  name: L10n;
  section: 'preferment' | 'dough' | 'filling' | 'topping';
  gramsA: number | null;
  gramsB: number | null;
  /** B − A */
  deltaGrams: number | null;
  pctA: number | null;
  pctB: number | null;
  /** percentage-point change */
  deltaPct: number | null;
  /** part of the gram change caused by the ratio change, measured at A's flour */
  ratioEffect: number | null;
  /** part of the gram change caused by the amount (count / piece weight / flour) change */
  scaleEffect: number | null;
}

export interface ScaleChange {
  countA: number;
  countB: number;
  flourA: number;
  flourB: number;
  totalA: number;
  totalB: number;
  perPieceA: number;
  perPieceB: number;
}

export interface MethodChange {
  field: 'build' | 'process' | 'yeastType' | 'buildParams' | 'coldYeastPct' | 'coldHours' | 'noKneadYeastPct' | 'pan';
  a: string;
  b: string;
}

export interface VersionDiff {
  scale: ScaleChange;
  scaleChanged: boolean;
  ratioChanged: boolean;
  rows: DiffRow[];
  methods: MethodChange[];
}

const EPS = 1e-9;

function lineMap(lines: Line[]): Map<string, Line> {
  return new Map(lines.map((l) => [l.id, l]));
}

export function diffConfigs(recipe: CatalogRecipe, a: RecipeConfig, b: RecipeConfig): VersionDiff {
  const ca = computeRecipe(recipe, a);
  const cb = computeRecipe(recipe, b);
  const da = ca.dough;
  const db = cb.dough;
  const scale: ScaleChange = {
    countA: a.scale.count,
    countB: b.scale.count,
    flourA: da?.flour ?? 0,
    flourB: db?.flour ?? 0,
    totalA: da?.total ?? 0,
    totalB: db?.total ?? 0,
    perPieceA: da?.perPiece ?? 0,
    perPieceB: db?.perPiece ?? 0,
  };
  const rows: DiffRow[] = [];
  const oa = lineMap(ca.overall);
  const ob = lineMap(cb.overall);
  const ids = [...new Set([...oa.keys(), ...ob.keys()])];
  let ratioChanged = false;
  for (const id of ids) {
    const la = oa.get(id);
    const lb = ob.get(id);
    const pctA = la?.pct ?? null;
    const pctB = lb?.pct ?? null;
    const deltaPct = pctA !== null && pctB !== null ? pctB - pctA : pctB ?? (pctA !== null ? -pctA : null);
    if (deltaPct !== null && Math.abs(deltaPct) > EPS) ratioChanged = true;
    const gA = la?.grams ?? null;
    const gB = lb?.grams ?? null;
    let ratioEffect: number | null = null;
    let scaleEffect: number | null = null;
    if (da && db) {
      const bAtA = ((pctB ?? 0) * da.flour) / 100;
      ratioEffect = bAtA - (gA ?? 0);
      scaleEffect = (gB ?? 0) - bAtA;
    }
    rows.push({
      id,
      name: (lb ?? la)!.name,
      section: 'dough',
      gramsA: gA,
      gramsB: gB,
      deltaGrams: gA !== null && gB !== null ? gB - gA : gB ?? (gA !== null ? -gA : null),
      pctA,
      pctB,
      deltaPct,
      ratioEffect,
      scaleEffect,
    });
  }
  for (const sid of ['filling', 'topping'] as const) {
    const sa = ca.sections.find((s) => s.id === sid);
    const sb = cb.sections.find((s) => s.id === sid);
    const ma = lineMap(sa?.lines ?? []);
    const mb = lineMap(sb?.lines ?? []);
    for (const id of new Set([...ma.keys(), ...mb.keys()])) {
      const la = ma.get(id);
      const lb = mb.get(id);
      const gA = la?.grams ?? 0;
      const gB = lb?.grams ?? 0;
      rows.push({
        id,
        name: (lb ?? la)!.name,
        section: sid,
        gramsA: la ? gA : null,
        gramsB: lb ? gB : null,
        deltaGrams: gB - gA,
        pctA: null,
        pctB: null,
        deltaPct: null,
        ratioEffect: null,
        scaleEffect: null,
      });
    }
  }
  const methods: MethodChange[] = [];
  const cmp = (field: MethodChange['field'], x: unknown, y: unknown) => {
    const sx = JSON.stringify(x);
    const sy = JSON.stringify(y);
    if (sx !== sy) methods.push({ field, a: sx, b: sy });
  };
  cmp('build', a.build, b.build);
  cmp('process', a.process, b.process);
  cmp('yeastType', a.yeastType, b.yeastType);
  if (a.build === b.build && a.build !== 'direct') cmp('buildParams', a.buildParams, b.buildParams);
  cmp('coldYeastPct', a.coldYeastPct, b.coldYeastPct);
  if (a.process === 'coldFerment' || b.process === 'coldFerment') cmp('coldHours', a.coldHours, b.coldHours);
  if (a.process === 'noKnead' || b.process === 'noKnead') cmp('noKneadYeastPct', a.noKneadYeastPct, b.noKneadYeastPct);
  cmp('pan', a.pan, b.pan);
  const scaleChanged =
    a.scale.count !== b.scale.count || Math.abs(scale.flourA - scale.flourB) > EPS || a.scale.mode !== b.scale.mode;
  return { scale, scaleChanged, ratioChanged, rows, methods };
}
