/**
 * Baker's percentage engine. Total flour is always 100 %. Every other ingredient is expressed as a
 * percentage of total flour: grams = flour × pct / 100. No intermediate rounding.
 */

export type IngredientRole = 'flour' | 'water' | 'salt' | 'yeast' | 'sugar' | 'oil' | 'fat' | 'milk' | 'other';

export interface PctIngredient {
  id: string;
  role: IngredientRole;
  /** baker's percentage relative to total flour; flour entries together must sum to 100 */
  pct: number;
}

export type ScaleInput =
  | { mode: 'target'; count: number; pieceWeight: number }
  | { mode: 'flour'; count: number; flourGrams: number };

export interface ScaledIngredient extends PctIngredient {
  grams: number;
}

export interface DoughResult {
  flour: number;
  total: number;
  perPiece: number;
  count: number;
  /** water-like liquids (water + milk) over flour, in % */
  hydration: number;
  items: ScaledIngredient[];
}

export type FormulaError =
  | { code: 'noFlour' }
  | { code: 'flourSum'; sum: number }
  | { code: 'negativePct'; id: string }
  | { code: 'invalidNumber'; field: string }
  | { code: 'count' }
  | { code: 'pieceWeight' }
  | { code: 'flourGrams' };

const FLOUR_TOLERANCE = 1e-9;

export function validateFormula(ings: PctIngredient[]): FormulaError[] {
  const errors: FormulaError[] = [];
  const flours = ings.filter((i) => i.role === 'flour');
  if (flours.length === 0) errors.push({ code: 'noFlour' });
  const flourSum = flours.reduce((s, i) => s + i.pct, 0);
  if (flours.length > 0 && Math.abs(flourSum - 100) > FLOUR_TOLERANCE * 100) errors.push({ code: 'flourSum', sum: flourSum });
  for (const i of ings) {
    if (!Number.isFinite(i.pct)) errors.push({ code: 'invalidNumber', field: i.id });
    else if (i.pct < 0) errors.push({ code: 'negativePct', id: i.id });
  }
  return errors;
}

export function validateScale(input: ScaleInput): FormulaError[] {
  const errors: FormulaError[] = [];
  if (!Number.isFinite(input.count) || !Number.isInteger(input.count) || input.count < 1) errors.push({ code: 'count' });
  if (input.mode === 'target') {
    if (!Number.isFinite(input.pieceWeight) || input.pieceWeight <= 0) errors.push({ code: 'pieceWeight' });
  } else if (!Number.isFinite(input.flourGrams) || input.flourGrams <= 0) {
    errors.push({ code: 'flourGrams' });
  }
  return errors;
}

/** Sum of all non-flour percentages. */
export function otherPctSum(ings: PctIngredient[]): number {
  return ings.filter((i) => i.role !== 'flour').reduce((s, i) => s + i.pct, 0);
}

/** Target-dough mode: flour = count × pieceWeight / (1 + Σ other % / 100). */
export function flourForTarget(count: number, pieceWeight: number, ings: PctIngredient[]): number {
  return (count * pieceWeight) / (1 + otherPctSum(ings) / 100);
}

export function hydrationOf(ings: PctIngredient[]): number {
  return ings.filter((i) => i.role === 'water' || i.role === 'milk').reduce((s, i) => s + i.pct, 0);
}

export type ComputeResult = { ok: true; value: DoughResult } | { ok: false; errors: FormulaError[] };

export function computeDough(ings: PctIngredient[], input: ScaleInput): ComputeResult {
  const errors = [...validateFormula(ings), ...validateScale(input)];
  if (errors.length) return { ok: false, errors };
  const flour = input.mode === 'target' ? flourForTarget(input.count, input.pieceWeight, ings) : input.flourGrams;
  const items = ings.map((i) => ({ ...i, grams: (flour * i.pct) / 100 }));
  const total = items.reduce((s, i) => s + i.grams, 0);
  return {
    ok: true,
    value: { flour, total, perPiece: total / input.count, count: input.count, hydration: hydrationOf(ings), items },
  };
}

/** Grams of every ingredient for a given flour weight (no validation; caller guarantees inputs). */
export function gramsFor(ings: PctIngredient[], flour: number): Record<string, number> {
  const out: Record<string, number> = {};
  for (const i of ings) out[i.id] = (out[i.id] ?? 0) + (flour * i.pct) / 100;
  return out;
}

/** Sum grams per role (several flours, for example). */
export function gramsByRole(items: ScaledIngredient[]): Partial<Record<IngredientRole, number>> {
  const out: Partial<Record<IngredientRole, number>> = {};
  for (const i of items) out[i.role] = (out[i.role] ?? 0) + i.grams;
  return out;
}

/**
 * Section (filling or topping) scaling. Section amounts are defined per piece for the recipe's default piece
 * weight. They scale linearly with the number of pieces and with the piece size ratio, and they never enter
 * the dough weight.
 */
export interface SectionItem {
  id: string;
  grams: number;
}

export function scaleSection(items: SectionItem[], count: number, sizeFactor: number): SectionItem[] {
  return items
    .filter((i) => i.grams > 0)
    .map((i) => ({ id: i.id, grams: i.grams * count * sizeFactor }));
}
