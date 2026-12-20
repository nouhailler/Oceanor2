# CONTEXT — Référence scientifique et technique d'Oceanor (v3.1)

Ce document décrit l'état **réel** du code à la version 3.1.0. Les méthodes sont détaillées dans [`docs/METHODOLOGIE_SCIENTIFIQUE.md`](docs/METHODOLOGIE_SCIENTIFIQUE.md) ; l'audit et ses preuves dans [`reports/audit-v3.1/`](reports/audit-v3.1/). Les composants des versions 2.x (menu hamburger, visite guidée, modales, graphique Canvas, générateur climatologique de secours) **n'existent plus** depuis la v3.0.

## 1. Mission

Montrer l'état thermique de l'océan au grand public **uniquement à partir de données NOAA réelles**, interrogées à la consultation, avec la méthode et les limites de chaque indicateur affichées. Aucune valeur n'est simulée ou inventée ; hors connexion, seule la dernière réponse réellement reçue est affichée, datée.

## 2. Notions scientifiques

- **SST (OISST v2.1)** : analyse quotidienne interpolée, grille 0,25°, depuis septembre 1981 (utilisée à partir de 1982). Satellites AVHRR + mesures in situ.
- **Anomalie** = SST − climatologie du jour de l'année **1991–2020**, fournie par la NOAA (`anom`), non recalculée.
- **Canicule marine officielle** (Hobday et al., 2016) : ≥ 5 jours au-dessus du 90ᵉ percentile local et saisonnier. **Oceanor ne la calcule pas** : il détecte des « épisodes de chaleur persistante » (seuil fixe sur l'anomalie régionale), méthode simplifiée signalée dans l'interface.
- **ENSO / ONI** (CPC) : moyenne glissante sur 3 mois de l'anomalie Niño 3.4. ≥ +0,5 °C El Niño, ≤ −0,5 °C La Niña. Un **épisode** requiert ≥ 5 saisons consécutives ; avant, Oceanor affiche « Conditions El Niño / La Niña ».
- **Contenu thermique (OHC)** : NCEI, moyennes annuelles 0–700 m et 0–2000 m, en 10²² J convertis en ZJ.

## 3. Régions (définitions exactes du code)

Longitudes en degrés Est (0–360), identiques dans `src/services/zones.ts` et `server/oceanApi.ts` (égalité testée).

| Id | Nom | Latitudes | Longitudes | Particularités / limites |
| --- | --- | --- | --- | --- |
| `nino34` | Niño 3.4 | 5°S–5°N | 170°W–120°W | définition standard |
| `global` | Océan global | 60°S–60°N | tout | hors océans polaires |
| `northAtlantic` | Atlantique Nord | 0–60°N | 80°W–0° | boîte : quelques mailles du Pacifique est (< 9°N) et de la baie d'Hudson incluses |
| `tropicalPacific` | Pacifique tropical | 20°S–20°N | 180°–80°W | — |
| `northPacific` | Pacifique Nord | 0–60°N | 180°–100°W | moitié est du bassin seulement |
| `mediterranean` | Méditerranée | 30–46°N | 0–36°E | **mer Noire exclue** (40,25–47°N, 26,5–42°E) ; mer d'Alboran (< 0°) non couverte |
| `northSea` | Mer du Nord | 51–62°N | 0–10°E | partie ouest (0–4°W) non couverte |
| `southernOcean` | Océan Austral | 70°S–50°S | tout | SST sous glace de mer incluse (convention OISST) |

## 4. Architecture

- **Front** : React 19, TypeScript strict, Vite 8, Tailwind CSS v4 (jetons de thème), graphiques SVG, carte mondiale canvas, routage par hash (URL partageable).
- **API** : `server/oceanApi.ts`, unique, servie par `functions/api/[[route]].ts` (Cloudflare Pages Functions, cache edge) et par le middleware de `vite.config.ts` (développement). Routes : `/api/data`, `/api/map`, `/api/point`, `/api/enso`, `/api/ohc`, `/api/health`.
- **Calculs** : `src/lib/analysis.ts` (fonctions pures testées).
- **Réseau client** : `src/services/api.ts` (timeout 50 s, copie locale `localStorage` utilisée seulement en cas d'échec), `src/hooks/useApi.ts` (rechargement au retour du réseau).
- **PWA** : `public/sw.js` met en cache la coquille de l'application ; **les réponses `/api` ne sont pas mises en cache par le Service Worker** (v3.1).

## 5. ERDDAP

- Coordonnées en degrés Est (`lon < 0 → lon + 360`).
- Pas d'échantillonnage (*stride*) en **indices** de grille (1 = 0,25°), choisi par `chooseSpatialStride` pour borner chaque requête à 200 000 valeurs ; la résolution effective est renvoyée (`resolutionDeg`) et affichée.
- Carte : stride 8 (2°). Jeux : `ncdcOisst21NrtAgg` (provisoire, ~1–2 j de retard) puis `ncdcOisst21Agg` (définitif, ~2 semaines) en repli pour la carte et la série récente d'un point ; séries longues sur le définitif.
- Moyennes spatiales pondérées par cos(latitude), mailles terrestres (NaN) exclues.

## 6. Gel fonctionnel (v3.1)

Le périmètre fonctionnel est **gelé** à la v3.1.0 : 7 onglets, 8 régions, 5 périodes, 3 sources NOAA (OISST/ERDDAP, CPC ONI, NCEI OHC). Sont seuls autorisés ensuite :
1. corrections d'anomalies avérées, chacune avec un test de non-régression ;
2. mises à jour de sécurité des dépendances ;
3. adaptations imposées par un changement de format ou d'URL d'une source **existante** ;
4. corrections de documentation et d'accessibilité sans changement de comportement.

Toute nouvelle source, région, vue ou indicateur relève d'une version majeure ultérieure, après revue.

## 7. Maintenance

- Glossaire : `src/data/climateGlossary.ts`.
- Une région se définit **à deux endroits** (`src/services/zones.ts` et `API_ZONES` dans `server/oceanApi.ts`) ; le test `audit-v31` vérifie leur égalité.
- Vérification : `npm run lint && npm test && npm run build` ; parcours navigateur (API simulée) : `node tests/e2e/smoke.cjs` (voir l'en-tête du script).
