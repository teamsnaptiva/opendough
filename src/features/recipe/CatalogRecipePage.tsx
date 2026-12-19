import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { useApp } from '../../app/AppContext';
import { ActionButton, Button, IconButton, Notice, useFeedback } from '../../components/ui';
import { findRecipe } from '../../catalog';
import { defaultConfig } from '../../domain/compute';
import { recipeToMarkdown } from '../../domain/markdown';
import type { CatalogRecipe, RecipeConfig } from '../../domain/types';
import { createRecipe } from '../../domain/versions';
import { clearDraft, loadDraft, saveDraft } from '../../lib/drafts';
import { downloadText, safeFilename } from '../../lib/download';
import { newId } from '../../lib/id';
import { saveRecipeWithVersion } from '../../storage/repo';
import { NotFound } from '../NotFound';
import { SaveDialog } from './SaveDialog';
import { Workspace } from './Workspace';

export function CatalogRecipePage() {
  const { code } = useParams();
  const recipe = code ? findRecipe(code) : undefined;
  if (!recipe) return <NotFound />;
  return <CatalogRecipeView key={recipe.code} recipe={recipe} />;
}

function CatalogRecipeView({ recipe }: { recipe: CatalogRecipe }) {
  const { t, lang } = useApp();
  const { toast, storageFailed } = useFeedback();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const draftKey = `catalog:${recipe.code}`;
  const [cfg, setCfgState] = useState<RecipeConfig>(() => loadDraft(draftKey) ?? defaultConfig(recipe));
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(false);
  const welcome = params.get('welcome') === '1';

  useEffect(() => {
    saveDraft(draftKey, cfg);
  }, [cfg, draftKey]);

  const setCfg = (fn: (c: RecipeConfig) => RecipeConfig) => setCfgState((c) => fn(c));

  const save = async (name: string, note: string) => {
    setBusy(true);
    try {
      const { recipe: saved, version } = createRecipe({ recipe: newId(), version: newId() }, name, cfg, note, Date.now());
      await saveRecipeWithVersion(saved, version);
      clearDraft(draftKey);
      setSaving(false);
      toast(t.recipe.savedAs(saved.name));
      navigate(`/my/${saved.id}`);
    } catch (e) {
      storageFailed(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Workspace
        recipe={recipe}
        cfg={cfg}
        setCfg={setCfg}
        title={recipe.name[lang]}
        sessionName={recipe.name[lang]}
        sessionSource={{ kind: 'catalog', code: recipe.code }}
        banner={
          welcome ? (
            <Notice kind="ok" icon="wheat">
              <div className="stack-sm">
                <strong>{t.home.welcomeTitle}</strong>
                <span>{t.home.welcomeText}</span>
                <div>
                  <Button
                    size="sm"
                    onClick={() =>
                      setParams(
                        (p) => {
                          const n = new URLSearchParams(p);
                          n.delete('welcome');
                          return n;
                        },
                        { replace: true },
                      )
                    }
                  >
                    {t.home.welcomeDismiss}
                  </Button>
                </div>
              </div>
            </Notice>
          ) : null
        }
        headerActions={
          <IconButton
            icon="rotate"
            label={t.common.reset}
            onClick={() => {
              clearDraft(draftKey);
              setCfgState(defaultConfig(recipe));
            }}
          />
        }
        actions={
          <>
            <ActionButton icon="book" variant="secondary" label={t.recipe.saveAs} onClick={() => setSaving(true)} />
            <ActionButton icon="journal" variant="secondary" label={t.recipe.logBake} onClick={() => navigate(`/bakes/new?code=${recipe.code}`)} />
            <ActionButton
              icon="download"
              variant="secondary"
              label={t.recipe.exportMd}
              onClick={() =>
                downloadText(`${safeFilename(recipe.name[lang])}.md`, recipeToMarkdown(recipe, cfg, { name: recipe.name[lang] }, lang), 'text/markdown')
              }
            />
          </>
        }
      />
      <SaveDialog
        open={saving}
        onClose={() => setSaving(false)}
        onSave={(n, note) => void save(n, note)}
        title={t.recipe.saveDialog}
        defaultName={recipe.name[lang]}
        askName
        busy={busy}
      />
    </>
  );
}
