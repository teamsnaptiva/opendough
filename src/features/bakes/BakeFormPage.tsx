import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { useApp } from '../../app/AppContext';
import { Icon } from '../../components/Icon';
import { Button, IconButton, Notice, NumberField, PageHead, SelectField, TableWrap, TextArea, TextField, useFeedback } from '../../components/ui';
import { CATALOG, findRecipe } from '../../catalog';
import { emptyScores, SCORE_KEYS, validateBake, type Bake, type PizzaNote, type PlannedLine } from '../../domain/bakes';
import { computeRecipe, defaultConfig } from '../../domain/compute';
import { formatGrams, RULES } from '../../domain/numbers';
import type { CatalogRecipe, RecipeConfig } from '../../domain/types';
import { loadDraft, loadSavedDraft } from '../../lib/drafts';
import { fromLocalInput, toLocalInput } from '../../lib/format';
import { newId } from '../../lib/id';
import { compressPhoto } from '../../lib/photos';
import { useLive } from '../../lib/useLive';
import type { StoredPhoto } from '../../storage/db';
import { clearSession, getBake, getSavedRecipe, getSession, getVersion, listAll, listRecipes, putItem, saveBake } from '../../storage/repo';
import { NotFound } from '../NotFound';
import { Photo } from './Photo';

interface Source {
  recipe: CatalogRecipe;
  config: RecipeConfig;
  recipeId: string | null;
  versionId: string | null;
  name: string;
  totalMinutes: number | null;
  fromSession: boolean;
}

export function plannedLines(recipe: CatalogRecipe, config: RecipeConfig): PlannedLine[] {
  const c = computeRecipe(recipe, config);
  const out: PlannedLine[] = c.overall.filter((l) => l.grams > 1e-9).map((l) => ({ id: l.id, name: l.name, grams: l.grams }));
  for (const s of c.sections) for (const l of s.lines) out.push({ id: l.id, name: l.name, grams: l.grams });
  return out;
}

function useSource(): { source: Source | null | undefined; existing: Bake | null | undefined } {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { lang } = useApp();
  const [state, setState] = useState<{ source: Source | null | undefined; existing: Bake | null | undefined }>({ source: undefined, existing: undefined });
  const key = `${id ?? ''}|${params.toString()}`;
  useEffect(() => {
    let cancelled = false;
    const done = (source: Source | null, existing: Bake | null = null) => {
      if (!cancelled) setState({ source, existing });
    };
    void (async () => {
      if (id) {
        const b = await getBake(id);
        const r = b ? findRecipe(b.code) : undefined;
        if (!b || !r) return done(null);
        return done(
          { recipe: r, config: b.config, recipeId: b.recipeId, versionId: b.versionId, name: b.recipeName, totalMinutes: b.totalMinutes, fromSession: false },
          b,
        );
      }
      if (params.get('session') === '1') {
        const s = await getSession();
        const r = s ? findRecipe(s.config.code) : undefined;
        if (!s || !r) return done(null);
        const end = s.finishedAt ?? Date.now();
        return done({
          recipe: r,
          config: s.config,
          recipeId: s.source.kind === 'saved' ? s.source.recipeId : null,
          versionId: s.source.kind === 'saved' ? s.source.versionId : null,
          name: s.recipeName,
          totalMinutes: Math.round((end - s.createdAt) / 60000),
          fromSession: true,
        });
      }
      const rid = params.get('recipe');
      if (rid) {
        const saved = await getSavedRecipe(rid);
        const vid = params.get('version') ?? saved?.currentVersionId ?? '';
        const v = await getVersion(vid);
        const r = saved ? findRecipe(saved.code) : undefined;
        if (!saved || !v || !r) return done(null);
        const draft = loadSavedDraft(saved.id);
        const cfg = draft && draft.parentId === v.id ? draft.cfg : v.config;
        return done({ recipe: r, config: cfg, recipeId: saved.id, versionId: v.id, name: saved.name, totalMinutes: null, fromSession: false });
      }
      const code = params.get('code');
      if (code) {
        const r = findRecipe(code);
        if (!r) return done(null);
        return done({
          recipe: r,
          config: loadDraft(`catalog:${r.code}`) ?? defaultConfig(r),
          recipeId: null,
          versionId: null,
          name: r.name[lang],
          totalMinutes: null,
          fromSession: false,
        });
      }
      done(null);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return state;
}

export function BakeFormPage() {
  const { id } = useParams();
  const { source, existing } = useSource();
  if (source === undefined) return null;
  if (source === null) return id ? <NotFound /> : <RecipePicker />;
  return <BakeForm key={existing?.id ?? source.recipe.code} source={source} existing={existing ?? null} />;
}

function RecipePicker() {
  const { t, lang } = useApp();
  const navigate = useNavigate();
  const { data: saved } = useLive(listRecipes, [], ['recipes']);
  const [choice, setChoice] = useState('');
  return (
    <div className="stack">
      <PageHead title={t.bakes.new} lead={t.bakes.chooseRecipe} />
      <section className="card stack">
        <SelectField
          label={t.bakes.fromRecipe}
          value={choice}
          onChange={setChoice}
          options={[
            { value: '', label: t.common.choose },
            ...(saved ?? []).filter((r) => !r.archived).map((r) => ({ value: `saved:${r.id}`, label: `${t.bakes.savedRecipes}: ${r.name}` })),
            ...CATALOG.map((r) => ({ value: `code:${r.code}`, label: `${r.code} · ${r.name[lang]}` })),
          ]}
        />
        <div>
          <Button
            variant="primary"
            disabled={!choice}
            onClick={() => {
              const [k, v] = choice.split(':');
              navigate(k === 'saved' ? `/bakes/new?recipe=${v}` : `/bakes/new?code=${v}`);
            }}
          >
            {t.common.choose}
          </Button>
        </div>
      </section>
    </div>
  );
}

function BakeForm({ source, existing }: { source: Source; existing: Bake | null }) {
  const { t, lang, settings } = useApp();
  const { toast, storageFailed } = useFeedback();
  const navigate = useNavigate();
  const { data: ovens } = useLive(() => listAll('ovens'), [], ['ovens']);
  const { data: flours } = useLive(() => listAll('flours'), [], ['flours']);
  const { data: experiments } = useLive(() => listAll('experiments'), [], ['experiments']);
  const planned = useMemo(() => existing?.planned ?? plannedLines(source.recipe, source.config), [existing, source]);

  const [date, setDate] = useState(() => existing?.date ?? toLocalInput(Date.now()));
  const [ovenId, setOvenId] = useState<string | null>(existing?.ovenId ?? settings.defaultOvenId);
  const [ovenTempC, setOvenTempC] = useState<number | null>(existing?.ovenTempC ?? null);
  const [bakeMinutes, setBakeMinutes] = useState<number | null>(existing?.bakeMinutes ?? null);
  const [totalMinutes, setTotalMinutes] = useState<number | null>(existing?.totalMinutes ?? source.totalMinutes);
  const [roomTempC, setRoomTempC] = useState<number | null>(existing?.roomTempC ?? null);
  const [flourId, setFlourId] = useState<string | null>(existing?.flourId ?? settings.defaultFlourId);
  const [actual, setActual] = useState<Record<string, number>>(existing?.actual ?? {});
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [scores, setScores] = useState(existing?.scores ?? emptyScores());
  const [pizzas, setPizzas] = useState<PizzaNote[]>(existing?.pizzas ?? []);
  const [nextChange, setNextChange] = useState(existing?.nextChange ?? '');
  const [experimentId, setExperimentId] = useState<string | null>(existing?.experimentId ?? null);
  const [photoIds, setPhotoIds] = useState<string[]>(existing?.photoIds ?? []);
  const [pending, setPending] = useState<StoredPhoto[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const [processing, setProcessing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const addPhotos = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setProcessing(true);
    try {
      for (const f of Array.from(files)) {
        try {
          const p = await compressPhoto(f);
          setPending((l) => [...l, p]);
          setPhotoIds((l) => [...l, p.id]);
        } catch {
          toast(t.bakes.photoError, { kind: 'error' });
        }
      }
    } finally {
      setProcessing(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const removePhoto = (pid: string) => {
    setPhotoIds((l) => l.filter((x) => x !== pid));
    if (pending.some((p) => p.id === pid)) setPending((l) => l.filter((p) => p.id !== pid));
    else setRemoved((l) => [...l, pid]);
  };

  const submit = async () => {
    const dateMs = fromLocalInput(date);
    const oven = ovens?.find((o) => o.id === ovenId);
    const flour = flours?.find((f) => f.id === flourId);
    const now = Date.now();
    const bake: Bake = {
      id: existing?.id ?? newId(),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      date: dateMs === null ? '' : toLocalInput(dateMs),
      recipeId: source.recipeId,
      versionId: source.versionId,
      recipeName: existing?.recipeName ?? source.name,
      code: source.recipe.code,
      config: existing?.config ?? structuredClone(source.config),
      planned,
      actual,
      ovenId: oven?.id ?? null,
      ovenName: oven?.name ?? existing?.ovenName ?? '',
      ovenTempC,
      bakeMinutes,
      totalMinutes,
      roomTempC,
      flourId: flour?.id ?? null,
      flourName: flour ? `${flour.brand} ${flour.name}`.trim() : (existing?.flourName ?? ''),
      notes: notes.trim(),
      photoIds,
      scores,
      nextChange: nextChange.trim(),
      pizzas: pizzas.map((p) => ({ ...p, label: p.label.trim(), toppings: p.toppings.trim(), tasteNote: p.tasteNote.trim() })),
      experimentId,
    };
    const errs = validateBake(bake);
    setErrors(errs);
    if (errs.length) {
      toast(t.bakes.invalid, { kind: 'error' });
      return;
    }
    setBusy(true);
    try {
      await saveBake(bake, pending, removed);
      if (experimentId) {
        const exp = experiments?.find((e) => e.id === experimentId);
        if (exp && !exp.bakeIds.includes(bake.id)) {
          await putItem('experiments', { ...exp, bakeIds: [...exp.bakeIds, bake.id], updatedAt: now });
        }
      }
      if (source.fromSession) {
        const s = await getSession();
        if (s && s.finishedAt !== null) await clearSession();
      }
      toast(t.bakes.saved);
      navigate(`/bakes/${bake.id}`, { replace: true });
    } catch (e) {
      // the form keeps every value so nothing typed is lost
      storageFailed(e);
    } finally {
      setBusy(false);
    }
  };

  const pendingMap = new Map(pending.map((p) => [p.id, p]));

  return (
    <div className="stack">
      <PageHead title={existing ? t.bakes.edit : t.bakes.new} lead={`${source.name} · ${source.recipe.code}`} />
      {errors.length > 0 && <Notice kind="danger">{t.bakes.invalid}</Notice>}

      <section className="card stack" aria-labelledby="bf-when">
        <h2 id="bf-when">{t.compare.timing}</h2>
        <div className="grid-2">
          <TextField
            label={t.bakes.date}
            type="datetime-local"
            value={date}
            onChange={setDate}
            error={errors.includes('date') ? t.numberErrors.invalid : null}
          />
          <SelectField
            label={t.bakes.oven}
            value={ovenId ?? ''}
            onChange={(v) => setOvenId(v || null)}
            options={[{ value: '', label: t.common.notSet }, ...(ovens ?? []).map((o) => ({ value: o.id, label: o.name }))]}
          />
          <NumberField
            label={t.bakes.ovenTemp}
            value={ovenTempC}
            rule={{ min: 0, max: 600 }}
            allowEmpty
            onEmpty={() => setOvenTempC(null)}
            onCommit={setOvenTempC}
          />
          <NumberField
            label={t.bakes.bakeMinutes}
            value={bakeMinutes}
            rule={RULES.minutes}
            allowEmpty
            onEmpty={() => setBakeMinutes(null)}
            onCommit={setBakeMinutes}
          />
          <NumberField
            label={t.bakes.totalMinutes}
            value={totalMinutes}
            rule={RULES.minutes}
            allowEmpty
            onEmpty={() => setTotalMinutes(null)}
            onCommit={setTotalMinutes}
          />
          <NumberField
            label={t.bakes.roomTemp}
            value={roomTempC}
            rule={RULES.temperatureC}
            allowEmpty
            onEmpty={() => setRoomTempC(null)}
            onCommit={setRoomTempC}
          />
          <SelectField
            label={t.bakes.flour}
            value={flourId ?? ''}
            onChange={(v) => setFlourId(v || null)}
            options={[{ value: '', label: t.common.notSet }, ...(flours ?? []).map((f) => ({ value: f.id, label: `${f.brand} ${f.name}`.trim() }))]}
          />
          <SelectField
            label={t.bakes.experiment}
            value={experimentId ?? ''}
            onChange={(v) => setExperimentId(v || null)}
            options={[{ value: '', label: t.bakes.noExperiment }, ...(experiments ?? []).map((e) => ({ value: e.id, label: e.title }))]}
          />
        </div>
      </section>

      <section className="card stack" aria-labelledby="bf-actual">
        <h2 id="bf-actual">{t.bakes.actual}</h2>
        <p className="tiny muted">{t.bakes.actualHelp}</p>
        <p className="tiny muted">{t.bakes.snapshotHelp}</p>
        <TableWrap>
          <table className="table">
            <thead>
              <tr>
                <th scope="col">{t.recipe.ingredient}</th>
                <th scope="col" className="r">
                  {t.bakes.planned}
                </th>
                <th scope="col" className="r">
                  {t.bakes.used}
                </th>
              </tr>
            </thead>
            <tbody>
              {planned.map((l) => (
                <tr key={l.id}>
                  <th scope="row" style={{ fontWeight: 560 }}>
                    {l.name[lang]}
                  </th>
                  <td className="r">{formatGrams(l.grams, lang)}</td>
                  <td className="r" style={{ width: 140 }}>
                    <NumberField
                      label={<span className="sr-only">{`${l.name[lang]} · ${t.bakes.used}`}</span>}
                      compact
                      value={actual[l.id] ?? null}
                      rule={{ min: 0, max: 100000 }}
                      allowEmpty
                      onEmpty={() =>
                        setActual((a) => {
                          const n = { ...a };
                          delete n[l.id];
                          return n;
                        })
                      }
                      onCommit={(v) => setActual((a) => ({ ...a, [l.id]: v }))}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      </section>

      <section className="card stack" aria-labelledby="bf-scores">
        <h2 id="bf-scores">{t.bakes.scores}</h2>
        <p className="tiny muted">{t.bakes.scoreHelp}</p>
        <div className="score-input">
          {SCORE_KEYS.map((k) => (
            <NumberField
              key={k}
              label={t.bakes.scoreKeys[k]}
              value={scores[k]}
              rule={RULES.rating}
              allowEmpty
              onEmpty={() => setScores((s) => ({ ...s, [k]: null }))}
              onCommit={(v) => setScores((s) => ({ ...s, [k]: v }))}
              hint={scores[k] === null ? t.bakes.notRated : undefined}
              maxFraction={0}
            />
          ))}
        </div>
      </section>

      <section className="card stack" aria-labelledby="bf-photos">
        <h2 id="bf-photos">{t.bakes.photos}</h2>
        <p className="tiny muted">{t.bakes.photoNote}</p>
        <div className="photo-grid">
          {photoIds.map((pid, i) => (
            <div key={pid} className="photo">
              <Photo id={pid} pending={pendingMap.get(pid)} alt={t.bakes.photoAlt(source.name, i + 1)} />
              <IconButton icon="x" size="sm" label={t.bakes.removePhoto} onClick={() => removePhoto(pid)} />
            </div>
          ))}
          <button type="button" className="photo-add" onClick={() => fileRef.current?.click()} disabled={processing}>
            <Icon name="camera" size={28} />
            <span>{processing ? t.bakes.photoProcessing : t.bakes.addPhoto}</span>
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => void addPhotos(e.target.files)}
        />
      </section>

      <section className="card stack" aria-labelledby="bf-pizzas">
        <div className="row-between">
          <h2 id="bf-pizzas">{t.bakes.pizzas}</h2>
          <Button
            size="sm"
            icon="plus"
            onClick={() => setPizzas((l) => [...l, { id: newId(), label: t.bakes.pizzaLabelDefault(l.length + 1), toppings: '', tasteNote: '', score: null }])}
          >
            {t.bakes.addPizza}
          </Button>
        </div>
        <p className="tiny muted">{t.bakes.pizzasHelp}</p>
        {pizzas.map((p, i) => (
          <div key={p.id} className="card flat tint stack-sm">
            <div className="row-between">
              <strong>{p.label || t.bakes.pizzaLabelDefault(i + 1)}</strong>
              <IconButton icon="trash" label={`${t.common.remove}: ${p.label}`} onClick={() => setPizzas((l) => l.filter((x) => x.id !== p.id))} />
            </div>
            <div className="grid-2">
              <TextField
                label={t.bakes.pizzaLabel}
                value={p.label}
                onChange={(v) => setPizzas((l) => l.map((x) => (x.id === p.id ? { ...x, label: v } : x)))}
              />
              <NumberField
                label={t.bakes.pizzaScore}
                value={p.score}
                rule={RULES.rating}
                allowEmpty
                maxFraction={0}
                onEmpty={() => setPizzas((l) => l.map((x) => (x.id === p.id ? { ...x, score: null } : x)))}
                onCommit={(v) => setPizzas((l) => l.map((x) => (x.id === p.id ? { ...x, score: v } : x)))}
              />
            </div>
            <TextArea
              label={t.bakes.toppings}
              value={p.toppings}
              rows={2}
              onChange={(v) => setPizzas((l) => l.map((x) => (x.id === p.id ? { ...x, toppings: v } : x)))}
            />
            <TextArea
              label={t.bakes.taste}
              value={p.tasteNote}
              rows={2}
              onChange={(v) => setPizzas((l) => l.map((x) => (x.id === p.id ? { ...x, tasteNote: v } : x)))}
            />
          </div>
        ))}
      </section>

      <section className="card stack" aria-labelledby="bf-notes">
        <h2 id="bf-notes">{t.bakes.notes}</h2>
        <TextArea label={t.bakes.notes} value={notes} onChange={setNotes} rows={4} />
        <TextArea label={t.bakes.nextChange} value={nextChange} onChange={setNextChange} rows={2} maxLength={2000} />
      </section>

      <div className="action-bar">
        <Button variant="primary" size="lg" icon="check" disabled={busy || processing} onClick={() => void submit()}>
          {t.common.save}
        </Button>
        <Link className="btn btn-secondary btn-lg" to={existing ? `/bakes/${existing.id}` : '/bakes'}>
          {t.common.cancel}
        </Link>
      </div>
    </div>
  );
}
