/**
 * Preferment mass balance. The preferment percentage always uses TOTAL flour as its denominator.
 * Flour and water carried by the preferment are subtracted from the final-dough amounts, so the
 * finished dough keeps exactly the formula's overall hydration.
 */

export type Build = 'direct' | 'partialBiga' | 'fullBiga' | 'poolish' | 'sourdough';

export const BUILDS: Build[] = ['direct', 'partialBiga', 'fullBiga', 'poolish', 'sourdough'];

export interface YeastedPrefermentParams {
  /** share of total flour fermented in the preferment, % */
  flourPct: number;
  /** preferment hydration, % of preferment flour */
  hydrationPct: number;
  /** instant-yeast-equivalent in the preferment, % of preferment flour */
  yeastPct: number;
}

export interface SourdoughParams {
  /** levain weight as % of total flour */
  levainPct: number;
  /** feed ratio parts: ripe starter : flour : water, e.g. 1:2:2 */
  feed: { starter: number; flour: number; water: number };
  /** hydration of the seed starter, % */
  starterHydrationPct: number;
}

export type PrefermentError =
  | 'negativeFinalWater'
  | 'negativeFinalFlour'
  | 'fullBigaNeedsAllFlour'
  | 'partialBigaRange'
  | 'bigaHydrationRange'
  | 'poolishHydration'
  | 'poolishRange'
  | 'levainRange'
  | 'feedRatio'
  | 'starterHydration'
  | 'invalidInput';

export interface PrefermentResult {
  build: Build;
  preferment: {
    flour: number;
    water: number;
    yeast: number;
    total: number;
    /** % of total flour */
    flourPct: number;
    hydrationPct: number;
    /** sourdough: how the levain is built from seed starter + feed */
    levainBuild?: { starter: number; flour: number; water: number };
  } | null;
  final: { flour: number; water: number };
}

export type PrefermentOutcome = { ok: true; value: PrefermentResult } | { ok: false; errors: PrefermentError[] };

/** Hard limits per build. Values outside them are rejected with a reason instead of silently clamped. */
export const LIMITS = {
  partialBigaFlourPct: { min: 10, max: 90 },
  bigaHydrationPct: { min: 40, max: 60 },
  poolishFlourPct: { min: 10, max: 60 },
  poolishHydrationPct: { min: 100, max: 100 },
  levainPct: { min: 5, max: 60 },
  starterHydrationPct: { min: 50, max: 200 },
} as const;

function finite(...n: number[]): boolean {
  return n.every((x) => Number.isFinite(x));
}

export function levainHydration(p: SourdoughParams): number {
  const { starter, flour, water } = p.feed;
  const h = p.starterHydrationPct / 100;
  const starterFlour = starter / (1 + h);
  const starterWater = starter - starterFlour;
  return ((starterWater + water) / (starterFlour + flour)) * 100;
}

export function computePreferment(
  totalFlour: number,
  totalWater: number,
  build: Build,
  params: YeastedPrefermentParams | SourdoughParams | null,
): PrefermentOutcome {
  if (!finite(totalFlour, totalWater) || totalFlour <= 0 || totalWater < 0) return { ok: false, errors: ['invalidInput'] };
  if (build === 'direct') {
    return { ok: true, value: { build, preferment: null, final: { flour: totalFlour, water: totalWater } } };
  }
  const errors: PrefermentError[] = [];
  if (build === 'sourdough') {
    const p = params as SourdoughParams | null;
    if (!p || !finite(p.levainPct, p.starterHydrationPct, p.feed.starter, p.feed.flour, p.feed.water)) {
      return { ok: false, errors: ['invalidInput'] };
    }
    if (p.levainPct < LIMITS.levainPct.min || p.levainPct > LIMITS.levainPct.max) errors.push('levainRange');
    if (p.feed.starter <= 0 || p.feed.flour <= 0 || p.feed.water < 0) errors.push('feedRatio');
    if (p.starterHydrationPct < LIMITS.starterHydrationPct.min || p.starterHydrationPct > LIMITS.starterHydrationPct.max) {
      errors.push('starterHydration');
    }
    if (errors.length) return { ok: false, errors };
    const levain = (totalFlour * p.levainPct) / 100;
    const hyd = levainHydration(p) / 100;
    const lFlour = levain / (1 + hyd);
    const lWater = levain - lFlour;
    const parts = p.feed.starter + p.feed.flour + p.feed.water;
    const finalFlour = totalFlour - lFlour;
    const finalWater = totalWater - lWater;
    if (finalWater < 0) errors.push('negativeFinalWater');
    if (finalFlour < 0) errors.push('negativeFinalFlour');
    if (errors.length) return { ok: false, errors };
    return {
      ok: true,
      value: {
        build,
        preferment: {
          flour: lFlour,
          water: lWater,
          yeast: 0,
          total: levain,
          flourPct: (lFlour / totalFlour) * 100,
          hydrationPct: hyd * 100,
          levainBuild: {
            starter: (levain * p.feed.starter) / parts,
            flour: (levain * p.feed.flour) / parts,
            water: (levain * p.feed.water) / parts,
          },
        },
        final: { flour: finalFlour, water: finalWater },
      },
    };
  }

  const p = params as YeastedPrefermentParams | null;
  if (!p || !finite(p.flourPct, p.hydrationPct, p.yeastPct) || p.yeastPct < 0) return { ok: false, errors: ['invalidInput'] };
  if (build === 'fullBiga' && p.flourPct !== 100) errors.push('fullBigaNeedsAllFlour');
  if (build === 'partialBiga' && (p.flourPct < LIMITS.partialBigaFlourPct.min || p.flourPct > LIMITS.partialBigaFlourPct.max)) {
    errors.push('partialBigaRange');
  }
  if ((build === 'fullBiga' || build === 'partialBiga') &&
    (p.hydrationPct < LIMITS.bigaHydrationPct.min || p.hydrationPct > LIMITS.bigaHydrationPct.max)) {
    errors.push('bigaHydrationRange');
  }
  if (build === 'poolish') {
    if (p.hydrationPct !== 100) errors.push('poolishHydration');
    if (p.flourPct < LIMITS.poolishFlourPct.min || p.flourPct > LIMITS.poolishFlourPct.max) errors.push('poolishRange');
  }
  if (errors.length) return { ok: false, errors };
  const pFlour = (totalFlour * p.flourPct) / 100;
  const pWater = (pFlour * p.hydrationPct) / 100;
  const pYeast = (pFlour * p.yeastPct) / 100;
  const finalFlour = totalFlour - pFlour;
  const finalWater = totalWater - pWater;
  if (finalWater < 0) errors.push('negativeFinalWater');
  if (finalFlour < -1e-9) errors.push('negativeFinalFlour');
  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    value: {
      build,
      preferment: {
        flour: pFlour,
        water: pWater,
        yeast: pYeast,
        total: pFlour + pWater + pYeast,
        flourPct: p.flourPct,
        hydrationPct: p.hydrationPct,
      },
      final: { flour: Math.max(0, finalFlour), water: finalWater },
    },
  };
}
