import { useCallback, useEffect, useRef, useState } from 'react';

interface LoaderState<T> {
  key: string;
  data?: T;
  error?: string;
}

/**
 * Runs `load` whenever `key` changes (or `reload()` is called) and tracks the
 * result. While reloading, the previous data stays visible.
 */
export function useLoader<T>(load: () => Promise<T>, key: string) {
  const loadRef = useRef(load);
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<LoaderState<T> | null>(null);
  const requestKey = `${key}#${version}`;

  useEffect(() => {
    loadRef.current = load;
  });

  useEffect(() => {
    let isActive = true;
    loadRef.current()
      .then((data) => {
        if (isActive) {
          setState({ key: requestKey, data });
        }
      })
      .catch((error: unknown) => {
        if (isActive) {
          setState((previous) => ({
            key: requestKey,
            data: previous?.data,
            error: error instanceof Error ? error.message : 'Something went wrong.',
          }));
        }
      });
    return () => {
      isActive = false;
    };
  }, [requestKey]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);
  const setData = useCallback((update: (previous: T | undefined) => T) => {
    setState((previous) => (previous ? { ...previous, data: update(previous.data) } : previous));
  }, []);

  const isCurrent = state?.key === requestKey;
  return {
    data: state?.data,
    error: isCurrent ? state?.error : undefined,
    loading: !isCurrent,
    reload,
    setData,
  };
}
