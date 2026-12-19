import type { FlowStep } from './compute';
import type { L10n } from './types';

/**
 * Room-temperature adjustment of fermentation times.
 *
 * Rule of thumb (stated as an assumption in the UI): fermentation speed roughly doubles for every 8–10 °C
 * warmer and halves for every 8–10 °C cooler. The app uses 9 °C. Only room-temperature bulk and proof
 * steps are adjusted; preferments (with their own temperatures), fridge stages, active work and baking are not.
 */
export const DOUBLING_C = 9;

export const TEMP_RULE_SOURCE = {
  url: 'https://getpizzaplan.com/blog/much-yeast-pizza-dough-actually-need',
  title: 'How Much Yeast Does Your Pizza Dough Actually Need',
  publisher: 'PizzaPlan',
};

export const ROOM_LIMITS = { min: 12, max: 35 } as const;

/** >1 means faster than at the reference temperature. */
export function speedFactor(roomC: number, refC: number): number {
  const c = Math.min(ROOM_LIMITS.max, Math.max(ROOM_LIMITS.min, roomC));
  return 2 ** ((c - refC) / DOUBLING_C);
}

function adjustable(s: FlowStep): boolean {
  return s.kind === 'passive' && (s.phase === 'bulk' || s.phase === 'proof') && s.id !== 'cold';
}

const round5 = (m: number) => Math.max(5, Math.round(m / 5) * 5);

/** Scales room-temperature fermentation steps for the given room temperature. */
export function adjustFlowForRoom(flow: FlowStep[], roomC: number, refC: number): FlowStep[] {
  const f = speedFactor(roomC, refC);
  if (Math.abs(f - 1) < 1e-9) return flow;
  return flow.map((s) => {
    if (!adjustable(s)) return s;
    const minutes = [round5(s.minutes[0] / f), round5(s.minutes[1] / f)] as const;
    return { ...s, minutes, planned: round5(s.planned / f) };
  });
}

export function referenceRoomC(range: { min: number; max: number }): number {
  return Math.round(((range.min + range.max) / 2) * 2) / 2;
}

/**
 * Yeast guide: published reference points relating yeast amount, time and temperature. The sources disagree
 * considerably, so the app shows them side by side with their source and never applies one on its own.
 */
export interface YeastGuideRow {
  id: string;
  context: 'room' | 'cold' | 'poolish';
  condition: L10n;
  /** yeast as % of flour (poolish rows: % of poolish flour), [min, max] */
  pct: readonly [number, number];
  yeastNote: L10n;
  source: { url: string; title: string; publisher: string };
}

const PIZZAPLAN = TEMP_RULE_SOURCE;
const WEEKEND = {
  url: 'https://www.weekendbakery.com/posts/more-artisan-bread-baking-tips-poolish-biga/',
  title: 'Artisan bread baking tips: Poolish & biga',
  publisher: 'Weekend Bakery',
};
const DISHCRAWL = {
  url: 'https://dishcrawl.com/tonda-romana-recipe/',
  title: 'Tonda Romana (aka Scrocchiarella) Pizza Dough Recipe',
  publisher: 'Dishcrawl',
};
const SCATTI = {
  url: 'https://www.scattidigusto.it/2020/05/31/lezioni-di-pizza-la-ricetta-della-teglia-ad-alta-idratazione-a-casa/',
  title: 'Lezioni di Pizza. La ricetta della teglia ad alta idratazione a casa',
  publisher: 'Scatti di Gusto',
};

const instant: L10n = { tr: 'instant kuru maya', en: 'instant dry yeast' };
const dry: L10n = { tr: 'kuru maya (kaynak türünü belirtmiyor)', en: 'dry yeast (type not stated by the source)' };

export const YEAST_GUIDE: YeastGuideRow[] = [
  {
    id: 'pp-same',
    context: 'room',
    condition: { tr: 'Aynı gün, 2–6 saat', en: 'Same day, 2–6 hours' },
    pct: [1, 1.5],
    yeastNote: { tr: 'maya (fırıncı yüzdesi)', en: 'yeast (baker’s percentage)' },
    source: PIZZAPLAN,
  },
  {
    id: 'pp-night',
    context: 'room',
    condition: { tr: 'Bir gece, 12–24 saat', en: 'Overnight, 12–24 hours' },
    pct: [0.3, 0.5],
    yeastNote: { tr: 'maya (fırıncı yüzdesi)', en: 'yeast (baker’s percentage)' },
    source: PIZZAPLAN,
  },
  {
    id: 'pp-c24',
    context: 'cold',
    condition: { tr: 'Buzdolabında 24 saat', en: '24 hours in the fridge' },
    pct: [0.15, 0.15],
    yeastNote: instant,
    source: PIZZAPLAN,
  },
  {
    id: 'pp-c48',
    context: 'cold',
    condition: { tr: 'Buzdolabında 48 saat', en: '48 hours in the fridge' },
    pct: [0.08, 0.08],
    yeastNote: instant,
    source: PIZZAPLAN,
  },
  {
    id: 'pp-c72',
    context: 'cold',
    condition: { tr: 'Buzdolabında 72 saat (4–7 °C)', en: '72 hours in the fridge (4–7 °C)' },
    pct: [0.05, 0.05],
    yeastNote: instant,
    source: PIZZAPLAN,
  },
  {
    id: 'dc-20',
    context: 'cold',
    condition: { tr: '20 saat buzdolabı + 4 saat oda', en: '20 h fridge + 4 h room' },
    pct: [0.15, 0.15],
    yeastNote: dry,
    source: DISHCRAWL,
  },
  {
    id: 'sg-teglia',
    context: 'cold',
    condition: { tr: '15–24 saat, 4–5 °C (yüksek hidrasyonlu tepsi pizzası)', en: '15–24 h at 4–5 °C (high-hydration pan pizza)' },
    pct: [0.9, 0.9],
    yeastNote: dry,
    source: SCATTI,
  },
  {
    id: 'wb-8',
    context: 'poolish',
    condition: { tr: 'Poolish, 8 saate kadar', en: 'Poolish, up to 8 hours' },
    pct: [0.23, 0.33],
    yeastNote: { tr: 'instant maya, poolish ununun %’si', en: 'instant yeast, % of poolish flour' },
    source: WEEKEND,
  },
  {
    id: 'wb-12',
    context: 'poolish',
    condition: { tr: 'Poolish, 12 saate kadar', en: 'Poolish, up to 12 hours' },
    pct: [0.1, 0.2],
    yeastNote: { tr: 'instant maya, poolish ununun %’si', en: 'instant yeast, % of poolish flour' },
    source: WEEKEND,
  },
  {
    id: 'wb-16',
    context: 'poolish',
    condition: { tr: 'Poolish, 16 saate kadar', en: 'Poolish, up to 16 hours' },
    pct: [0.03, 0.08],
    yeastNote: { tr: 'instant maya, poolish ununun %’si', en: 'instant yeast, % of poolish flour' },
    source: WEEKEND,
  },
];

export function guideFor(context: YeastGuideRow['context']): YeastGuideRow[] {
  return YEAST_GUIDE.filter((r) => r.context === context);
}

export function midpoint(r: YeastGuideRow): number {
  return (r.pct[0] + r.pct[1]) / 2;
}
