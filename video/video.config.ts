// Configuration video-studio d'Oceanor.
// Doc : https://github.com/nouhailler/video-studio#readme
//
// Capture : le build de production (dist/) est servi par le serveur statique de video-studio
// (repli SPA : /app → index.html). Les routes /api/* n'existent pas dans un build statique :
// elles sont servies par des fixtures « réel figé », c'est-à-dire des réponses réelles de l'API
// Oceanor (données NOAA) enregistrées le 30 décembre 2026 depuis le serveur de développement
// (`npx vite`). Rien n'est simulé ; la vidéo montre ces données à cette date.
import { defineVideoConfig } from '@nouhailler/video-studio'
import tutoriel from './scenarios/tutoriel-fr'

const RELEVE = 'Réponse réelle de l’API Oceanor (NOAA), enregistrée le 2026-12-30 depuis le serveur de développement'
const api = (id: string, match: RegExp, file: string) =>
  ({ id, match, file, contentType: 'application/json', nature: 'réel figé' as const, note: RELEVE })

export default defineVideoConfig({
  name: 'Oceanor',
  app: {
    build: 'npm run build',
    staticDir: 'dist',
  },
  // Moteur injecté : les étapes ciblent des attributs data-demo-id posés dans l'app.
  // L'application est sur /app (la racine / est la page de présentation).
  driver: { type: 'runtime', url: '/app', targetAttribute: 'data-demo-id' },
  layout: 'desktop',
  // Le screencast livre des images en pixels CSS (1440×900) quel que soit le facteur : 1 évite un rendu
  // logiciel 2,25 fois plus lourd, qui retardait l'image par rapport aux événements sur les pages chargées.
  capture: { deviceScaleFactor: 1 },
  scenarios: [tutoriel],
  validation: { sourceDirs: ['src'] },
  network: {
    // Aucun hôte externe pendant la capture (seules les polices Google Fonts de l'app sont
    // concernées : une police système les remplace). Les /api sont servies par les fixtures.
    mode: 'offline',
    fixtures: [
      api('map', /\/api\/map$/, 'map.json'),
      api('enso', /\/api\/enso$/, 'enso.json'),
      api('ohc', /\/api\/ohc$/, 'ohc.json'),
      api('point-marseille', /\/api\/point\?lat=43\.20&lon=5\.25$/, 'point-marseille.json'),
      api('point-marseille-history', /\/api\/point\?lat=43\.20&lon=5\.25&part=history&cellLat=43\.125&cellLon=5\.125$/, 'point-marseille-history.json'),
      api('data-global-1year', /\/api\/data\?zoneId=global&timeRange=1year$/, 'data-global-1year.json'),
      api('data-global-all', /\/api\/data\?zoneId=global&timeRange=all$/, 'data-global-all.json'),
      api('data-mediterranean-1year', /\/api\/data\?zoneId=mediterranean&timeRange=1year$/, 'data-mediterranean-1year.json'),
      api('data-mediterranean-5years', /\/api\/data\?zoneId=mediterranean&timeRange=5years$/, 'data-mediterranean-5years.json'),
      api('data-mediterranean-all', /\/api\/data\?zoneId=mediterranean&timeRange=all$/, 'data-mediterranean-all.json'),
    ],
  },
  pronunciations: {
    fr: [
      [/\bNOAA\b/g, 'Noa'],
      [/\bONI\b/g, 'O N I'],
      [/\bCSV\b/g, 'C S V'],
      [/oceanor2\.pages\.dev/g, 'océanor 2 point pages point dev'],
    ],
  },
  theme: {
    brand: 'Oceanor',
    logo: '../public/oceanor-logo.svg',
    url: 'oceanor2.pages.dev',
    colors: {
      accent: '#38bdf8', accentLight: '#7dd3fc', accentDark: '#0284c7',
      accentSoft: 'rgba(56,189,248,0.13)', accentLine: 'rgba(56,189,248,0.32)', accentInk: '#04121c',
    },
  },
})
