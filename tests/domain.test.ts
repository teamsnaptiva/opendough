import { describe, expect, it } from 'vitest';
import { CATALOG, getRecipe } from '../src/catalog';
import {
  BACKUP_FORMAT,
  base64ToBytes,
  bytesToBase64,
  parseBackup,
  planImport,
  previewImport,
  STORE_NAMES,
  type Backup,
  type StoreName,
} from '../src/domain/backup';
import { actualDeviations, emptyScores, validateBake, type Bake } from '../src/domain/bakes';
import { computeRecipe, defaultBuildParams, defaultConfig } from '../src/domain/compute';
import { computeCost, type Flour, type PriceEntry } from '../src/domain/costing';
import { parseRecipeMarkdown, recipeToMarkdown } from '../src/domain/markdown';
import { checkFit, doughForPan, panArea, suggestCount, type OvenProfile } from '../src/domain/ovens';
import { atOffset, buildTimeline, dayDelta, planBackward } from '../src/domain/schedule';
import { adjustPlanned, finishStep, pauseStep, projection, remainingMs, resumeStep, sessionFromFlow, startStep, stepState } from '../src/domain/session';
import { filterBakes, mean, scoreSeries, summaryByStyle } from '../src/domain/stats';
import { addVersion, ancestry, createRecipe, diffConfigs, revertTo } from '../src/domain/versions';
import { convertYeast, waterTemperatureC } from '../src/domain/yeast';

const MIN = 60_000;

describe('[R-PLAN-02] schedule: forward, backward, rounds, preheat, dates', () => {
  const r = getRecipe('P11');
  const c = computeRecipe(r, defaultConfig(r));

  it('splits active, waiting and total time', () => {
    const tl = buildTimeline(c.flow, { count: 2, capacity: 1, preheatMinutes: 40 });
    expect(tl.active[0] + tl.passive[0]).toBe(tl.total[0]);
    expect(tl.active[0]).toBe(5 + 10 + 1 + 1 + 3 + 2 * (2 + 1 + 3));
    expect(tl.rounds).toBe(2);
  });
  it('oven capacity sets the number of rounds and the last round', () => {
    const one = buildTimeline(c.flow, { count: 4, capacity: 1, preheatMinutes: 0 });
    const two = buildTimeline(c.flow, { count: 4, capacity: 2, preheatMinutes: 0 });
    expect(one.rounds).toBe(4);
    expect(two.rounds).toBe(2);
    expect(one.total[0] - two.total[0]).toBe(2 * (2 + 1 + 3));
    const last = one.entries.filter((e) => e.round === 4);
    expect(last.at(-1)!.end).toEqual(one.total);
  });
  it('plans preheating in parallel so the oven is hot when the dough is ready', () => {
    const tl = buildTimeline(c.flow, { count: 2, capacity: 1, preheatMinutes: 45 });
    expect(tl.preheat).toEqual({ start: [110, 140], minutes: 45, clipped: false });
    expect(tl.total).toEqual(buildTimeline(c.flow, { count: 2, capacity: 1, preheatMinutes: 0 }).total);
  });
  it('backward planning gives a start window, tight and impossible states', () => {
    const now = new Date('2026-12-19T10:00:00');
    const total = [167, 207] as const;
    const ok = planBackward(total, new Date('2026-12-19T20:00:00'), now);
    expect(ok.kind).toBe('ok');
    if (ok.kind === 'ok') {
      expect(ok.latestStart.toISOString()).toBe(new Date('2026-12-19T17:13:00').toISOString());
      expect(ok.earliestStart.toISOString()).toBe(new Date('2026-12-19T16:33:00').toISOString());
    }
    expect(planBackward(total, new Date('2026-12-19T13:00:00'), now).kind).toBe('tight');
    const imp = planBackward(total, new Date('2026-12-19T11:00:00'), now);
    expect(imp.kind).toBe('impossible');
    if (imp.kind === 'impossible') expect(imp.earliestServe.getTime()).toBe(now.getTime() + 167 * MIN);
  });
  it('handles a plan crossing midnight', () => {
    const start = new Date('2026-12-19T22:30:00');
    expect(dayDelta(start, atOffset(start, 185))).toBe(1);
    expect(dayDelta(start, atOffset(start, 10))).toBe(0);
  });
  it('parallel steps start with their host and do not lengthen the plan', () => {
    const t = getRecipe('T01');
    const tc = computeRecipe(t, defaultConfig(t));
    const tl = buildTimeline(tc.flow, { count: 2, capacity: 1, preheatMinutes: 0 });
    const host = tl.entries.find((e) => e.step.id === 'rest1')!;
    const side = tl.entries.find((e) => e.step.id === 'filling-cook')!;
    expect(side.parallel).toBe(true);
    expect(side.start).toEqual(host.start);
    expect(tl.prep).toEqual([139, 154]);
  });
});

describe('[R-TIMER-01] bake session timer', () => {
  const r = getRecipe('P11');
  const c = computeRecipe(r, defaultConfig(r));
  const base = sessionFromFlow('s1', 0, 'P11', { kind: 'catalog', code: 'P11' }, defaultConfig(r), c.flow, 2);

  it('expands per-round steps for every round', () => {
    expect(base.steps.filter((s) => s.round === 2)).toHaveLength(3);
    expect(base.steps[0]!.plannedMinutes).toBe(5);
  });
  it('start, pause, resume and finish keep absolute times', () => {
    let s = startStep(base, 1000);
    expect(s.steps[0]!.endsAt).toBe(1000 + 5 * MIN);
    expect(remainingMs(s.steps[0]!, 1000 + MIN)).toBe(4 * MIN);
    s = pauseStep(s, 1000 + 2 * MIN);
    expect(stepState(s.steps[0]!, 1000 + 10 * MIN)).toBe('paused');
    expect(remainingMs(s.steps[0]!, 1000 + 10 * MIN)).toBe(3 * MIN);
    s = resumeStep(s, 1000 + 10 * MIN);
    expect(s.steps[0]!.endsAt).toBe(1000 + 13 * MIN);
    s = finishStep(s, 1000 + 13 * MIN);
    expect(s.current).toBe(1);
    expect(s.steps[0]!.completedAt).toBe(1000 + 13 * MIN);
  });
  it('a late start moves the next steps from the real start time', () => {
    let s = startStep(base, 0);
    s = finishStep(s, 5 * MIN);
    // the user starts the 15-minute rest 7 minutes late
    s = startStep(s, 12 * MIN);
    const proj = projection(s, 12 * MIN);
    expect(proj[0]!.end).toBe(27 * MIN);
    expect(proj[1]!.start).toBe(27 * MIN);
  });
  it('remaining time survives a reload because it is derived from the stored end time', () => {
    const s = startStep(base, 0);
    const reloaded = JSON.parse(JSON.stringify(s)) as typeof s;
    expect(remainingMs(reloaded.steps[0]!, 3 * MIN)).toBe(2 * MIN);
    expect(stepState(reloaded.steps[0]!, 6 * MIN)).toBe('overdue');
    expect(remainingMs(reloaded.steps[0]!, 6 * MIN)).toBe(-MIN);
  });
  it('adjusting a running step moves its end time', () => {
    let s = startStep(base, 0);
    s = adjustPlanned(s, 10, 2 * MIN);
    expect(s.steps[0]!.endsAt).toBe(10 * MIN);
  });
  it('finishing the last step ends the session', () => {
    let s = base;
    for (let i = 0; i < base.steps.length; i++) s = finishStep(startStep(s, i), i + 1);
    expect(s.finishedAt).not.toBeNull();
  });
});

describe('[R-VER-01] immutable versions and diff', () => {
  const r = getRecipe('P11');
  const v1cfg = { ...defaultConfig(r), scale: { mode: 'flour' as const, count: 2, flourGrams: 300 } };
  v1cfg.pcts = { ...v1cfg.pcts, salt: (4 / 300) * 100 };
  const v2cfg = structuredClone(v1cfg);
  v2cfg.pcts.salt = 2;

  it('4 g → 6 g salt is +2 g and about +0.67 percentage points, separate from count changes', () => {
    const d = diffConfigs(r, v1cfg, v2cfg);
    const salt = d.rows.find((x) => x.id === 'salt')!;
    expect(salt.gramsA).toBeCloseTo(4, 9);
    expect(salt.gramsB).toBeCloseTo(6, 9);
    expect(salt.deltaGrams).toBeCloseTo(2, 9);
    expect(salt.deltaPct).toBeCloseTo(0.6667, 4);
    expect(d.ratioChanged).toBe(true);
    expect(d.scaleChanged).toBe(false);
  });
  it('a count change is reported as a scale change, not a ratio change', () => {
    const four = structuredClone(v1cfg);
    four.scale = { mode: 'flour', count: 4, flourGrams: 600 };
    const d = diffConfigs(r, v1cfg, four);
    expect(d.scaleChanged).toBe(true);
    expect(d.ratioChanged).toBe(false);
    const water = d.rows.find((x) => x.id === 'water')!;
    expect(water.ratioEffect).toBeCloseTo(0, 9);
    expect(water.scaleEffect).toBeCloseTo(201, 9);
  });
  it('both effects add up when ratio and count change together', () => {
    const both = structuredClone(v2cfg);
    both.scale = { mode: 'flour', count: 4, flourGrams: 600 };
    const salt = diffConfigs(r, v1cfg, both).rows.find((x) => x.id === 'salt')!;
    expect(salt.ratioEffect! + salt.scaleEffect!).toBeCloseTo(salt.deltaGrams!, 9);
    expect(salt.ratioEffect).toBeCloseTo(2, 9);
  });
  it('editing creates a new version and never changes the old one; revert adds a version', () => {
    const { recipe, version: v1 } = createRecipe({ recipe: 'r', version: 'v1' }, ' Pizza ', v1cfg, 'first', 1);
    expect(recipe.name).toBe('Pizza');
    const frozen = JSON.stringify(v1);
    const e = addVersion(recipe, [v1], 'v2', v2cfg, 'salt', 'edit', 'v1', 2);
    expect(JSON.stringify(v1)).toBe(frozen);
    expect(e.version.number).toBe(2);
    expect(e.version.parentId).toBe('v1');
    expect(e.recipe.currentVersionId).toBe('v2');
    const rv = revertTo(e.recipe, [v1, e.version], 'v1', 'v3', 'back', 3);
    expect(rv.version.kind).toBe('revert');
    expect(rv.version.parentId).toBe('v2');
    expect(rv.version.config).toEqual(v1.config);
    expect(rv.version.config).not.toBe(v1.config);
    const br = addVersion(rv.recipe, [v1, e.version, rv.version], 'v4', v2cfg, 'branch', 'branch', 'v1', 4);
    expect(ancestry([v1, e.version, rv.version, br.version], 'v4').map((v) => v.id)).toEqual(['v4', 'v1']);
  });
});

function bake(id: string, code: string, date: string, overall: number | null, extra: Partial<Bake> = {}): Bake {
  const r = getRecipe(code as 'P11');
  return {
    id,
    createdAt: 0,
    updatedAt: 0,
    date,
    recipeId: null,
    versionId: null,
    recipeName: r.name.tr,
    code: r.code,
    config: defaultConfig(r),
    planned: [{ id: 'salt', name: { tr: 'Tuz', en: 'Salt' }, grams: 6 }],
    actual: {},
    ovenId: null,
    ovenName: '',
    ovenTempC: null,
    bakeMinutes: null,
    totalMinutes: null,
    roomTempC: null,
    flourId: null,
    flourName: '',
    notes: '',
    photoIds: [],
    scores: { ...emptyScores(), overall },
    nextChange: '',
    pizzas: [],
    experimentId: null,
    ...extra,
  };
}

describe('[R-BAKE-01] bakes and statistics', () => {
  it('empty scores are never counted as zero', () => {
    expect(mean([8, null, 6, undefined])).toEqual({ mean: 7, n: 2 });
    expect(mean([null])).toEqual({ mean: null, n: 0 });
    const list = [bake('a', 'P11', '2026-12-01T18:00', 8), bake('b', 'P11', '2026-12-02T18:00', null), bake('c', 'P03', '2026-12-03T18:00', 6)];
    expect(scoreSeries(list, 'overall').map((p) => p.bakeId)).toEqual(['a', 'c']);
    const p11 = summaryByStyle(list).find((s) => s.code === 'P11')!;
    expect(p11.bakes).toBe(2);
    expect(p11.scores.overall).toEqual({ mean: 8, n: 1 });
  });
  it('filters by date range and style', () => {
    const list = [bake('a', 'P11', '2026-12-01T18:00', 8), bake('b', 'P03', '2026-12-05T18:00', 7)];
    expect(filterBakes(list, { from: '2026-12-02', to: null, codes: [] }).map((b) => b.id)).toEqual(['b']);
    expect(filterBakes(list, { from: null, to: '2026-12-01', codes: [] }).map((b) => b.id)).toEqual(['a']);
    expect(filterBakes(list, { from: null, to: null, codes: ['P11'] }).map((b) => b.id)).toEqual(['a']);
  });
  it('validates scores 1–10 and reports deviations from the plan', () => {
    expect(validateBake(bake('a', 'P11', '2026-12-01', 11))).toContain('score:overall');
    expect(validateBake(bake('a', 'P11', '2026-12-01', 0))).toContain('score:overall');
    expect(validateBake(bake('a', 'P11', '2026-12-01', null))).toEqual([]);
    const b = bake('a', 'P11', '2026-12-01', 5, { actual: { salt: 7 } });
    expect(actualDeviations(b)).toEqual([{ id: 'salt', name: { tr: 'Tuz', en: 'Salt' }, planned: 6, actual: 7, delta: 1 }]);
  });
  it('a bake snapshot is independent of later recipe edits', () => {
    const r = getRecipe('P11');
    const cfg = defaultConfig(r);
    const b = bake('a', 'P11', '2026-12-01', 5, { config: structuredClone(cfg) });
    cfg.pcts.salt = 3;
    expect(b.config.pcts.salt).toBe(2);
  });
});

describe('[R-COST-01] costing', () => {
  const flour: Flour = {
    id: 'f',
    brand: 'X',
    name: 'Ekmeklik',
    proteinPct: 12,
    w: null,
    packageGrams: 1000,
    price: 40,
    currency: 'TRY',
    notes: '',
    createdAt: 0,
    updatedAt: 0,
  };
  const prices: PriceEntry[] = [
    { id: 'p1', key: 'salt', label: 'Tuz', packageAmount: 1, unit: 'kg', densityGPerMl: 1, price: 20, currency: 'TRY' },
    { id: 'p2', key: 'oil', label: 'Oil', packageAmount: 1, unit: 'l', densityGPerMl: 0.9, price: 9, currency: 'EUR' },
  ];
  it('sums per currency, never across currencies, and lists missing prices', () => {
    const res = computeCost(
      [
        { key: 'flour', label: 'Un', grams: 300, section: 'dough' },
        { key: 'water', label: 'Su', grams: 201, section: 'dough' },
        { key: 'salt', label: 'Tuz', grams: 6, section: 'dough' },
        { key: 'yeast:instant', label: 'Maya', grams: 2, section: 'dough' },
        { key: 'oil', label: 'Oil', grams: 90, section: 'filling' },
      ],
      prices,
      flour,
      2,
    );
    const tr = res.totals.find((t) => t.currency === 'TRY')!;
    expect(tr.dough).toBeCloseTo(12 + 0.12, 9);
    expect(tr.perPortion).toBeCloseTo((12 + 0.12) / 2, 9);
    const eur = res.totals.find((t) => t.currency === 'EUR')!;
    expect(eur.filling).toBeCloseTo((9 / 900) * 90, 9);
    expect(res.totals).toHaveLength(2);
    expect(res.missing.map((m) => m.key)).toEqual(['yeast:instant']);
    expect(res.assumedFree.map((m) => m.key)).toEqual(['water']);
  });
  it('a flour without a price is missing, not free', () => {
    const res = computeCost([{ key: 'flour', label: 'Un', grams: 300, section: 'dough' }], [], { ...flour, price: null }, 1);
    expect(res.missing).toHaveLength(1);
    expect(res.totals).toEqual([]);
  });
});

describe('[R-OVEN-01] oven fit and pan scaling', () => {
  const oven = (o: Partial<OvenProfile>): OvenProfile => ({
    id: 'o',
    name: 'Test',
    type: 'singlePizza',
    shape: 'circle',
    diameterCm: 32,
    widthCm: null,
    depthCm: null,
    maxTempC: 400,
    capacity: 1,
    preheatMinutes: 20,
    notes: '',
    createdAt: 0,
    updatedAt: 0,
    ...o,
  });
  it('round and rectangular areas and g/cm² dough', () => {
    expect(panArea({ shape: 'rect', widthCm: 30, depthCm: 40 })).toBe(1200);
    expect(panArea({ shape: 'circle', diameterCm: 20 })).toBeCloseTo(Math.PI * 100, 9);
    expect(doughForPan({ shape: 'rect', widthCm: 30, depthCm: 40 }, 0.54)).toBeCloseTo(648, 9);
  });
  it('a pizza that does not fit gets a size and count suggestion', () => {
    const r = getRecipe('P11');
    const small = checkFit(oven({ diameterCm: 26 }), r, 254.5, 2, null);
    expect(small.fits).toBe(false);
    expect(small.maxPieceWeight!).toBeLessThan(254.5);
    expect(suggestCount(509, small.maxPieceWeight!)).toBeGreaterThan(2);
    const big = checkFit(oven({ diameterCm: 40 }), r, 254.5, 2, null);
    expect(big.fits).toBe(true);
    expect(big.rounds).toBe(2);
  });
  it('the oven temperature comes from the user, never from a name', () => {
    const r = getRecipe('P01');
    const named = checkFit(oven({ name: 'Any brand name', maxTempC: 300 }), r, 250, 2, null);
    expect(named.tempBelowRecipe).toBe(true);
    const hot = checkFit(oven({ name: 'Any brand name', maxTempC: 450 }), r, 250, 2, null);
    expect(hot.tempBelowRecipe).toBe(false);
  });
  it('pans must fit the oven surface', () => {
    const r = getRecipe('P07');
    const fit = checkFit(oven({ type: 'home', shape: 'rect', diameterCm: null, widthCm: 44, depthCm: 36 }), r, 648, 1, {
      shape: 'rect',
      widthCm: 30,
      depthCm: 40,
    });
    expect(fit.fits).toBe(true);
    const nofit = checkFit(oven({ type: 'home', shape: 'rect', diameterCm: null, widthCm: 35, depthCm: 30 }), r, 648, 1, {
      shape: 'rect',
      widthCm: 30,
      depthCm: 40,
    });
    expect(nofit.fits).toBe(false);
    expect(nofit.maxPieceWeight).toBeNull();
  });
});

describe('[R-YEAST-01] yeast conversion and dough temperature', () => {
  it('converts with the stated assumption', () => {
    expect(convertYeast(1, 'fresh', 'instant')).toBeCloseTo(0.33, 9);
    expect(convertYeast(1, 'fresh', 'activeDry')).toBeCloseTo(0.4, 9);
    expect(convertYeast(convertYeast(2, 'instant', 'fresh'), 'fresh', 'instant')).toBeCloseTo(2, 9);
  });
  it('water temperature from the King Arthur formula', () => {
    expect(waterTemperatureC({ desiredC: 25, flourC: 20, roomC: 22, frictionC: 4 })).toBe(29);
    expect(waterTemperatureC({ desiredC: 25, flourC: 20, roomC: 22, frictionC: 4, prefermentC: 20 })).toBe(34);
  });
});

function sampleBackup(): Backup {
  const r = getRecipe('P11');
  const cfg = defaultConfig(r);
  const { recipe, version } = createRecipe({ recipe: 'r1', version: 'v1' }, 'Akşam pizzası', cfg, '', 1);
  const bytes = new Uint8Array([255, 216, 255, 224, 0, 16, 74, 70, 73, 70, 0, 1, 2, 3, 4, 250]);
  return {
    format: BACKUP_FORMAT,
    schemaVersion: 1,
    appVersion: '1.0.0',
    exportedAt: '2026-12-19T10:00:00.000Z',
    data: {
      recipes: [recipe],
      versions: [version],
      bakes: [bake('b1', 'P11', '2026-12-18T19:00', 8, { photoIds: ['ph1'], recipeId: 'r1', versionId: 'v1' })],
      experiments: [],
      flours: [],
      prices: [],
      ovens: [],
      photos: [{ id: 'ph1', mime: 'image/jpeg', width: 4, height: 4, createdAt: 1, data: bytesToBase64(bytes) }],
      settings: null,
      session: null,
    },
  };
}

function none(): Record<StoreName, Set<string>> {
  const o = {} as Record<StoreName, Set<string>>;
  for (const s of STORE_NAMES) o[s] = new Set();
  return o;
}

describe('[R-BACKUP-01] JSON backup and restore', () => {
  it('round-trips every record, photos included, byte for byte', () => {
    const b = sampleBackup();
    const parsed = parseBackup(JSON.stringify(b));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.backup).toEqual(b);
    const bytes = base64ToBytes(parsed.backup.data.photos[0]!.data);
    expect([...bytes]).toEqual([255, 216, 255, 224, 0, 16, 74, 70, 73, 70, 0, 1, 2, 3, 4, 250]);
  });
  it('rejects invalid files with a reason', () => {
    expect(parseBackup('{not json')).toEqual({ ok: false, error: { code: 'json' } });
    expect(parseBackup('{"a":1}')).toEqual({ ok: false, error: { code: 'format' } });
    const newer = { ...sampleBackup(), schemaVersion: 99 };
    expect(parseBackup(JSON.stringify(newer))).toEqual({ ok: false, error: { code: 'newerVersion', version: 99 } });
    const bad = sampleBackup();
    (bad.data.bakes[0]!.scores as { overall: number }).overall = 0;
    const r = parseBackup(JSON.stringify(bad));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.code).toBe('schema');
    const broken = sampleBackup();
    broken.data.photos = [];
    const i = parseBackup(JSON.stringify(broken));
    expect(i.ok).toBe(false);
    if (!i.ok) expect(i.error.code).toBe('integrity');
  });
  it('previews conflicts and resolves them per record', () => {
    const b = sampleBackup();
    const ex = none();
    ex.recipes.add('r1');
    ex.versions.add('v1');
    const pv = previewImport(b, ex);
    expect(pv.conflicts.map((c) => c.id).sort()).toEqual(['r1', 'v1']);
    expect(pv.counts.bakes).toBe(1);
    const keep = planImport(
      b,
      ex,
      () => 'keep',
      () => 'new',
      false,
    );
    expect(keep.puts.recipes).toEqual([]);
    expect(keep.puts.bakes).toHaveLength(1);
    let n = 0;
    const dup = planImport(
      b,
      ex,
      () => 'duplicate',
      () => `id${++n}`,
      false,
    );
    const newRecipe = dup.puts.recipes[0]! as { id: string; currentVersionId: string; name: string };
    const newVersion = dup.puts.versions[0]! as { id: string; recipeId: string };
    expect(newRecipe.id).not.toBe('r1');
    expect(newVersion.recipeId).toBe(newRecipe.id);
    expect(newRecipe.currentVersionId).toBe(newVersion.id);
    expect(newRecipe.name).toBe('Akşam pizzası (2)');
    const replace = planImport(
      b,
      ex,
      () => 'replace',
      () => 'x',
      false,
    );
    expect((replace.puts.recipes[0] as { id: string }).id).toBe('r1');
  });
});

describe('[R-MD-01] Markdown export reads back', () => {
  it.each(CATALOG.map((r) => [r.code, r] as const))('%s round-trips in both languages', (_c, r) => {
    for (const lang of ['tr', 'en'] as const) {
      const cfg = defaultConfig(r);
      cfg.scale = { mode: 'target', count: 3, pieceWeight: r.defaultPieceWeight * 1.1 };
      const md = recipeToMarkdown(r, cfg, { name: `Test ${r.code}`, versionNumber: 2, note: 'not' }, lang);
      expect(md).toContain(`# Test ${r.code}`);
      const back = parseRecipeMarkdown(md, getRecipe);
      expect(back.ok, JSON.stringify(back)).toBe(true);
      if (!back.ok) continue;
      expect(back.name).toBe(`Test ${r.code}`);
      expect(back.config.code).toBe(r.code);
      expect(back.config.scale.count).toBe(3);
      expect(back.config.build).toBe(cfg.build);
      for (const [k, v] of Object.entries(cfg.pcts)) expect(back.config.pcts[k], k).toBeCloseTo(v, 3);
      const a = computeRecipe(r, cfg).dough!;
      const b = computeRecipe(r, back.config).dough!;
      expect(b.total).toBeCloseTo(a.total, 0);
    }
  });
  it('keeps preferment and cold settings', () => {
    const r = getRecipe('P02');
    const cfg = defaultConfig(r);
    cfg.build = 'fullBiga';
    cfg.buildParams = { ...defaultBuildParams(r, 'fullBiga'), hydrationPct: 50 };
    cfg.process = 'coldFerment';
    cfg.coldYeastPct = 0.15;
    cfg.coldHours = 36;
    const back = parseRecipeMarkdown(recipeToMarkdown(r, cfg, { name: 'Biga' }, 'tr'), getRecipe);
    expect(back.ok).toBe(true);
    if (!back.ok) return;
    expect(back.config.build).toBe('fullBiga');
    expect(back.config.buildParams.hydrationPct).toBe(50);
    expect(back.config.process).toBe('coldFerment');
    expect(back.config.coldYeastPct).toBeCloseTo(0.15, 6);
    expect(back.config.coldHours).toBe(36);
  });
  it('rejects files that are not OpenDough recipes', () => {
    expect(parseRecipeMarkdown('hello', getRecipe)).toEqual({ ok: false, error: 'noTitle' });
    expect(parseRecipeMarkdown('# X\n\n- Kod: Z99\n', getRecipe)).toEqual({ ok: false, error: 'unknownCode', detail: 'Z99' });
  });
});

describe('[R-PLAN-05] room temperature adjusts only room-temperature fermentation', () => {
  it('doubles speed per 9 °C and leaves the reference unchanged', async () => {
    const { speedFactor, adjustFlowForRoom, referenceRoomC } = await import('../src/domain/fermentation');
    expect(speedFactor(24, 24)).toBe(1);
    expect(speedFactor(33, 24)).toBeCloseTo(2, 9);
    expect(speedFactor(15, 24)).toBeCloseTo(0.5, 9);
    const r = getRecipe('P11');
    const c = computeRecipe(r, defaultConfig(r));
    const ref = referenceRoomC(r.temperatures.roomC);
    expect(adjustFlowForRoom(c.flow, ref, ref)).toBe(c.flow);
    const warm = adjustFlowForRoom(c.flow, ref + 9, ref);
    const proof = warm.find((s) => s.id === 'proof')!;
    expect(proof.minutes).toEqual([30, 45]);
    // active work, rests between folds and baking are untouched
    for (const id of ['mix', 'knead', 'rest1', 'bake']) expect(warm.find((s) => s.id === id)!.minutes).toEqual(c.flow.find((s) => s.id === id)!.minutes);
  });
  it('never touches the fridge stage', async () => {
    const { adjustFlowForRoom } = await import('../src/domain/fermentation');
    const r = getRecipe('P03');
    const cfg = { ...defaultConfig(r), process: 'coldFerment' as const, coldYeastPct: 0.1 };
    const c = computeRecipe(r, cfg);
    const cold = adjustFlowForRoom(c.flow, 32, 22).find((s) => s.id === 'cold')!;
    expect(cold.minutes).toEqual(c.flow.find((s) => s.id === 'cold')!.minutes);
  });
});

describe('[R-YEAST-02] yeast guide rows cite read sources', () => {
  it('every row has a source and a plausible range', async () => {
    const { YEAST_GUIDE, guideFor } = await import('../src/domain/fermentation');
    expect(guideFor('cold').length).toBeGreaterThan(2);
    expect(guideFor('poolish').length).toBe(3);
    for (const row of YEAST_GUIDE) {
      expect(new URL(row.source.url).protocol).toBe('https:');
      expect(row.pct[0]).toBeGreaterThan(0);
      expect(row.pct[0]).toBeLessThanOrEqual(row.pct[1]);
      expect(row.condition.tr && row.condition.en).toBeTruthy();
    }
  });
});

describe('[R-PLAN-06] calendar export', () => {
  it('writes a valid iCalendar file with reminders, escaping and folding', async () => {
    const { buildIcs, fold } = await import('../src/lib/ics');
    const ics = buildIcs(
      'Pizza',
      [
        {
          uid: 'a@x',
          title: 'Mix; flour, water',
          description: 'Line 1\nLine 2',
          start: new Date('2026-12-19T10:00:00Z'),
          end: new Date('2026-12-19T10:05:00Z'),
          alarmMinutes: 0,
        },
      ],
      new Date('2026-12-19T09:00:00Z'),
    );
    expect(ics.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n')).toBe(true);
    expect(ics).toContain('DTSTART:20261219T100000Z');
    expect(ics).toContain('SUMMARY:Mix\\; flour\\, water');
    expect(ics).toContain('DESCRIPTION:Line 1\\nLine 2');
    expect(ics).toContain('TRIGGER:-PT0M');
    expect(ics.trimEnd().endsWith('END:VCALENDAR')).toBe(true);
    const long = fold(`DESCRIPTION:${'ş'.repeat(80)}`);
    for (const l of long.split('\r\n')) expect(new TextEncoder().encode(l).length).toBeLessThanOrEqual(75);
  });
});
