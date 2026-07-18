import { useCallback, useEffect, useState } from 'react';
import { extractErrorMessage } from '../api/axiosInstance';

/**
 * Generic data-fetching hook that wires up loading/error/data state
 * around an axios call. `deps` triggers a re-fetch when changed
 * (e.g. filter params).
 *
 * @param {() => Promise} requestFn - function returning an axios promise
 * @param {Array} deps - dependency array (like useEffect)
 * @param {boolean} skip - if true, does not auto-fetch on mount/deps change
 */
export function useFetch(requestFn, deps = [], skip = false) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(!skip);
  const [error, setError] = useState('');

  const refetch = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await requestFn();
      setData(res.data.data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load data.'));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    if (!skip) {
      refetch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refetch, skip]);

  return { data, setData, loading, error, refetch };
}
