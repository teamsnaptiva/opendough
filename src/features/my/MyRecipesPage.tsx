import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useApp } from '../../app/AppContext';
import { Icon } from '../../components/Icon';
import { illustrationUrl } from '../../components/Illustration';
import { Check, Empty, IconButton, PageHead, useFeedback } from '../../components/ui';
import { findRecipe } from '../../catalog';
import { formatDate } from '../../lib/format';
import { useLive } from '../../lib/useLive';
import { listAllVersions, listRecipes, updateRecipeMeta } from '../../storage/repo';

export function MyRecipesPage() {
  const { t, lang } = useApp();
  const { storageFailed } = useFeedback();
  const { data: recipes } = useLive(listRecipes, [], ['recipes']);
  const { data: versions } = useLive(listAllVersions, [], ['versions']);
  const [q, setQ] = useState('');
  const [archived, setArchived] = useState(false);
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const v of versions ?? []) m.set(v.recipeId, (m.get(v.recipeId) ?? 0) + 1);
    return m;
  }, [versions]);
  const list = (recipes ?? [])
    .filter((r) => (archived ? r.archived : !r.archived))
    .filter((r) => {
      const s = q.trim().toLocaleLowerCase('tr-TR');
      if (!s) return true;
      const style = findRecipe(r.code)?.name[lang] ?? '';
      return `${r.name} ${style} ${r.code}`.toLocaleLowerCase('tr-TR').includes(s);
    })
    .sort((a, b) => Number(b.favorite) - Number(a.favorite) || b.updatedAt - a.updatedAt);

  return (
    <div className="stack">
      <PageHead title={t.my.title} lead={t.my.lead} />
      {recipes && recipes.length === 0 ? (
        <Empty
          icon="book"
          action={
            <Link to="/recipes" className="btn btn-primary">
              {t.my.browse}
            </Link>
          }
        >
          {t.my.empty}
        </Empty>
      ) : (
        <>
          <div className="row-between">
            <div className="field" style={{ flex: 1, minWidth: 200 }}>
              <label htmlFor="my-search" className="sr-only">
                {t.common.search}
              </label>
              <input id="my-search" className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.common.search} />
            </div>
            <Check label={t.my.showArchived} checked={archived} onChange={setArchived} />
          </div>
          <div className="list">
            {list.map((r) => {
              const style = findRecipe(r.code);
              return (
                <div key={r.id} className="list-row">
                  <img className="thumb" src={illustrationUrl(r.code)} alt="" width={48} height={48} loading="lazy" />
                  <Link to={`/my/${r.id}`} className="main" style={{ color: 'inherit', textDecoration: 'none' }}>
                    <div className="title">{r.name}</div>
                    <div className="sub">
                      {style?.name[lang]} · {t.my.versions(counts.get(r.id) ?? 0)} · {t.my.updated(formatDate(r.updatedAt, lang))}
                      {r.archived ? ` · ${t.my.archived}` : ''}
                    </div>
                  </Link>
                  <IconButton
                    icon="star"
                    pressed={r.favorite}
                    label={r.favorite ? t.my.unfavorite : t.my.makeFavorite}
                    onClick={() => updateRecipeMeta(r.id, { favorite: !r.favorite }).catch(storageFailed)}
                  />
                  <Link to={`/my/${r.id}`} className="btn btn-ghost btn-icon" aria-label={`${t.common.open}: ${r.name}`}>
                    <Icon name="right" />
                  </Link>
                </div>
              );
            })}
            {list.length === 0 && (
              <p className="small muted" style={{ padding: 16 }}>
                {t.catalog.noResults}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
