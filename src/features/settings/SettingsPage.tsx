import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useApp } from '../../app/AppContext';
import { Button, Check, Dialog, Notice, PageHead, Segmented, SelectField, useFeedback } from '../../components/ui';
import { getRecipe } from '../../catalog';
import {
  parseBackup,
  planImport,
  previewImport,
  STORE_NAMES,
  type Backup,
  type Conflict,
  type ImportPreview,
  type Resolution,
  type StoreName,
} from '../../domain/backup';
import { parseRecipeMarkdown } from '../../domain/markdown';
import type { Lang } from '../../domain/numbers';
import type { ThemePref } from '../../domain/settings';
import type { RecipeConfig } from '../../domain/types';
import { createRecipe } from '../../domain/versions';
import { downloadText, readFileText } from '../../lib/download';
import { formatBytes, formatDateTime } from '../../lib/format';
import { newId } from '../../lib/id';
import { applyImport, existingIds, exportBackup } from '../../storage/backup';
import { APP_VERSION, clearAll, requestPersistence, saveRecipeWithVersion, storageInfo, type StorageInfo } from '../../storage/repo';

const CURRENCIES = ['TRY', 'EUR', 'USD', 'GBP'];
const REPO_URL = 'https://github.com/teamsnaptiva/opendough';

export function SettingsPage() {
  const { t, lang, settings, update } = useApp();
  const { confirm, toast, storageFailed } = useFeedback();
  const navigate = useNavigate();
  const [info, setInfo] = useState<StorageInfo | null>(null);
  const [backup, setBackup] = useState<Backup | null>(null);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [existing, setExisting] = useState<Record<StoreName, Set<string>> | null>(null);
  const [resolutions, setResolutions] = useState<Record<string, Resolution>>({});
  const [includeSettings, setIncludeSettings] = useState(false);
  const [mdPending, setMdPending] = useState<{ name: string; config: RecipeConfig; note: string | null } | null>(null);
  const [busy, setBusy] = useState(false);
  const jsonRef = useRef<HTMLInputElement>(null);
  const mdRef = useRef<HTMLInputElement>(null);

  const refreshInfo = () => void storageInfo().then(setInfo, () => setInfo({ usage: null, quota: null, persisted: null }));
  useEffect(refreshInfo, []);

  const doExport = async () => {
    try {
      const b = await exportBackup();
      const stamp = new Date().toISOString().slice(0, 10);
      downloadText(`opendough-backup-${stamp}.json`, JSON.stringify(b, null, 1), 'application/json');
      await update({ lastBackupAt: Date.now() });
      toast(t.settings.exported);
    } catch (e) {
      storageFailed(e);
    }
  };

  const onJson = async (file: File | undefined) => {
    if (!file) return;
    if (jsonRef.current) jsonRef.current.value = '';
    const text = await readFileText(file);
    const res = parseBackup(text);
    if (!res.ok) {
      const e = res.error;
      const msg = e.code === 'newerVersion' ? t.settings.importErrors.newerVersion(e.version) : t.settings.importErrors[e.code];
      toast(`${t.settings.importInvalid} ${msg}`, { kind: 'error' });
      return;
    }
    const ex = await existingIds();
    setExisting(ex);
    setBackup(res.backup);
    setPreview(previewImport(res.backup, ex));
    setResolutions({});
    setIncludeSettings(false);
  };

  const keyOf = (c: Conflict) => `${c.store}:${c.id}`;
  const resolutionFor = (c: Conflict): Resolution => resolutions[keyOf(c)] ?? 'keep';

  const runImport = async () => {
    if (!backup || !preview || !existing) return;
    const replaces = preview.conflicts.filter((c) => resolutionFor(c) === 'replace').length;
    if (replaces > 0) {
      const ok = await confirm({ message: t.settings.replaceConfirm(replaces), confirmLabel: t.settings.applyImport, danger: true });
      if (!ok) return;
    }
    setBusy(true);
    try {
      const plan = planImport(backup, existing, resolutionFor, newId, includeSettings);
      await applyImport(plan);
      setBackup(null);
      setPreview(null);
      toast(t.settings.imported);
      refreshInfo();
    } catch (e) {
      toast(t.settings.importFailed, { kind: 'error' });
      storageFailed(e);
    } finally {
      setBusy(false);
    }
  };

  const onMd = async (file: File | undefined) => {
    if (!file) return;
    if (mdRef.current) mdRef.current.value = '';
    const text = await readFileText(file);
    const res = parseRecipeMarkdown(text, getRecipe);
    if (!res.ok) {
      toast(t.settings.mdInvalid[res.error], { kind: 'error' });
      return;
    }
    setMdPending({ name: res.name, config: res.config, note: res.versionNote });
  };

  const saveMd = async () => {
    if (!mdPending) return;
    try {
      const { recipe, version } = createRecipe({ recipe: newId(), version: newId() }, mdPending.name, mdPending.config, mdPending.note ?? '', Date.now());
      await saveRecipeWithVersion(recipe, version);
      setMdPending(null);
      toast(t.settings.mdImported(recipe.name));
      navigate(`/my/${recipe.id}`);
    } catch (e) {
      storageFailed(e);
    }
  };

  const wipe = async () => {
    const ok = await confirm({ message: t.settings.clearConfirm, confirmLabel: t.settings.clearAll, danger: true });
    if (!ok) return;
    try {
      await clearAll();
      toast(t.settings.cleared);
      refreshInfo();
    } catch (e) {
      storageFailed(e);
    }
  };

  return (
    <div className="stack-lg">
      <PageHead title={t.settings.title} />

      <section className="card stack" aria-labelledby="set-general">
        <h2 id="set-general" className="sr-only">
          {t.settings.title}
        </h2>
        <Segmented<Lang>
          legend={t.settings.language}
          value={lang}
          onChange={(v) => void update({ lang: v })}
          options={[
            { value: 'tr', label: 'Türkçe' },
            { value: 'en', label: 'English' },
          ]}
        />
        <Segmented<ThemePref>
          legend={t.settings.theme}
          value={settings.theme}
          onChange={(v) => void update({ theme: v })}
          options={(['system', 'light', 'dark'] as const).map((x) => ({ value: x, label: t.settings.themes[x] }))}
        />
        <div style={{ maxWidth: 260 }}>
          <SelectField
            label={t.settings.currency}
            value={settings.currency}
            onChange={(v) => void update({ currency: v })}
            options={(CURRENCIES.includes(settings.currency) ? CURRENCIES : [settings.currency, ...CURRENCIES]).map((c) => ({ value: c, label: c }))}
          />
        </div>
        <h3>{t.settings.bakeMode}</h3>
        <Check label={t.bake.keepAwake} checked={settings.wakeLock} onChange={(v) => void update({ wakeLock: v })} />
        <Check label={t.bake.sound} checked={settings.sound} onChange={(v) => void update({ sound: v })} />
      </section>

      <section className="card stack" aria-labelledby="set-data">
        <h2 id="set-data">{t.settings.data}</h2>
        <p>{t.settings.dataLead}</p>
        <Notice kind="warn">{t.settings.risk}</Notice>
        <p className="small">
          {info && info.usage !== null && info.quota !== null
            ? t.settings.usage(formatBytes(info.usage, lang), formatBytes(info.quota, lang))
            : t.settings.usageUnknown}
        </p>
        {info?.persisted === true && <Notice kind="ok">{t.settings.persisted}</Notice>}
        {info?.persisted === false && (
          <div className="stack-sm">
            <p className="small">{t.settings.notPersisted}</p>
            <div>
              <Button
                size="sm"
                icon="shield"
                onClick={async () => {
                  const ok = await requestPersistence();
                  toast(ok ? t.settings.persistGranted : t.settings.persistDenied, { kind: ok ? 'info' : 'error' });
                  refreshInfo();
                }}
              >
                {t.settings.requestPersist}
              </Button>
            </div>
          </div>
        )}
        <p className="small muted">{settings.lastBackupAt ? t.settings.lastBackup(formatDateTime(settings.lastBackupAt, lang)) : t.settings.neverBackedUp}</p>
        <div className="grid-2">
          <div className="stack-sm">
            <Button variant="primary" icon="download" onClick={() => void doExport()}>
              {t.settings.exportJson}
            </Button>
            <p className="tiny muted">{t.settings.exportJsonHelp}</p>
          </div>
          <div className="stack-sm">
            <Button icon="upload" onClick={() => jsonRef.current?.click()}>
              {t.settings.importJson}
            </Button>
            <input
              ref={jsonRef}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
              data-testid="import-json"
              onChange={(e) => void onJson(e.target.files?.[0])}
            />
          </div>
          <div className="stack-sm">
            <Button icon="file" onClick={() => mdRef.current?.click()}>
              {t.settings.importMd}
            </Button>
            <p className="tiny muted">{t.settings.importMdHelp}</p>
            <input
              ref={mdRef}
              type="file"
              accept=".md,text/markdown,text/plain"
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
              data-testid="import-md"
              onChange={(e) => void onMd(e.target.files?.[0])}
            />
          </div>
        </div>
        <p className="small muted">{t.settings.offline}</p>
      </section>

      <section className="card stack" aria-labelledby="set-danger" style={{ borderColor: 'var(--danger)' }}>
        <h2 id="set-danger">{t.settings.danger}</h2>
        <div>
          <Button variant="danger" icon="trash" onClick={() => void wipe()}>
            {t.settings.clearAll}
          </Button>
        </div>
      </section>

      <section className="card stack-sm" aria-labelledby="set-about">
        <h2 id="set-about">{t.settings.about}</h2>
        <p>{t.settings.version(APP_VERSION)}</p>
        <p className="small">{t.settings.license}</p>
        <p className="small">
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
            {t.settings.sourceCode}
          </a>
        </p>
        <p className="small muted">{t.settings.disclaimer}</p>
      </section>

      <Dialog
        open={preview !== null}
        onClose={() => {
          setPreview(null);
          setBackup(null);
        }}
        title={t.settings.preview}
        wide
        footer={
          <>
            <Button
              onClick={() => {
                setPreview(null);
                setBackup(null);
              }}
            >
              {t.common.cancel}
            </Button>
            <Button variant="primary" icon="upload" disabled={busy} onClick={() => void runImport()}>
              {t.settings.applyImport}
            </Button>
          </>
        }
      >
        {preview && (
          <>
            <h3>{t.settings.previewCounts}</h3>
            <div className="stat-row">
              {STORE_NAMES.map((s) => (
                <div key={s} className="stat">
                  <div className="label">{t.settings.stores[s]}</div>
                  <div className="value">{preview.counts[s]}</div>
                </div>
              ))}
            </div>
            {preview.conflicts.length === 0 ? (
              <Notice kind="ok">{t.settings.noConflicts}</Notice>
            ) : (
              <div className="stack-sm">
                <Notice kind="warn">{t.settings.conflicts(preview.conflicts.length)}</Notice>
                <SelectField<Resolution | ''>
                  label={t.settings.resolveAll}
                  value=""
                  onChange={(v) => {
                    if (!v) return;
                    const next: Record<string, Resolution> = {};
                    for (const c of preview.conflicts) next[keyOf(c)] = v;
                    setResolutions(next);
                  }}
                  options={[
                    { value: '', label: t.common.choose },
                    { value: 'keep', label: t.settings.resolution.keep },
                    { value: 'replace', label: t.settings.resolution.replace },
                    { value: 'duplicate', label: t.settings.resolution.duplicate },
                  ]}
                />
                <ul className="clean">
                  {preview.conflicts.map((c) => (
                    <li key={keyOf(c)} className="card flat tint" style={{ padding: 10 }}>
                      <SelectField<Resolution>
                        label={`${t.settings.stores[c.store]}: ${c.label || c.id}`}
                        value={resolutionFor(c)}
                        onChange={(v) => setResolutions((r) => ({ ...r, [keyOf(c)]: v }))}
                        options={(['keep', 'replace', 'duplicate'] as const).map((r) => ({ value: r, label: t.settings.resolution[r] }))}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {(preview.hasSettings || preview.hasSession) && (
              <Check label={t.settings.includeSettings} checked={includeSettings} onChange={setIncludeSettings} />
            )}
          </>
        )}
      </Dialog>

      <Dialog
        open={mdPending !== null}
        onClose={() => setMdPending(null)}
        title={t.settings.importMd}
        footer={
          <>
            <Button onClick={() => setMdPending(null)}>{t.common.cancel}</Button>
            <Button variant="primary" icon="check" onClick={() => void saveMd()}>
              {t.settings.applyImport}
            </Button>
          </>
        }
      >
        {mdPending && <p>{t.settings.mdPreview(mdPending.name, mdPending.config.code)}</p>}
      </Dialog>
    </div>
  );
}
