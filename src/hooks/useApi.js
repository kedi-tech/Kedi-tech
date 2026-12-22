import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api/client';

// Cache mémoire des requêtes publiques : navigation instantanée entre les pages.
const cache = new Map();
const CACHE_TTL = 60_000;

/**
 * Charge une ressource GET. `cacheable` active le cache mémoire (pages publiques).
 * Retourne { data, loading, error, reload, setData }.
 */
export function useApi(path, { cacheable = false, enabled = true } = {}) {
  const cached = cacheable && path ? cache.get(path) : null;
  const fresh = cached && Date.now() - cached.at < CACHE_TTL;
  const [data, setData] = useState(cached?.data ?? null);
  const [loading, setLoading] = useState(enabled && !!path && !fresh);
  const [error, setError] = useState(null);
  const ctrlRef = useRef(null);

  const load = useCallback(async () => {
    if (!path || !enabled) return;
    ctrlRef.current?.abort();
    const ctrl = new AbortController();
    ctrlRef.current = ctrl;
    setLoading((prev) => prev || !cache.has(path));
    setError(null);
    try {
      const result = await api(path, { signal: ctrl.signal });
      if (cacheable) cache.set(path, { data: result, at: Date.now() });
      setData(result);
    } catch (err) {
      if (err.name !== 'AbortError') setError(err);
    } finally {
      if (!ctrl.signal.aborted) setLoading(false);
    }
  }, [path, enabled, cacheable]);

  useEffect(() => {
    if (fresh) {
      setData(cached.data);
      setLoading(false);
      return undefined;
    }
    load();
    return () => ctrlRef.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load]);

  return { data, loading, error, reload: load, setData };
}

export function invalidateCache(prefix = '') {
  for (const key of cache.keys()) if (key.startsWith(prefix)) cache.delete(key);
}
