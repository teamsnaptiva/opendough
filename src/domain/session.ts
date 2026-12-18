import type { FlowStep } from './compute';
import type { L10n, RecipeConfig } from './types';

/**
 * Bake-mode session. Time is never counted in memory: a running step stores its absolute end time, so the
 * remaining time is always `endsAt - now` and survives reloads, sleeps and tab switches. The app makes no
 * promise that an alarm fires while the page is closed or suspended in the background.
 */

export interface SideTask {
  title: L10n;
  text: L10n;
  cue: L10n | null;
  minutes: readonly [number, number];
}

export interface SessionStep {
  id: string;
  /** tasks done in parallel while this step runs (e.g. cooking the filling during a rest) */
  alongside: SideTask[];
  title: L10n;
  text: L10n;
  cue: L10n | null;
  kind: 'active' | 'passive';
  minutes: readonly [number, number];
  /** minutes the timer runs for; starts at the step's planned value and can be adjusted */
  plannedMinutes: number;
  perRound: boolean;
  round: number | null;
  startedAt: number | null;
  /** absolute end time while running */
  endsAt: number | null;
  /** remaining ms while paused */
  pausedRemainingMs: number | null;
  completedAt: number | null;
}

export interface BakeSession {
  id: string;
  createdAt: number;
  recipeName: string;
  source: { kind: 'catalog'; code: string } | { kind: 'saved'; recipeId: string; versionId: string };
  config: RecipeConfig;
  steps: SessionStep[];
  current: number;
  finishedAt: number | null;
}

export type StepState = 'waiting' | 'running' | 'paused' | 'overdue' | 'done';

export function sessionFromFlow(
  id: string,
  now: number,
  recipeName: string,
  source: BakeSession['source'],
  config: RecipeConfig,
  flow: FlowStep[],
  rounds: number,
): BakeSession {
  const steps: SessionStep[] = [];
  const seq = flow.filter((s) => !s.perRound && !s.during);
  const per = flow.filter((s) => s.perRound && !s.during);
  const side = flow.filter((s) => s.during);
  const mk = (s: FlowStep, round: number | null): SessionStep => ({
    id: round === null ? s.id : `${s.id}#${round}`,
    alongside: side
      .filter((p) => p.during === s.id && (round === null || round === 1))
      .map((p) => ({ title: p.title, text: p.text, cue: p.cue, minutes: p.minutes })),
    title: s.title,
    text: s.text,
    cue: s.cue,
    kind: s.kind,
    minutes: s.minutes,
    plannedMinutes: s.planned,
    perRound: s.perRound,
    round,
    startedAt: null,
    endsAt: null,
    pausedRemainingMs: null,
    completedAt: null,
  });
  for (const s of seq) steps.push(mk(s, null));
  for (let r = 1; r <= rounds; r++) for (const s of per) steps.push(mk(s, rounds > 1 ? r : null));
  return { id, createdAt: now, recipeName, source, config, steps, current: 0, finishedAt: null };
}

function mapStep(s: BakeSession, i: number, fn: (st: SessionStep) => SessionStep): BakeSession {
  return { ...s, steps: s.steps.map((st, idx) => (idx === i ? fn(st) : st)) };
}

export function currentStep(s: BakeSession): SessionStep | null {
  return s.steps[s.current] ?? null;
}

export function stepState(st: SessionStep, now: number): StepState {
  if (st.completedAt !== null) return 'done';
  if (st.pausedRemainingMs !== null) return 'paused';
  if (st.endsAt !== null) return now >= st.endsAt ? 'overdue' : 'running';
  return 'waiting';
}

/** Remaining milliseconds (negative when the step is overdue). */
export function remainingMs(st: SessionStep, now: number): number {
  if (st.completedAt !== null) return 0;
  if (st.pausedRemainingMs !== null) return st.pausedRemainingMs;
  if (st.endsAt !== null) return st.endsAt - now;
  return st.plannedMinutes * 60_000;
}

/** Start the current step at the user's actual time; the end is computed from now, not from the plan. */
export function startStep(s: BakeSession, now: number): BakeSession {
  const st = currentStep(s);
  if (!st || st.startedAt !== null) return s;
  return mapStep(s, s.current, (x) => ({ ...x, startedAt: now, endsAt: now + x.plannedMinutes * 60_000 }));
}

export function pauseStep(s: BakeSession, now: number): BakeSession {
  const st = currentStep(s);
  if (!st || st.endsAt === null || st.pausedRemainingMs !== null) return s;
  return mapStep(s, s.current, (x) => ({ ...x, pausedRemainingMs: Math.max(0, (x.endsAt ?? now) - now), endsAt: null }));
}

export function resumeStep(s: BakeSession, now: number): BakeSession {
  const st = currentStep(s);
  if (!st || st.pausedRemainingMs === null) return s;
  return mapStep(s, s.current, (x) => ({ ...x, endsAt: now + (x.pausedRemainingMs ?? 0), pausedRemainingMs: null }));
}

/** Finish the current step (early, on time or late) and move to the next one, which waits for its own start. */
export function finishStep(s: BakeSession, now: number): BakeSession {
  const st = currentStep(s);
  if (!st) return s;
  const done = mapStep(s, s.current, (x) => ({
    ...x,
    startedAt: x.startedAt ?? now,
    completedAt: now,
    endsAt: x.endsAt,
    pausedRemainingMs: null,
  }));
  const next = s.current + 1;
  return { ...done, current: next, finishedAt: next >= s.steps.length ? now : null };
}

/** Change the timer length of the current step; a running step keeps its start and moves its end. */
export function adjustPlanned(s: BakeSession, minutes: number, now: number): BakeSession {
  const st = currentStep(s);
  if (!st || !Number.isFinite(minutes) || minutes < 0) return s;
  const m = Math.round(minutes);
  return mapStep(s, s.current, (x) => {
    if (x.endsAt !== null && x.startedAt !== null) return { ...x, plannedMinutes: m, endsAt: x.startedAt + m * 60_000 };
    if (x.pausedRemainingMs !== null) {
      const elapsed = x.plannedMinutes * 60_000 - x.pausedRemainingMs;
      return { ...x, plannedMinutes: m, pausedRemainingMs: Math.max(0, m * 60_000 - elapsed) };
    }
    void now;
    return { ...x, plannedMinutes: m };
  });
}

/**
 * Projected start times of the remaining steps, counted from the user's real progress:
 * the current step's real end (or now + its length if not started), then the planned lengths after it.
 */
export function projection(s: BakeSession, now: number): { id: string; start: number; end: number }[] {
  const out: { id: string; start: number; end: number }[] = [];
  const cur = currentStep(s);
  if (!cur) return out;
  let t: number;
  const state = stepState(cur, now);
  if (state === 'running') t = cur.endsAt ?? now;
  else if (state === 'overdue') t = now;
  else t = now + remainingMs(cur, now);
  out.push({ id: cur.id, start: cur.startedAt ?? now, end: t });
  for (let i = s.current + 1; i < s.steps.length; i++) {
    const st = s.steps[i]!;
    const end = t + st.plannedMinutes * 60_000;
    out.push({ id: st.id, start: t, end });
    t = end;
  }
  return out;
}

export function isFinished(s: BakeSession): boolean {
  return s.finishedAt !== null;
}
