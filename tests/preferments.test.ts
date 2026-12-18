import { describe, expect, it } from 'vitest';
import { computePreferment, levainHydration } from '../src/domain/preferments';

describe('[R-GATE-2] preferment mass balance gates', () => {
  it('100 % biga at 45 % leaves 0 g flour and 250 g water', () => {
    const r = computePreferment(1000, 700, 'fullBiga', { flourPct: 100, hydrationPct: 45, yeastPct: 1 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.final.flour).toBeCloseTo(0, 9);
    expect(r.value.final.water).toBeCloseTo(250, 9);
    expect(r.value.preferment!.water).toBeCloseTo(450, 9);
  });
  it('30 % poolish at 100 % leaves 700 g flour and 400 g water', () => {
    const r = computePreferment(1000, 700, 'poolish', { flourPct: 30, hydrationPct: 100, yeastPct: 0.1 });
    if (!r.ok) throw new Error(r.errors.join());
    expect(r.value.final).toEqual({ flour: 700, water: 400 });
  });
  it('200 g equal flour/water sourdough leaves 900 g flour and 600 g water', () => {
    const r = computePreferment(1000, 700, 'sourdough', { levainPct: 20, feed: { starter: 1, flour: 1, water: 1 }, starterHydrationPct: 100 });
    if (!r.ok) throw new Error(r.errors.join());
    expect(r.value.preferment!.total).toBeCloseTo(200, 9);
    expect(r.value.final.flour).toBeCloseTo(900, 9);
    expect(r.value.final.water).toBeCloseTo(600, 9);
  });
  it('partial biga subtracts only the preferment share', () => {
    const r = computePreferment(1000, 700, 'partialBiga', { flourPct: 40, hydrationPct: 50, yeastPct: 0.33 });
    if (!r.ok) throw new Error(r.errors.join());
    expect(r.value.final.flour).toBeCloseTo(600, 9);
    expect(r.value.final.water).toBeCloseTo(500, 9);
  });
  it('levain build follows the feed ratio and derives hydration', () => {
    const p = { levainPct: 20, feed: { starter: 1, flour: 2, water: 2 }, starterHydrationPct: 100 };
    expect(levainHydration(p)).toBeCloseTo(100, 9);
    const r = computePreferment(500, 360, 'sourdough', p);
    if (!r.ok) throw new Error();
    expect(r.value.preferment!.levainBuild).toEqual({ starter: 20, flour: 40, water: 40 });
    const stiff = levainHydration({ ...p, feed: { starter: 1, flour: 5, water: 3 } });
    expect(stiff).toBeCloseTo(((0.5 + 3) / (0.5 + 5)) * 100, 9);
  });
});

describe('[R-METHOD-REJECT] contradictory input is rejected', () => {
  it('negative remaining water', () => {
    const r = computePreferment(1000, 400, 'fullBiga', { flourPct: 100, hydrationPct: 45, yeastPct: 1 });
    expect(r).toEqual({ ok: false, errors: ['negativeFinalWater'] });
  });
  it('100 % biga with less than all flour', () => {
    const r = computePreferment(1000, 700, 'fullBiga', { flourPct: 60, hydrationPct: 45, yeastPct: 1 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors).toContain('fullBigaNeedsAllFlour');
  });
  it('poolish must be 100 % hydration', () => {
    const r = computePreferment(1000, 700, 'poolish', { flourPct: 30, hydrationPct: 70, yeastPct: 0.1 });
    expect(r.ok).toBe(false);
  });
  it('biga hydration outside 40–60 % is not a biga', () => {
    const r = computePreferment(1000, 700, 'partialBiga', { flourPct: 30, hydrationPct: 80, yeastPct: 1 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors).toContain('bigaHydrationRange');
  });
});
