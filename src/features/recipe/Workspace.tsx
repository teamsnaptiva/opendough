import { useMemo, useState, type ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useApp } from '../../app/AppContext';
import { Icon } from '../../components/Icon';
import { Illustration } from '../../components/Illustration';
import { Button, TabPanel, Tabs, useFeedback } from '../../components/ui';
import { computeRecipe } from '../../domain/compute';
import { formatPercent } from '../../domain/numbers';
import { adjustFlowForRoom, referenceRoomC } from '../../domain/fermentation';
import { buildTimeline } from '../../domain/schedule';
import type { BakeSession } from '../../domain/session';
import type { CatalogRecipe, RecipeConfig } from '../../domain/types';
import { formatDurationRange } from '../../lib/format';
import { getSession, listAll, saveSession } from '../../storage/repo';
import { AmountsCard, ErrorList, MethodCard, PercentCard, ScalerCard } from './formula';
import { InfoTab, StepsList } from './info';
import { CostCard, DdtCard, FitCard, PlanCard } from './plan';
import { createSession } from './session';

type Tab = 'formula' | 'plan' | 'steps' | 'info';
const TABS: Tab[] = ['formula', 'plan', 'steps', 'info'];

export interface WorkspaceProps {
  recipe: CatalogRecipe;
  cfg: RecipeConfig;
  setCfg: (fn: (c: RecipeConfig) => RecipeConfig) => void;
  title: string;
  eyebrow?: ReactNode;
  banner?: ReactNode;
  /** buttons shown next to "Start preparing" */
  actions?: ReactNode;
  headerActions?: ReactNode;
  sessionName: string;
  sessionSource: BakeSession['source'];
}

export function Workspace(p: WorkspaceProps) {
  const { t, lang, settings } = useApp();
  const { confirm, toast, storageFailed } = useFeedback();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tabParam = params.get('tab') as Tab | null;
  const tab: Tab = tabParam && TABS.includes(tabParam) ? tabParam : 'formula';
  const setTab = (v: Tab) =>
    setParams(
      (prev) => {
        const n = new URLSearchParams(prev);
        n.set('tab', v);
        return n;
      },
      { replace: true },
    );
  const [ovenId, setOvenId] = useState<string | null>(settings.defaultOvenId);
  const base = useMemo(() => computeRecipe(p.recipe, p.cfg), [p.recipe, p.cfg]);
  const refC = referenceRoomC(p.recipe.temperatures.roomC);
  const roomC = settings.roomC ?? refC;
  // fermentation times follow the user's room temperature everywhere: plan, steps and bake mode
  const comp = useMemo(() => ({ ...base, flow: adjustFlowForRoom(base.flow, roomC, refC) }), [base, roomC, refC]);
  const tl = useMemo(() => buildTimeline(comp.flow, { count: p.cfg.scale.count, capacity: 1, preheatMinutes: null }), [comp.flow, p.cfg.scale.count]);
  const idBase = `ws-${p.recipe.code}`;

  const start = async () => {
    if (comp.errors.length > 0) {
      toast(t.recipe.startBlocked, { kind: 'error' });
      setTab('formula');
      return;
    }
    try {
      const existing = await getSession();
      if (existing && existing.finishedAt === null) {
        const ok = await confirm({ message: t.recipe.sessionReplace, confirmLabel: t.recipe.sessionReplaceConfirm, danger: true });
        if (!ok) return;
      }
      const ovens = await listAll('ovens');
      const oven = ovens.find((o) => o.id === ovenId);
      const session = createSession(p.recipe, p.cfg, p.sessionName, p.sessionSource, oven?.capacity ?? 1, Date.now(), comp.flow);
      await saveSession(session);
      navigate('/bake');
    } catch (e) {
      storageFailed(e);
    }
  };

  return (
    <div className="stack">
      {p.banner}
      <header className="hero">
        <div className="hero-art">
          <Illustration recipe={p.recipe} />
        </div>
        <div className="stack-sm">
          <div className="row">
            <span className="chip accent num">{p.recipe.code}</span>
            <span className="chip">{t.categories[p.recipe.category]}</span>
            {p.recipe.reference && <span className="chip ok">{t.catalog.reference}</span>}
            {p.recipe.gi && <span className="chip">{t.catalog.gi}</span>}
            {p.eyebrow}
          </div>
          <div className="row-between" style={{ alignItems: 'flex-start' }}>
            <h1 className="wrap-anywhere">{p.title}</h1>
            {p.headerActions && <div className="row">{p.headerActions}</div>}
          </div>
          {p.title !== p.recipe.name[lang] && <p className="muted">{p.recipe.name[lang]}</p>}
          <p className="muted">{p.recipe.description[lang]}</p>
          <div className="row">
            {comp.dough && (
              <span className="chip outline">
                {t.recipe.hydration} {formatPercent(comp.dough.hydration, lang, 1)}
              </span>
            )}
            <span className="chip outline">
              <Icon name="clock" size={14} /> {t.recipe.prepTime} {formatDurationRange(tl.prep[0], tl.prep[1], lang)}
            </span>
            <span className="chip outline">{p.recipe.yieldText[lang]}</span>
          </div>
        </div>
      </header>

      <Tabs<Tab> idBase={idBase} label={p.title} value={tab} onChange={setTab} tabs={TABS.map((x) => ({ value: x, label: t.recipe.tabs[x] }))} />

      {tab === 'formula' && (
        <TabPanel idBase={idBase} value="formula">
          <ErrorList errors={comp.errors.filter((e) => !['preferment', 'coldYeastRequired', 'noKneadDirectOnly'].includes(e.code))} />
          <ScalerCard recipe={p.recipe} cfg={p.cfg} setCfg={p.setCfg} comp={comp} />
          <PercentCard recipe={p.recipe} cfg={p.cfg} setCfg={p.setCfg} comp={comp} />
          <MethodCard recipe={p.recipe} cfg={p.cfg} setCfg={p.setCfg} comp={comp} />
          <AmountsCard recipe={p.recipe} cfg={p.cfg} setCfg={p.setCfg} comp={comp} />
          <CostCard cfg={p.cfg} comp={comp} />
        </TabPanel>
      )}
      {tab === 'plan' && (
        <TabPanel idBase={idBase} value="plan">
          <PlanCard recipe={p.recipe} cfg={p.cfg} setCfg={p.setCfg} comp={comp} ovenId={ovenId} setOvenId={setOvenId} />
          <FitCard recipe={p.recipe} cfg={p.cfg} setCfg={p.setCfg} comp={comp} ovenId={ovenId} setOvenId={setOvenId} />
          <DdtCard recipe={p.recipe} cfg={p.cfg} />
        </TabPanel>
      )}
      {tab === 'steps' && (
        <TabPanel idBase={idBase} value="steps">
          <StepsList comp={comp} />
        </TabPanel>
      )}
      {tab === 'info' && (
        <TabPanel idBase={idBase} value="info">
          <InfoTab recipe={p.recipe} comp={comp} />
        </TabPanel>
      )}

      <div className="action-bar no-print">
        <Button variant="primary" size="lg" icon="play" onClick={() => void start()}>
          {t.recipe.start}
        </Button>
        {p.actions}
      </div>
    </div>
  );
}
