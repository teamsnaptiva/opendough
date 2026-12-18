import { Link } from 'react-router';
import { useApp } from '../app/AppContext';
import { MORE_LINKS } from '../app/Layout';
import { Icon } from '../components/Icon';
import { PageHead } from '../components/ui';

export function MorePage() {
  const { t } = useApp();
  return (
    <div className="stack">
      <PageHead title={t.nav.more} />
      <nav className="list" aria-label={t.nav.more}>
        {MORE_LINKS.map((l) => (
          <Link key={l.to} to={l.to} className="list-row">
            <Icon name={l.icon} />
            <span className="main title">{t.nav[l.key]}</span>
            <Icon name="right" />
          </Link>
        ))}
      </nav>
    </div>
  );
}
