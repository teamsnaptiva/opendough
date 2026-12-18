import { SCORE_KEYS, type Bake, type ScoreKey } from './bakes';

/**
 * Descriptive statistics over the user's own bakes. Empty scores are excluded (never treated as 0) and
 * every figure carries its sample size. The UI states that these are associations, not causes.
 */

export interface MeanResult {
  mean: number | null;
  n: number;
}

export function mean(values: (number | null | undefined)[]): MeanResult {
  const v = values.filter((x): x is number => typeof x === 'number' && Number.isFinite(x));
  if (v.length === 0) return { mean: null, n: 0 };
  return { mean: v.reduce((a, b) => a + b, 0) / v.length, n: v.length };
}

export interface BakeFilter {
  from: string | null;
  to: string | null;
  codes: string[];
}

export function filterBakes(bakes: Bake[], f: BakeFilter): Bake[] {
  const from = f.from ? Date.parse(f.from) : null;
  const to = f.to ? Date.parse(f.to) + 86_399_999 : null;
  return bakes.filter((b) => {
    const t = Date.parse(b.date);
    if (from !== null && t < from) return false;
    if (to !== null && t > to) return false;
    if (f.codes.length > 0 && !f.codes.includes(b.code)) return false;
    return true;
  });
}

export interface SeriesPoint {
  bakeId: string;
  date: string;
  value: number;
  code: string;
}

/** One point per bake that HAS a score for the key; unrated bakes are left out. */
export function scoreSeries(bakes: Bake[], key: ScoreKey): SeriesPoint[] {
  return bakes
    .filter((b) => b.scores[key] !== null)
    .map((b) => ({ bakeId: b.id, date: b.date, value: b.scores[key] as number, code: b.code }))
    .sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
}

export interface StyleSummary {
  code: string;
  bakes: number;
  scores: Record<ScoreKey, MeanResult>;
}

export function summaryByStyle(bakes: Bake[]): StyleSummary[] {
  const groups = new Map<string, Bake[]>();
  for (const b of bakes) groups.set(b.code, [...(groups.get(b.code) ?? []), b]);
  return [...groups.entries()]
    .map(([code, list]) => {
      const scores = {} as Record<ScoreKey, MeanResult>;
      for (const k of SCORE_KEYS) scores[k] = mean(list.map((b) => b.scores[k]));
      return { code, bakes: list.length, scores };
    })
    .sort((a, b) => a.code.localeCompare(b.code));
}

export function hydrationOfBake(b: Bake): number | null {
  const v = b.config.pcts.water;
  return typeof v === 'number' ? v : null;
}

/** Pairs (x = hydration, y = score) for a scatter; only bakes with both values. */
export function hydrationVsScore(bakes: Bake[], key: ScoreKey): { x: number; y: number; bakeId: string }[] {
  const out: { x: number; y: number; bakeId: string }[] = [];
  for (const b of bakes) {
    const x = hydrationOfBake(b);
    const y = b.scores[key];
    if (x !== null && y !== null) out.push({ x, y, bakeId: b.id });
  }
  return out;
}
