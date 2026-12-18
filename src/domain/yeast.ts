/**
 * Yeast conversion and desired dough temperature (DDT).
 *
 * Assumption (shown in the UI with its source): active dry = 0.4 × fresh, instant = 0.33 × fresh,
 * from King Arthur Baking's professional yeast reference. Other publishers state different ratios
 * (for example a 1:1 swap between instant and active dry), so the app always labels the conversion
 * as an assumption and lets the user override the result.
 */

export type YeastType = 'instant' | 'activeDry' | 'fresh';

export const YEAST_FACTORS_FROM_FRESH: Record<YeastType, number> = {
  fresh: 1,
  activeDry: 0.4,
  instant: 0.33,
};

export const YEAST_CONVERSION_SOURCE = {
  url: 'https://www.kingarthurbaking.com/pro/reference/yeast',
  title: 'Yeast | King Arthur Baking',
};

export function convertYeast(amount: number, from: YeastType, to: YeastType): number {
  if (from === to) return amount;
  const fresh = amount / YEAST_FACTORS_FROM_FRESH[from];
  return fresh * YEAST_FACTORS_FROM_FRESH[to];
}

/**
 * Water temperature for a desired dough temperature, King Arthur Baking formula in °C:
 * straight dough: water = DDT × 3 − (flour + room + friction)
 * with a preferment: water = DDT × 4 − (flour + room + preferment + friction)
 */
export interface DdtInput {
  desiredC: number;
  flourC: number;
  roomC: number;
  frictionC: number;
  prefermentC?: number | null;
}

export const DDT_SOURCE = {
  url: 'https://www.kingarthurbaking.com/pro/reference/dough-temperature',
  title: 'Dough Temperature | King Arthur Baking',
};

/** Friction factors converted from King Arthur's °F figures (hand 6–8 °F, stand mixer 22–24 °F). */
export const FRICTION_C = {
  hand: 4,
  mixer: 13,
} as const;

export function waterTemperatureC(i: DdtInput): number {
  if (i.prefermentC !== undefined && i.prefermentC !== null) {
    return i.desiredC * 4 - (i.flourC + i.roomC + i.prefermentC + i.frictionC);
  }
  return i.desiredC * 3 - (i.flourC + i.roomC + i.frictionC);
}

/** Water below 1 °C or above 50 °C is impractical or harmful to yeast; the UI shows a warning. */
export function waterTemperatureWarning(c: number): 'tooCold' | 'tooHot' | null {
  if (c < 1) return 'tooCold';
  if (c > 50) return 'tooHot';
  return null;
}
