import { describe, expect, it } from 'vitest';
import { CATALOG, getRecipe } from '../src/catalog';
import { REASONS } from '../src/catalog/common';
import { computeRecipe, defaultBuildParams, defaultConfig, isBuildSupported, isProcessSupported } from '../src/domain/compute';
import { BUILDS, type Build } from '../src/domain/preferments';
import { buildTimeline } from '../src/domain/schedule';
import { PROCESSES, RECIPE_CODES, type CatalogRecipe, type L10n, type Process, type RecipeConfig } from '../src/domain/types';

function walkL10n(obj: unknown, path: string, out: { path: string; v: L10n }[]): void {
  if (obj === null || typeof obj !== 'object') return;
  const o = obj as Record<string, unknown>;
  if (typeof o.tr === 'string' && typeof o.en === 'string' && Object.keys(o).length === 2) {
    out.push({ path, v: o as unknown as L10n });
    return;
  }
  for (const [k, v] of Object.entries(o)) walkL10n(v, `${path}.${k}`, out);
}

function configFor(r: CatalogRecipe, build: Build, process: Process): RecipeConfig {
  const cfg = defaultConfig(r);
  cfg.build = build;
  cfg.buildParams = defaultBuildParams(r, build);
  cfg.process = process;
  if (process === 'coldFerment') cfg.coldYeastPct = 0.1;
  return cfg;
}

function combos(r: CatalogRecipe): { build: Build; process: Process }[] {
  const out: { build: Build; process: Process }[] = [];
  for (const b of BUILDS) {
    if (!isBuildSupported(r, b)) continue;
    for (const p of PROCESSES) {
      if (!isProcessSupported(r, p)) continue;
      if (p === 'noKnead' && b !== 'direct') continue;
      out.push({ build: b, process: p });
    }
  }
  return out;
}

describe('[R-CAT-01] catalog has the 22 fixed codes', () => {
  it('contains every code exactly once, in order', () => {
    expect(CATALOG.map((r) => r.code)).toEqual([...RECIPE_CODES]);
  });
  it('categories follow the code prefix', () => {
    for (const r of CATALOG) {
      const expected = r.code.startsWith('P') ? 'pizza' : r.code.startsWith('T') ? 'turkish' : 'bread';
      expect(r.category, r.code).toBe(expected);
    }
  });
});

describe('[R-CAT-02] translations are complete', () => {
  it.each(CATALOG.map((r) => [r.code, r] as const))('%s has non-empty TR and EN text everywhere', (_code, r) => {
    const found: { path: string; v: L10n }[] = [];
    walkL10n(r, r.code, found);
    expect(found.length).toBeGreaterThan(30);
    for (const f of found) {
      expect(f.v.tr.trim(), `${f.path}.tr`).not.toBe('');
      expect(f.v.en.trim(), `${f.path}.en`).not.toBe('');
    }
  });
  it.each(CATALOG.map((r) => [r.code, r] as const))('%s has every required content block', (_code, r) => {
    expect(r.name.tr && r.name.en).toBeTruthy();
    expect(r.description.tr.length).toBeGreaterThan(40);
    expect(r.cues.length).toBeGreaterThan(0);
    expect(r.equipment.length).toBeGreaterThan(0);
    expect(r.troubleshooting.length).toBeGreaterThan(1);
    expect(r.steps.some((s) => s.phase === 'shape')).toBe(true);
    expect(r.steps.some((s) => s.phase === 'bake')).toBe(true);
    expect(r.temperatures.bakeC.min).toBeLessThanOrEqual(r.temperatures.bakeC.max);
    expect(r.bakeMinutes.min).toBeLessThanOrEqual(r.bakeMinutes.max);
    expect(r.adaptation.tr.length).toBeGreaterThan(40);
    expect(r.kitchenTested).toBe(false);
    expect(r.safety.length).toBeGreaterThan(0);
  });
});

describe('[R-CAT-03] sources are valid and reviewed', () => {
  it.each(CATALOG.map((r) => [r.code, r] as const))('%s cites at least one valid https source', (_code, r) => {
    expect(r.sources.length).toBeGreaterThan(0);
    for (const s of r.sources) {
      const u = new URL(s.url);
      expect(u.protocol).toBe('https:');
      expect(s.title.trim()).not.toBe('');
      expect(s.publisher.trim()).not.toBe('');
      expect(s.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(s.supports.tr && s.supports.en).toBeTruthy();
    }
    if (r.gi) {
      expect(new URL(r.gi.url).protocol).toBe('https:');
      expect(r.gi.number).toMatch(/^\d+$/);
      expect(Number.isNaN(Date.parse(r.gi.registered))).toBe(false);
    }
  });
});

describe('[R-CAT-04] each recipe has its own flow', () => {
  it('no two recipes share an identical step flow', () => {
    const sigs = new Map<string, string>();
    for (const r of CATALOG) {
      const c = computeRecipe(r, defaultConfig(r));
      const sig = c.flow.map((s) => `${s.title.en}|${s.minutes.join('-')}|${s.text.en}`).join('\n');
      expect(sigs.has(sig), `${r.code} duplicates ${sigs.get(sig)}`).toBe(false);
      sigs.set(sig, r.code);
    }
  });
  it('each recipe has its own shaping text', () => {
    const shapes = new Map<string, string>();
    for (const r of CATALOG) {
      const text = r.steps
        .filter((s) => s.phase === 'shape')
        .map((s) => s.text.en)
        .join('|');
      expect(shapes.has(text), `${r.code} shares shaping with ${shapes.get(text)}`).toBe(false);
      shapes.set(text, r.code);
    }
  });
});

describe('[R-METHOD-01] every supported method combination computes with balanced mass', () => {
  const cases = CATALOG.flatMap((r) => combos(r).map((c) => [r.code, c.build, c.process] as const));
  it.each(cases)('%s %s %s', (code, build, process) => {
    const r = getRecipe(code);
    const cfg = configFor(r, build, process);
    const c = computeRecipe(r, cfg);
    expect(c.errors).toEqual([]);
    const d = c.dough!;
    // flour and water balance: preferment + final = overall
    const overallFlour = c.overall.filter((l) => l.role === 'flour').reduce((s, l) => s + l.grams, 0);
    const finalFlour = c.finalLines.filter((l) => l.role === 'flour').reduce((s, l) => s + l.grams, 0);
    const pf = c.preferment?.preferment;
    expect(finalFlour + (pf?.flour ?? 0)).toBeCloseTo(overallFlour, 6);
    expect(overallFlour).toBeCloseTo(d.flour, 6);
    const overallWater = c.overall.find((l) => l.id === 'water')?.grams ?? 0;
    const finalWater = c.finalLines.find((l) => l.id === 'water')?.grams ?? 0;
    expect(finalWater + (pf?.water ?? 0)).toBeCloseTo(overallWater, 6);
    expect(finalWater).toBeGreaterThanOrEqual(0);
    // total dough unchanged by the build choice
    expect(d.total).toBeCloseTo(
      c.overall.reduce((s, l) => s + l.grams, 0),
      6,
    );
    // the method changes the flow, not just a label
    if (build !== 'direct' && build !== r.methods.baseBuild) {
      expect(c.flow.some((s) => s.phase === 'preferment')).toBe(true);
    }
    if (process === 'coldFerment') expect(c.flow.some((s) => s.id === 'cold')).toBe(true);
    if (process === 'noKnead') expect(c.flow.some((s) => s.id === 'nk-rest')).toBe(true);
    for (const s of c.flow) {
      expect(s.text.tr, `${s.id}`).not.toMatch(/\{\w+\}/);
      expect(s.text.en, `${s.id}`).not.toMatch(/\{\w+\}/);
    }
    const tl = buildTimeline(c.flow, { count: cfg.scale.count, capacity: 1, preheatMinutes: 30 });
    expect(tl.total[0]).toBeGreaterThan(0);
    expect(tl.total[0]).toBeLessThanOrEqual(tl.total[1]);
  });

  it('every method is fully supported by at least one recipe', () => {
    for (const b of BUILDS)
      expect(
        CATALOG.some((r) => isBuildSupported(r, b)),
        b,
      ).toBe(true);
    for (const p of PROCESSES)
      expect(
        CATALOG.some((r) => isProcessSupported(r, p)),
        p,
      ).toBe(true);
  });

  it('every unsupported method has an explained reason', () => {
    for (const r of CATALOG) {
      for (const b of BUILDS) {
        if (!isBuildSupported(r, b)) {
          const key = r.methods.reasons[b];
          expect(key, `${r.code} ${b}`).toBeDefined();
          expect(REASONS[key!].tr.length).toBeGreaterThan(20);
        }
      }
      for (const p of PROCESSES) {
        if (!isProcessSupported(r, p)) expect(r.methods.reasons[p], `${r.code} ${p}`).toBeDefined();
      }
    }
  });

  it('choosing an unsupported method reports the reason instead of computing silently', () => {
    const r = getRecipe('P11');
    const c = computeRecipe(r, configFor(r, 'poolish', 'standard'));
    expect(c.errors).toContainEqual({ code: 'unsupportedBuild', build: 'poolish', reason: 'sameDayFlow' });
  });
});

describe('[R-CALC-04] reference recipes through the catalog', () => {
  it('P11 at 2, 4 and 6 balls', () => {
    const r = getRecipe('P11');
    const at = (count: number) => {
      const cfg = defaultConfig(r);
      cfg.scale = { mode: 'target', count, pieceWeight: 254.5 };
      return computeRecipe(r, cfg);
    };
    const c2 = at(2);
    expect(c2.dough!.total).toBeCloseTo(509, 9);
    expect(c2.dough!.perPiece).toBeCloseTo(254.5, 9);
    const c4 = at(4);
    const g = (c: typeof c4, id: string) => c.overall.find((l) => l.id === id)!.grams;
    expect([g(c4, 'flour'), g(c4, 'water'), g(c4, 'salt'), g(c4, 'yeast')].map((x) => Math.round(x * 1e6) / 1e6)).toEqual([600, 402, 12, 4]);
    expect(at(6).dough!.total).toBeCloseTo(1527, 9);
  });
  it('P11 first and remaining water follow 185/201 and 16/201', () => {
    const r = getRecipe('P11');
    const c = computeRecipe(r, defaultConfig(r));
    expect(c.flow[0]!.text.tr).toContain('185 g su');
    expect(c.flow.find((s) => s.id === 'knead')!.text.tr).toContain('16 g su');
    const cfg = defaultConfig(r);
    cfg.scale = { mode: 'target', count: 4, pieceWeight: 254.5 };
    const c4 = computeRecipe(r, cfg);
    expect(c4.flow[0]!.text.tr).toContain('370 g su');
    expect(c4.flow.find((s) => s.id === 'knead')!.text.tr).toContain('32 g su');
  });
  it('P03 and T01 two-piece references', () => {
    const p03 = computeRecipe(getRecipe('P03'), { ...defaultConfig(getRecipe('P03')), scale: { mode: 'flour', count: 2, flourGrams: 300 } });
    const g = (id: string) => Math.round(p03.overall.find((l) => l.id === id)!.grams * 1e9) / 1e9;
    expect([g('flour'), g('water'), g('salt'), g('yeast'), g('oil'), g('sugar')]).toEqual([300, 189, 6, 2, 6, 3]);
    const t01 = computeRecipe(getRecipe('T01'), { ...defaultConfig(getRecipe('T01')), scale: { mode: 'flour', count: 2, flourGrams: 300 } });
    const h = (id: string) => Math.round(t01.overall.find((l) => l.id === id)!.grams * 1e9) / 1e9;
    expect([h('flour'), h('water'), h('salt'), h('yeast')]).toEqual([300, 186, 6, 2]);
  });
  it('fillings stay out of the dough weight', () => {
    const r = getRecipe('T01');
    const c = computeRecipe(r, defaultConfig(r));
    expect(c.dough!.total).toBeCloseTo(
      c.overall.reduce((s, l) => s + l.grams, 0),
      9,
    );
    expect(c.sections.find((s) => s.id === 'filling')!.total).toBeGreaterThan(0);
  });
  it('an all-zero section is not shown', () => {
    const r = getRecipe('T01');
    const cfg = defaultConfig(r);
    for (const it of r.sections.find((s) => s.id === 'filling')!.items) cfg.sectionGrams[it.id] = 0;
    const c = computeRecipe(r, cfg);
    expect(c.sections.map((s) => s.id)).toEqual(['topping']);
  });
});

describe('[R-PLAN-01] P11 preparation time', () => {
  it('is 155–185 minutes and does not grow with the count', () => {
    const r = getRecipe('P11');
    for (const count of [2, 4, 6]) {
      const cfg = defaultConfig(r);
      cfg.scale = { mode: 'target', count, pieceWeight: 254.5 };
      const c = computeRecipe(r, cfg);
      const tl = buildTimeline(c.flow, { count, capacity: 1, preheatMinutes: 30 });
      expect(tl.prep).toEqual([155, 185]);
      expect(tl.rounds).toBe(count);
    }
  });
});

describe('[R-METHOD-02] cold fermentation never inherits the same-day yeast', () => {
  it('requires an explicit yeast value', () => {
    const r = getRecipe('P03');
    const cfg = configFor(r, 'direct', 'coldFerment');
    cfg.coldYeastPct = null;
    const c = computeRecipe(r, cfg);
    expect(c.errors).toContainEqual({ code: 'coldYeastRequired' });
    expect(c.overall.find((l) => l.id === 'yeast')?.grams ?? 0).toBe(0);
  });
  it('uses exactly the user value', () => {
    const r = getRecipe('P03');
    const cfg = configFor(r, 'direct', 'coldFerment');
    cfg.coldYeastPct = 0.2;
    const c = computeRecipe(r, cfg);
    expect(c.overall.find((l) => l.id === 'yeast')!.pct).toBeCloseTo(0.2, 9);
  });
});
