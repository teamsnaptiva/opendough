import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useApp } from '../../app/AppContext';
import { Button, Dialog, Empty, IconButton, PageHead, Segmented, SelectField, TextArea, TextField, useFeedback } from '../../components/ui';
import type { Experiment } from '../../domain/bakes';
import { formatDateTime } from '../../lib/format';
import { newId, nowMs } from '../../lib/id';
import { useLive } from '../../lib/useLive';
import { deleteItem, listAll, listBakes, putItem } from '../../storage/repo';

function blank(): Experiment {
  const now = Date.now();
  return { id: newId(), createdAt: now, updatedAt: now, title: '', variable: '', expected: '', observation: '', bakeIds: [], status: 'open' };
}

export function ExperimentsPage() {
  const { t, lang } = useApp();
  const { confirm, toast, storageFailed } = useFeedback();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { data: list } = useLive(() => listAll('experiments'), [], ['experiments']);
  const { data: bakes } = useLive(listBakes, [], ['bakes']);
  const [edit, setEdit] = useState<Experiment | null>(null);
  const [link, setLink] = useState('');
  const openId = params.get('open');
  const sorted = [...(list ?? [])].sort((a, b) => b.updatedAt - a.updatedAt);
  const bakeName = (id: string) => {
    const b = bakes?.find((x) => x.id === id);
    return b ? `${b.recipeName} · ${formatDateTime(b.date, lang)}` : id;
  };

  const save = async (e: Experiment) => {
    try {
      await putItem('experiments', { ...e, title: e.title.trim(), updatedAt: nowMs() });
      setEdit(null);
      toast(t.common.saved);
    } catch (err) {
      storageFailed(err);
    }
  };
  const remove = async (e: Experiment) => {
    if (!(await confirm({ message: t.experiments.deleteConfirm, confirmLabel: t.common.delete, danger: true }))) return;
    try {
      await deleteItem('experiments', e.id);
      setEdit(null);
    } catch (err) {
      storageFailed(err);
    }
  };

  return (
    <div className="stack">
      <PageHead
        title={t.experiments.title}
        lead={t.experiments.lead}
        actions={
          <Button variant="primary" icon="plus" onClick={() => setEdit(blank())}>
            {t.experiments.new}
          </Button>
        }
      />
      {list && list.length === 0 ? (
        <Empty
          icon="flask"
          action={
            <Button variant="primary" icon="plus" onClick={() => setEdit(blank())}>
              {t.experiments.new}
            </Button>
          }
        >
          {t.experiments.empty}
        </Empty>
      ) : (
        <div className="stack-sm">
          {sorted.map((e) => (
            <details
              key={e.id}
              className="disclosure"
              open={openId === e.id}
              onToggle={(ev) => {
                const open = (ev.target as HTMLDetailsElement).open;
                if (open && openId !== e.id) setParams({ open: e.id }, { replace: true });
              }}
            >
              <summary>
                <span className="row" style={{ minWidth: 0 }}>
                  <span className={`chip ${e.status === 'open' ? 'accent' : 'ok'}`}>{e.status === 'open' ? t.experiments.open : t.experiments.closed}</span>
                  <span className="wrap-anywhere">{e.title}</span>
                </span>
              </summary>
              <div className="disclosure-body stack-sm">
                {e.variable && (
                  <p className="small">
                    <strong>{t.experiments.variable}: </strong>
                    {e.variable}
                  </p>
                )}
                {e.expected && (
                  <p className="small">
                    <strong>{t.experiments.expected}: </strong>
                    {e.expected}
                  </p>
                )}
                {e.observation && (
                  <p className="small">
                    <strong>{t.experiments.observation}: </strong>
                    {e.observation}
                  </p>
                )}
                <h3>{t.experiments.bakes}</h3>
                {e.bakeIds.length === 0 ? (
                  <p className="small muted">{t.experiments.noBakes}</p>
                ) : (
                  <ul className="clean">
                    {e.bakeIds.map((id) => (
                      <li key={id} className="row-between">
                        <Link to={`/bakes/${id}`}>{bakeName(id)}</Link>
                        <IconButton
                          icon="x"
                          size="sm"
                          label={t.common.remove}
                          onClick={() => void save({ ...e, bakeIds: e.bakeIds.filter((x) => x !== id) })}
                        />
                      </li>
                    ))}
                  </ul>
                )}
                <div className="row" style={{ alignItems: 'flex-end' }}>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <SelectField
                      label={t.experiments.linkBake}
                      value={link}
                      onChange={setLink}
                      options={[
                        { value: '', label: t.common.choose },
                        ...(bakes ?? [])
                          .filter((b) => !e.bakeIds.includes(b.id))
                          .map((b) => ({ value: b.id, label: `${b.recipeName} · ${formatDateTime(b.date, lang)}` })),
                      ]}
                    />
                  </div>
                  <Button
                    icon="link"
                    disabled={!link}
                    onClick={() => {
                      void save({ ...e, bakeIds: [...e.bakeIds, link] });
                      setLink('');
                    }}
                  >
                    {t.common.add}
                  </Button>
                </div>
                <div className="row">
                  <Button size="sm" icon="edit" onClick={() => setEdit({ ...e })}>
                    {t.common.edit}
                  </Button>
                  {e.bakeIds.length >= 2 && (
                    <Button size="sm" icon="compare" onClick={() => navigate(`/bakes/compare?a=${e.bakeIds[0]}&b=${e.bakeIds[1]}`)}>
                      {t.experiments.compareBakes}
                    </Button>
                  )}
                  <Button size="sm" variant="ghost" icon="trash" onClick={() => void remove(e)}>
                    {t.common.delete}
                  </Button>
                </div>
              </div>
            </details>
          ))}
        </div>
      )}
      <Dialog
        open={edit !== null}
        onClose={() => setEdit(null)}
        title={edit && list?.some((x) => x.id === edit.id) ? t.common.edit : t.experiments.new}
        footer={
          <>
            <Button onClick={() => setEdit(null)}>{t.common.cancel}</Button>
            <Button variant="primary" disabled={!edit?.title.trim()} onClick={() => edit && void save(edit)}>
              {t.common.save}
            </Button>
          </>
        }
      >
        {edit && (
          <>
            <TextField
              label={t.experiments.titleField}
              value={edit.title}
              onChange={(v) => setEdit({ ...edit, title: v })}
              error={edit.title.trim() ? null : t.numberErrors.empty}
            />
            <TextField
              label={t.experiments.variable}
              value={edit.variable}
              onChange={(v) => setEdit({ ...edit, variable: v })}
              hint={t.experiments.variableHelp}
              maxLength={500}
            />
            <TextArea label={t.experiments.expected} value={edit.expected} onChange={(v) => setEdit({ ...edit, expected: v })} rows={2} maxLength={2000} />
            <TextArea label={t.experiments.observation} value={edit.observation} onChange={(v) => setEdit({ ...edit, observation: v })} rows={3} />
            <Segmented
              legend={t.experiments.status}
              value={edit.status}
              onChange={(v) => setEdit({ ...edit, status: v })}
              options={[
                { value: 'open', label: t.experiments.open },
                { value: 'closed', label: t.experiments.closed },
              ]}
            />
          </>
        )}
      </Dialog>
    </div>
  );
}
