import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useApp } from '../../app/AppContext';
import { Icon } from '../../components/Icon';
import { illustrationUrl } from '../../components/Illustration';
import { Button, Empty, PageHead, SelectField } from '../../components/ui';
import { CATALOG, findRecipe } from '../../catalog';
import { formatDateTime } from '../../lib/format';
import { useLive } from '../../lib/useLive';
import { listBakes } from '../../storage/repo';

export function BakesPage() {
  const { t, lang } = useApp();
  const navigate = useNavigate();
  const { data: bakes } = useLive(listBakes, [], ['bakes']);
  const [style, setStyle] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const list = (bakes ?? []).filter((b) => !style || b.code === style);
  const codes = [...new Set((bakes ?? []).map((b) => b.code))];
  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length >= 2 ? [s[1]!, id] : [...s, id]));

  return (
    <div className="stack">
      <PageHead
        title={t.bakes.title}
        lead={t.bakes.lead}
        actions={
          <Link to="/bakes/new" className="btn btn-primary">
            <Icon name="plus" /> {t.bakes.new}
          </Link>
        }
      />
      {bakes && bakes.length === 0 ? (
        <Empty
          icon="journal"
          action={
            <Link to="/recipes" className="btn btn-primary">
              {t.my.browse}
            </Link>
          }
        >
          {t.bakes.empty}
        </Empty>
      ) : (
        <>
          <div className="row-between">
            <div style={{ minWidth: 220 }}>
              <SelectField
                label={t.bakes.filterStyle}
                value={style}
                onChange={setStyle}
                options={[
                  { value: '', label: t.bakes.filterAll },
                  ...CATALOG.filter((r) => codes.includes(r.code)).map((r) => ({ value: r.code, label: `${r.code} · ${r.name[lang]}` })),
                ]}
              />
            </div>
            <Button
              icon="compare"
              variant={selected.length === 2 ? 'primary' : 'secondary'}
              disabled={selected.length !== 2}
              onClick={() => navigate(`/bakes/compare?a=${selected[0]}&b=${selected[1]}`)}
            >
              {t.bakes.compare} ({selected.length}/2)
            </Button>
          </div>
          <p className="tiny muted">{t.bakes.compareSelect}</p>
          <ul className="list" style={{ margin: 0, padding: 0 }}>
            {list.map((b) => {
              const r = findRecipe(b.code);
              const checked = selected.includes(b.id);
              return (
                <li key={b.id} className="list-row" style={{ listStyle: 'none' }}>
                  <label
                    className="check"
                    style={{ minHeight: 44 }}
                    aria-label={`${t.bakes.selectForCompare}: ${b.recipeName} ${formatDateTime(b.date, lang)}`}
                  >
                    <input type="checkbox" checked={checked} onChange={() => toggle(b.id)} />
                  </label>
                  {r && <img className="thumb" src={illustrationUrl(r.code)} alt="" width={48} height={48} loading="lazy" />}
                  <Link to={`/bakes/${b.id}`} className="main" style={{ color: 'inherit', textDecoration: 'none' }}>
                    <div className="title">{b.recipeName}</div>
                    <div className="sub">
                      {formatDateTime(b.date, lang)} · {b.scores.overall !== null ? `${b.scores.overall}/10` : t.bakes.notRated}
                      {b.photoIds.length > 0 ? ` · ${b.photoIds.length} ${t.bakes.photos.toLocaleLowerCase(lang === 'tr' ? 'tr-TR' : 'en-US')}` : ''}
                    </div>
                  </Link>
                  <Icon name="right" />
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
