import type { FlowStep } from './compute';

/**
 * Timeline maths. All offsets are minutes from the plan start and carry a [min, max] range built from the
 * step ranges. Rest times never scale with the number of pieces; only the per-round steps (shaping, topping,
 * baking one batch) repeat once per oven round.
 */

export type MinMax = readonly [number, number];

export interface TimelineEntry {
  step: FlowStep;
  /** 1-based oven round for per-round steps, otherwise null */
  round: number | null;
  start: MinMax;
  end: MinMax;
  parallel: boolean;
}

export interface Timeline {
  entries: TimelineEntry[];
  /** elapsed time until the dough is ready for the first round */
  prep: MinMax;
  /** hands-on minutes (parallel active steps included) */
  active: MinMax;
  /** waiting minutes on the critical path */
  passive: MinMax;
  /** elapsed minutes from start until the last round is out of the oven */
  total: MinMax;
  rounds: number;
  preheat: { start: MinMax; minutes: number; clipped: boolean } | null;
}

export interface TimelineOptions {
  count: number;
  /** pieces that fit in the oven at once (>= 1) */
  capacity: number;
  /** oven preheat duration in minutes; 0 or null when no preheat applies */
  preheatMinutes: number | null;
  /** use each step's planned minutes instead of its range */
  usePlanned?: boolean;
}

const add = (a: MinMax, b: MinMax): MinMax => [a[0] + b[0], a[1] + b[1]];

export function roundsFor(count: number, capacity: number): number {
  const cap = Math.max(1, Math.floor(capacity));
  return Math.max(1, Math.ceil(count / cap));
}

export function buildTimeline(flow: FlowStep[], opts: TimelineOptions): Timeline {
  const rounds = roundsFor(opts.count, opts.capacity);
  const dur = (s: FlowStep): MinMax => (opts.usePlanned ? [s.planned, s.planned] : [s.minutes[0], s.minutes[1]]);
  const entries: TimelineEntry[] = [];
  const startById = new Map<string, MinMax>();
  let cursor: MinMax = [0, 0];
  let active: MinMax = [0, 0];
  let passive: MinMax = [0, 0];

  const sequential = flow.filter((s) => !s.perRound);
  const perRound = flow.filter((s) => s.perRound);

  const place = (s: FlowStep, round: number | null) => {
    const d = dur(s);
    if (s.during) {
      const host = startById.get(s.during) ?? cursor;
      entries.push({ step: s, round, start: host, end: add(host, d), parallel: true });
      if (s.kind === 'active') active = add(active, d);
      return;
    }
    const start = cursor;
    cursor = add(cursor, d);
    if (round === null || round === 1) startById.set(s.id, start);
    entries.push({ step: s, round, start, end: cursor, parallel: false });
    if (s.kind === 'active') active = add(active, d);
    else passive = add(passive, d);
  };

  for (const s of sequential) place(s, null);
  const prep: MinMax = cursor;
  for (let r = 1; r <= rounds; r++) for (const s of perRound) place(s, r);

  let preheat: Timeline['preheat'] = null;
  if (opts.preheatMinutes && opts.preheatMinutes > 0) {
    const raw: MinMax = [prep[0] - opts.preheatMinutes, prep[1] - opts.preheatMinutes];
    const clipped = raw[0] < 0;
    preheat = { start: [Math.max(0, raw[0]), Math.max(0, raw[1])], minutes: opts.preheatMinutes, clipped };
  }
  return { entries, prep, active, passive, total: cursor, rounds, preheat };
}

export type BackwardStatus =
  | { kind: 'ok'; earliestStart: Date; latestStart: Date }
  /** feasible only if the steps run at the short end of their ranges */
  | { kind: 'tight'; earliestStart: Date; latestStart: Date }
  | { kind: 'impossible'; earliestServe: Date; latestServe: Date };

export function planBackward(total: MinMax, serveAt: Date, now: Date): BackwardStatus {
  const latestStart = new Date(serveAt.getTime() - total[0] * 60_000);
  const earliestStart = new Date(serveAt.getTime() - total[1] * 60_000);
  if (latestStart.getTime() < now.getTime()) {
    return {
      kind: 'impossible',
      earliestServe: new Date(now.getTime() + total[0] * 60_000),
      latestServe: new Date(now.getTime() + total[1] * 60_000),
    };
  }
  if (earliestStart.getTime() < now.getTime()) return { kind: 'tight', earliestStart, latestStart };
  return { kind: 'ok', earliestStart, latestStart };
}

export function atOffset(start: Date, minutes: number): Date {
  return new Date(start.getTime() + minutes * 60_000);
}

/** Whole calendar days between two local dates (0 = same day, 1 = next day, ...). */
export function dayDelta(from: Date, to: Date): number {
  const a = new Date(from.getFullYear(), from.getMonth(), from.getDate()).getTime();
  const b = new Date(to.getFullYear(), to.getMonth(), to.getDate()).getTime();
  return Math.round((b - a) / 86_400_000);
}
