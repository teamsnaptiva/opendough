import { useState } from 'react';
import { useApp } from '../../app/AppContext';
import { Disclosure, Empty, Notice, PageHead, SelectField, TableWrap, TextField } from '../../components/ui';
import { CATALOG, findRecipe } from '../../catalog';
import { SCORE_KEYS, type ScoreKey } from '../../domain/bakes';
import { formatNumber } from '../../domain/numbers';
import { filterBakes, hydrationVsScore, scoreSeries, summaryByStyle } from '../../domain/stats';
import { formatDateTime } from '../../lib/format';
import { useLive } from '../../lib/useLive';
import { listBakes } from '../../storage/repo';
import { BarChart, LineChart, ScatterChart } from './charts';

export function InsightsPage() {
  const { t, lang } = useApp();
  const { data: bakes } = useLive(listBakes, [], ['bakes']);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [style, setStyle] = useState('');
  const [key, setKey] = useState<ScoreKey>('overall');
  const filtered = filterBakes(bakes ?? [], { from: from || null, to: to || null, codes: style ? [style] : [] });
  const series = scoreSeries(filtered, key);
  const byStyle = summaryByStyle(filtered)
    .filter((s) => s.scores[key].n > 0)
    .map((s) => ({ label: findRecipe(s.code)?.name[lang] ?? s.code, value: s.scores[key].mean!, n: s.scores[key].n, bakes: s.bakes, code: s.code }));
  const scatter = hydrationVsScore(filtered, key);
  const codes = [...new Set((bakes ?? []).map((b) => b.code))];
  const scoreLabel = t.bakes.scoreKeys[key];

  return (
    <div className="stack">
      <PageHead title={t.insights.title} lead={t.insights.lead} />
      <Notice kind="warn">{t.insights.disclaimer}</Notice>
      <section className="card grid-2" aria-label={t.catalog.filters}>
        <TextField label={t.insights.from} type="date" value={from} onChange={setFrom} />
        <TextField label={t.insights.to} type="date" value={to} onChange={setTo} />
        <SelectField
          label={t.insights.style}
          value={style}
          onChange={setStyle}
          options={[
            { value: '', label: t.bakes.filterAll },
            ...CATALOG.filter((r) => codes.includes(r.code)).map((r) => ({ value: r.code, label: `${r.code} · ${r.name[lang]}` })),
          ]}
        />
        <SelectField<ScoreKey>
          label={t.insights.score}
          value={key}
          onChange={setKey}
          options={SCORE_KEYS.map((k) => ({ value: k, label: t.bakes.scoreKeys[k] }))}
        />
      </section>
      {series.length === 0 ? (
        <Empty icon="chart">{t.insights.empty}</Empty>
      ) : (
        <>
          <section className="card stack-sm" aria-labelledby="ins-time">
            <div className="row-between">
              <h2 id="ins-time">
                {t.insights.overTime} · {scoreLabel}
              </h2>
              <span className="chip">{t.common.sampleSize(series.length)}</span>
            </div>
            <LineChart points={series} label={t.insights.chartLabel(`${t.insights.overTime}, ${scoreLabel}`, series.length)} />
            <Disclosure title={t.insights.showTable}>
              <TableWrap>
                <table className="table">
                  <caption className="sr-only">{t.insights.overTime}</caption>
                  <thead>
                    <tr>
                      <th scope="col">{t.common.date}</th>
                      <th scope="col">{t.insights.style}</th>
                      <th scope="col" className="r">
                        {scoreLabel}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {series.map((p) => (
                      <tr key={p.bakeId}>
                        <td>{formatDateTime(p.date, lang)}</td>
                        <td>{findRecipe(p.code)?.name[lang] ?? p.code}</td>
                        <td className="r">{p.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableWrap>
            </Disclosure>
          </section>
          <section className="card stack-sm" aria-labelledby="ins-style">
            <h2 id="ins-style">
              {t.insights.byStyle} · {scoreLabel}
            </h2>
            <BarChart
              rows={byStyle}
              label={t.insights.chartLabel(
                t.insights.byStyle,
                byStyle.reduce((s, r) => s + r.n, 0),
              )}
            />
            <Disclosure title={t.insights.showTable}>
              <TableWrap>
                <table className="table">
                  <caption className="sr-only">{t.insights.byStyle}</caption>
                  <thead>
                    <tr>
                      <th scope="col">{t.insights.style}</th>
                      <th scope="col" className="r">
                        {t.insights.mean}
                      </th>
                      <th scope="col" className="r">
                        {t.insights.rated}
                      </th>
                      <th scope="col" className="r">
                        {t.insights.bakes}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {byStyle.map((r) => (
                      <tr key={r.code}>
                        <td>{r.label}</td>
                        <td className="r">{formatNumber(r.value, lang, 2)}</td>
                        <td className="r">{r.n}</td>
                        <td className="r">{r.bakes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableWrap>
            </Disclosure>
          </section>
          {scatter.length > 0 && (
            <section className="card stack-sm" aria-labelledby="ins-hyd">
              <div className="row-between">
                <h2 id="ins-hyd">
                  {t.insights.hydrationVs} · {scoreLabel}
                </h2>
                <span className="chip">{t.common.sampleSize(scatter.length)}</span>
              </div>
              <ScatterChart points={scatter} xLabel={t.insights.hydration} label={t.insights.chartLabel(t.insights.hydrationVs, scatter.length)} />
              <Disclosure title={t.insights.showTable}>
                <TableWrap>
                  <table className="table">
                    <caption className="sr-only">{t.insights.hydrationVs}</caption>
                    <thead>
                      <tr>
                        <th scope="col" className="r">
                          {t.insights.hydration}
                        </th>
                        <th scope="col" className="r">
                          {scoreLabel}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {scatter.map((p) => (
                        <tr key={p.bakeId}>
                          <td className="r">{formatNumber(p.x, lang, 1)}</td>
                          <td className="r">{p.y}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </TableWrap>
              </Disclosure>
            </section>
          )}
        </>
      )}
    </div>
  );
}
