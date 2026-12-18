import type { L10n, RecipeConfig } from './types';

/** Score categories for a bake. Every score is 1–10 or null (not rated); null never counts as 0. */
export const SCORE_KEYS = ['overall', 'flavor', 'base', 'crumb', 'elasticity', 'stretch'] as const;
export type ScoreKey = (typeof SCORE_KEYS)[number];
export type Scores = Record<ScoreKey, number | null>;

export function emptyScores(): Scores {
  return { overall: null, flavor: null, base: null, crumb: null, elasticity: null, stretch: null };
}

export interface PizzaNote {
  id: string;
  label: string;
  toppings: string;
  tasteNote: string;
  score: number | null;
}

export interface PlannedLine {
  id: string;
  name: L10n;
  grams: number;
}

export interface Bake {
  id: string;
  createdAt: number;
  updatedAt: number;
  /** ISO local date-time of the bake */
  date: string;
  recipeId: string | null;
  versionId: string | null;
  recipeName: string;
  code: RecipeConfig['code'];
  /** copy of the recipe configuration at logging time; later edits never change it */
  config: RecipeConfig;
  planned: PlannedLine[];
  /** grams actually used, by planned line id */
  actual: Record<string, number>;
  ovenId: string | null;
  ovenName: string;
  ovenTempC: number | null;
  bakeMinutes: number | null;
  totalMinutes: number | null;
  roomTempC: number | null;
  flourId: string | null;
  flourName: string;
  notes: string;
  photoIds: string[];
  scores: Scores;
  nextChange: string;
  pizzas: PizzaNote[];
  experimentId: string | null;
}

export function isValidScore(v: number | null): boolean {
  return v === null || (Number.isInteger(v) && v >= 1 && v <= 10);
}

export function validateBake(b: Bake): string[] {
  const errors: string[] = [];
  for (const k of SCORE_KEYS) if (!isValidScore(b.scores[k])) errors.push(`score:${k}`);
  for (const p of b.pizzas) if (!isValidScore(p.score)) errors.push(`pizza:${p.id}`);
  for (const [id, g] of Object.entries(b.actual)) if (!Number.isFinite(g) || g < 0) errors.push(`actual:${id}`);
  if (Number.isNaN(Date.parse(b.date))) errors.push('date');
  if (b.ovenTempC !== null && (!Number.isFinite(b.ovenTempC) || b.ovenTempC < 0 || b.ovenTempC > 600)) errors.push('ovenTempC');
  if (b.bakeMinutes !== null && (!Number.isFinite(b.bakeMinutes) || b.bakeMinutes < 0)) errors.push('bakeMinutes');
  return errors;
}

/** Difference between what was planned and what was actually used. */
export function actualDeviations(b: Bake): { id: string; name: L10n; planned: number; actual: number; delta: number }[] {
  return b.planned
    .filter((l) => b.actual[l.id] !== undefined)
    .map((l) => {
      const actual = b.actual[l.id]!;
      return { id: l.id, name: l.name, planned: l.grams, actual, delta: actual - l.grams };
    })
    .filter((d) => Math.abs(d.delta) > 1e-9);
}

export interface Experiment {
  id: string;
  createdAt: number;
  updatedAt: number;
  title: string;
  /** the one variable being changed, e.g. "hydration 65 → 70 %" */
  variable: string;
  expected: string;
  observation: string;
  bakeIds: string[];
  status: 'open' | 'closed';
}
