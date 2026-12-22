import { useCallback, useEffect, useState } from 'react';

export type ViewId = 'overview' | 'explorer' | 'climate' | 'point' | 'enso' | 'heat' | 'learn' | 'settings';

/** `nav: false` : vue hors des onglets (ouverte depuis l'en-tête). */
export const VIEWS: { id: ViewId; path: string; label: string; nav?: false }[] = [
  { id: 'overview', path: '', label: "Aujourd'hui" },
  { id: 'explorer', path: 'explorer', label: 'Explorer' },
  { id: 'climate', path: 'climat', label: 'Années' },
  { id: 'point', path: 'cote', label: 'Ma côte' },
  { id: 'enso', path: 'enso', label: 'El Niño' },
  { id: 'heat', path: 'chaleur', label: 'Chaleur' },
  { id: 'learn', path: 'apprendre', label: 'Comprendre' },
  { id: 'settings', path: 'reglages', label: 'Réglages', nav: false }
];

export interface Route {
  view: ViewId;
  params: URLSearchParams;
}

function parse(): Route {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [path, query = ''] = raw.split('?');
  const v = VIEWS.find((x) => x.path === path) ?? VIEWS[0];
  return { view: v.id, params: new URLSearchParams(query) };
}

export function useRoute() {
  const [route, setRoute] = useState<Route>(parse);
  useEffect(() => {
    const on = () => setRoute(parse());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const navigate = useCallback((view: ViewId, params: Record<string, string | number> = {}, opts: { replace?: boolean; scroll?: boolean } = {}) => {
    const path = VIEWS.find((x) => x.id === view)?.path ?? '';
    const q = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])).toString();
    const hash = `#/${path}${q ? `?${q}` : ''}`;
    if (opts.replace) history.replaceState(null, '', hash);
    else history.pushState(null, '', hash);
    setRoute(parse());
    if (opts.scroll !== false) window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  return { route, navigate };
}
