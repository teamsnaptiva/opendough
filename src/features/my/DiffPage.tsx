import { Link, useParams, useSearchParams } from 'react-router';
import { useApp } from '../../app/AppContext';
import { Icon } from '../../components/Icon';
import { Notice, PageHead, SelectField, TableWrap } from '../../components/ui';
import { findRecipe } from '../../catalog';
import { BUILD_LABELS, PROCESS_LABELS, YEAST_LABELS } from '../../domain/labels';
import { formatGrams, formatNumber, formatPercent, formatSigned } from '../../domain/numbers';
import { diffConfigs, type MethodChange, type RecipeVersion } from '../../domain/versions';
import { formatDate } from '../../lib/format';
import { useLive } from '../../lib/useLive';
import { getSavedRecipe, listVersions } from '../../storage/repo';
import { NotFound } from '../NotFound';

function cls(v: number | null): string {
  if (v === null || Math.abs(v) < 1e-9) return 'r';
  return v > 0 ? 'r pos' : 'r neg';
}

export function DiffPage() {
  const { id = '' } = useParams();
  const { t, lang } = useApp();
  const [params, setParams] = useSearchParams();
  const { data: saved, loading } = useLive(() => getSavedRecipe(id), [id], ['recipes']);
  const { data: versions } = useLive(() => listVersions(id), [id], ['versions']);
  if (loading || !versions) return null;
  if (!saved) return <NotFound />;
  const catalog = findRecipe(saved.code);
  if (!catalog || versions.length === 0) return <NotFound />;
  const cur = versions.find((v) => v.id === saved.currentVersionId) ?? versions[versions.length - 1]!;
  const prev = versions.length > 1 ? versions[versions.length - 2]! : cur;
  const a = versions.find((v) => v.id === params.get('a')) ?? (cur.id === prev.id ? cur : prev);
  const b = versions.find((v) => v.id === params.get('b')) ?? cur;
  const d = diffConfigs(catalog, a.config, b.config);
  const set = (k: 'a' | 'b', v: string) =>
    setParams(
      (p) => {
        const n = new URLSearchParams(p);
        n.set(k, v);
        return n;
      },
      { replace: true },
    );
  const label = (v: RecipeVersion) => `${t.my.version(v.number)} · ${formatDate(v.createdAt, lang)}${v.note ? ` · ${v.note}` : ''}`;
  const doughRows = d.rows.filter((r) => r.section === 'dough');
  const sectionRows = d.rows.filter((r) => r.section !== 'dough');
  const methodValue = (m: MethodChange, raw: string): string => {
    const v = JSON.parse(raw) as unknown;
    if (m.field === 'build' && typeof v === 'string') return BUILD_LABELS[v as keyof typeof BUILD_LABELS]?.[lang] ?? v;
    if (m.field === 'process' && typeof v === 'string') return PROCESS_LABELS[v as keyof typeof PROCESS_LABELS]?.[lang] ?? v;
    if (m.field === 'yeastType' && typeof v === 'string') return YEAST_LABELS[v as keyof typeof YEAST_LABELS]?.[lang] ?? v;
    if (typeof v === 'number') return formatNumber(v, lang, 4);
    if (v === null) return t.common.notSet;
    if (m.field === 'pan' && typeof v === 'object') {
      const p = v as { shape: string; widthCm?: number; depthCm?: number; diameterCm?: number };
      return p.shape === 'rect'
        ? `${formatNumber(p.widthCm ?? 0, lang)} × ${formatNumber(p.depthCm ?? 0, lang)} cm`
        : `Ø ${formatNumber(p.diameterCm ?? 0, lang)} cm`;
    }
    if (m.field === 'buildParams' && typeof v === 'object') {
      const p = v as Record<string, unknown>;
      return Object.entries(p)
        .filter(([, x]) => typeof x === 'number')
        .map(([k, x]) => `${k} ${formatNumber(x as number, lang, 3)}`)
        .join(', ');
    }
    return raw;
  };

  return (
    <div className="stack">
      <Link to={`/my/${saved.id}`} className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }}>
        <Icon name="left" size={16} /> {saved.name}
      </Link>
      <PageHead title={t.diff.title} />
      <div className="grid-2">
        <SelectField label={t.diff.pickA} value={a.id} onChange={(v) => set('a', v)} options={versions.map((v) => ({ value: v.id, label: label(v) }))} />
        <SelectField label={t.diff.pickB} value={b.id} onChange={(v) => set('b', v)} options={versions.map((v) => ({ value: v.id, label: label(v) }))} />
      </div>

      <section className="card stack-sm" aria-labelledby="d-scale">
        <h2 id="d-scale">{t.diff.scaleTitle}</h2>
        {d.scaleChanged &&
          a.config.scale.mode === 'target' &&
          b.config.scale.mode === 'target' &&
          a.config.scale.count === b.config.scale.count &&
          a.config.scale.pieceWeight === b.config.scale.pieceWeight && <Notice>{t.diff.targetNote}</Notice>}
        {!d.scaleChanged ? (
          <p className="small muted">{t.diff.scaleNone}</p>
        ) : (
          <TableWrap>
            <table className="table">
              <thead>
                <tr>
                  <th scope="col" />
                  <th scope="col" className="r">
                    A
                  </th>
                  <th scope="col" className="r">
                    B
                  </th>
                  <th scope="col" className="r">
                    {t.diff.deltaG}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">{t.diff.count}</th>
                  <td className="r">{d.scale.countA}</td>
                  <td className="r">{d.scale.countB}</td>
                  <td className={cls(d.scale.countB - d.scale.countA)}>{formatSigned(d.scale.countB - d.scale.countA, lang, 0)}</td>
                </tr>
                <tr>
                  <th scope="row">{t.diff.flour}</th>
                  <td className="r">{formatGrams(d.scale.flourA, lang)}</td>
                  <td className="r">{formatGrams(d.scale.flourB, lang)}</td>
                  <td className={cls(d.scale.flourB - d.scale.flourA)}>{formatSigned(d.scale.flourB - d.scale.flourA, lang, 1)}</td>
                </tr>
                <tr>
                  <th scope="row">{t.diff.totalDough}</th>
                  <td className="r">{formatGrams(d.scale.totalA, lang)}</td>
                  <td className="r">{formatGrams(d.scale.totalB, lang)}</td>
                  <td className={cls(d.scale.totalB - d.scale.totalA)}>{formatSigned(d.scale.totalB - d.scale.totalA, lang, 1)}</td>
                </tr>
                <tr>
                  <th scope="row">{t.diff.perPiece}</th>
                  <td className="r">{formatGrams(d.scale.perPieceA, lang)}</td>
                  <td className="r">{formatGrams(d.scale.perPieceB, lang)}</td>
                  <td className={cls(d.scale.perPieceB - d.scale.perPieceA)}>{formatSigned(d.scale.perPieceB - d.scale.perPieceA, lang, 1)}</td>
                </tr>
              </tbody>
            </table>
          </TableWrap>
        )}
      </section>

      <section className="card stack-sm" aria-labelledby="d-ratio">
        <h2 id="d-ratio">{t.diff.ratioTitle}</h2>
        {!d.ratioChanged && <p className="small muted">{t.diff.ratioNone}</p>}
        <TableWrap>
          <table className="table">
            <thead>
              <tr>
                <th scope="col">{t.recipe.ingredient}</th>
                <th scope="col" className="r">
                  {t.diff.gramsA}
                </th>
                <th scope="col" className="r">
                  {t.diff.gramsB}
                </th>
                <th scope="col" className="r">
                  {t.diff.deltaG}
                </th>
                <th scope="col" className="r">
                  {t.diff.pctA}
                </th>
                <th scope="col" className="r">
                  {t.diff.pctB}
                </th>
                <th scope="col" className="r">
                  {t.diff.deltaPct}
                </th>
                <th scope="col" className="r">
                  {t.diff.ratioEffect}
                </th>
                <th scope="col" className="r">
                  {t.diff.scaleEffect}
                </th>
              </tr>
            </thead>
            <tbody>
              {doughRows.map((r) => (
                <tr key={r.id}>
                  <th scope="row">{r.name[lang]}</th>
                  <td className="r">{r.gramsA === null ? '–' : formatGrams(r.gramsA, lang)}</td>
                  <td className="r">{r.gramsB === null ? '–' : formatGrams(r.gramsB, lang)}</td>
                  <td className={cls(r.deltaGrams)}>{r.deltaGrams === null ? '–' : formatSigned(r.deltaGrams, lang, 2)}</td>
                  <td className="r">{r.pctA === null ? '–' : formatPercent(r.pctA, lang, 2)}</td>
                  <td className="r">{r.pctB === null ? '–' : formatPercent(r.pctB, lang, 2)}</td>
                  <td className={cls(r.deltaPct)}>{r.deltaPct === null ? '–' : formatSigned(r.deltaPct, lang, 2)}</td>
                  <td className={cls(r.ratioEffect)}>{r.ratioEffect === null ? '–' : formatSigned(r.ratioEffect, lang, 2)}</td>
                  <td className={cls(r.scaleEffect)}>{r.scaleEffect === null ? '–' : formatSigned(r.scaleEffect, lang, 2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
        <p className="tiny muted">{t.diff.effectHelp}</p>
      </section>

      {d.methods.length > 0 && (
        <section className="card stack-sm" aria-labelledby="d-method">
          <h2 id="d-method">{t.diff.methodTitle}</h2>
          <ul className="clean">
            {d.methods.map((m) => (
              <li key={m.field} className="small">
                <strong>{t.diff.fields[m.field]}: </strong>
                {methodValue(m, m.a)} → {methodValue(m, m.b)}
              </li>
            ))}
          </ul>
        </section>
      )}

      {sectionRows.length > 0 && (
        <section className="card stack-sm" aria-labelledby="d-sec">
          <h2 id="d-sec">{t.diff.sections}</h2>
          <TableWrap>
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">{t.recipe.ingredient}</th>
                  <th scope="col" className="r">
                    {t.diff.gramsA}
                  </th>
                  <th scope="col" className="r">
                    {t.diff.gramsB}
                  </th>
                  <th scope="col" className="r">
                    {t.diff.deltaG}
                  </th>
                </tr>
              </thead>
              <tbody>
                {sectionRows.map((r) => (
                  <tr key={r.id}>
                    <th scope="row">{r.name[lang]}</th>
                    <td className="r">{r.gramsA === null ? '–' : formatGrams(r.gramsA, lang)}</td>
                    <td className="r">{r.gramsB === null ? '–' : formatGrams(r.gramsB, lang)}</td>
                    <td className={cls(r.deltaGrams)}>{formatSigned(r.deltaGrams ?? 0, lang, 2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        </section>
      )}
      {a.id === b.id && <Notice>{t.recipe.noChanges}</Notice>}
    </div>
  );
}
