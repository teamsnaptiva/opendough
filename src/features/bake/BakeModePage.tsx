import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useApp } from '../../app/AppContext';
import { Icon } from '../../components/Icon';
import { Button, Check, Disclosure, Empty, Notice, useFeedback } from '../../components/ui';
import { formatNumber } from '../../domain/numbers';
import {
  adjustPlanned,
  currentStep,
  finishStep,
  pauseStep,
  projection,
  remainingMs,
  resumeStep,
  startStep,
  stepState,
  type BakeSession,
} from '../../domain/session';
import { formatClock, formatCountdown, formatWhen } from '../../lib/format';
import { useLive } from '../../lib/useLive';
import { useNow } from '../../lib/useNow';
import { clearSession, getSession, saveSession } from '../../storage/repo';

function beep(): void {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    [0, 0.35, 0.7].forEach((at) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + at);
      g.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + 0.28);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + at);
      o.stop(ctx.currentTime + at + 0.3);
    });
    window.setTimeout(() => void ctx.close(), 1500);
  } catch {
    /* audio is optional */
  }
}

function useWakeLock(enabled: boolean): boolean {
  const supported = typeof navigator !== 'undefined' && 'wakeLock' in navigator;
  useEffect(() => {
    if (!enabled || !supported) return;
    let lock: WakeLockSentinel | null = null;
    let cancelled = false;
    const acquire = async () => {
      try {
        if (document.visibilityState === 'visible') lock = await navigator.wakeLock.request('screen');
        if (cancelled) void lock?.release();
      } catch {
        /* denied or unavailable */
      }
    };
    void acquire();
    const onVis = () => {
      if (document.visibilityState === 'visible') void acquire();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVis);
      void lock?.release();
    };
  }, [enabled, supported]);
  return supported;
}

export function BakeModePage() {
  const { t, lang, settings, update } = useApp();
  const { confirm, storageFailed } = useFeedback();
  const navigate = useNavigate();
  const { data: stored, loading } = useLive(getSession, [], ['session']);
  const [session, setSession] = useState<BakeSession | null>(null);
  const now = useNow(250);
  const wakeSupported = useWakeLock(settings.wakeLock && session !== null && session.finishedAt === null);
  const alerted = useRef<string | null>(null);

  useEffect(() => {
    setSession(stored ?? null);
  }, [stored]);

  const apply = useCallback(
    async (fn: (s: BakeSession, now: number) => BakeSession) => {
      if (!session) return;
      const next = fn(session, Date.now());
      setSession(next);
      try {
        await saveSession(next);
      } catch (e) {
        storageFailed(e);
      }
    },
    [session, storageFailed],
  );

  const st = session ? currentStep(session) : null;
  const state = st ? stepState(st, now) : 'waiting';

  // signal the end of a running step while the page is open
  useEffect(() => {
    if (!st || state !== 'overdue') {
      document.title = 'OpenDough';
      return;
    }
    document.title = `⏰ ${t.bake.stepDoneTitle} · OpenDough`;
    if (alerted.current !== st.id) {
      alerted.current = st.id;
      if (settings.sound) beep();
      navigator.vibrate?.([300, 150, 300]);
    }
  }, [st, state, settings.sound, t]);

  if (loading && !session) return null;
  if (!session) {
    return (
      <Empty
        icon="clock"
        action={
          <Link className="btn btn-primary" to="/recipes">
            {t.bake.pickRecipe}
          </Link>
        }
      >
        {t.bake.none}
      </Empty>
    );
  }

  const backTo = session.source.kind === 'catalog' ? `/recipes/${session.source.code}` : `/my/${session.source.recipeId}`;
  const end = async () => {
    const ok = await confirm({ message: t.bake.endConfirm, confirmLabel: t.bake.endSession, danger: true });
    if (!ok) return;
    try {
      await clearSession();
      navigate(backTo);
    } catch (e) {
      storageFailed(e);
    }
  };

  if (session.finishedAt !== null || !st) {
    return (
      <div className="bake-screen">
        <div className="bake-card" style={{ alignItems: 'center', textAlign: 'center' }}>
          <img
            src={`${import.meta.env.BASE_URL}illustrations/done.webp`}
            alt=""
            width={800}
            height={600}
            style={{ width: 'min(100%, 360px)', borderRadius: 18 }}
          />
          <h1>{t.bake.allDone}</h1>
          <p className="muted">{session.recipeName}</p>
          <Link className="btn btn-primary btn-lg" to="/bakes/new?session=1">
            <Icon name="journal" /> {t.bake.logIt}
          </Link>
          <Button variant="ghost" onClick={() => void end()}>
            {t.bake.endSession}
          </Button>
        </div>
      </div>
    );
  }

  const ms = remainingMs(st, now);
  const total = st.plannedMinutes * 60_000;
  const pct = state === 'waiting' ? 0 : Math.min(100, Math.max(0, ((total - Math.max(0, ms)) / Math.max(1, total)) * 100));
  const proj = projection(session, now);
  const next = session.steps[session.current + 1];
  const nextProj = proj[1];
  const finishAt = proj.at(-1)?.end;
  const mins = (m: number) => formatNumber(m, lang);

  return (
    <div className="bake-screen">
      <div className="row-between no-print">
        <Link to={backTo} className="btn btn-ghost btn-sm">
          <Icon name="left" size={16} /> {t.bake.exit}
        </Link>
        <span className="small muted">{session.recipeName}</span>
      </div>
      <section className="bake-card" aria-labelledby="bake-step-title">
        <div className="row-between">
          <span className="chip accent">{t.bake.step(session.current + 1, session.steps.length)}</span>
          <span className="small muted num">
            {t.bake.planned(mins(st.plannedMinutes))}
            {st.minutes[0] !== st.minutes[1] ? ` · ${t.bake.range(mins(st.minutes[0]), mins(st.minutes[1]))}` : ''}
          </span>
        </div>
        <h1 id="bake-step-title" className="bake-step-title">
          {st.title[lang]}
          {st.round !== null && <span className="muted"> · {st.round}</span>}
        </h1>
        <p className="bake-step-text">{st.text[lang]}</p>
        {st.cue && (
          <p className="step-cue" style={{ fontSize: '1rem' }}>
            <Icon name="info" size={18} />
            <span>{st.cue[lang]}</span>
          </p>
        )}
        {st.alongside.length > 0 && (
          <Notice icon="clock">
            <strong>{t.recipe.alongside}: </strong>
            {st.alongside.map((a) => (
              <span key={a.title.en} style={{ display: 'block' }}>
                <strong>{a.title[lang]}</strong>: {a.text[lang]}
              </span>
            ))}
          </Notice>
        )}
        <div>
          <p className="small muted" aria-live="polite">
            {state === 'waiting' ? t.bake.notStarted : state === 'paused' ? t.bake.paused : state === 'overdue' ? t.bake.overdue : t.bake.remaining}
          </p>
          <p
            className={`countdown${state === 'overdue' ? ' overdue' : ''}${state === 'paused' ? ' paused' : ''}`}
            role="timer"
            aria-label={`${t.bake.remaining}: ${formatCountdown(ms)}`}
          >
            {state === 'overdue' ? '+' : ''}
            {formatCountdown(ms)}
          </p>
          {state === 'overdue' && (
            <p className="small strong" style={{ color: 'var(--danger)' }}>
              {t.bake.overdueBy(formatCountdown(ms))}
            </p>
          )}
        </div>
        <div className="progress" aria-hidden="true">
          <div style={{ width: `${pct}%` }} />
        </div>
        <div className="bake-controls">
          {state === 'waiting' && (
            <Button variant="primary" icon="play" className="wide" onClick={() => void apply(startStep)}>
              {t.bake.start}
            </Button>
          )}
          {state === 'running' && (
            <Button icon="pause" onClick={() => void apply(pauseStep)}>
              {t.bake.pause}
            </Button>
          )}
          {state === 'paused' && (
            <Button variant="primary" icon="play" onClick={() => void apply(resumeStep)}>
              {t.bake.resume}
            </Button>
          )}
          {state !== 'waiting' && (
            <Button
              variant={state === 'overdue' ? 'primary' : 'secondary'}
              icon="check"
              className={state === 'overdue' ? 'wide' : undefined}
              onClick={() => void apply(finishStep)}
            >
              {state === 'running' ? t.bake.finishEarly : t.bake.finish}
            </Button>
          )}
          {state === 'waiting' && (
            <Button variant="ghost" className="wide" icon="check" onClick={() => void apply(finishStep)}>
              {t.bake.finish}
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            icon="minus"
            disabled={st.plannedMinutes < 5}
            onClick={() => void apply((s, n) => adjustPlanned(s, st.plannedMinutes - 5, n))}
          >
            {t.bake.minus5}
          </Button>
          <Button size="sm" variant="ghost" icon="plus" onClick={() => void apply((s, n) => adjustPlanned(s, st.plannedMinutes + 5, n))}>
            {t.bake.plus5}
          </Button>
        </div>
      </section>

      {next && nextProj && (
        <section className="card stack-sm" aria-labelledby="next-h">
          <h2 id="next-h" className="small muted">
            {t.bake.next}
          </h2>
          <p className="strong" style={{ fontSize: '1.15rem' }}>
            {next.title[lang]}
          </p>
          <p className="small">{t.bake.after(formatWhen(nextProj.start, lang, now))}</p>
          {finishAt && <p className="small muted">{t.bake.projectedEnd(formatWhen(finishAt, lang, now))}</p>}
        </section>
      )}

      <Disclosure title={t.bake.allSteps}>
        <ol className="clean" aria-label={t.bake.stepsList}>
          {session.steps.map((s, i) => {
            const p = proj.find((x) => x.id === s.id);
            const status = i < session.current ? t.bake.done : i === session.current ? t.bake.current : t.bake.upcoming;
            return (
              <li key={s.id} className="row-between" style={{ padding: '6px 0', borderBottom: '1px dashed var(--border)' }}>
                <span style={{ minWidth: 0 }}>
                  <span className="num muted">{i + 1}. </span>
                  <span className={i === session.current ? 'strong' : undefined}>{s.title[lang]}</span>
                  {s.round !== null && <span className="muted"> · {s.round}</span>}
                </span>
                <span className="small muted num">
                  {status}
                  {i >= session.current && p ? ` · ${formatClock(p.start, lang)}` : ''}
                </span>
              </li>
            );
          })}
        </ol>
      </Disclosure>

      <section className="card stack-sm">
        <Check
          label={t.bake.keepAwake}
          checked={settings.wakeLock}
          onChange={(v) => void update({ wakeLock: v })}
          hint={wakeSupported ? undefined : t.bake.keepAwakeUnsupported}
        />
        <Check label={t.bake.sound} checked={settings.sound} onChange={(v) => void update({ sound: v })} />
        <Notice>{t.bake.alarmNote}</Notice>
        <div>
          <Button variant="ghost" icon="x" onClick={() => void end()}>
            {t.bake.endSession}
          </Button>
        </div>
      </section>
    </div>
  );
}
