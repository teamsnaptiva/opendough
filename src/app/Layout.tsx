import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { Icon, type IconName } from '../components/Icon';
import { Button } from '../components/ui';
import { currentStep, remainingMs, stepState } from '../domain/session';
import { formatCountdown } from '../lib/format';
import { useLive } from '../lib/useLive';
import { useNow } from '../lib/useNow';
import { getSession } from '../storage/repo';
import { useApp } from './AppContext';

function TimerPill() {
  const { t, lang } = useApp();
  const loc = useLocation();
  const { data: session } = useLive(getSession, [], ['session']);
  const now = useNow(1000);
  if (!session || session.finishedAt !== null || loc.pathname === '/bake') return null;
  const st = currentStep(session);
  if (!st) return null;
  const state = stepState(st, now);
  const ms = remainingMs(st, now);
  const label =
    state === 'running' || state === 'overdue' || state === 'paused'
      ? `${state === 'overdue' ? '+' : ''}${formatCountdown(ms)}`
      : t.home.stepOf(session.current + 1, session.steps.length);
  return (
    <Link to="/bake" className={`timer-pill${state === 'overdue' ? ' overdue' : ''}`} aria-label={`${t.nav.bake}: ${st.title[lang]}, ${label}`}>
      <Icon name={state === 'paused' ? 'pause' : 'clock'} />
      <span>{label}</span>
    </Link>
  );
}

function UpdateBanner() {
  const { t } = useApp();
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW();
  useEffect(() => {
    if (!offlineReady) return;
    const id = window.setTimeout(() => setOfflineReady(false), 5000);
    return () => window.clearTimeout(id);
  }, [offlineReady, setOfflineReady]);
  if (!needRefresh && !offlineReady) return null;
  return (
    <div className="toasts" style={{ zIndex: 70 }}>
      <div className="toast" role="status">
        <span style={{ flex: 1 }}>{needRefresh ? t.app.updateReady : t.app.offlineReady}</span>
        {needRefresh && (
          <>
            <button type="button" className="btn btn-sm" onClick={() => void updateServiceWorker(true)}>
              {t.app.updateNow}
            </button>
            <button type="button" className="btn btn-sm" onClick={() => setNeedRefresh(false)}>
              {t.app.later}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function BlockedBanner() {
  const { t } = useApp();
  const [blocked, setBlocked] = useState(false);
  useEffect(() => {
    const on = () => setBlocked(true);
    window.addEventListener('opendough:db-blocking', on);
    return () => window.removeEventListener('opendough:db-blocking', on);
  }, []);
  if (!blocked) return null;
  return (
    <div className="notice warn no-print" role="alert" style={{ margin: 12 }}>
      <Icon name="warning" />
      <div className="row-between" style={{ flex: 1 }}>
        <span>{t.app.dbBlocked}</span>
        <Button size="sm" onClick={() => window.location.reload()}>
          {t.app.reload}
        </Button>
      </div>
    </div>
  );
}

const PRIMARY: { to: string; icon: IconName; key: 'home' | 'catalog' | 'my' | 'bakes' }[] = [
  { to: '/', icon: 'home', key: 'home' },
  { to: '/recipes', icon: 'grid', key: 'catalog' },
  { to: '/my', icon: 'book', key: 'my' },
  { to: '/bakes', icon: 'journal', key: 'bakes' },
];

const SECONDARY: { to: string; icon: IconName; key: 'experiments' | 'insights' | 'pantry' | 'ovens' | 'settings' }[] = [
  { to: '/experiments', icon: 'flask', key: 'experiments' },
  { to: '/insights', icon: 'chart', key: 'insights' },
  { to: '/pantry', icon: 'wheat', key: 'pantry' },
  { to: '/ovens', icon: 'oven', key: 'ovens' },
  { to: '/settings', icon: 'settings', key: 'settings' },
];

export const MORE_LINKS = SECONDARY;

export function Layout({ children }: { children: ReactNode }) {
  const { t, storageOk } = useApp();
  const loc = useLocation();
  const moreActive = ['/more', ...SECONDARY.map((s) => s.to)].some((p) => loc.pathname.startsWith(p));
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [loc.pathname]);
  return (
    <div className="app">
      <a
        className="skip-link"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
      >
        {t.app.skip}
      </a>
      <header className="topbar">
        <Link to="/" className="brand" aria-label={`${t.app.name}, ${t.nav.home}`}>
          <img className="brand-mark" src={`${import.meta.env.BASE_URL}favicon.png`} alt="" width={30} height={30} />
          <span>{t.app.name}</span>
        </Link>
        <span className="spacer" />
        <NavLink to="/settings" className="btn btn-ghost btn-icon hide-desktop" aria-label={t.nav.settings} title={t.nav.settings}>
          <Icon name="settings" />
        </NavLink>
      </header>
      <BlockedBanner />
      {!storageOk && (
        <div className="notice danger" role="alert" style={{ margin: 12 }}>
          <Icon name="warning" />
          <span>{t.app.storageUnavailable}</span>
        </div>
      )}
      <div className="shell">
        <nav className="sidenav" aria-label={t.nav.main}>
          {PRIMARY.map((p) => (
            <NavLink key={p.to} to={p.to} end={p.to === '/'}>
              <Icon name={p.icon} />
              {t.nav[p.key]}
            </NavLink>
          ))}
          <div className="sep" role="separator" />
          {SECONDARY.map((p) => (
            <NavLink key={p.to} to={p.to}>
              <Icon name={p.icon} />
              {t.nav[p.key]}
            </NavLink>
          ))}
        </nav>
        <main id="main" className="content" tabIndex={-1}>
          {children}
        </main>
      </div>
      <nav className="bottomnav" aria-label={t.nav.main}>
        {PRIMARY.map((p) => (
          <NavLink key={p.to} to={p.to} end={p.to === '/'}>
            <Icon name={p.icon} size={22} />
            <span>{t.nav[p.key]}</span>
          </NavLink>
        ))}
        <NavLink to="/more" aria-current={moreActive ? 'page' : undefined} className={() => ''}>
          <Icon name="menu" size={22} />
          <span>{t.nav.more}</span>
        </NavLink>
      </nav>
      <TimerPill />
      <UpdateBanner />
    </div>
  );
}
