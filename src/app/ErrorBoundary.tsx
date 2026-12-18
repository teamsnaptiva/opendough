import { Component, type ReactNode } from 'react';
import { getDict } from '../i18n';
import type { Lang } from '../domain/numbers';

/**
 * Catches render errors and failed lazy-chunk loads (for example after an update while offline) and offers
 * a reload. Stored data is never touched.
 */
export class ErrorBoundary extends Component<{ children: ReactNode; lang: Lang; resetKey: string }, { error: Error | null }> {
  override state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  override componentDidUpdate(prev: { resetKey: string }) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null });
  }

  override render() {
    if (!this.state.error) return this.props.children;
    const t = getDict(this.props.lang);
    return (
      <div className="empty" role="alert">
        <p className="strong">{t.common.error}</p>
        <p className="small">{t.app.errorReload}</p>
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
          {t.app.reload}
        </button>
      </div>
    );
  }
}
