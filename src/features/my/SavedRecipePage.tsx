import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useApp } from '../../app/AppContext';
import { Icon } from '../../components/Icon';
import { ActionButton, Button, Dialog, Disclosure, IconButton, Notice, TextField, useFeedback } from '../../components/ui';
import { findRecipe } from '../../catalog';
import { recipeToMarkdown } from '../../domain/markdown';
import type { CatalogRecipe, RecipeConfig } from '../../domain/types';
import { addVersion, diffConfigs, revertTo, type RecipeVersion, type SavedRecipe } from '../../domain/versions';
import { clearSavedDraft, loadSavedDraft, saveSavedDraft } from '../../lib/drafts';
import { downloadText, safeFilename } from '../../lib/download';
import { formatDateTime } from '../../lib/format';
import { newId } from '../../lib/id';
import { useLive } from '../../lib/useLive';
import { deleteRecipe, getSavedRecipe, listVersions, saveRecipeWithVersion, updateRecipeMeta } from '../../storage/repo';
import { NotFound } from '../NotFound';
import { SaveDialog } from '../recipe/SaveDialog';
import { Workspace } from '../recipe/Workspace';

export function SavedRecipePage() {
  const { id = '' } = useParams();
  const { data: recipe, loading } = useLive(() => getSavedRecipe(id), [id], ['recipes']);
  const { data: versions } = useLive(() => listVersions(id), [id], ['versions']);
  if (loading || !versions) return null;
  if (!recipe) return <NotFound />;
  const catalog = findRecipe(recipe.code);
  if (!catalog) return <NotFound />;
  return <SavedRecipeView key={recipe.id} saved={recipe} versions={versions} catalog={catalog} />;
}

function SavedRecipeView({ saved, versions, catalog }: { saved: SavedRecipe; versions: RecipeVersion[]; catalog: CatalogRecipe }) {
  const { t, lang } = useApp();
  const { confirm, toast, storageFailed } = useFeedback();
  const navigate = useNavigate();
  const byId = useMemo(() => new Map(versions.map((v) => [v.id, v])), [versions]);
  const current = byId.get(saved.currentVersionId) ?? versions[versions.length - 1]!;

  const [work, setWork] = useState(() => {
    const d = loadSavedDraft(saved.id);
    if (d && byId.has(d.parentId)) return d;
    return { cfg: structuredClone(current.config), parentId: current.id };
  });
  const [saving, setSaving] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [newName, setNewName] = useState(saved.name);
  const [busy, setBusy] = useState(false);

  const parent = byId.get(work.parentId) ?? current;
  const dirty = JSON.stringify(work.cfg) !== JSON.stringify(parent.config);
  const branching = parent.id !== current.id;

  useEffect(() => {
    if (dirty || branching) saveSavedDraft(saved.id, work);
    else clearSavedDraft(saved.id);
  }, [work, dirty, branching, saved.id]);

  const setCfg = (fn: (c: RecipeConfig) => RecipeConfig) => setWork((w) => ({ ...w, cfg: fn(w.cfg) }));
  const diff = useMemo(() => diffConfigs(catalog, parent.config, work.cfg), [catalog, parent.config, work.cfg]);

  const saveVersion = async (note: string) => {
    setBusy(true);
    try {
      const kind = branching ? 'branch' : 'edit';
      const { recipe, version } = addVersion(saved, versions, newId(), work.cfg, note, kind, parent.id, Date.now());
      await saveRecipeWithVersion(recipe, version);
      clearSavedDraft(saved.id);
      setWork({ cfg: structuredClone(version.config), parentId: version.id });
      setSaving(false);
      toast(t.recipe.versionSaved(version.number));
    } catch (e) {
      storageFailed(e);
    } finally {
      setBusy(false);
    }
  };

  const revert = async (v: RecipeVersion) => {
    const ok = await confirm({ message: t.my.revertConfirm(v.number), confirmLabel: t.my.revert });
    if (!ok) return;
    try {
      const { recipe, version } = revertTo(saved, versions, v.id, newId(), t.my.revertNote(v.number), Date.now());
      await saveRecipeWithVersion(recipe, version);
      clearSavedDraft(saved.id);
      setWork({ cfg: structuredClone(version.config), parentId: version.id });
      toast(t.recipe.versionSaved(version.number));
    } catch (e) {
      storageFailed(e);
    }
  };

  const remove = async () => {
    const ok = await confirm({ message: t.my.deleteConfirm(saved.name), confirmLabel: t.common.delete, danger: true });
    if (!ok) return;
    try {
      await deleteRecipe(saved.id);
      clearSavedDraft(saved.id);
      toast(t.common.deleted);
      navigate('/my');
    } catch (e) {
      storageFailed(e);
    }
  };

  const rename = async () => {
    if (!newName.trim()) return;
    try {
      await updateRecipeMeta(saved.id, { name: newName.trim() });
      setRenaming(false);
      toast(t.common.saved);
    } catch (e) {
      storageFailed(e);
    }
  };

  const changeSummary = (
    <div className="stack-sm">
      <h3>{t.recipe.versionSummary}</h3>
      {!diff.scaleChanged &&
      !diff.ratioChanged &&
      diff.methods.length === 0 &&
      !diff.rows.some((r) => r.section !== 'dough' && Math.abs(r.deltaGrams ?? 0) > 1e-9) ? (
        <p className="small muted">{t.recipe.noChanges}</p>
      ) : (
        <ul className="bullets small">
          {diff.scaleChanged && <li>{t.diff.scaleTitle}</li>}
          {diff.ratioChanged && <li>{t.diff.ratioTitle}</li>}
          {diff.methods.map((m) => (
            <li key={m.field}>{t.diff.fields[m.field]}</li>
          ))}
          {diff.rows.some((r) => r.section !== 'dough' && Math.abs(r.deltaGrams ?? 0) > 1e-9) && <li>{t.diff.sections}</li>}
        </ul>
      )}
    </div>
  );

  return (
    <>
      <Workspace
        recipe={catalog}
        cfg={work.cfg}
        setCfg={setCfg}
        title={saved.name}
        sessionName={saved.name}
        sessionSource={{ kind: 'saved', recipeId: saved.id, versionId: parent.id }}
        eyebrow={
          <>
            <span className="chip outline">{t.my.version(parent.number)}</span>
            {saved.archived && <span className="chip warn">{t.my.archived}</span>}
            {dirty && <span className="chip warn">{t.recipe.unsaved}</span>}
          </>
        }
        headerActions={
          <>
            <IconButton
              icon="star"
              pressed={saved.favorite}
              label={saved.favorite ? t.my.unfavorite : t.my.makeFavorite}
              onClick={() => updateRecipeMeta(saved.id, { favorite: !saved.favorite }).catch(storageFailed)}
            />
            <IconButton
              icon="edit"
              label={t.my.rename}
              onClick={() => {
                setNewName(saved.name);
                setRenaming(true);
              }}
            />
          </>
        }
        banner={
          <div className="stack-sm">
            {branching && (
              <Notice kind="warn" icon="branch">
                <div className="row-between">
                  <span>{t.my.branchingFrom(parent.number)}</span>
                  <Button size="sm" onClick={() => setWork({ cfg: structuredClone(current.config), parentId: current.id })}>
                    {t.my.backToCurrent}
                  </Button>
                </div>
              </Notice>
            )}
            {dirty && !branching && (
              <Notice kind="warn">
                <div className="row-between">
                  <span>{t.recipe.unsaved}</span>
                  <div className="row">
                    <Button size="sm" onClick={() => setWork({ cfg: structuredClone(parent.config), parentId: parent.id })}>
                      {t.recipe.discard}
                    </Button>
                    <Button size="sm" variant="primary" onClick={() => setSaving(true)}>
                      {t.recipe.saveVersion}
                    </Button>
                  </div>
                </div>
              </Notice>
            )}
            <Disclosure
              title={
                <span className="row">
                  <Icon name="history" /> {t.my.history} · {t.my.versions(versions.length)}
                </span>
              }
            >
              <div className="stack-sm">
                {versions.length > 1 && (
                  <div>
                    <Link className="btn btn-secondary btn-sm" to={`/my/${saved.id}/diff`}>
                      <Icon name="compare" size={16} /> {t.my.compareTwo}
                    </Link>
                  </div>
                )}
                <ol className="clean">
                  {[...versions].reverse().map((v) => {
                    const p = v.parentId ? byId.get(v.parentId) : undefined;
                    return (
                      <li key={v.id} className="card flat tint stack-sm" style={{ padding: 12 }}>
                        <div className="row-between">
                          <span className="strong">
                            {t.my.version(v.number)} · {t.my.kinds[v.kind]}
                            {v.id === current.id && (
                              <span className="chip ok" style={{ marginLeft: 8 }}>
                                {t.my.current}
                              </span>
                            )}
                          </span>
                          <span className="tiny muted">{formatDateTime(v.createdAt, lang)}</span>
                        </div>
                        <p className="small">{v.note || <span className="muted">{t.my.noteEmpty}</span>}</p>
                        {p && <p className="tiny muted">{t.my.parent(p.number)}</p>}
                        <div className="row">
                          {v.id !== current.id && (
                            <Link className="btn btn-ghost btn-sm" to={`/my/${saved.id}/diff?a=${v.id}&b=${current.id}`}>
                              <Icon name="compare" size={16} /> {t.my.compare}
                            </Link>
                          )}
                          {v.id !== current.id && (
                            <Button
                              size="sm"
                              variant="ghost"
                              icon="branch"
                              title={t.my.branchHelp}
                              onClick={() => setWork({ cfg: structuredClone(v.config), parentId: v.id })}
                            >
                              {t.my.branch}
                            </Button>
                          )}
                          {v.id !== current.id && (
                            <Button size="sm" variant="ghost" icon="rotate" onClick={() => void revert(v)}>
                              {t.my.revert}
                            </Button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </Disclosure>
          </div>
        }
        actions={
          <>
            <ActionButton
              icon="book"
              variant={dirty || branching ? 'primary' : 'secondary'}
              label={t.recipe.saveVersion}
              disabled={!dirty && !branching}
              onClick={() => setSaving(true)}
            />
            <ActionButton
              icon="journal"
              variant="secondary"
              label={t.recipe.logBake}
              onClick={() => navigate(`/bakes/new?recipe=${saved.id}&version=${parent.id}`)}
            />
            <ActionButton
              icon="download"
              variant="secondary"
              label={t.recipe.exportMd}
              onClick={() =>
                downloadText(
                  `${safeFilename(saved.name)}.md`,
                  recipeToMarkdown(catalog, work.cfg, { name: saved.name, versionNumber: parent.number, note: parent.note }, lang),
                  'text/markdown',
                )
              }
            />
          </>
        }
      />
      <section className="card stack-sm no-print" style={{ marginTop: 16 }}>
        <div className="row">
          <Button size="sm" icon="archive" onClick={() => updateRecipeMeta(saved.id, { archived: !saved.archived }).catch(storageFailed)}>
            {saved.archived ? t.my.unarchive : t.my.archive}
          </Button>
          <Button size="sm" variant="ghost" icon="trash" onClick={() => void remove()}>
            {t.common.delete}
          </Button>
        </div>
      </section>
      <SaveDialog
        open={saving}
        onClose={() => setSaving(false)}
        onSave={(_n, note) => void saveVersion(note)}
        title={t.recipe.versionDialog}
        defaultName={saved.name}
        askName={false}
        summary={changeSummary}
        busy={busy}
      />
      <Dialog
        open={renaming}
        onClose={() => setRenaming(false)}
        title={t.my.rename}
        footer={
          <>
            <Button onClick={() => setRenaming(false)}>{t.common.cancel}</Button>
            <Button variant="primary" disabled={!newName.trim()} onClick={() => void rename()}>
              {t.common.save}
            </Button>
          </>
        }
      >
        <TextField label={t.recipe.saveName} value={newName} onChange={setNewName} maxLength={120} error={newName.trim() ? null : t.numberErrors.empty} />
      </Dialog>
    </>
  );
}
