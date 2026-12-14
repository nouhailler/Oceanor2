import type { DataOrigin } from '../types';

const CACHE_PREFIX = 'oceanor:v3:';

export interface ApiResult<T> {
  data: T;
  origin: DataOrigin;
  fetchedAt: string;
}

export class ApiError extends Error {}

/**
 * Récupère une ressource de l'API Oceanor.
 * - Réseau d'abord (données NOAA réelles, mises en cache côté edge)
 * - En cas d'échec, dernière réponse réelle conservée localement (marquée « cache »)
 * - Jamais de valeurs simulées : sans réseau ni cache, une erreur explicite est levée.
 */
export async function fetchApi<T>(path: string, timeoutMs = 50000): Promise<ApiResult<T>> {
  const key = CACHE_PREFIX + path;
  let networkError = 'Source NOAA injoignable';
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeoutMs);
    const res = await fetch(path, { signal: ctrl.signal });
    clearTimeout(t);
    const json = await res.json().catch(() => null);
    if (res.ok && json?.success) {
      const fetchedAt = new Date().toISOString();
      try {
        localStorage.setItem(key, JSON.stringify({ fetchedAt, data: json }));
      } catch {
        pruneCache();
      }
      return { data: json as T, origin: 'live', fetchedAt };
    }
    networkError = json?.error || `Erreur HTTP ${res.status}`;
  } catch (err: any) {
    networkError = err?.name === 'AbortError' ? 'Délai de réponse dépassé' : navigator.onLine ? 'Source NOAA injoignable' : 'Vous êtes hors ligne';
  }

  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.data?.success) return { data: parsed.data as T, origin: 'cache', fetchedAt: parsed.fetchedAt };
    }
  } catch {
    /* cache illisible */
  }
  throw new ApiError(networkError);
}

function pruneCache() {
  try {
    const keys = Object.keys(localStorage).filter((k) => k.startsWith(CACHE_PREFIX));
    keys.slice(0, Math.ceil(keys.length / 2)).forEach((k) => localStorage.removeItem(k));
  } catch {
    /* ignore */
  }
}

export function clearApiCache() {
  Object.keys(localStorage)
    .filter((k) => k.startsWith('oceanor'))
    .forEach((k) => k !== 'oceanor-theme' && localStorage.removeItem(k));
}
