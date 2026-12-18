import { computeDough, type DoughResult, type FormulaError, type IngredientRole, type PctIngredient } from './formula';
import { coldSteps, noKneadSteps, prefermentSteps } from './method-steps';
import { formatGrams, formatNumber, localeOf, type Lang } from './numbers';
import { computePreferment, type Build, type PrefermentError, type PrefermentResult } from './preferments';
import type {
  AddRef,
  BuildParams,
  CatalogRecipe,
  L10n,
  Phase,
  Process,
  ReasonKey,
  RecipeConfig,
  StepDef,
} from './types';
import { convertYeast } from './yeast';

export type ComputeError =
  | FormulaError
  | { code: 'preferment'; errors: PrefermentError[] }
  | { code: 'coldYeastRequired' }
  | { code: 'unsupportedBuild'; build: Build; reason: ReasonKey }
  | { code: 'unsupportedProcess'; process: Process; reason: ReasonKey }
  | { code: 'noKneadDirectOnly' };

export interface Line {
  id: string;
  role: IngredientRole | 'preferment' | 'section';
  name: L10n;
  grams: number;
  /** baker's %, or null where a percentage is meaningless (sections, preferment line) */
  pct: number | null;
}

export interface SectionResult {
  id: 'filling' | 'topping';
  title: L10n;
  lines: Line[];
  total: number;
}

export interface FlowStep {
  id: string;
  phase: Phase;
  kind: 'active' | 'passive';
  minutes: readonly [number, number];
  planned: number;
  title: L10n;
  text: L10n;
  cue: L10n | null;
  during: string | null;
  perRound: boolean;
  origin: 'recipe' | 'method';
}

export interface RecipeComputation {
  errors: ComputeError[];
  dough: DoughResult | null;
  overall: Line[];
  preferment: PrefermentResult | null;
  prefermentLines: Line[];
  finalLines: Line[];
  sections: SectionResult[];
  /** current piece weight / recipe default piece weight */
  sizeFactor: number;
  flow: FlowStep[];
  /** total yeast in grams in the selected yeast type */
  yeastGrams: number;
}

const PF_NAMES: Record<Exclude<Build, 'direct'>, L10n> = {
  partialBiga: { tr: 'Biga', en: 'Biga' },
  fullBiga: { tr: 'Biga', en: 'Biga' },
  poolish: { tr: 'Poolish', en: 'Poolish' },
  sourdough: { tr: 'Levain (ekşi maya)', en: 'Levain (sourdough)' },
};

const YEAST_NAMES: Record<RecipeConfig['yeastType'], L10n> = {
  instant: { tr: 'instant maya', en: 'instant yeast' },
  activeDry: { tr: 'aktif kuru maya', en: 'active dry yeast' },
  fresh: { tr: 'yaş maya', en: 'fresh yeast' },
};

export function yeastName(t: RecipeConfig['yeastType']): L10n {
  return YEAST_NAMES[t];
}

/** Default config for a catalog recipe: its own formula, default yield and base build. */
export function defaultConfig(r: CatalogRecipe): RecipeConfig {
  const pcts: Record<string, number> = {};
  for (const i of r.dough) pcts[i.id] = i.pct;
  const sectionGrams: Record<string, number> = {};
  for (const s of r.sections) for (const it of s.items) sectionGrams[it.id] = it.gramsPerPiece;
  return {
    code: r.code,
    pcts,
    custom: [],
    yeastType: r.yeastType === 'none' ? 'instant' : r.yeastType,
    scale: { mode: 'target', count: r.defaultCount, pieceWeight: r.defaultPieceWeight },
    build: r.methods.baseBuild,
    buildParams: defaultBuildParams(r, r.methods.baseBuild),
    process: 'standard',
    coldYeastPct: null,
    coldHours: r.methods.cold?.defaultHours ?? 24,
    noKneadYeastPct: r.methods.noKnead?.yeastPct ?? 0,
    sectionGrams,
    pan: r.shape.kind === 'pan' ? r.shape.pan : null,
    stepMinutes: {},
  };
}

export function defaultBuildParams(r: CatalogRecipe, build: Build): BuildParams {
  const base: BuildParams = {
    flourPct: 0,
    hydrationPct: 0,
    yeastPct: 0,
    finalYeastPct: 0,
    hours: 0,
    levainPct: 20,
    feed: { starter: 1, flour: 2, water: 2 },
    starterHydrationPct: 100,
  };
  if (build === 'direct') return base;
  if (build === 'sourdough') {
    const s = r.methods.builds.sourdough;
    if (!s) return base;
    return {
      ...base,
      levainPct: s.levainPct,
      feed: { ...s.feed },
      starterHydrationPct: s.starterHydrationPct,
      finalYeastPct: s.finalYeastPct,
      hours: s.hours[0],
    };
  }
  const s = r.methods.builds[build];
  if (!s) return base;
  return {
    ...base,
    flourPct: s.flourPct,
    hydrationPct: s.hydrationPct,
    yeastPct: s.yeastPct,
    finalYeastPct: s.finalYeastPct,
    hours: s.hours[0],
  };
}

export function isBuildSupported(r: CatalogRecipe, b: Build): boolean {
  return b === 'direct' ? r.methods.builds.direct === true : r.methods.builds[b] !== undefined;
}

export function isProcessSupported(r: CatalogRecipe, p: Process): boolean {
  if (p === 'standard') return true;
  if (p === 'coldFerment') return r.methods.cold !== undefined;
  return r.methods.noKnead !== undefined;
}

function buildHours(r: CatalogRecipe, b: Build): readonly [number, number] {
  if (b === 'direct') return [0, 0];
  const s = b === 'sourdough' ? r.methods.builds.sourdough : r.methods.builds[b];
  return s ? s.hours : [0, 0];
}

function buildTemp(r: CatalogRecipe, b: Build): readonly [number, number] {
  if (b === 'direct') return [r.temperatures.roomC.min, r.temperatures.roomC.max];
  const s = b === 'sourdough' ? r.methods.builds.sourdough : r.methods.builds[b];
  return s ? s.tempC : [r.temperatures.roomC.min, r.temperatures.roomC.max];
}

/**
 * Effective final-dough yeast (instant equivalent, % of total flour) for the chosen build and process.
 * Cold fermentation never inherits the same-day percentage: it uses only the user's own value.
 */
function finalYeastInstantPct(cfg: RecipeConfig): number {
  if (cfg.process === 'coldFerment') return cfg.coldYeastPct ?? 0;
  if (cfg.process === 'noKnead') return cfg.noKneadYeastPct;
  if (cfg.build === 'direct') return cfg.pcts.yeast ?? 0;
  return cfg.buildParams.finalYeastPct;
}

export function computeRecipe(r: CatalogRecipe, cfg: RecipeConfig): RecipeComputation {
  const errors: ComputeError[] = [];
  if (!isBuildSupported(r, cfg.build)) {
    const reason = r.methods.reasons[cfg.build];
    if (reason) errors.push({ code: 'unsupportedBuild', build: cfg.build, reason });
  }
  if (!isProcessSupported(r, cfg.process)) {
    const reason = r.methods.reasons[cfg.process];
    if (reason) errors.push({ code: 'unsupportedProcess', process: cfg.process, reason });
  }
  if (cfg.process === 'noKnead' && cfg.build !== 'direct') errors.push({ code: 'noKneadDirectOnly' });
  if (cfg.process === 'coldFerment' && (cfg.coldYeastPct === null || !Number.isFinite(cfg.coldYeastPct))) {
    errors.push({ code: 'coldYeastRequired' });
  }

  // Overall formula with the method's effective yeast, converted to the chosen yeast type.
  const yeastType = cfg.yeastType;
  const pfYeastShare = cfg.build === 'direct' || cfg.build === 'sourdough'
    ? 0
    : (cfg.buildParams.flourPct * cfg.buildParams.yeastPct) / 100;
  const finalYeast = finalYeastInstantPct(cfg);
  const overallYeastInstant = pfYeastShare + finalYeast;
  const usesYeast = r.dough.some((i) => i.role === 'yeast') || overallYeastInstant > 0;

  const ings: (PctIngredient & { name: L10n })[] = [];
  for (const i of r.dough) {
    if (i.role === 'yeast') continue;
    ings.push({ id: i.id, role: i.role, pct: cfg.pcts[i.id] ?? i.pct, name: i.name });
  }
  for (const c of cfg.custom) ings.push({ id: c.id, role: c.role, pct: c.pct, name: { tr: c.name, en: c.name } });
  if (usesYeast) {
    ings.push({
      id: 'yeast',
      role: 'yeast',
      pct: convertYeast(overallYeastInstant, 'instant', yeastType),
      name: YEAST_NAMES[yeastType],
    });
  }

  const doughRes = computeDough(ings, cfg.scale);
  if (!doughRes.ok) {
    errors.push(...doughRes.errors);
    return {
      errors,
      dough: null,
      overall: [],
      preferment: null,
      prefermentLines: [],
      finalLines: [],
      sections: [],
      sizeFactor: 1,
      flow: [],
      yeastGrams: 0,
    };
  }
  const dough = doughRes.value;
  const nameOf = new Map(ings.map((i) => [i.id, i.name]));
  const overall: Line[] = dough.items.map((i) => ({
    id: i.id,
    role: i.role,
    name: nameOf.get(i.id) ?? { tr: i.id, en: i.id },
    grams: i.grams,
    pct: i.pct,
  }));

  const totalWater = dough.items.filter((i) => i.id === 'water').reduce((s, i) => s + i.grams, 0);
  const bp = cfg.buildParams;
  const pfParams =
    cfg.build === 'sourdough'
      ? { levainPct: bp.levainPct, feed: bp.feed, starterHydrationPct: bp.starterHydrationPct }
      : cfg.build === 'direct'
        ? null
        : { flourPct: bp.flourPct, hydrationPct: bp.hydrationPct, yeastPct: convertYeast(bp.yeastPct, 'instant', yeastType) };
  const pfOutcome = computePreferment(dough.flour, totalWater, cfg.build, pfParams);
  let preferment: PrefermentResult | null = null;
  if (!pfOutcome.ok) errors.push({ code: 'preferment', errors: pfOutcome.errors });
  else preferment = pfOutcome.value;

  const pf = preferment?.preferment ?? null;
  const prefermentLines: Line[] = [];
  if (pf && cfg.build === 'sourdough' && pf.levainBuild) {
    prefermentLines.push(
      { id: 'levain:starter', role: 'other', name: { tr: 'Aktif ekşi maya', en: 'Active starter' }, grams: pf.levainBuild.starter, pct: null },
      { id: 'levain:flour', role: 'flour', name: { tr: 'Un', en: 'Flour' }, grams: pf.levainBuild.flour, pct: null },
      { id: 'levain:water', role: 'water', name: { tr: 'Su', en: 'Water' }, grams: pf.levainBuild.water, pct: null },
    );
  } else if (pf) {
    prefermentLines.push(
      { id: 'pf:flour', role: 'flour', name: { tr: 'Un', en: 'Flour' }, grams: pf.flour, pct: pf.flourPct },
      { id: 'pf:water', role: 'water', name: { tr: 'Su', en: 'Water' }, grams: pf.water, pct: null },
      { id: 'pf:yeast', role: 'yeast', name: YEAST_NAMES[yeastType], grams: pf.yeast, pct: null },
    );
  }

  // Final dough: overall minus what the preferment carries. Preferment flour comes out of the flours in order.
  const finalLines: Line[] = [];
  let pfFlourLeft = pf?.flour ?? 0;
  const finalYeastGrams = (dough.flour * convertYeast(finalYeast, 'instant', yeastType)) / 100;
  for (const l of overall) {
    let grams = l.grams;
    if (l.role === 'flour' && pfFlourLeft > 0) {
      const take = Math.min(grams, pfFlourLeft);
      grams -= take;
      pfFlourLeft -= take;
    }
    if (l.id === 'water' && pf) grams = l.grams - pf.water;
    if (l.id === 'yeast') grams = finalYeastGrams;
    finalLines.push({ ...l, grams });
  }
  if (pf) {
    const name = PF_NAMES[cfg.build as Exclude<Build, 'direct'>];
    finalLines.unshift({ id: 'preferment', role: 'preferment', name, grams: pf.total, pct: null });
  }

  const sizeFactor = dough.perPiece / r.defaultPieceWeight;
  const sections: SectionResult[] = [];
  for (const s of r.sections) {
    const lines: Line[] = [];
    for (const it of s.items) {
      const per = cfg.sectionGrams[it.id] ?? it.gramsPerPiece;
      if (!(per > 0)) continue;
      lines.push({ id: `${s.id}:${it.id}`, role: 'section', name: it.name, grams: per * dough.count * sizeFactor, pct: null });
    }
    if (lines.length > 0) sections.push({ id: s.id, title: s.title, lines, total: lines.reduce((a, l) => a + l.grams, 0) });
  }

  const flow = buildFlow(r, cfg, finalLines, prefermentLines, sections);
  const yeastGrams = overall.find((l) => l.id === 'yeast')?.grams ?? 0;
  return { errors, dough, overall, preferment, prefermentLines, finalLines, sections, sizeFactor, flow, yeastGrams };
}

function clampPlanned(step: StepDef, cfg: RecipeConfig): number {
  const [min, max] = step.minutes;
  const v = cfg.stepMinutes[step.id];
  if (v === undefined || !Number.isFinite(v)) return min;
  return Math.min(max, Math.max(min, v));
}

function selectSteps(r: CatalogRecipe, cfg: RecipeConfig): { steps: StepDef[]; methodIds: Set<string> } {
  const methodIds = new Set<string>();
  let steps = r.steps.slice();
  if (cfg.build !== r.methods.baseBuild) {
    steps = steps.filter((s) => s.phase !== 'preferment');
    if (cfg.build !== 'direct') {
      const pfs = prefermentSteps(cfg.build, buildHours(r, cfg.build));
      pfs.forEach((s) => methodIds.add(s.id));
      steps = [...pfs, ...steps];
    }
  }
  if (cfg.process === 'noKnead' && r.methods.noKnead) {
    const nk = r.methods.noKnead;
    const first = steps.findIndex((s) => nk.replaces.includes(s.id));
    const doughIds = ['flour-all', 'water-all', 'salt', 'leaven', 'others'];
    const added = noKneadSteps(nk.restHours, doughIds);
    added.forEach((s) => methodIds.add(s.id));
    const kept = steps.filter((s) => !nk.replaces.includes(s.id));
    const at = first < 0 ? kept.length : Math.min(first, kept.length);
    steps = [...kept.slice(0, at), ...added, ...kept.slice(at)];
  }
  if (cfg.process === 'coldFerment' && r.methods.cold) {
    const c = r.methods.cold;
    const added = coldSteps(c.hours, c.temperMinutes);
    added.forEach((s) => methodIds.add(s.id));
    const kept = steps.filter((s) => !c.replaces.includes(s.id));
    const idx = kept.findIndex((s) => s.id === c.insertAfter);
    const at = idx < 0 ? kept.length : idx + 1;
    steps = [...kept.slice(0, at), ...added, ...kept.slice(at)];
  }
  return { steps, methodIds };
}

interface Amount {
  grams: number;
  name: L10n;
}

function resolveAmounts(
  steps: StepDef[],
  finalLines: Line[],
  prefermentLines: Line[],
  sections: SectionResult[],
  yeastType: RecipeConfig['yeastType'],
  count: number,
): Map<StepDef, Amount[]> {
  const byId = new Map<string, Line>();
  for (const l of finalLines) byId.set(l.id, l);
  for (const l of prefermentLines) byId.set(l.id, l);
  for (const s of sections) for (const l of s.lines) byId.set(l.id, l);

  // explicit shares per ingredient, used to resolve 'rest'
  const shareSum = new Map<string, number>();
  for (const st of steps) {
    for (const a of st.adds ?? []) {
      if (Array.isArray(a.share)) {
        const [n, d] = a.share as readonly [number, number];
        shareSum.set(a.ing, (shareSum.get(a.ing) ?? 0) + n / d);
      }
    }
  }

  const out = new Map<StepDef, Amount[]>();
  const flourLines = finalLines.filter((l) => l.role === 'flour');
  const otherLines = finalLines.filter(
    (l) => l.role !== 'flour' && l.id !== 'water' && l.id !== 'salt' && l.id !== 'yeast' && l.role !== 'preferment',
  );
  const leaven = (): Amount[] => {
    const res: Amount[] = [];
    const pfl = byId.get('preferment');
    if (pfl) res.push({ grams: pfl.grams, name: pfl.name });
    const y = byId.get('yeast');
    if (y && y.grams > 0) res.push({ grams: y.grams, name: YEAST_NAMES[yeastType] });
    return res;
  };
  for (const st of steps) {
    const list: Amount[] = [];
    for (const a of st.adds ?? []) {
      if (a.ing === 'leaven') {
        list.push(...leaven());
        continue;
      }
      if (a.ing === 'flour-all') {
        for (const l of flourLines) list.push({ grams: l.grams, name: l.name });
        continue;
      }
      if (a.ing === 'water-all') {
        const w = byId.get('water');
        if (w) list.push({ grams: w.grams, name: w.name });
        continue;
      }
      if (a.ing === 'others') {
        for (const l of otherLines) list.push({ grams: l.grams, name: l.name });
        continue;
      }
      const line = byId.get(a.ing);
      if (!line) continue;
      let grams = line.grams;
      if (Array.isArray(a.share)) {
        const [n, d] = a.share as readonly [number, number];
        grams = (line.grams * n) / d;
      } else if (a.share === 'rest') {
        grams = line.grams * (1 - (shareSum.get(a.ing) ?? 0));
      }
      list.push({ grams, name: line.name });
    }
    // steps repeated per oven round show the amount for one piece
    const scaled = st.perRound ? list.map((x) => ({ ...x, grams: x.grams / count })) : list;
    out.set(st, scaled.filter((x) => x.grams > 1e-9));
  }
  return out;
}

const listFormats = new Map<Lang, Intl.ListFormat>();
function listFormat(lang: Lang): Intl.ListFormat {
  let f = listFormats.get(lang);
  if (!f) {
    f = new Intl.ListFormat(localeOf(lang), { style: 'long', type: 'conjunction' });
    listFormats.set(lang, f);
  }
  return f;
}

export function renderAmounts(amounts: Amount[], lang: Lang): string {
  return listFormat(lang).format(amounts.map((a) => `${formatGrams(a.grams, lang)} ${a.name[lang].toLocaleLowerCase(localeOf(lang))}`));
}

function hoursText(min: number, max: number, lang: Lang): string {
  return min === max ? formatNumber(min, lang, 1) : `${formatNumber(min, lang, 1)}–${formatNumber(max, lang, 1)}`;
}

function rangeText(a: readonly [number, number] | { min: number; max: number }, lang: Lang): string {
  const [min, max] = Array.isArray(a) ? a : [(a as { min: number }).min, (a as { max: number }).max];
  return min === max ? formatNumber(min, lang) : `${formatNumber(min, lang)}–${formatNumber(max, lang)}`;
}

function buildFlow(
  r: CatalogRecipe,
  cfg: RecipeConfig,
  finalLines: Line[],
  prefermentLines: Line[],
  sections: SectionResult[],
): FlowStep[] {
  const { steps: selected, methodIds } = selectSteps(r, cfg);
  // parallel steps are listed right after the step they run alongside
  const parallel = selected.filter((s) => s.during);
  const steps: StepDef[] = [];
  for (const s of selected.filter((x) => !x.during)) {
    steps.push(s);
    for (const p of parallel) if (p.during === s.id) steps.push(p);
  }
  for (const p of parallel) if (!steps.includes(p)) steps.push({ ...p, during: undefined });
  const amounts = resolveAmounts(steps, finalLines, prefermentLines, sections, cfg.yeastType, cfg.scale.count);
  const fridge = r.methods.cold?.fridgeC ?? ([3, 5] as const);
  return steps.map((s) => {
    const render = (lang: Lang): string => {
      const am = amounts.get(s) ?? [];
      let hours: string;
      if (s.id === 'cold') hours = formatNumber(cfg.coldHours, lang, 1);
      else if (s.id === 'pf-rest' && cfg.buildParams.hours > 0) hours = formatNumber(cfg.buildParams.hours, lang, 1);
      else hours = hoursText(s.minutes[0] / 60, s.minutes[1] / 60, lang);
      return s.text[lang]
        .replace('{adds}', am.length ? renderAmounts(am, lang) : lang === 'tr' ? 'malzemeleri' : 'the ingredients')
        .replace('{hours}', hours)
        .replace('{temp}', rangeText(buildTemp(r, cfg.build), lang))
        .replace('{fridge}', rangeText(fridge, lang))
        .replace('{room}', rangeText(r.temperatures.roomC, lang))
        .replace('{count}', formatNumber(cfg.scale.count, lang));
    };
    let minutes = s.minutes;
    let planned = clampPlanned(s, cfg);
    if (s.id === 'cold') {
      const m = cfg.coldHours * 60;
      minutes = [s.minutes[0], s.minutes[1]];
      planned = Math.min(s.minutes[1], Math.max(s.minutes[0], m));
    }
    if (s.id === 'pf-rest' && cfg.buildParams.hours > 0) {
      planned = Math.min(s.minutes[1], Math.max(s.minutes[0], cfg.buildParams.hours * 60));
    }
    return {
      id: s.id,
      phase: s.phase,
      kind: s.kind,
      minutes,
      planned,
      title: s.title,
      text: { tr: render('tr'), en: render('en') },
      cue: s.cue ?? null,
      during: s.during ?? null,
      perRound: s.perRound === true,
      origin: methodIds.has(s.id) ? 'method' : 'recipe',
    };
  });
}

export type { AddRef };
