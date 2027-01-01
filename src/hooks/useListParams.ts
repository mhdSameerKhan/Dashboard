import { useCallback } from 'react';
import { useSearchParams } from 'react-router';

/**
 * Keeps the search, the filters and the page number of a list in the address, so they survive a
 * reload, the back button and a shared link.
 */
export function useListParams() {
  const [params, setParams] = useSearchParams();

  /** Changes one value. Every change except a page change goes back to the first page. */
  const setParam = useCallback(
    (name: string, value: string) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (name !== 'page') next.delete('page');
          if (value === '' || (name === 'page' && value === '1')) next.delete(name);
          else next.set(name, value);
          return next;
        },
        { replace: name !== 'page' }
      );
    },
    [setParams]
  );

  return {
    /** Changes whenever the list has to be loaded again. */
    key: params.toString(),
    /** Everything in the address, ready to be sent to the API. */
    query: Object.fromEntries(params),
    page: Math.max(1, Number(params.get('page')) || 1),
    hasFilters: [...params.keys()].some((name) => name !== 'page'),
    getParam: (name: string) => params.get(name) ?? '',
    setParam,
    clear: () => setParams({}, { replace: true }),
  };
}
