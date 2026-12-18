import { useCallback, useEffect, useRef, useState } from 'react';
import { subscribe } from '../storage/repo';

export interface Live<T> {
  data: T | undefined;
  error: unknown;
  loading: boolean;
  reload: () => void;
}

/**
 * Runs an async query and re-runs it whenever one of the given stores changes (in this tab or another).
 */
export function useLive<T>(query: () => Promise<T>, deps: unknown[], stores: string[]): Live<T> {
  const [state, setState] = useState<{ data: T | undefined; error: unknown; loading: boolean }>({
    data: undefined,
    error: null,
    loading: true,
  });
  const queryRef = useRef(query);
  queryRef.current = query;
  const seq = useRef(0);
  const run = useCallback(() => {
    const id = ++seq.current;
    queryRef.current().then(
      (data) => {
        if (id === seq.current) setState({ data, error: null, loading: false });
      },
      (error: unknown) => {
        if (id === seq.current) setState((s) => ({ data: s.data, error, loading: false }));
      },
    );
  }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(run, deps);
  const storeKey = stores.join(',');
  useEffect(() => {
    const watched = new Set(storeKey.split(','));
    return subscribe((changed) => {
      for (const s of changed) {
        if (watched.has(s)) {
          run();
          return;
        }
      }
    });
  }, [storeKey, run]);
  return { ...state, reload: run };
}
