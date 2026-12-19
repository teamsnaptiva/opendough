import { describe, expect, it } from 'vitest';
import { computeDough, flourForTarget, type PctIngredient } from '../src/domain/formula';

const P11: PctIngredient[] = [
  { id: 'flour', role: 'flour', pct: 100 },
  { id: 'water', role: 'water', pct: 67 },
  { id: 'salt', role: 'salt', pct: 2 },
  { id: 'yeast', role: 'yeast', pct: 2 / 3 },
];

function grams(r: ReturnType<typeof computeDough>, id: string): number {
  if (!r.ok) throw new Error('not ok');
  return r.value.items.find((i) => i.id === id)!.grams;
}

describe('[R-CALC-01] P11 reference scaling', () => {
  it('2 balls: 67 % water, 2 % salt, 509 g total, 254.5 g per ball', () => {
    const r = computeDough(P11, { mode: 'target', count: 2, pieceWeight: 254.5 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.flour).toBeCloseTo(300, 9);
    expect(r.value.total).toBeCloseTo(509, 9);
    expect(r.value.perPiece).toBeCloseTo(254.5, 9);
    expect(r.value.hydration).toBe(67);
    expect(grams(r, 'water')).toBeCloseTo(201, 9);
    expect(grams(r, 'salt')).toBeCloseTo(6, 9);
    expect(grams(r, 'yeast')).toBeCloseTo(2, 9);
  });
  it('4 balls: 600 g flour, 402 g water, 12 g salt, 4 g yeast', () => {
    const r = computeDough(P11, { mode: 'target', count: 4, pieceWeight: 254.5 });
    expect(grams(r, 'flour')).toBeCloseTo(600, 9);
    expect(grams(r, 'water')).toBeCloseTo(402, 9);
    expect(grams(r, 'salt')).toBeCloseTo(12, 9);
    expect(grams(r, 'yeast')).toBeCloseTo(4, 9);
  });
  it('6 balls: 1527 g total', () => {
    const r = computeDough(P11, { mode: 'target', count: 6, pieceWeight: 254.5 });
    if (!r.ok) throw new Error();
    expect(r.value.total).toBeCloseTo(1527, 9);
  });
  it('flour mode gives identical grams', () => {
    const r = computeDough(P11, { mode: 'flour', count: 2, flourGrams: 300 });
    if (!r.ok) throw new Error();
    expect(r.value.total).toBeCloseTo(509, 9);
    expect(r.value.perPiece).toBeCloseTo(254.5, 9);
  });
  it('target formula: flour = n × ball / (1 + Σ/100)', () => {
    expect(flourForTarget(2, 254.5, P11)).toBeCloseTo(509 / (1 + (67 + 2 + 2 / 3) / 100), 12);
  });
});

describe('[R-CALC-02] reference recipes P03 and T01', () => {
  it('P03 New York 2 balls: 300/189/6/2/6/3', () => {
    const ny: PctIngredient[] = [
      { id: 'flour', role: 'flour', pct: 100 },
      { id: 'water', role: 'water', pct: 63 },
      { id: 'salt', role: 'salt', pct: 2 },
      { id: 'yeast', role: 'yeast', pct: 2 / 3 },
      { id: 'oil', role: 'oil', pct: 2 },
      { id: 'sugar', role: 'sugar', pct: 1 },
    ];
    const r = computeDough(ny, { mode: 'flour', count: 2, flourGrams: 300 });
    expect([grams(r, 'water'), grams(r, 'salt'), grams(r, 'yeast'), grams(r, 'oil'), grams(r, 'sugar')].map((g) => Math.round(g * 1e9) / 1e9)).toEqual([
      189, 6, 2, 6, 3,
    ]);
  });
  it('T01 2 pieces: 300/186/6/2', () => {
    const t: PctIngredient[] = [
      { id: 'flour', role: 'flour', pct: 100 },
      { id: 'water', role: 'water', pct: 62 },
      { id: 'salt', role: 'salt', pct: 2 },
      { id: 'yeast', role: 'yeast', pct: 2 / 3 },
    ];
    const r = computeDough(t, { mode: 'flour', count: 2, flourGrams: 300 });
    expect(grams(r, 'water')).toBeCloseTo(186, 9);
  });
});

describe('[R-CALC-03] invalid inputs are blocked', () => {
  it.each([
    [{ mode: 'target', count: 0, pieceWeight: 250 }, 'count'],
    [{ mode: 'target', count: -1, pieceWeight: 250 }, 'count'],
    [{ mode: 'target', count: 1.5, pieceWeight: 250 }, 'count'],
    [{ mode: 'target', count: 2, pieceWeight: 0 }, 'pieceWeight'],
    [{ mode: 'target', count: 2, pieceWeight: Number.NaN }, 'pieceWeight'],
    [{ mode: 'flour', count: 2, flourGrams: 0 }, 'flourGrams'],
  ] as const)('%o → %s', (input, code) => {
    const r = computeDough(P11, input);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.map((e) => e.code)).toContain(code);
  });
  it('rejects flour that does not sum to 100 and negative percentages', () => {
    const r = computeDough(
      [
        { id: 'f', role: 'flour', pct: 90 },
        { id: 'w', role: 'water', pct: -1 },
      ],
      { mode: 'flour', count: 1, flourGrams: 100 },
    );
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.map((e) => e.code).sort()).toEqual(['flourSum', 'negativePct']);
  });
});
