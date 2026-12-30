/** Constantes de la page de présentation. Aucune donnée scientifique ici : seulement des liens et des dates de capture. */
import { appLink } from '../lib/entry';

export const APP_URL = appLink();
export const PUBLIC_APP_URL = 'https://oceanor2.pages.dev';
export const GITHUB_URL = 'https://github.com/nouhailler/Oceanor2';
export const METHODO_URL = `${GITHUB_URL}/blob/main/docs/METHODOLOGIE_SCIENTIFIQUE.md`;
export const LICENSE_URL = `${GITHUB_URL}#-licence`;

/**
 * Les captures de l'application ont été prises le 30 décembre 2026 sur le serveur de développement local,
 * qui interrogeait directement la NOAA (voir reports/landing-page/02_RAPPORT_FINAL.md). Ce ne sont pas des
 * valeurs du jour : chaque légende donne la date de la donnée.
 */
export const CAPTURE_DATE = '30 décembre 2026';
export const MAP_DATE = '28 décembre 2026';

export const IMG = (name: string) => `/landing/${name}.webp`;

export const NAV = [
  { id: 'observer', label: 'Observer' },
  { id: 'explorer', label: 'Explorer' },
  { id: 'comprendre', label: 'Comprendre' },
  { id: 'profils', label: 'Pour tous' },
  { id: 'transparence', label: 'Transparence' },
  { id: 'technique', label: 'Technique' }
] as const;
