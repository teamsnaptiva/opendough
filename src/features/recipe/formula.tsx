import { useState } from 'react';
import { useApp } from '../../app/AppContext';
import { Icon } from '../../components/Icon';
import { Button, IconButton, Notice, NumberField, Segmented, SelectField, TableWrap, TextField, useFeedback } from '../../components/ui';
import { REASONS } from '../../catalog/common';
import {
  defaultBuildParams,
  defaultConfig,
  isBuildSupported,
  isProcessSupported,
  type ComputeError,
  type Line,
  type RecipeComputation,
} from '../../domain/compute';
import { guideFor, midpoint, type YeastGuideRow } from '../../domain/fermentation';
import type { IngredientRole } from '../../domain/formula';
import { BUILD_LABELS, PROCESS_LABELS, YEAST_LABELS } from '../../domain/labels';
import { formatGrams, formatNumber, formatPercent, RULES } from '../../domain/numbers';
import { panArea } from '../../domain/ovens';
import { BUILDS, levainHydration, type Build } from '../../domain/preferments';
import { PROCESSES, type CatalogRecipe, type Process, type RecipeConfig } from '../../domain/types';
import { convertYeast, type YeastType } from '../../domain/yeast';
import type { Dict } from '../../i18n';
import { newId } from '../../lib/id';

export interface FormulaProps {
  recipe: CatalogRecipe;
  cfg: RecipeConfig;
  setCfg: (fn: (c: RecipeConfig) => RecipeConfig) => void;
  comp: RecipeComputation;
}

export function errorMessages(errors: ComputeError[], t: Dict, lang: 'tr' | 'en'): string[] {
  const out: string[] = [];
  for (const e of errors) {
    switch (e.code) {
      case 'preferment':
        for (const p of e.errors) out.push(t.recipe.prefErrors[p]);
        break;
      case 'coldYeastRequired':
        out.push(t.recipe.coldYeastRequired);
        break;
      case 'unsupportedBuild':
        out.push(`${BUILD_LABELS[e.build][lang]}: ${REASONS[e.reason][lang]}`);
        break;
      case 'unsupportedProcess':
        out.push(`${PROCESS_LABELS[e.process][lang]}: ${REASONS[e.reason][lang]}`);
        break;
      case 'noKneadDirectOnly':
        out.push(t.recipe.noKneadDirectOnly);
        break;
      default:
        out.push(t.recipe.formulaErrors[e.code]);
    }
  }
  return [...new Set(out)];
}

export function ErrorList({ errors }: { errors: ComputeError[] }) {
  const { t, lang } = useApp();
  const msgs = errorMessages(errors, t, lang);
  if (!msgs.length) return null;
  return (
    <Notice kind="danger">
      <ul className="clean">
        {msgs.map((m) => (
          <li key={m}>{m}</li>
        ))}
      </ul>
    </Notice>
  );
}

// ------------------------------------------------------------------ scaler

export function ScalerCard({ recipe, cfg, setCfg, comp }: FormulaProps) {
  const { t, lang } = useApp();
  const d = comp.dough;
  const unit = t.units[recipe.unit];
  const setCount = (count: number) => setCfg((c) => ({ ...c, scale: { ...c.scale, count } }));
  const switchMode = (mode: 'target' | 'flour') =>
    setCfg((c) => {
      if (c.scale.mode === mode) return c;
      if (mode === 'flour') return { ...c, scale: { mode, count: c.scale.count, flourGrams: d?.flour ?? 300 } };
      return { ...c, scale: { mode, count: c.scale.count, pieceWeight: d?.perPiece ?? recipe.defaultPieceWeight } };
    });
  return (
    <section className="card stack" aria-labelledby="scaler-h">
      <div className="card-title">
        <h2 id="scaler-h">
          <Icon name="scale" /> {t.recipe.scaler}
        </h2>
      </div>
      <Segmented
        legend={t.recipe.scaler}
        hideLegend
        block
        value={cfg.scale.mode}
        onChange={switchMode}
        options={[
          { value: 'target', label: t.recipe.modeTarget },
          { value: 'flour', label: t.recipe.modeFlour },
        ]}
      />
      <p className="tiny muted">{cfg.scale.mode === 'target' ? t.recipe.modeHelpTarget : t.recipe.modeHelpFlour}</p>
      <div className="grid-2">
        <div className="stack-sm">
          <NumberField label={t.recipe.countUnit(unit)} value={cfg.scale.count} onCommit={setCount} rule={RULES.count} stepper maxFraction={0} />
          <div className="quick-counts" role="group" aria-label={t.recipe.quickCount}>
            {[2, 4, 6].map((n) => (
              <Button
                key={n}
                size="sm"
                variant={cfg.scale.count === n ? 'primary' : 'secondary'}
                aria-pressed={cfg.scale.count === n}
                onClick={() => setCount(n)}
              >
                {n}
              </Button>
            ))}
          </div>
        </div>
        {cfg.scale.mode === 'target' ? (
          <NumberField
            label={t.recipe.pieceWeight}
            value={cfg.scale.pieceWeight}
            onCommit={(v) => setCfg((c) => ({ ...c, scale: { mode: 'target', count: c.scale.count, pieceWeight: v } }))}
            rule={RULES.pieceWeight}
            suffix="g"
            step={5}
          />
        ) : (
          <NumberField
            label={t.recipe.flourGrams}
            value={cfg.scale.flourGrams}
            onCommit={(v) => setCfg((c) => ({ ...c, scale: { mode: 'flour', count: c.scale.count, flourGrams: v } }))}
            rule={RULES.flourGrams}
            suffix="g"
            step={10}
          />
        )}
      </div>
      {recipe.shape.kind === 'pan' && <PanEditor recipe={recipe} cfg={cfg} setCfg={setCfg} comp={comp} />}
      {d && (
        <div className="stat-row" aria-live="polite">
          <div className="stat">
            <div className="label">{t.recipe.totalDough}</div>
            <div className="value">{formatGrams(d.total, lang)}</div>
          </div>
          <div className="stat">
            <div className="label">{t.recipe.perPiece}</div>
            <div className="value">{formatGrams(d.perPiece, lang)}</div>
          </div>
          <div className="stat">
            <div className="label">{t.recipe.totalFlour}</div>
            <div className="value">{formatGrams(d.flour, lang)}</div>
          </div>
          <div className="stat">
            <div className="label">{t.recipe.hydration}</div>
            <div className="value">{formatPercent(d.hydration, lang, 1)}</div>
          </div>
        </div>
      )}
    </section>
  );
}

function PanEditor({ recipe, cfg, setCfg, comp }: FormulaProps) {
  const { t, lang } = useApp();
  if (recipe.shape.kind !== 'pan') return null;
  const load = recipe.shape.loadGPerCm2;
  const pan = cfg.pan ?? recipe.shape.pan;
  const area = panArea(pan);
  const current = comp.dough ? comp.dough.perPiece / area : null;
  return (
    <div className="card tint flat stack-sm">
      <Segmented
        legend={t.recipe.pan}
        value={pan.shape}
        onChange={(shape) =>
          setCfg((c) => ({
            ...c,
            pan: shape === 'rect' ? { shape, widthCm: 30, depthCm: 40 } : { shape, diameterCm: 30 },
          }))
        }
        options={[
          { value: 'rect', label: t.recipe.panRect },
          { value: 'circle', label: t.recipe.panCircle },
        ]}
      />
      <div className="grid-3">
        {pan.shape === 'rect' ? (
          <>
            <NumberField
              label={t.recipe.panWidth}
              value={pan.widthCm}
              rule={RULES.dimensionCm}
              onCommit={(v) => setCfg((c) => ({ ...c, pan: { shape: 'rect', widthCm: v, depthCm: pan.depthCm } }))}
            />
            <NumberField
              label={t.recipe.panDepth}
              value={pan.depthCm}
              rule={RULES.dimensionCm}
              onCommit={(v) => setCfg((c) => ({ ...c, pan: { shape: 'rect', widthCm: pan.widthCm, depthCm: v } }))}
            />
          </>
        ) : (
          <NumberField
            label={t.recipe.panDiameter}
            value={pan.diameterCm}
            rule={RULES.dimensionCm}
            onCommit={(v) => setCfg((c) => ({ ...c, pan: { shape: 'circle', diameterCm: v } }))}
          />
        )}
      </div>
      <p className="small">
        {t.recipe.panArea(formatNumber(area, lang, 0))} · {t.recipe.panLoad(formatNumber(current ?? load, lang, 2))}
      </p>
      <p className="tiny muted">{t.recipe.panHelp}</p>
      <div>
        <Button
          size="sm"
          icon="scale"
          onClick={() => setCfg((c) => ({ ...c, scale: { mode: 'target', count: c.scale.count, pieceWeight: Math.round(area * load) } }))}
        >
          {t.recipe.panApply} ({formatGrams(Math.round(area * load), lang)})
        </Button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ percentages

const ROLES: IngredientRole[] = ['other', 'sugar', 'oil', 'fat', 'milk', 'water', 'salt'];

export function PercentCard({ recipe, cfg, setCfg, comp }: FormulaProps) {
  const { t, lang } = useApp();
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<IngredientRole>('other');
  const flours = recipe.dough.filter((i) => i.role === 'flour');
  const others = recipe.dough.filter((i) => i.role !== 'flour' && i.role !== 'yeast');
  const hasYeast = recipe.yeastType !== 'none';
  const directYeast = cfg.build === 'direct' && cfg.process === 'standard';
  const grams = (id: string) => comp.overall.find((l) => l.id === id)?.grams;
  const setPct = (id: string, v: number) => setCfg((c) => ({ ...c, pcts: { ...c.pcts, [id]: v } }));
  return (
    <section className="card stack" aria-labelledby="pct-h">
      <div className="card-title">
        <h2 id="pct-h">{t.recipe.percentages}</h2>
        <Button
          size="sm"
          variant="ghost"
          icon="rotate"
          onClick={() =>
            setCfg((c) => {
              const d = defaultConfig(recipe);
              return { ...c, pcts: d.pcts, custom: [], yeastType: d.yeastType };
            })
          }
        >
          {t.recipe.resetFormula}
        </Button>
      </div>
      <p className="tiny muted">{t.recipe.pctHelp}</p>
      <div className="grid-3">
        {flours.length === 1 ? (
          <div className="field">
            <span className="field-label">{flours[0]!.name[lang]}</span>
            <div className="input num" style={{ background: 'var(--surface-2)' }}>
              {formatPercent(100, lang)}
            </div>
            <span className="hint">{t.recipe.flourFixed}</span>
          </div>
        ) : (
          flours.map((f) => (
            <NumberField
              key={f.id}
              label={`${f.name[lang]} · ${t.recipe.flourShare}`}
              value={cfg.pcts[f.id] ?? f.pct}
              rule={{ min: 0, max: 100 }}
              suffix="%"
              onCommit={(v) => setPct(f.id, v)}
              hint={grams(f.id) !== undefined ? formatGrams(grams(f.id)!, lang) : undefined}
            />
          ))
        )}
        {others.map((i) => (
          <NumberField
            key={i.id}
            label={i.name[lang]}
            value={cfg.pcts[i.id] ?? i.pct}
            rule={RULES.percent}
            suffix="%"
            onCommit={(v) => setPct(i.id, v)}
            hint={grams(i.id) !== undefined ? formatGrams(grams(i.id)!, lang) : undefined}
            step={i.role === 'water' ? 1 : 0.1}
          />
        ))}
        {hasYeast && directYeast && (
          <NumberField
            label={YEAST_LABELS[cfg.yeastType][lang]}
            value={convertYeast(cfg.pcts.yeast ?? 0, 'instant', cfg.yeastType)}
            rule={RULES.percent}
            suffix="%"
            step={0.05}
            onCommit={(v) => setPct('yeast', convertYeast(v, cfg.yeastType, 'instant'))}
            hint={grams('yeast') !== undefined ? formatGrams(grams('yeast')!, lang) : undefined}
          />
        )}
        {cfg.custom.map((c) => (
          <div key={c.id} className="row" style={{ alignItems: 'flex-end', flexWrap: 'nowrap' }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <NumberField
                label={c.name}
                value={c.pct}
                rule={RULES.percent}
                suffix="%"
                onCommit={(v) => setCfg((x) => ({ ...x, custom: x.custom.map((y) => (y.id === c.id ? { ...y, pct: v } : y)) }))}
                hint={grams(c.id) !== undefined ? formatGrams(grams(c.id)!, lang) : undefined}
              />
            </div>
            <IconButton
              icon="trash"
              label={`${t.common.remove}: ${c.name}`}
              onClick={() => setCfg((x) => ({ ...x, custom: x.custom.filter((y) => y.id !== c.id) }))}
            />
          </div>
        ))}
      </div>
      {hasYeast && (
        <div className="stack-sm">
          <SelectField<YeastType>
            label={t.recipe.yeastType}
            value={cfg.yeastType}
            onChange={(v) => setCfg((c) => ({ ...c, yeastType: v }))}
            options={(['instant', 'activeDry', 'fresh'] as const).map((y) => ({ value: y, label: YEAST_LABELS[y][lang] }))}
          />
          <p className="tiny muted">{t.recipe.yeastAssumption}</p>
          {directYeast && <YeastGuide context="room" onUse={(v) => setPct('yeast', v)} />}
        </div>
      )}
      {!hasYeast && <p className="small muted">{t.recipe.yeastNone}</p>}
      <details className="disclosure">
        <summary>{t.recipe.addCustom}</summary>
        <div className="disclosure-body stack-sm">
          <div className="grid-2">
            <TextField label={t.recipe.customName} value={newName} onChange={setNewName} maxLength={60} />
            <SelectField<IngredientRole>
              label={t.recipe.customRole}
              value={newRole}
              onChange={setNewRole}
              options={ROLES.map((r) => ({ value: r, label: t.recipe.roles[r] }))}
            />
          </div>
          <div>
            <Button
              size="sm"
              icon="plus"
              disabled={!newName.trim()}
              onClick={() => {
                setCfg((c) => ({ ...c, custom: [...c.custom, { id: `custom-${newId()}`, role: newRole, pct: 1, name: newName.trim() }] }));
                setNewName('');
              }}
            >
              {t.common.add}
            </Button>
          </div>
        </div>
      </details>
    </section>
  );
}

// ------------------------------------------------------------------ method

export function MethodCard({ recipe, cfg, setCfg, comp }: FormulaProps) {
  const { t, lang } = useApp();
  const bp = cfg.buildParams;
  const setBp = (patch: Partial<RecipeConfig['buildParams']>) => setCfg((c) => ({ ...c, buildParams: { ...c.buildParams, ...patch } }));
  const chooseBuild = (b: Build) =>
    setCfg((c) => ({
      ...c,
      build: b,
      buildParams: defaultBuildParams(recipe, b),
      process: b !== 'direct' && c.process === 'noKnead' ? 'standard' : c.process,
    }));
  const support = cfg.build === 'direct' ? null : cfg.build === 'sourdough' ? recipe.methods.builds.sourdough : recipe.methods.builds[cfg.build];
  const yeastIn = (pct: number) => convertYeast(pct, 'instant', cfg.yeastType);
  const yeastOut = (pct: number) => convertYeast(pct, cfg.yeastType, 'instant');
  const yName = YEAST_LABELS[cfg.yeastType][lang];
  return (
    <section className="card stack" aria-labelledby="method-h">
      <div className="card-title">
        <h2 id="method-h">
          <Icon name="flask" /> {t.recipe.method}
        </h2>
      </div>
      <p className="tiny muted">{t.recipe.methodHelp}</p>
      <fieldset className="option-list" style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className="field-label" style={{ marginBottom: 6 }}>
          {t.recipe.build}
        </legend>
        {BUILDS.filter((b) => isBuildSupported(recipe, b)).map((b) => (
          <label key={b} className="option">
            <input type="radio" name="build" value={b} checked={cfg.build === b} onChange={() => chooseBuild(b)} />
            <span className="option-title">{BUILD_LABELS[b][lang]}</span>
          </label>
        ))}
      </fieldset>

      {support && cfg.build !== 'sourdough' && 'flourPct' in support && (
        <div className="card tint flat stack-sm">
          <p className="small">
            {t.recipe.prefHelp(
              `${formatNumber(support.tempC[0], lang)}–${formatNumber(support.tempC[1], lang)}`,
              `${formatNumber(support.hours[0], lang)}–${formatNumber(support.hours[1], lang)}`,
            )}
          </p>
          <div className="grid-3">
            <NumberField label={t.recipe.prefFlourPct} value={bp.flourPct} rule={{ min: 0, max: 100 }} suffix="%" onCommit={(v) => setBp({ flourPct: v })} />
            <NumberField
              label={t.recipe.prefHydration}
              value={bp.hydrationPct}
              rule={{ min: 0, max: 200 }}
              suffix="%"
              onCommit={(v) => setBp({ hydrationPct: v })}
            />
            <NumberField
              label={`${t.recipe.prefYeast} · ${yName}`}
              value={yeastIn(bp.yeastPct)}
              rule={RULES.percent}
              suffix="%"
              step={0.05}
              onCommit={(v) => setBp({ yeastPct: yeastOut(v) })}
            />
            {cfg.process !== 'coldFerment' && (
              <NumberField
                label={`${t.recipe.finalYeast} · ${yName}`}
                value={yeastIn(bp.finalYeastPct)}
                rule={RULES.percent}
                suffix="%"
                step={0.05}
                onCommit={(v) => setBp({ finalYeastPct: yeastOut(v) })}
              />
            )}
            <NumberField
              label={t.recipe.prefHours}
              value={bp.hours}
              rule={{ min: support.hours[0], max: support.hours[1] }}
              onCommit={(v) => setBp({ hours: v })}
              hint={`${formatNumber(support.hours[0], lang)}–${formatNumber(support.hours[1], lang)}`}
            />
          </div>
          {cfg.build === 'poolish' && <YeastGuide context="poolish" onUse={(v) => setBp({ yeastPct: v })} />}
        </div>
      )}
      {cfg.build === 'sourdough' && recipe.methods.builds.sourdough && (
        <div className="card tint flat stack-sm">
          <p className="small">
            {t.recipe.prefHelp(
              `${formatNumber(recipe.methods.builds.sourdough.tempC[0], lang)}–${formatNumber(recipe.methods.builds.sourdough.tempC[1], lang)}`,
              `${formatNumber(recipe.methods.builds.sourdough.hours[0], lang)}–${formatNumber(recipe.methods.builds.sourdough.hours[1], lang)}`,
            )}
          </p>
          <div className="grid-3">
            <NumberField label={t.recipe.levainPct} value={bp.levainPct} rule={{ min: 0, max: 100 }} suffix="%" onCommit={(v) => setBp({ levainPct: v })} />
            <NumberField
              label={t.recipe.starterHydration}
              value={bp.starterHydrationPct}
              rule={{ min: 0, max: 400 }}
              suffix="%"
              onCommit={(v) => setBp({ starterHydrationPct: v })}
            />
            <NumberField
              label={t.recipe.prefHours}
              value={bp.hours}
              rule={{ min: recipe.methods.builds.sourdough.hours[0], max: recipe.methods.builds.sourdough.hours[1] }}
              onCommit={(v) => setBp({ hours: v })}
            />
          </div>
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className="field-label">{t.recipe.feedRatio}</legend>
            <div className="grid-3">
              <NumberField
                label={t.recipe.feedStarter}
                value={bp.feed.starter}
                rule={{ min: 0, max: 100 }}
                onCommit={(v) => setBp({ feed: { ...bp.feed, starter: v } })}
              />
              <NumberField
                label={t.recipe.feedFlour}
                value={bp.feed.flour}
                rule={{ min: 0, max: 100 }}
                onCommit={(v) => setBp({ feed: { ...bp.feed, flour: v } })}
              />
              <NumberField
                label={t.recipe.feedWater}
                value={bp.feed.water}
                rule={{ min: 0, max: 100 }}
                onCommit={(v) => setBp({ feed: { ...bp.feed, water: v } })}
              />
            </div>
          </fieldset>
          <p className="small">
            {t.recipe.levainHydration(
              formatPercent(levainHydration({ levainPct: bp.levainPct, feed: bp.feed, starterHydrationPct: bp.starterHydrationPct }), lang, 1),
            )}
          </p>
        </div>
      )}

      <fieldset className="option-list" style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className="field-label" style={{ marginBottom: 6 }}>
          {t.recipe.process}
        </legend>
        {PROCESSES.filter((p) => isProcessSupported(recipe, p)).map((p: Process) => {
          const blockedByBuild = p === 'noKnead' && cfg.build !== 'direct';
          return (
            <label key={p} className="option">
              <input
                type="radio"
                name="process"
                value={p}
                checked={cfg.process === p}
                disabled={blockedByBuild}
                onChange={() => setCfg((c) => ({ ...c, process: p }))}
              />
              <span>
                <span className="option-title">{PROCESS_LABELS[p][lang]}</span>
                {blockedByBuild && (
                  <span className="option-desc" style={{ display: 'block' }}>
                    {t.recipe.noKneadDirectOnly}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </fieldset>
      <UnsupportedMethods recipe={recipe} />

      {cfg.process === 'coldFerment' && recipe.methods.cold && (
        <div className="card tint flat stack-sm">
          <Notice kind="warn">{recipe.methods.cold.hint[lang]}</Notice>
          <YeastGuide context="cold" onUse={(v) => setCfg((c) => ({ ...c, coldYeastPct: v }))} />
          <div className="grid-2">
            <NumberField
              label={`${t.recipe.coldYeast} · ${yName}`}
              value={cfg.coldYeastPct === null ? null : yeastIn(cfg.coldYeastPct)}
              rule={RULES.percent}
              suffix="%"
              step={0.05}
              allowEmpty
              onEmpty={() => setCfg((c) => ({ ...c, coldYeastPct: null }))}
              onCommit={(v) => setCfg((c) => ({ ...c, coldYeastPct: yeastOut(v) }))}
              hint={t.recipe.coldYeastRequired}
            />
            <NumberField
              label={t.recipe.coldHours}
              value={cfg.coldHours}
              rule={{ min: recipe.methods.cold.hours[0], max: recipe.methods.cold.hours[1] }}
              onCommit={(v) => setCfg((c) => ({ ...c, coldHours: v }))}
              hint={t.recipe.coldRange(formatNumber(recipe.methods.cold.hours[0], lang), formatNumber(recipe.methods.cold.hours[1], lang))}
            />
          </div>
        </div>
      )}
      {cfg.process === 'noKnead' && recipe.methods.noKnead && (
        <div className="card tint flat stack-sm">
          <NumberField
            label={`${t.recipe.noKneadYeast} · ${yName}`}
            value={yeastIn(cfg.noKneadYeastPct)}
            rule={RULES.percent}
            suffix="%"
            step={0.05}
            onCommit={(v) => setCfg((c) => ({ ...c, noKneadYeastPct: yeastOut(v) }))}
            hint={t.recipe.noKneadHelp}
          />
        </div>
      )}
      <ErrorList errors={comp.errors.filter((e) => e.code === 'preferment' || e.code === 'coldYeastRequired' || e.code === 'noKneadDirectOnly')} />
    </section>
  );
}

/** Methods this recipe does not support, grouped by reason so each explanation appears once. */
function UnsupportedMethods({ recipe }: { recipe: CatalogRecipe }) {
  const { t, lang } = useApp();
  const groups = new Map<string, string[]>();
  for (const b of BUILDS) {
    const r = recipe.methods.reasons[b];
    if (!isBuildSupported(recipe, b) && r) groups.set(r, [...(groups.get(r) ?? []), BUILD_LABELS[b][lang]]);
  }
  for (const p of PROCESSES) {
    const r = recipe.methods.reasons[p];
    if (!isProcessSupported(recipe, p) && r) groups.set(r, [...(groups.get(r) ?? []), PROCESS_LABELS[p][lang]]);
  }
  if (groups.size === 0) return null;
  const names = [...groups.values()].flat();
  return (
    <details className="disclosure">
      <summary>
        <span>
          {t.recipe.unsupportedTitle} <span className="muted small">({names.length})</span>
        </span>
      </summary>
      <div className="disclosure-body stack-sm">
        {[...groups.entries()].map(([reason, list]) => (
          <div key={reason} className="stack-sm" style={{ gap: 4 }}>
            <p className="small strong">{list.join(', ')}</p>
            <p className="small muted">{REASONS[reason as keyof typeof REASONS][lang]}</p>
          </div>
        ))}
      </div>
    </details>
  );
}

/** Published yeast reference points with their sources; a row is applied only when the user chooses it. */
function YeastGuide({ context, onUse }: { context: YeastGuideRow['context']; onUse: (instantPct: number) => void }) {
  const { t, lang } = useApp();
  const { toast } = useFeedback();
  const rows = guideFor(context);
  return (
    <details className="disclosure">
      <summary>{t.recipe.yeastGuide}</summary>
      <div className="disclosure-body stack-sm">
        <p className="tiny muted">{t.recipe.yeastGuideHelp}</p>
        <TableWrap label={t.recipe.yeastGuide}>
          <table className="table">
            <thead>
              <tr>
                <th scope="col">{t.recipe.guideCondition}</th>
                <th scope="col" className="r">
                  {t.recipe.guideYeast}
                </th>
                <th scope="col">{t.recipe.guideSource}</th>
                <th scope="col">
                  <span className="sr-only">{t.recipe.useValue}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const v = midpoint(row);
                const pct =
                  row.pct[0] === row.pct[1] ? formatPercent(row.pct[0], lang, 2) : `${formatPercent(row.pct[0], lang, 2)}–${formatNumber(row.pct[1], lang, 2)}`;
                return (
                  <tr key={row.id}>
                    <th scope="row" style={{ fontWeight: 560 }}>
                      {row.condition[lang]}
                    </th>
                    <td className="r">
                      <span className="strong">{pct}</span>
                      <span className="tiny muted" style={{ display: 'block' }}>
                        {row.yeastNote[lang]}
                      </span>
                    </td>
                    <td className="small">
                      <a href={row.source.url} target="_blank" rel="noopener noreferrer">
                        {row.source.publisher}
                      </a>
                    </td>
                    <td>
                      <Button
                        size="sm"
                        aria-label={`${t.recipe.useValue}: ${row.condition[lang]}`}
                        onClick={() => {
                          onUse(v);
                          toast(t.recipe.usedValue(formatNumber(v, lang, 3)));
                        }}
                      >
                        {t.recipe.useValue}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableWrap>
      </div>
    </details>
  );
}

// ------------------------------------------------------------------ amounts

function LinesTable({ caption, lines, showPct }: { caption: string; lines: Line[]; showPct: boolean }) {
  const { t, lang } = useApp();
  const shown = lines.filter((l) => l.grams > 1e-9 || l.role === 'flour');
  const total = shown.reduce((s, l) => s + l.grams, 0);
  return (
    <TableWrap>
      <table className="table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">{t.recipe.ingredient}</th>
            {showPct && (
              <th scope="col" className="r">
                {t.recipe.percent}
              </th>
            )}
            <th scope="col" className="r">
              {t.recipe.gramsCol}
            </th>
          </tr>
        </thead>
        <tbody>
          {shown.map((l) => (
            <tr key={l.id}>
              <th scope="row" style={{ fontWeight: 560 }}>
                {l.name[lang]}
              </th>
              {showPct && <td className="r">{l.pct === null ? '' : formatPercent(l.pct, lang, 2)}</td>}
              <td className="r strong">{formatGrams(l.grams, lang)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">{t.common.total}</th>
            {showPct && <td />}
            <td className="r">{formatGrams(total, lang)}</td>
          </tr>
        </tfoot>
      </table>
    </TableWrap>
  );
}

export function AmountsCard({ recipe, cfg, setCfg, comp }: FormulaProps) {
  const { t, lang } = useApp();
  if (!comp.dough) return <ErrorList errors={comp.errors} />;
  const filling = comp.sections.find((s) => s.id === 'filling');
  const fillingPerPiece = filling ? filling.total / comp.dough.count : 0;
  const tooMuch = recipe.fillingLimitRatio !== undefined && fillingPerPiece > recipe.fillingLimitRatio * comp.dough.perPiece;
  return (
    <section className="card stack" aria-labelledby="amounts-h">
      <div className="card-title">
        <h2 id="amounts-h">{t.recipe.amounts}</h2>
      </div>
      {comp.preferment?.preferment ? (
        <div className="grid-2">
          <div className="stack-sm">
            <h3>{cfg.build === 'sourdough' ? t.recipe.levainBuild : t.recipe.preferment}</h3>
            <LinesTable caption={t.recipe.preferment} lines={comp.prefermentLines} showPct={false} />
          </div>
          <div className="stack-sm">
            <h3>{t.recipe.finalDough}</h3>
            <LinesTable caption={t.recipe.finalDough} lines={comp.finalLines} showPct={false} />
          </div>
        </div>
      ) : null}
      <div className="stack-sm">
        <h3>{t.recipe.overall}</h3>
        <LinesTable caption={t.recipe.overall} lines={comp.overall} showPct />
      </div>
      {recipe.sections.map((s) => {
        const res = comp.sections.find((x) => x.id === s.id);
        if (!res) {
          // a section whose ingredients are all zero is not shown; it can be brought back with its defaults
          return (
            <div key={s.id}>
              <Button
                size="sm"
                variant="ghost"
                icon="plus"
                onClick={() =>
                  setCfg((c) => {
                    const g = { ...c.sectionGrams };
                    for (const it of s.items) g[it.id] = it.gramsPerPiece;
                    return { ...c, sectionGrams: g };
                  })
                }
              >
                {s.title[lang]}
              </Button>
            </div>
          );
        }
        return (
          <div key={s.id} className="stack-sm">
            <h3>{s.title[lang]}</h3>
            <p className="tiny muted">{t.recipe.sectionHelp}</p>
            <TableWrap>
              <table className="table">
                <caption className="sr-only">{s.title[lang]}</caption>
                <thead>
                  <tr>
                    <th scope="col">{t.recipe.ingredient}</th>
                    <th scope="col" className="r">
                      {t.recipe.perPieceGrams}
                    </th>
                    <th scope="col" className="r">
                      {t.recipe.gramsCol}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {s.items.map((it) => {
                    const line = res?.lines.find((l) => l.id === `${s.id}:${it.id}`);
                    return (
                      <tr key={it.id}>
                        <th scope="row" style={{ fontWeight: 560 }}>
                          {it.name[lang]}
                        </th>
                        <td className="r" style={{ width: 130 }}>
                          <NumberField
                            label={<span className="sr-only">{`${it.name[lang]} · ${t.recipe.perPieceGrams}`}</span>}
                            compact
                            value={cfg.sectionGrams[it.id] ?? it.gramsPerPiece}
                            rule={{ min: 0, max: 5000 }}
                            onCommit={(v) => setCfg((c) => ({ ...c, sectionGrams: { ...c.sectionGrams, [it.id]: v } }))}
                          />
                        </td>
                        <td className="r strong">{formatGrams(line?.grams ?? 0, lang)}</td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr>
                    <th scope="row">{t.common.total}</th>
                    <td />
                    <td className="r">{formatGrams(res.total, lang)}</td>
                  </tr>
                </tfoot>
              </table>
            </TableWrap>
          </div>
        );
      })}
      {tooMuch && <Notice kind="warn">{t.recipe.fillingLimit(formatNumber(recipe.fillingLimitRatio!, lang, 2))}</Notice>}
    </section>
  );
}
