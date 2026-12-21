import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchApi, ApiResult } from '../services/api';

export interface ApiState<T> {
  data: T | null;
  origin: ApiResult<T>['origin'] | null;
  fetchedAt: string | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

/** Hook générique de chargement d'une route /api/* (null = pas de requête ; délai client par défaut : 50 s). */
export function useApi<T>(path: string | null, timeoutMs?: number): ApiState<T> {
  const [state, setState] = useState<Omit<ApiState<T>, 'reload'>>({
    data: null,
    origin: null,
    fetchedAt: null,
    loading: !!path,
    error: null
  });
  const [nonce, setNonce] = useState(0);
  const current = useRef(path);

  useEffect(() => {
    current.current = path;
    if (!path) {
      setState({ data: null, origin: null, fetchedAt: null, loading: false, error: null });
      return;
    }
    setState((s) => ({ ...s, loading: true, error: null }));
    fetchApi<T>(path, timeoutMs)
      .then((r) => {
        if (current.current === path) setState({ data: r.data, origin: r.origin, fetchedAt: r.fetchedAt, loading: false, error: null });
      })
      .catch((e) => {
        if (current.current === path) setState({ data: null, origin: null, fetchedAt: null, loading: false, error: e?.message || 'Erreur' });
      });
  }, [path, nonce, timeoutMs]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);

  // Retour du réseau : on réinterroge la source si l'on affiche une copie locale ou une erreur.
  const stale = state.origin === 'cache' || !!state.error;
  useEffect(() => {
    if (!path || !stale) return;
    window.addEventListener('online', reload);
    return () => window.removeEventListener('online', reload);
  }, [path, stale, reload]);

  return { ...state, reload };
}
