import { Link } from 'react-router';
import { useApp } from '../app/AppContext';
import { Empty } from '../components/ui';

export function NotFound() {
  const { t } = useApp();
  return (
    <Empty
      icon="search"
      action={
        <Link className="btn btn-primary" to="/">
          {t.common.goHome}
        </Link>
      }
    >
      {t.common.notFound}
    </Empty>
  );
}
