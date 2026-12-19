import { Link, useSearchParams } from 'react-router';
import { useApp } from '../../app/AppContext';
import { Icon } from '../../components/Icon';
import { Notice, PageHead, SelectField, TableWrap } from '../../components/ui';
import { findRecipe } from '../../catalog';
import { SCORE_KEYS, type Bake } from '../../domain/bakes';
import { computeRecipe } from '../../domain/compute';
import { BUILD_LABELS, PROCESS_LABELS } from '../../domain/labels';
import { formatNumber, formatPercent } from '../../domain/numbers';
import { formatDateTime } from '../../lib/format';
import { useLive } from '../../lib/useLive';
import { listBakes } from '../../storage/repo';
import { Photo } from './Photo';

function formulaOf(b: Bake): Map<string, { name: { tr: string; en: string }; pct: number }> {
  const r = findRecipe(b.code);
  const m = new Map<string, { name: { tr: string; en: string }; pct: number }>();
  if (!r) return m;
  const c = computeRecipe(r, b.config);
  for (const l of c.overall) if (l.pct !== null) m.set(l.id, { name: l.name, pct: l.pct });
  return m;
}

export function ComparePage() {
  const { t, lang } = useApp();
  const [params, setParams] = useSearchParams();
  const { data: bakes } = useLive(listBakes, [], ['bakes']);
  if (!bakes) return null;
  const a = bakes.find((b) => b.id === params.get('a'));
  const b = bakes.find((x) => x.id === params.get('b'));
  const opts = [{ value: '', label: t.common.choose }, ...bakes.map((x) => ({ value: x.id, label: `${x.recipeName} · ${formatDateTime(x.date, lang)}` }))];
  const set = (k: 'a' | 'b', v: string) =>
    setParams(
      (p) => {
        const n = new URLSearchParams(p);
        if (v) n.set(k, v);
        else n.delete(k);
        return n;
      },
      { replace: true },
    );
  const fa = a ? formulaOf(a) : new Map();
  const fb = b ? formulaOf(b) : new Map();
  const ids = [...new Set([...fa.keys(), ...fb.keys()])];
  const val = (x: number | null | undefined, unit = '') => (x === null || x === undefined ? '–' : `${formatNumber(x, lang)}${unit}`);

  return (
    <div className="stack">
      <Link to="/bakes" className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }}>
        <Icon name="left" size={16} /> {t.bakes.title}
      </Link>
      <PageHead title={t.compare.title} />
      <div className="grid-2">
        <SelectField label="A" value={a?.id ?? ''} onChange={(v) => set('a', v)} options={opts} />
        <SelectField label="B" value={b?.id ?? ''} onChange={(v) => set('b', v)} options={opts} />
      </div>
      {!a || !b ? (
        <Notice>{t.compare.pick}</Notice>
      ) : (
        <>
          <section className="stack-sm" aria-labelledby="cmp-photos">
            <h2 id="cmp-photos">{t.compare.photos}</h2>
            <div className="compare-grid">
              {[a, b].map((x, i) => (
                <div key={x.id} className="stack-sm">
                  <Link to={`/bakes/${x.id}`} className="strong">
                    {i === 0 ? 'A' : 'B'} · {x.recipeName}
                  </Link>
                  {x.photoIds[0] ? (
                    <div className="photo">
                      <Photo id={x.photoIds[0]} alt={t.bakes.photoAlt(x.recipeName, 1)} />
                    </div>
                  ) : (
                    <p className="small muted">{t.compare.noPhotos}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
          <section className="card stack-sm" aria-labelledby="cmp-formula">
            <h2 id="cmp-formula">{t.compare.formula}</h2>
            <TableWrap>
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">{t.recipe.ingredient}</th>
                    <th scope="col" className="r">
                      A
                    </th>
                    <th scope="col" className="r">
                      B
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {ids.map((id) => {
                    const x = fa.get(id);
                    const y = fb.get(id);
                    return (
                      <tr key={id}>
                        <th scope="row">{(x ?? y)!.name[lang]}</th>
                        <td className="r">{x ? formatPercent(x.pct, lang, 2) : '–'}</td>
                        <td className="r">{y ? formatPercent(y.pct, lang, 2) : '–'}</td>
                      </tr>
                    );
                  })}
                  <tr>
                    <th scope="row">{t.compare.method}</th>
                    <td className="r">
                      {BUILD_LABELS[a.config.build][lang]} · {PROCESS_LABELS[a.config.process][lang]}
                    </td>
                    <td className="r">
                      {BUILD_LABELS[b.config.build][lang]} · {PROCESS_LABELS[b.config.process][lang]}
                    </td>
                  </tr>
                </tbody>
              </table>
            </TableWrap>
          </section>
          <section className="card stack-sm" aria-labelledby="cmp-time">
            <h2 id="cmp-time">{t.compare.timing}</h2>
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
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">{t.common.date}</th>
                    <td className="r">{formatDateTime(a.date, lang)}</td>
                    <td className="r">{formatDateTime(b.date, lang)}</td>
                  </tr>
                  <tr>
                    <th scope="row">{t.bakes.totalMinutes}</th>
                    <td className="r">{val(a.totalMinutes)}</td>
                    <td className="r">{val(b.totalMinutes)}</td>
                  </tr>
                  <tr>
                    <th scope="row">{t.bakes.bakeMinutes}</th>
                    <td className="r">{val(a.bakeMinutes)}</td>
                    <td className="r">{val(b.bakeMinutes)}</td>
                  </tr>
                  <tr>
                    <th scope="row">{t.bakes.ovenTemp}</th>
                    <td className="r">{val(a.ovenTempC)}</td>
                    <td className="r">{val(b.ovenTempC)}</td>
                  </tr>
                  <tr>
                    <th scope="row">{t.bakes.roomTemp}</th>
                    <td className="r">{val(a.roomTempC)}</td>
                    <td className="r">{val(b.roomTempC)}</td>
                  </tr>
                  <tr>
                    <th scope="row">{t.compare.oven}</th>
                    <td className="r">{a.ovenName || '–'}</td>
                    <td className="r">{b.ovenName || '–'}</td>
                  </tr>
                  <tr>
                    <th scope="row">{t.compare.flourUsed}</th>
                    <td className="r">{a.flourName || '–'}</td>
                    <td className="r">{b.flourName || '–'}</td>
                  </tr>
                </tbody>
              </table>
            </TableWrap>
          </section>
          <section className="card stack-sm" aria-labelledby="cmp-scores">
            <h2 id="cmp-scores">{t.compare.scores}</h2>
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
                  </tr>
                </thead>
                <tbody>
                  {SCORE_KEYS.map((k) => (
                    <tr key={k}>
                      <th scope="row">{t.bakes.scoreKeys[k]}</th>
                      <td className="r">{a.scores[k] ?? t.bakes.notRated}</td>
                      <td className="r">{b.scores[k] ?? t.bakes.notRated}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
          </section>
          <Notice kind="warn">{t.compare.correlation}</Notice>
        </>
      )}
    </div>
  );
}
