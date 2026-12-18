import { Link } from 'react-router';
import { useApp } from '../../app/AppContext';
import { Icon } from '../../components/Icon';
import { illustrationUrl } from '../../components/Illustration';
import { Notice, PageHead } from '../../components/ui';
import { CATALOG, findRecipe } from '../../catalog';
import { currentStep, remainingMs, stepState } from '../../domain/session';
import type { Category } from '../../domain/types';
import { formatCountdown, formatDate } from '../../lib/format';
import { useLive } from '../../lib/useLive';
import { useNow } from '../../lib/useNow';
import { getSession, listBakes, listRecipes } from '../../storage/repo';

const CATS: Category[] = ['pizza', 'turkish', 'bread'];
const BACKUP_INTERVAL = 14 * 86_400_000;

function ActiveSession() {
  const { t, lang } = useApp();
  const { data: s } = useLive(getSession, [], ['session']);
  const now = useNow(1000);
  if (!s || s.finishedAt !== null) return null;
  const st = currentStep(s);
  if (!st) return null;
  const state = stepState(st, now);
  return (
    <section className="card stack-sm" aria-labelledby="active-h" style={{ borderColor: 'var(--accent)' }}>
      <div className="row-between">
        <div className="stack-sm" style={{ gap: 2, minWidth: 0 }}>
          <h2 id="active-h" className="small muted">
            {t.home.activeSession}
          </h2>
          <p className="strong wrap-anywhere">{s.recipeName}</p>
          <p className="small">
            {t.home.stepOf(s.current + 1, s.steps.length)} · {st.title[lang]}
            {state !== 'waiting' && (
              <span className="num strong">
                {' '}
                · {state === 'overdue' ? '+' : ''}
                {formatCountdown(remainingMs(st, now))}
              </span>
            )}
          </p>
        </div>
        <Link to="/bake" className="btn btn-primary">
          <Icon name="play" /> {t.home.resume}
        </Link>
      </div>
    </section>
  );
}

export function HomePage() {
  const { t, lang, settings } = useApp();
  const { data: recipes } = useLive(listRecipes, [], ['recipes']);
  const { data: bakes } = useLive(listBakes, [], ['bakes']);
  const now = useNow(60_000);
  const active = (recipes ?? []).filter((r) => !r.archived);
  const favorites = active.filter((r) => r.favorite);
  const hasData = (recipes?.length ?? 0) + (bakes?.length ?? 0) > 0;
  const backupDue = hasData && (settings.lastBackupAt === null || now - settings.lastBackupAt > BACKUP_INTERVAL);

  return (
    <div className="stack-lg">
      <header className="hero">
        <div className="hero-art">
          <img src={`${import.meta.env.BASE_URL}illustrations/hero.webp`} alt="" width={800} height={600} decoding="async" />
        </div>
        <PageHead title={t.home.title} lead={t.home.lead} />
      </header>
      <ActiveSession />
      {backupDue && (
        <Notice kind="warn" icon="download">
          <div className="row-between">
            <span>{t.home.backupReminder}</span>
            <Link to="/settings" className="btn btn-secondary btn-sm">
              {t.home.backupNow}
            </Link>
          </div>
        </Notice>
      )}

      <section className="stack" aria-labelledby="styles-h">
        <div className="row-between">
          <h2 id="styles-h">{t.home.chooseStyle}</h2>
          <Link to="/recipes" className="btn btn-ghost btn-sm">
            {t.home.allRecipes} <Icon name="right" size={16} />
          </Link>
        </div>
        {CATS.map((c) => (
          <div key={c} className="stack-sm">
            <h3 className="small muted">{t.categories[c]}</h3>
            <ul className="style-strip" aria-label={t.categories[c]} style={{ listStyle: 'none', margin: 0, padding: '0 0 6px' }}>
              {CATALOG.filter((r) => r.category === c).map((r) => (
                <li key={r.code} style={{ display: 'flex' }}>
                  <Link to={`/recipes/${r.code}`} className="style-tile" style={{ flex: 1 }}>
                    <img src={illustrationUrl(r.code)} alt="" width={240} height={240} loading="lazy" decoding="async" />
                    <span>{r.name[lang]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="stack" aria-labelledby="kitchen-h">
        <h2 id="kitchen-h">{t.home.yourKitchen}</h2>
        <div className="stat-row">
          <Link to="/my" className="stat" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="label">{t.home.savedRecipes}</div>
            <div className="value">{active.length}</div>
          </Link>
          <Link to="/bakes" className="stat" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="label">{t.home.bakes}</div>
            <div className="value">{bakes?.length ?? 0}</div>
          </Link>
          <div className="stat">
            <div className="label">{t.home.favorites}</div>
            <div className="value">{favorites.length}</div>
          </div>
        </div>
        <div className="grid-2">
          <div className="stack-sm">
            <h3>{t.home.recentBakes}</h3>
            {bakes && bakes.length > 0 ? (
              <div className="list">
                {bakes.slice(0, 4).map((b) => {
                  const r = findRecipe(b.code);
                  return (
                    <Link key={b.id} to={`/bakes/${b.id}`} className="list-row">
                      {r && <img className="thumb" src={illustrationUrl(r.code)} alt="" width={48} height={48} loading="lazy" />}
                      <div className="main">
                        <div className="title">{b.recipeName}</div>
                        <div className="sub">
                          {formatDate(b.date, lang)}
                          {b.scores.overall !== null ? ` · ${b.scores.overall}/10` : ` · ${t.bakes.notRated}`}
                        </div>
                      </div>
                      <Icon name="right" />
                    </Link>
                  );
                })}
              </div>
            ) : (
              <p className="small muted">{t.home.noBakes}</p>
            )}
          </div>
          <div className="stack-sm">
            <h3>{t.home.favoriteRecipes}</h3>
            {favorites.length > 0 ? (
              <div className="list">
                {favorites.slice(0, 4).map((r) => (
                  <Link key={r.id} to={`/my/${r.id}`} className="list-row">
                    <img className="thumb" src={illustrationUrl(r.code)} alt="" width={48} height={48} loading="lazy" />
                    <div className="main">
                      <div className="title">{r.name}</div>
                      <div className="sub">{findRecipe(r.code)?.name[lang]}</div>
                    </div>
                    <Icon name="star" className="filled" />
                  </Link>
                ))}
              </div>
            ) : (
              <p className="small muted">{t.home.noFavorites}</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
