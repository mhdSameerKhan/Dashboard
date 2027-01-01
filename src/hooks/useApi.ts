import { useCallback, useEffect, useEffectEvent, useState } from 'react';
import { getErrorMessage } from '@/lib/errors';

interface State<T> {
  /** The request that this state belongs to. */
  request: string;
  data?: T;
  error?: string;
}

/**
 * Loads data and loads it again whenever `key` changes. While the next answer is on its way, the
 * previous data stays available, so a page can keep showing it instead of jumping.
 */
export function useApi<T>(key: string, load: () => Promise<T>) {
  const [state, setState] = useState<State<T>>({ request: '' });
  const [version, setVersion] = useState(0);
  const request = `${key}#${version}`;
  const start = useEffectEvent(load);

  useEffect(() => {
    let isCurrent = true;
    start().then(
      (data) => isCurrent && setState({ request, data }),
      (error) =>
        isCurrent &&
        setState((last) => ({ request, data: last.data, error: getErrorMessage(error) }))
    );
    return () => {
      isCurrent = false;
    };
  }, [request]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);
  const isLoading = state.request !== request;

  return { data: state.data, error: isLoading ? undefined : state.error, isLoading, reload };
}
