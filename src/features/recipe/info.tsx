import { useApp } from '../../app/AppContext';
import { Icon } from '../../components/Icon';
import { Notice, TableWrap } from '../../components/ui';
import type { RecipeComputation } from '../../domain/compute';
import { formatNumber } from '../../domain/numbers';
import { buildTimeline } from '../../domain/schedule';
import type { CatalogRecipe } from '../../domain/types';
import { formatDate, formatDurationRange } from '../../lib/format';

export function StepsList({ comp }: { comp: RecipeComputation }) {
  const { t, lang } = useApp();
  let n = 0;
  return (
    <section aria-labelledby="steps-h" className="stack-sm">
      <h2 id="steps-h">{t.recipe.steps}</h2>
      <ol className="steps-list">
        {comp.flow.map((s) => {
          const parallel = s.during !== null;
          if (!parallel) n++;
          const mins = s.minutes[0] === s.minutes[1] ? formatNumber(s.minutes[0], lang) : `${formatNumber(s.minutes[0], lang)}–${formatNumber(s.minutes[1], lang)}`;
          return (
            <li key={s.id} className={`step-item${parallel ? ' parallel' : ''}`}>
              <span className="step-num" aria-hidden="true">
                {parallel ? <Icon name="clock" size={16} /> : n}
              </span>
              <div className="stack-sm" style={{ gap: 4, minWidth: 0 }}>
                <h3>
                  {parallel && <span className="chip">{t.recipe.alongside}</span>}
                  <span>{s.title[lang]}</span>
                  <span className="chip outline num">
                    {mins} {t.common.minutes}
                  </span>
                  {s.origin === 'method' && <span className="chip accent">{t.recipe.methodStep}</span>}
                </h3>
                <p>{s.text[lang]}</p>
                {s.perRound && <p className="tiny muted">{t.recipe.perRoundNote}</p>}
                {s.cue && (
                  <p className="step-cue">
                    <Icon name="info" size={16} />
                    <span>
                      <span className="sr-only">{t.recipe.cue}: </span>
                      {s.cue[lang]}
                    </span>
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function InfoTab({ recipe, comp }: { recipe: CatalogRecipe; comp: RecipeComputation }) {
  const { t, lang } = useApp();
  const tl = buildTimeline(comp.flow, { count: comp.dough?.count ?? recipe.defaultCount, capacity: 1, preheatMinutes: null });
  const r = (x: { min: number; max: number }) => `${formatNumber(x.min, lang)}–${formatNumber(x.max, lang)} °C`;
  return (
    <div className="stack">
      <section className="card stack-sm">
        <h2>{t.recipe.description}</h2>
        <p>{recipe.description[lang]}</p>
        <p className="small">
          <strong>{t.recipe.yield}: </strong>
          {recipe.yieldText[lang]}
        </p>
        <p className="small">
          <strong>{t.recipe.flourSpec}: </strong>
          {recipe.flourSpec[lang]}
        </p>
        <p className="small">
          <strong>{t.recipe.ovenTypesFor}: </strong>
          {recipe.ovenTypes.map((o) => t.ovenTypes[o]).join(', ')}
        </p>
      </section>
      <section className="card stack-sm">
        <h2>{t.recipe.temperatures}</h2>
        <div className="stat-row">
          <div className="stat">
            <div className="label">{t.recipe.doughTemp}</div>
            <div className="value small">{r(recipe.temperatures.doughC)}</div>
          </div>
          <div className="stat">
            <div className="label">{t.recipe.roomTemp}</div>
            <div className="value small">{r(recipe.temperatures.roomC)}</div>
          </div>
          <div className="stat">
            <div className="label">{t.recipe.bakeTemp}</div>
            <div className="value small">{r(recipe.temperatures.bakeC)}</div>
          </div>
          {recipe.temperatures.fridgeC && (
            <div className="stat">
              <div className="label">{t.recipe.fridgeTemp}</div>
              <div className="value small">{r(recipe.temperatures.fridgeC)}</div>
            </div>
          )}
        </div>
        <p className="small">
          <strong>{t.recipe.timeRange}: </strong>
          {t.recipe.prepTime} {formatDurationRange(tl.prep[0], tl.prep[1], lang)} · {t.recipe.totalTime}{' '}
          {formatDurationRange(tl.total[0], tl.total[1], lang)}
        </p>
      </section>
      <section className="card stack-sm">
        <h2>{t.recipe.cues}</h2>
        <ul className="bullets">
          {recipe.cues.map((c) => (
            <li key={c.en}>{c[lang]}</li>
          ))}
        </ul>
      </section>
      <section className="card stack-sm">
        <h2>{t.recipe.equipment}</h2>
        <ul className="bullets">
          {recipe.equipment.map((c) => (
            <li key={c.en}>{c[lang]}</li>
          ))}
        </ul>
      </section>
      <section className="card stack-sm">
        <h2>{t.recipe.baking}</h2>
        <p>{recipe.bakeNotes[lang]}</p>
      </section>
      <section className="card stack-sm">
        <h2>{t.recipe.troubleshooting}</h2>
        <TableWrap>
          <table className="table">
            <thead>
              <tr>
                <th scope="col">{t.recipe.problem}</th>
                <th scope="col">{t.recipe.fix}</th>
              </tr>
            </thead>
            <tbody>
              {recipe.troubleshooting.map((x) => (
                <tr key={x.problem.en}>
                  <th scope="row" style={{ fontWeight: 650 }}>
                    {x.problem[lang]}
                  </th>
                  <td>{x.fix[lang]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      </section>
      <section className="card stack-sm">
        <h2>
          <span className="row">
            <Icon name="shield" /> {t.recipe.safety}
          </span>
        </h2>
        <ul className="bullets">
          {recipe.safety.map((c) => (
            <li key={c.en}>{c[lang]}</li>
          ))}
        </ul>
      </section>
      <section className="card stack-sm">
        <h2>{t.recipe.sources}</h2>
        {recipe.gi && (
          <Notice icon="shield">
            <strong>{t.recipe.gi}: </strong>
            <a href={recipe.gi.url} target="_blank" rel="noopener noreferrer">
              {t.recipe.giLine(recipe.gi.name, recipe.gi.number, formatDate(recipe.gi.registered, lang), recipe.gi.holder)}
            </a>
          </Notice>
        )}
        <ul className="clean">
          {recipe.sources.map((s) => (
            <li key={s.url} className="card flat tint" style={{ padding: 12 }}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="strong wrap-anywhere">
                {s.title}
              </a>
              <p className="small muted">
                {s.publisher} · {t.recipe.sourceChecked(formatDate(s.checked, lang))}
              </p>
              <p className="small">{s.supports[lang]}</p>
            </li>
          ))}
        </ul>
        <h3>{t.recipe.adaptation}</h3>
        <p className="small">{recipe.adaptation[lang]}</p>
        <Notice>{t.recipe.notKitchenTested}</Notice>
      </section>
    </div>
  );
}
