'use client';

import { useEffect, useState, useCallback } from 'react';
import api from './api';

// Lightweight data hook: returns { data, loading, error, refetch }.
// `deps` re-runs the request; `enabled` defers it.
export default function useFetch(url, { params, enabled = true, deps = [] } = {}) {
  const [data, setData] = useState(null);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState(null);

  const run = useCallback(async () => {
    if (!url) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(url, { params });
      setData(res.data?.data ?? res.data);
      setMeta(res.data?.meta ?? null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, JSON.stringify(params)]);

  useEffect(() => {
    if (enabled) run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, enabled, ...deps]);

  return { data, meta, loading, error, refetch: run };
}
