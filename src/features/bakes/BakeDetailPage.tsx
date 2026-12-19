import { Link, useNavigate, useParams } from 'react-router';
import { useApp } from '../../app/AppContext';
import { Icon } from '../../components/Icon';
import { Button, Notice, PageHead, TableWrap, useFeedback } from '../../components/ui';
import { findRecipe } from '../../catalog';
import { actualDeviations, SCORE_KEYS } from '../../domain/bakes';
import { BUILD_LABELS, PROCESS_LABELS } from '../../domain/labels';
import { formatGrams, formatNumber, formatPercent, formatSigned } from '../../domain/numbers';
import { saveDraft } from '../../lib/drafts';
import { formatDateTime } from '../../lib/format';
import { useLive } from '../../lib/useLive';
import { deleteBake, getBake, listAll } from '../../storage/repo';
import { NotFound } from '../NotFound';
import { Photo } from './Photo';

export function BakeDetailPage() {
  const { id = '' } = useParams();
  const { t, lang } = useApp();
  const { confirm, toast, storageFailed } = useFeedback();
  const navigate = useNavigate();
  const { data: bake, loading } = useLive(() => getBake(id), [id], ['bakes']);
  const { data: experiments } = useLive(() => listAll('experiments'), [], ['experiments']);
  if (loading) return null;
  if (!bake) return <NotFound />;
  const recipe = findRecipe(bake.code);
  const devs = actualDeviations(bake);
  const exp = experiments?.find((e) => e.id === bake.experimentId);
  const pct = (id2: string) => bake.config.pcts[id2];

  const remove = async () => {
    const ok = await confirm({ message: t.bakes.deleteConfirm, confirmLabel: t.common.delete, danger: true });
    if (!ok) return;
    try {
      await deleteBake(bake.id);
      toast(t.common.deleted);
      navigate('/bakes');
    } catch (e) {
      storageFailed(e);
    }
  };

  return (
    <div className="stack">
      <Link to="/bakes" className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }}>
        <Icon name="left" size={16} /> {t.bakes.title}
      </Link>
      <PageHead
        title={bake.recipeName}
        lead={`${formatDateTime(bake.date, lang)} · ${bake.code}${recipe ? ` · ${recipe.name[lang]}` : ''}`}
        actions={
          <>
            <Link className="btn btn-secondary btn-sm" to={`/bakes/${bake.id}/edit`}>
              <Icon name="edit" size={16} /> {t.common.edit}
            </Link>
            <Button size="sm" variant="ghost" icon="trash" onClick={() => void remove()}>
              {t.common.delete}
            </Button>
          </>
        }
      />
      {bake.photoIds.length > 0 && (
        <section className="photo-grid" aria-label={t.bakes.photos}>
          {bake.photoIds.map((p, i) => (
            <div key={p} className="photo">
              <Photo id={p} alt={t.bakes.photoAlt(bake.recipeName, i + 1)} />
            </div>
          ))}
        </section>
      )}
      <section className="card stack-sm">
        <h2>{t.bakes.scores}</h2>
        <div className="stat-row">
          {SCORE_KEYS.map((k) => (
            <div key={k} className="stat">
              <div className="label">{t.bakes.scoreKeys[k]}</div>
              <div className="value">{bake.scores[k] === null ? <span className="small muted">{t.bakes.notRated}</span> : `${bake.scores[k]}/10`}</div>
            </div>
          ))}
        </div>
      </section>
      <section className="card stack-sm">
        <h2>{t.compare.timing}</h2>
        <ul className="clean small">
          {bake.ovenName && (
            <li>
              <strong>{t.bakes.oven}: </strong>
              {bake.ovenName}
            </li>
          )}
          {bake.ovenTempC !== null && (
            <li>
              <strong>{t.bakes.ovenTemp}: </strong>
              {formatNumber(bake.ovenTempC, lang)}
            </li>
          )}
          {bake.bakeMinutes !== null && (
            <li>
              <strong>{t.bakes.bakeMinutes}: </strong>
              {formatNumber(bake.bakeMinutes, lang)}
            </li>
          )}
          {bake.totalMinutes !== null && (
            <li>
              <strong>{t.bakes.totalMinutes}: </strong>
              {formatNumber(bake.totalMinutes, lang)}
            </li>
          )}
          {bake.roomTempC !== null && (
            <li>
              <strong>{t.bakes.roomTemp}: </strong>
              {formatNumber(bake.roomTempC, lang)}
            </li>
          )}
          {bake.flourName && (
            <li>
              <strong>{t.bakes.flour}: </strong>
              {bake.flourName}
            </li>
          )}
          <li>
            <strong>{t.compare.method}: </strong>
            {BUILD_LABELS[bake.config.build][lang]} · {PROCESS_LABELS[bake.config.process][lang]}
          </li>
          {exp && (
            <li>
              <strong>{t.bakes.experiment}: </strong>
              <Link to={`/experiments?open=${exp.id}`}>{exp.title}</Link>
            </li>
          )}
        </ul>
      </section>
      <section className="card stack-sm">
        <h2>{t.bakes.snapshot}</h2>
        <p className="tiny muted">{t.bakes.snapshotHelp}</p>
        <TableWrap>
          <table className="table">
            <thead>
              <tr>
                <th scope="col">{t.recipe.ingredient}</th>
                <th scope="col" className="r">
                  {t.recipe.percent}
                </th>
                <th scope="col" className="r">
                  {t.bakes.planned}
                </th>
                <th scope="col" className="r">
                  {t.bakes.used}
                </th>
              </tr>
            </thead>
            <tbody>
              {bake.planned.map((l) => (
                <tr key={l.id}>
                  <th scope="row" style={{ fontWeight: 560 }}>
                    {l.name[lang]}
                  </th>
                  <td className="r">{pct(l.id) !== undefined && l.id !== 'yeast' ? formatPercent(pct(l.id)!, lang, 2) : ''}</td>
                  <td className="r">{formatGrams(l.grams, lang)}</td>
                  <td className="r strong">{formatGrams(bake.actual[l.id] ?? l.grams, lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
        <h3>{t.bakes.deviations}</h3>
        {devs.length === 0 ? (
          <p className="small muted">{t.bakes.noDeviations}</p>
        ) : (
          <ul className="bullets small">
            {devs.map((d) => (
              <li key={d.id}>
                {d.name[lang]}: {formatGrams(d.planned, lang)} → {formatGrams(d.actual, lang)} ({formatSigned(d.delta, lang, 1)} g)
              </li>
            ))}
          </ul>
        )}
      </section>
      {bake.pizzas.length > 0 && (
        <section className="card stack-sm">
          <h2>{t.bakes.pizzas}</h2>
          {bake.pizzas.map((p) => (
            <div key={p.id} className="card flat tint stack-sm" style={{ padding: 12 }}>
              <div className="row-between">
                <strong>{p.label}</strong>
                <span className="chip">{p.score === null ? t.bakes.notRated : `${p.score}/10`}</span>
              </div>
              {p.toppings && (
                <p className="small">
                  <strong>{t.bakes.toppings}: </strong>
                  {p.toppings}
                </p>
              )}
              {p.tasteNote && (
                <p className="small">
                  <strong>{t.bakes.taste}: </strong>
                  {p.tasteNote}
                </p>
              )}
            </div>
          ))}
        </section>
      )}
      {(bake.notes || bake.nextChange) && (
        <section className="card stack-sm">
          {bake.notes && (
            <>
              <h2>{t.bakes.notes}</h2>
              <p style={{ whiteSpace: 'pre-wrap' }}>{bake.notes}</p>
            </>
          )}
          {bake.nextChange && (
            <Notice icon="flask">
              <strong>{t.bakes.nextChange}: </strong>
              {bake.nextChange}
            </Notice>
          )}
        </section>
      )}
      <div className="row">
        {bake.recipeId ? (
          <Link className="btn btn-secondary" to={`/my/${bake.recipeId}`}>
            <Icon name="book" /> {t.bakes.viewRecipe}
          </Link>
        ) : null}
        {recipe && (
          <Button
            icon="rotate"
            onClick={() => {
              saveDraft(`catalog:${recipe.code}`, bake.config);
              navigate(`/recipes/${recipe.code}`);
            }}
          >
            {t.bakes.rebake}
          </Button>
        )}
      </div>
    </div>
  );
}
