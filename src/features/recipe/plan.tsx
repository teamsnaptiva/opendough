import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useApp } from '../../app/AppContext';
import { Icon } from '../../components/Icon';
import { Button, Notice, NumberField, Segmented, SelectField, TableWrap, TextField } from '../../components/ui';
import type { RecipeComputation } from '../../domain/compute';
import { computeCost, type CostLine, type Flour, type PriceEntry } from '../../domain/costing';
import { formatGrams, formatNumber, RULES } from '../../domain/numbers';
import { checkFit, suggestCount, type OvenProfile } from '../../domain/ovens';
import { atOffset, buildTimeline, planBackward, type MinMax } from '../../domain/schedule';
import type { CatalogRecipe, RecipeConfig } from '../../domain/types';
import { FRICTION_C, waterTemperatureC, waterTemperatureWarning } from '../../domain/yeast';
import { formatClock, formatDurationRange, formatMoney, formatWhen, fromLocalInput, toLocalInput } from '../../lib/format';
import { useLive } from '../../lib/useLive';
import { useNow } from '../../lib/useNow';
import { listAll } from '../../storage/repo';

interface PlanProps {
  recipe: CatalogRecipe;
  cfg: RecipeConfig;
  setCfg: (fn: (c: RecipeConfig) => RecipeConfig) => void;
  comp: RecipeComputation;
  ovenId: string | null;
  setOvenId: (id: string | null) => void;
}

function range(a: MinMax, lang: 'tr' | 'en'): string {
  return a[0] === a[1] ? formatNumber(a[0], lang) : `${formatNumber(a[0], lang)}–${formatNumber(a[1], lang)}`;
}

function defaultServe(now: number, totalMax: number): number {
  const d = new Date(now);
  d.setHours(20, 0, 0, 0);
  let t = d.getTime();
  if (t - totalMax * 60_000 < now) t += 86_400_000;
  return t;
}

export function useOvens() {
  return useLive(() => listAll('ovens'), [], ['ovens']);
}

export function PlanCard({ recipe, cfg, comp, ovenId, setOvenId }: PlanProps) {
  const { t, lang } = useApp();
  const now = useNow(30_000);
  const { data: ovens } = useOvens();
  const oven = ovens?.find((o) => o.id === ovenId) ?? null;
  const [mode, setMode] = useState<'now' | 'serve'>('now');
  const tl = useMemo(
    () => buildTimeline(comp.flow, { count: cfg.scale.count, capacity: oven?.capacity ?? 1, preheatMinutes: oven?.preheatMinutes ?? null }),
    [comp.flow, cfg.scale.count, oven],
  );
  const [serveAt, setServeAt] = useState<number>(() => defaultServe(Date.now(), tl.total[1]));
  const status = mode === 'serve' ? planBackward(tl.total, new Date(serveAt), new Date(now)) : null;
  const start =
    status === null || status.kind !== 'ok' ? now : status.earliestStart.getTime();
  const when = (m: MinMax) => {
    const a = atOffset(new Date(start), m[0]).getTime();
    const b = atOffset(new Date(start), m[1]).getTime();
    return a === b ? formatWhen(a, lang, now) : `${formatWhen(a, lang, now)} – ${formatClock(b, lang)}`;
  };
  const roomRange = `${formatNumber(recipe.temperatures.roomC.min, lang)}–${formatNumber(recipe.temperatures.roomC.max, lang)}`;
  return (
    <section className="card stack" aria-labelledby="plan-h">
      <div className="card-title">
        <h2 id="plan-h">
          <Icon name="clock" /> {t.recipe.plan}
        </h2>
      </div>
      <Segmented
        legend={t.recipe.plan}
        hideLegend
        block
        value={mode}
        onChange={setMode}
        options={[
          { value: 'now', label: t.recipe.planStartNow },
          { value: 'serve', label: t.recipe.planServeAt },
        ]}
      />
      <div className="grid-2">
        {mode === 'serve' && (
          <TextField
            label={t.recipe.serveAt}
            type="datetime-local"
            value={toLocalInput(serveAt)}
            onChange={(v) => {
              const x = fromLocalInput(v);
              if (x !== null) setServeAt(x);
            }}
          />
        )}
        <OvenSelect ovens={ovens ?? []} ovenId={ovenId} setOvenId={setOvenId} />
      </div>
      {status?.kind === 'ok' && <Notice kind="ok">{t.recipe.startWindow(formatWhen(status.earliestStart, lang, now), formatWhen(status.latestStart, lang, now))}</Notice>}
      {status?.kind === 'tight' && <Notice kind="warn">{t.recipe.tight}</Notice>}
      {status?.kind === 'impossible' && (
        <Notice kind="danger">
          {serveAt < now ? `${t.recipe.pastServe} ` : ''}
          {t.recipe.impossible(formatWhen(status.earliestServe, lang, now), formatWhen(status.latestServe, lang, now))}
        </Notice>
      )}
      <div className="stat-row">
        <div className="stat">
          <div className="label">{t.recipe.prepTime}</div>
          <div className="value small">{formatDurationRange(tl.prep[0], tl.prep[1], lang)}</div>
        </div>
        <div className="stat">
          <div className="label">{t.recipe.activeTime}</div>
          <div className="value small">{formatDurationRange(tl.active[0], tl.active[1], lang)}</div>
        </div>
        <div className="stat">
          <div className="label">{t.recipe.waitTime}</div>
          <div className="value small">{formatDurationRange(tl.passive[0], tl.passive[1], lang)}</div>
        </div>
        <div className="stat">
          <div className="label">{t.recipe.totalTime}</div>
          <div className="value small">{formatDurationRange(tl.total[0], tl.total[1], lang)}</div>
        </div>
      </div>
      <p className="small muted">
        {t.recipe.rounds(tl.rounds)} · {t.recipe.capacity(oven?.capacity ?? 1)}
      </p>
      {tl.preheat && (
        <Notice icon="flame">{tl.preheat.clipped ? t.recipe.preheatClipped : t.recipe.preheatAt(when(tl.preheat.start))}</Notice>
      )}
      <div className="stack-sm">
        <h3>{t.recipe.timeline}</h3>
        <ol className="timeline">
          {tl.entries.map((e, i) => (
            <li key={`${e.step.id}-${e.round ?? 0}-${i}`} className={e.step.kind}>
              <span className="when">
                {when(e.start)}
              </span>
              <span className="what">
                <strong>{e.step.title[lang]}</strong>
                {e.round !== null && tl.rounds > 1 ? ` · ${t.recipe.roundLabel(e.round)}` : ''}
                {e.parallel ? ` · ${t.recipe.parallel}` : ''}
                <span className="muted small"> · {range(e.step.minutes, lang)} {t.common.minutes}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className="stack-sm">
        <h3>{t.recipe.assumptions}</h3>
        <ul className="bullets small">
          <li>{t.recipe.assumeRoom(roomRange)}</li>
          <li>{t.recipe.assumeDough(`${formatNumber(recipe.temperatures.doughC.min, lang)}–${formatNumber(recipe.temperatures.doughC.max, lang)}`)}</li>
          <li>{t.recipe.assumeBake(`${formatNumber(recipe.temperatures.bakeC.min, lang)}–${formatNumber(recipe.temperatures.bakeC.max, lang)}`)}</li>
          {cfg.process === 'coldFerment' && recipe.methods.cold && (
            <li>{t.recipe.assumeFridge(`${formatNumber(recipe.methods.cold.fridgeC[0], lang)}–${formatNumber(recipe.methods.cold.fridgeC[1], lang)}`)}</li>
          )}
        </ul>
      </div>
    </section>
  );
}

function OvenSelect({ ovens, ovenId, setOvenId }: { ovens: OvenProfile[]; ovenId: string | null; setOvenId: (id: string | null) => void }) {
  const { t } = useApp();
  if (ovens.length === 0) {
    return (
      <div className="field">
        <span className="field-label">{t.recipe.oven}</span>
        <p className="small muted">{t.recipe.noOvenHelp}</p>
        <div>
          <Link className="btn btn-secondary btn-sm" to="/ovens">
            <Icon name="plus" size={16} /> {t.recipe.addOven}
          </Link>
        </div>
      </div>
    );
  }
  return (
    <SelectField
      label={t.recipe.oven}
      value={ovenId ?? ''}
      onChange={(v) => setOvenId(v || null)}
      options={[{ value: '', label: t.recipe.noOven }, ...ovens.map((o) => ({ value: o.id, label: o.name }))]}
    />
  );
}

export function FitCard({ recipe, cfg, setCfg, comp, ovenId, setOvenId }: PlanProps) {
  const { t, lang } = useApp();
  const { data: ovens } = useOvens();
  const oven = ovens?.find((o) => o.id === ovenId) ?? null;
  const d = comp.dough;
  const sliceText =
    recipe.slices && d && (recipe.shape.kind === 'round')
      ? (() => {
          const dia = recipe.shape.diameterCm * Math.sqrt(d.perPiece / recipe.defaultPieceWeight);
          return t.recipe.slices(recipe.slices, formatNumber((Math.PI * dia) / recipe.slices, lang, 1));
        })()
      : null;
  if (!d) return null;
  const fit = oven ? checkFit(oven, recipe, d.perPiece, d.count, cfg.pan) : null;
  const size = (l: number, w: number, round: boolean) =>
    round ? `Ø ${formatNumber(l, lang, 0)} cm` : `${formatNumber(l, lang, 0)} × ${formatNumber(w, lang, 0)} cm`;
  return (
    <section className="card stack" aria-labelledby="fit-h">
      <div className="card-title">
        <h2 id="fit-h">
          <Icon name="oven" /> {t.recipe.fit}
        </h2>
      </div>
      {sliceText && <p className="small">{sliceText}</p>}
      <OvenSelect ovens={ovens ?? []} ovenId={ovenId} setOvenId={setOvenId} />
      {fit && (
        <div className="stack-sm" aria-live="polite">
          {fit.fits ? (
            <Notice kind="ok">{t.recipe.fitOk(size(fit.footprint.lengthCm, fit.footprint.widthCm, fit.footprint.round))}</Notice>
          ) : (
            <Notice kind="warn">
              <p>
                {t.recipe.fitNo(
                  size(fit.footprint.lengthCm, fit.footprint.widthCm, fit.footprint.round),
                  size(fit.usable.lengthCm, fit.usable.widthCm, fit.usable.round),
                )}
              </p>
              {fit.maxPieceWeight !== null && fit.maxPieceWeight > 0 ? (
                <>
                  <p>{t.recipe.fitSuggest(formatGrams(Math.floor(fit.maxPieceWeight), lang), suggestCount(d.total, fit.maxPieceWeight))}</p>
                  <div className="row" style={{ marginTop: 8 }}>
                    <Button
                      size="sm"
                      onClick={() => setCfg((c) => ({ ...c, scale: { mode: 'target', count: c.scale.count, pieceWeight: Math.floor(fit.maxPieceWeight!) } }))}
                    >
                      {t.recipe.applySuggestion}: {formatGrams(Math.floor(fit.maxPieceWeight), lang)}
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        const n = suggestCount(d.total, fit.maxPieceWeight!);
                        setCfg((c) => ({ ...c, scale: { mode: 'target', count: n, pieceWeight: d.total / n } }));
                      }}
                    >
                      {t.recipe.applySuggestion}: {t.common.pieces(suggestCount(d.total, fit.maxPieceWeight))}
                    </Button>
                  </div>
                </>
              ) : (
                <p>{t.recipe.fitPan}</p>
              )}
            </Notice>
          )}
          {fit.tempBelowRecipe && (
            <Notice kind="warn">{t.recipe.fitTemp(formatNumber(oven!.maxTempC, lang), `${formatNumber(recipe.temperatures.bakeC.min, lang)}–${formatNumber(recipe.temperatures.bakeC.max, lang)}`)}</Notice>
          )}
          {fit.ovenTypeMismatch && <Notice kind="warn">{t.recipe.fitType}</Notice>}
        </div>
      )}
    </section>
  );
}

export function DdtCard({ recipe, cfg }: { recipe: CatalogRecipe; cfg: RecipeConfig }) {
  const { t, lang } = useApp();
  const mid = (r: { min: number; max: number }) => Math.round(((r.min + r.max) / 2) * 2) / 2;
  const [target, setTarget] = useState(mid(recipe.temperatures.doughC));
  const [flour, setFlour] = useState(20);
  const [room, setRoom] = useState(mid(recipe.temperatures.roomC));
  const [friction, setFriction] = useState<'hand' | 'mixer'>('hand');
  const [pfTemp, setPfTemp] = useState(18);
  const hasPf = cfg.build !== 'direct';
  const water = waterTemperatureC({
    desiredC: target,
    flourC: flour,
    roomC: room,
    frictionC: FRICTION_C[friction],
    prefermentC: hasPf ? pfTemp : null,
  });
  const warn = waterTemperatureWarning(water);
  return (
    <section className="card stack" aria-labelledby="ddt-h">
      <div className="card-title">
        <h2 id="ddt-h">
          <Icon name="thermo" /> {t.recipe.ddt}
        </h2>
      </div>
      <p className="tiny muted">{t.recipe.ddtHelp}</p>
      <div className="grid-3">
        <NumberField label={t.recipe.ddtTarget} value={target} rule={RULES.temperatureC} onCommit={setTarget} />
        <NumberField label={t.recipe.ddtFlour} value={flour} rule={RULES.temperatureC} onCommit={setFlour} />
        <NumberField label={t.recipe.ddtRoom} value={room} rule={RULES.temperatureC} onCommit={setRoom} />
        {hasPf && <NumberField label={t.recipe.ddtPreferment} value={pfTemp} rule={RULES.temperatureC} onCommit={setPfTemp} />}
      </div>
      <Segmented
        legend={t.recipe.ddtFriction}
        value={friction}
        onChange={setFriction}
        options={[
          { value: 'hand', label: t.recipe.ddtHand },
          { value: 'mixer', label: t.recipe.ddtMixer },
        ]}
      />
      <p className="strong" aria-live="polite" style={{ fontSize: '1.2rem' }}>
        {t.recipe.ddtResult(formatNumber(water, lang, 1))}
      </p>
      {warn && <Notice kind="warn">{warn === 'tooCold' ? t.recipe.ddtTooCold : t.recipe.ddtTooHot}</Notice>}
    </section>
  );
}

function normalizeKey(s: string): string {
  return s.trim().toLocaleLowerCase('tr-TR');
}

export function costLinesFor(comp: RecipeComputation, cfg: RecipeConfig, prices: PriceEntry[]): CostLine[] {
  const keys = new Set(prices.map((p) => p.key));
  const lines: CostLine[] = [];
  for (const l of comp.overall) {
    let key: string;
    if (l.role === 'flour') key = 'flour';
    else if (l.id === 'water') key = 'water';
    else if (l.id === 'salt') key = 'salt';
    else if (l.role === 'yeast') key = `yeast:${cfg.yeastType}`;
    else if (l.role === 'sugar' && l.id === 'sugar') key = 'sugar';
    else if (l.role === 'oil') key = 'oil';
    else if (l.id === 'butter') key = 'butter';
    else {
      const cands = [`name:${normalizeKey(l.name.tr)}`, `name:${normalizeKey(l.name.en)}`];
      key = cands.find((k) => keys.has(k)) ?? cands[0]!;
    }
    lines.push({ key, label: l.name.tr === l.name.en ? l.name.tr : `${l.name.tr} / ${l.name.en}`, grams: l.grams, section: 'dough' });
  }
  for (const s of comp.sections) {
    for (const l of s.lines) {
      const cands = [`name:${normalizeKey(l.name.tr)}`, `name:${normalizeKey(l.name.en)}`];
      const key = cands.find((k) => keys.has(k)) ?? cands[0]!;
      lines.push({ key, label: l.name.tr === l.name.en ? l.name.tr : `${l.name.tr} / ${l.name.en}`, grams: l.grams, section: s.id });
    }
  }
  return lines;
}

export function CostCard({ cfg, comp }: { cfg: RecipeConfig; comp: RecipeComputation }) {
  const { t, lang, settings } = useApp();
  const { data: flours } = useLive(() => listAll('flours'), [], ['flours']);
  const { data: prices } = useLive(() => listAll('prices'), [], ['prices']);
  const [flourId, setFlourId] = useState<string | null>(settings.defaultFlourId);
  const flour: Flour | null = flours?.find((f) => f.id === flourId) ?? null;
  if (!comp.dough) return null;
  const lines = costLinesFor(comp, cfg, prices ?? []);
  const res = computeCost(lines, prices ?? [], flour, comp.dough.count);
  const nothing = (prices?.length ?? 0) === 0 && (flours?.length ?? 0) === 0;
  const labelFor = (l: CostLine) => {
    const raw = l.label.split(' / ');
    return lang === 'tr' ? raw[0]! : raw[raw.length - 1]!;
  };
  return (
    <section className="card stack" aria-labelledby="cost-h">
      <div className="card-title">
        <h2 id="cost-h">{t.recipe.cost}</h2>
        <Link to="/pantry" className="btn btn-ghost btn-sm">
          {t.recipe.goPantry}
        </Link>
      </div>
      {nothing ? (
        <p className="small muted">{t.recipe.costNone}</p>
      ) : (
        <>
          <SelectField
            label={t.recipe.costFlour}
            value={flourId ?? ''}
            onChange={(v) => setFlourId(v || null)}
            options={[{ value: '', label: t.recipe.costChooseFlour }, ...(flours ?? []).map((f) => ({ value: f.id, label: `${f.brand} ${f.name}`.trim() }))]}
          />
          {res.totals.length > 0 && (
            <TableWrap>
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">{t.pantry.currency}</th>
                    <th scope="col" className="r">
                      {t.recipe.costDough}
                    </th>
                    <th scope="col" className="r">
                      {t.recipe.costFilling}
                    </th>
                    <th scope="col" className="r">
                      {t.recipe.costTotal}
                    </th>
                    <th scope="col" className="r">
                      {t.recipe.costPortion}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {res.totals.map((c) => (
                    <tr key={c.currency}>
                      <th scope="row">{c.currency}</th>
                      <td className="r">{formatMoney(c.dough, c.currency, lang)}</td>
                      <td className="r">{formatMoney(c.filling, c.currency, lang)}</td>
                      <td className="r strong">{formatMoney(c.total, c.currency, lang)}</td>
                      <td className="r">{formatMoney(c.perPortion, c.currency, lang)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
          )}
          {res.totals.length > 1 && <p className="tiny muted">{t.recipe.costCurrencies}</p>}
          {res.missing.length > 0 && <Notice kind="warn">{t.recipe.costMissing([...new Set(res.missing.map(labelFor))].join(', '))}</Notice>}
          {res.assumedFree.length > 0 && <p className="tiny muted">{t.recipe.costFree}</p>}
        </>
      )}
    </section>
  );
}
