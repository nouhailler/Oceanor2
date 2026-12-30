/**
 * Aiguillage entre les deux espaces servis par le même index.html :
 * - `/` : page de présentation (landing page) ;
 * - `/app` (et `/app/…`) : l'application, avec ses routes hash inchangées (`/app#/explorer?zone=…`).
 *
 * Fonctions pures, sans accès au DOM (testées par tests/entry.test.ts).
 */

export type Space = 'landing' | 'app';

export const APP_PATH = '/app';

export interface EntryInput {
  pathname: string;
  hash: string;
  search?: string;
  /** Application installée (PWA, `display-mode: standalone`) */
  standalone?: boolean;
}

export interface EntryDecision {
  space: Space;
  /** Adresse à poser par history.replaceState avant le premier rendu (sans rechargement), si nécessaire. */
  replaceWith?: string;
}

/** `/app`, `/app/`, `/app/…` — mais pas `/apple-touch-icon.png` ni `/application`. */
export function isAppPath(pathname: string): boolean {
  return /^\/app(\/|$)/.test(pathname);
}

/** Route de l'application : `#/`, `#/explorer?…` (les ancres de la présentation n'ont pas de « / »). */
export function isAppHash(hash: string): boolean {
  return hash.startsWith('#/');
}

export function decideEntry({ pathname, hash, search = '', standalone = false }: EntryInput): EntryDecision {
  if (isAppPath(pathname)) return { space: 'app' };
  // Anciens liens partagés (`https://oceanor2.pages.dev/#/explorer?zone=…`) : le hash est conservé tel quel.
  if (isAppHash(hash)) return { space: 'app', replaceWith: `${APP_PATH}${search}${hash}` };
  // Application installée avant la page de présentation : son adresse de lancement reste `/`.
  if (standalone && (pathname === '/' || pathname === '/index.html')) return { space: 'app', replaceWith: `${APP_PATH}${search}${hash}` };
  return { space: 'landing' };
}

/** Lien vers une vue de l'application depuis la présentation. `view` est le chemin hash du routeur (`explorer`, `cote`…). */
export function appLink(view = '', query = ''): string {
  return `${APP_PATH}#/${view}${query ? `?${query}` : ''}`;
}
