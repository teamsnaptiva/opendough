import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useApp } from '../../app/AppContext';
import { Icon } from '../../components/Icon';
import { Illustration } from '../../components/Illustration';
import { Button, Empty, PageHead, Segmented, SelectField } from '../../components/ui';
import { CATALOG } from '../../catalog';
import { computeRecipe, defaultConfig, isBuildSupported, isProcessSupported } from '../../domain/compute';
import { BUILD_LABELS, PROCESS_LABELS } from '../../domain/labels';
import { formatPercent } from '../../domain/numbers';
import { BUILDS, type Build } from '../../domain/preferments';
import { buildTimeline } from '../../domain/schedule';
import { OVEN_TYPES, PROCESSES, type CatalogRecipe, type Category, type OvenType, type Process } from '../../domain/types';
import { formatDurationRange } from '../../lib/format';

interface Summary {
  recipe: CatalogRecipe;
  hydration: number;
  prep: readonly [number, number];
  total: readonly [number, number];
}

const SUMMARIES: Summary[] = CATALOG.map((r) => {
  const c = computeRecipe(r, defaultConfig(r));
  const tl = buildTimeline(c.flow, { count: r.defaultCount, capacity: 1, preheatMinutes: null });
  return { recipe: r, hydration: c.dough?.hydration ?? 0, prep: tl.prep, total: tl.total };
});

type Hyd = 'any' | 'low' | 'mid' | 'high';

function norm(s: string): string {
  return s.toLocaleLowerCase('tr-TR').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
}

export function CatalogPage() {
  const { t, lang } = useApp();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const cat = (params.get('cat') ?? 'all') as Category | 'all';
  const method = params.get('method') ?? '';
  const oven = (params.get('oven') ?? '') as OvenType | '';
  const maxH = Number(params.get('maxh') ?? '0');
  const hyd = (params.get('hyd') ?? 'any') as Hyd;

  const set = (k: string, v: string) =>
    setParams(
      (p) => {
        const n = new URLSearchParams(p);
        if (v && v !== 'all' && v !== 'any' && v !== '0') n.set(k, v);
        else n.delete(k);
        return n;
      },
      { replace: true },
    );

  const results = useMemo(() => {
    const nq = norm(q.trim());
    return SUMMARIES.filter((s) => {
      const r = s.recipe;
      if (cat !== 'all' && r.category !== cat) return false;
      if (nq) {
        const hay = norm([r.code, r.name.tr, r.name.en, r.description.tr, r.description.en].join(' '));
        if (!nq.split(/\s+/).every((w) => hay.includes(w))) return false;
      }
      if (method) {
        if ((BUILDS as string[]).includes(method)) {
          if (!isBuildSupported(r, method as Build)) return false;
        } else if (!isProcessSupported(r, method as Process)) return false;
      }
      if (oven && !r.ovenTypes.includes(oven)) return false;
      if (maxH > 0 && s.total[0] > maxH * 60) return false;
      if (hyd === 'low' && !(s.hydration < 60)) return false;
      if (hyd === 'mid' && !(s.hydration >= 60 && s.hydration <= 70)) return false;
      if (hyd === 'high' && !(s.hydration > 70)) return false;
      return true;
    });
  }, [q, cat, method, oven, maxH, hyd]);

  const filtersOn = Boolean(method || oven || maxH > 0 || hyd !== 'any' || q || cat !== 'all');

  return (
    <div className="stack">
      <PageHead title={t.catalog.title} lead={t.catalog.lead} />
      <div className="field">
        <label htmlFor="catalog-search">{t.catalog.searchLabel}</label>
        <div className="suffix-wrap">
          <input
            id="catalog-search"
            className="input"
            type="search"
            value={q}
            placeholder={t.catalog.searchPlaceholderHint}
            onChange={(e) => set('q', e.target.value)}
            autoComplete="off"
          />
          <span className="suffix" aria-hidden="true">
            <Icon name="search" size={18} />
          </span>
        </div>
      </div>
      <Segmented<Category | 'all'>
        legend={t.catalog.category}
        hideLegend
        value={cat}
        onChange={(v) => set('cat', v)}
        options={(['all', 'pizza', 'turkish', 'bread'] as const).map((c) => ({ value: c, label: t.categories[c] }))}
      />
      <details className="disclosure" open={Boolean(method || oven || maxH > 0 || hyd !== 'any')}>
        <summary>
          <span className="row">
            <Icon name="menu" /> {t.catalog.filters}
          </span>
        </summary>
        <div className="disclosure-body grid-2">
          <SelectField
            label={t.catalog.method}
            value={method}
            onChange={(v) => set('method', v)}
            options={[
              { value: '', label: t.common.all },
              ...BUILDS.map((b) => ({ value: b, label: BUILD_LABELS[b][lang] })),
              ...PROCESSES.filter((p) => p !== 'standard').map((p) => ({ value: p, label: PROCESS_LABELS[p][lang] })),
            ]}
          />
          <SelectField
            label={t.catalog.oven}
            value={oven}
            onChange={(v) => set('oven', v)}
            options={[{ value: '', label: t.common.all }, ...OVEN_TYPES.map((o) => ({ value: o, label: t.ovenTypes[o] }))]}
          />
          <SelectField
            label={t.catalog.maxTime}
            value={String(maxH)}
            onChange={(v) => set('maxh', v)}
            options={[
              { value: '0', label: t.catalog.anyTime },
              ...[3, 6, 12, 24].map((h) => ({ value: String(h), label: t.catalog.upTo(h) })),
            ]}
          />
          <SelectField<Hyd>
            label={t.catalog.hydration}
            value={hyd}
            onChange={(v) => set('hyd', v)}
            options={[
              { value: 'any', label: t.catalog.anyHydration },
              { value: 'low', label: t.catalog.hydrationLow },
              { value: 'mid', label: t.catalog.hydrationMid },
              { value: 'high', label: t.catalog.hydrationHigh },
            ]}
          />
        </div>
      </details>
      <div className="row-between">
        <p className="small muted" role="status" aria-live="polite">
          {t.catalog.results(results.length)}
        </p>
        {filtersOn && (
          <Button size="sm" variant="ghost" icon="x" onClick={() => setParams({}, { replace: true })}>
            {t.catalog.clearFilters}
          </Button>
        )}
      </div>
      {results.length === 0 ? (
        <Empty icon="search">{t.catalog.noResults}</Empty>
      ) : (
        <ul className="recipe-grid" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {results.map((s) => (
            <li key={s.recipe.code}>
              <Link to={`/recipes/${s.recipe.code}`} className="recipe-card">
                <div className="art">
                  <Illustration recipe={s.recipe} decorative />
                </div>
                <div className="body">
                  <span className="code">{s.recipe.code}</span>
                  <h3>{s.recipe.name[lang]}</h3>
                  <p className="small muted" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {s.recipe.description[lang]}
                  </p>
                  <div className="meta">
                    <span className="chip">{formatPercent(s.hydration, lang, 0)}</span>
                    <span className="chip">
                      <Icon name="clock" size={14} /> {formatDurationRange(s.prep[0], s.prep[1], lang)}
                    </span>
                    {s.recipe.reference && <span className="chip ok">{t.catalog.reference}</span>}
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
