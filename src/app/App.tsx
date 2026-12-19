import { lazy, Suspense, useEffect } from 'react';
import { HashRouter, Route, Routes, useLocation, useNavigate } from 'react-router';
import { FeedbackProvider } from '../components/ui';
import { HomePage } from '../features/home/HomePage';
import { NotFound } from '../features/NotFound';
import { AppProvider, useApp } from './AppContext';
import { ErrorBoundary } from './ErrorBoundary';
import { Layout } from './Layout';

const CatalogPage = lazy(() => import('../features/catalog/CatalogPage').then((m) => ({ default: m.CatalogPage })));
const CatalogRecipePage = lazy(() => import('../features/recipe/CatalogRecipePage').then((m) => ({ default: m.CatalogRecipePage })));
const MyRecipesPage = lazy(() => import('../features/my/MyRecipesPage').then((m) => ({ default: m.MyRecipesPage })));
const SavedRecipePage = lazy(() => import('../features/my/SavedRecipePage').then((m) => ({ default: m.SavedRecipePage })));
const DiffPage = lazy(() => import('../features/my/DiffPage').then((m) => ({ default: m.DiffPage })));
const BakeModePage = lazy(() => import('../features/bake/BakeModePage').then((m) => ({ default: m.BakeModePage })));
const BakesPage = lazy(() => import('../features/bakes/BakesPage').then((m) => ({ default: m.BakesPage })));
const BakeFormPage = lazy(() => import('../features/bakes/BakeFormPage').then((m) => ({ default: m.BakeFormPage })));
const BakeDetailPage = lazy(() => import('../features/bakes/BakeDetailPage').then((m) => ({ default: m.BakeDetailPage })));
const ComparePage = lazy(() => import('../features/bakes/ComparePage').then((m) => ({ default: m.ComparePage })));
const ExperimentsPage = lazy(() => import('../features/experiments/ExperimentsPage').then((m) => ({ default: m.ExperimentsPage })));
const InsightsPage = lazy(() => import('../features/insights/InsightsPage').then((m) => ({ default: m.InsightsPage })));
const PantryPage = lazy(() => import('../features/pantry/PantryPage').then((m) => ({ default: m.PantryPage })));
const OvensPage = lazy(() => import('../features/ovens/OvensPage').then((m) => ({ default: m.OvensPage })));
const SettingsPage = lazy(() => import('../features/settings/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const MorePage = lazy(() => import('../features/MorePage').then((m) => ({ default: m.MorePage })));

/** First launch: take the user to the first recipe once. */
function FirstRun() {
  const { settings, ready, storageOk, update } = useApp();
  const navigate = useNavigate();
  const loc = useLocation();
  useEffect(() => {
    if (!ready || !storageOk || settings.onboarded) return;
    void update({ onboarded: true });
    if (loc.pathname === '/') navigate('/recipes/P11?welcome=1', { replace: true });
  }, [ready, storageOk, settings.onboarded, update, navigate, loc.pathname]);
  return null;
}

function Loading() {
  const { t } = useApp();
  return (
    <p className="muted" role="status" style={{ padding: 24 }}>
      {t.common.loading}
    </p>
  );
}

function Shell() {
  const { ready, lang } = useApp();
  const loc = useLocation();
  if (!ready) return null;
  return (
    <FeedbackProvider>
      <FirstRun />
      <Layout>
        <ErrorBoundary lang={lang} resetKey={loc.pathname}>
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/recipes" element={<CatalogPage />} />
              <Route path="/recipes/:code" element={<CatalogRecipePage />} />
              <Route path="/my" element={<MyRecipesPage />} />
              <Route path="/my/:id" element={<SavedRecipePage />} />
              <Route path="/my/:id/diff" element={<DiffPage />} />
              <Route path="/bake" element={<BakeModePage />} />
              <Route path="/bakes" element={<BakesPage />} />
              <Route path="/bakes/new" element={<BakeFormPage />} />
              <Route path="/bakes/compare" element={<ComparePage />} />
              <Route path="/bakes/:id" element={<BakeDetailPage />} />
              <Route path="/bakes/:id/edit" element={<BakeFormPage />} />
              <Route path="/experiments" element={<ExperimentsPage />} />
              <Route path="/insights" element={<InsightsPage />} />
              <Route path="/pantry" element={<PantryPage />} />
              <Route path="/ovens" element={<OvensPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/more" element={<MorePage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </Layout>
    </FeedbackProvider>
  );
}

export function App() {
  return (
    <AppProvider>
      <HashRouter>
        <Shell />
      </HashRouter>
    </AppProvider>
  );
}
