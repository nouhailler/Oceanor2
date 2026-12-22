# CONTEXT — Référence scientifique et technique d'Oceanor (v3.2)

Ce document décrit l'état **réel** du code à la version 3.2.0 (v3.1.0 + questionnaire d'accueil et profils d'affichage). Les méthodes sont détaillées dans [`docs/METHODOLOGIE_SCIENTIFIQUE.md`](docs/METHODOLOGIE_SCIENTIFIQUE.md) ; l'audit et ses preuves dans [`reports/audit-v3.1/`](reports/audit-v3.1/). Les composants des versions 2.x (menu hamburger, visite guidée, modales, graphique Canvas, générateur climatologique de secours) **n'existent plus** depuis la v3.0.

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
- **API** : `server/oceanApi.ts`, unique, servie par `functions/api/[[route]].ts` (Cloudflare Pages Functions, cache edge) et par le middleware de `vite.config.ts` (développement). Routes : `/api/data`, `/api/map`, `/api/point` (série récente) et `/api/point?part=history` (historique depuis 1982 au pas de 30 jours), `/api/enso`, `/api/ohc`, `/api/health`.
- **Calculs** : `src/lib/analysis.ts` (fonctions pures testées).
- **Réseau client** : `src/services/api.ts` (timeout 50 s, 100 s pour l'historique de Ma côte, copie locale `localStorage` utilisée seulement en cas d'échec), `src/hooks/useApi.ts` (rechargement au retour du réseau).
- **Profils** : `src/lib/profiles.ts` (logique pure testée : catalogue des 14 parties masquables, 5 profils, recommandation à partir des réponses), `src/hooks/useProfile.tsx` (état partagé, `localStorage` clé `oceanor-profile`), `src/components/Onboarding.tsx` (questionnaire au premier lancement), `src/views/SettingsView.tsx` (route `#/reglages`). Les vues appellent `useProfile().show(id)` pour masquer une partie. La carte et les indicateurs du jour, et les réglages, ne sont jamais masqués.
- **PWA** : `public/sw.js` met en cache la coquille de l'application ; **les réponses `/api` ne sont pas mises en cache par le Service Worker** (v3.1).

## 5. ERDDAP

- Coordonnées en degrés Est (`lon < 0 → lon + 360`).
- Pas d'échantillonnage (*stride*) en **indices** de grille (1 = 0,25°), choisi par `chooseSpatialStride` pour borner chaque requête à 200 000 valeurs ; la résolution effective est renvoyée (`resolutionDeg`) et affichée.
- Carte : stride 8 (2°). Jeux : `ncdcOisst21NrtAgg` (provisoire, ~1–2 j de retard) puis `ncdcOisst21Agg` (définitif, ~2 semaines) en repli pour la carte et la série récente d'un point ; séries longues sur le définitif.
- Moyennes spatiales pondérées par cos(latitude), mailles terrestres (NaN) exclues.
- **Ma côte** : Cloudflare Workers limite à 6 les connexions sortantes simultanées par appel. La série récente et l'historique font donc chacun 6 tranches (`MAX_PARALLEL_SOURCES`), dans deux appels séparés. Les tranches de l'historique sont alignées sur la grille de 30 jours depuis le 1982-01-01, chacune se terminant la veille du début de la suivante. La recherche de maille fait 4 essais de 8 s (NRT, définitif, NRT, définitif). Le jeu définitif a des jours manquants dans les années 1990 : 40 à 43 années sur 45 couvertes.

## 6. Gel fonctionnel (v3.1)

Le périmètre fonctionnel est **gelé** à la v3.1.0 : 7 onglets, 8 régions, 5 périodes, 3 sources NOAA (OISST/ERDDAP, CPC ONI, NCEI OHC). Sont seuls autorisés ensuite :
1. corrections d'anomalies avérées, chacune avec un test de non-régression ;
2. mises à jour de sécurité des dépendances ;
3. adaptations imposées par un changement de format ou d'URL d'une source **existante** ;
4. corrections de documentation et d'accessibilité sans changement de comportement.

Toute nouvelle source, région, vue ou indicateur relève d'une version majeure ultérieure, après revue.

**Exception décidée par l'utilisateur (v3.2.0, 2026-12-22)** : questionnaire d'accueil, profils d'affichage et page Réglages. Ils ne font que masquer ou réafficher des parties existantes : aucune source, région, donnée ni calcul n'est ajouté ou modifié.

## 7. Maintenance

- Glossaire : `src/data/climateGlossary.ts`.
- Une région se définit **à deux endroits** (`src/services/zones.ts` et `API_ZONES` dans `server/oceanApi.ts`) ; le test `audit-v31` vérifie leur égalité.
- Vérification : `npm run lint && npm test && npm run build` ; parcours navigateur (API simulée) : `node tests/e2e/smoke.cjs` (voir l'en-tête du script).

## 8. Reste à faire

État au **2026-12-22** : **v3.2.0** fusionnée sur `main` (`06ca474`, PR #11, CI verte), déploiement en production non vérifié. La v3.1 reste clôturée **avec réserves** (documentation de clôture : `3e1fab0`). Détail : [`reports/final-validation-v3.1/`](reports/final-validation-v3.1/), notamment `04_ANOMALIES_RESTANTES.md` et `06_MA_COTE_PROD04.md`. Les tests contre la production et la NOAA ont été arrêtés à 21:43 UTC à la demande de l'utilisateur.

### Priorité 1 — Ma côte, premier chargement (PROD-04, réserve majeure)
- **Constat** : sur les points pas encore en cache, 6 appels réussis sur 11 à 21:36 UTC, puis 0 sur 5 à 21:42 UTC. Au même moment, ERDDAP répondait en 0,4–0,7 s depuis l'environnement de test, et `/api/data` et `/api/map` répondaient en production.
- **Échecs observés** : recherche de maille en échec après 4 × 8 s = 32 s, erreurs 503 de la NOAA, série récente au-delà de 44 s.
- **À faire d'abord** : établir la cause avant toute correction. Hypothèse **non vérifiée** : la NOAA limiterait le débit par adresse IP de sortie de Cloudflare. Mesurer, dans les journaux Cloudflare (`wrangler pages deployment tail`), la durée et le statut de chaque requête ERDDAP d'un appel `/api/point`.
- **Pistes à arbitrer** (chacune change la fonctionnalité ou l'architecture, donc à décider avec l'utilisateur, périmètre gelé) :
  - moins de requêtes parallèles par appel ;
  - mettre en cache la maille trouvée plus longtemps, ou la calculer côté client à partir de la carte ;
  - précalculer l'historique des points les plus consultés.

### Priorité 2 — Documentation
- `reports/final-validation-v3.1/05_RAPPORT_FINAL_CLOTURE_V3.1.md` : l'en-tête « Version en production à la clôture » (l. 5–7) indique encore `a97b891`, alors que la note de clôture (l. 25) indique `ed47718`. Relabelliser ce bloc en « état avant PROD-04 » et ajouter `ed47718` comme version de clôture. Signalé par la revue Codex de la PR #9.

### Anomalies mineures non corrigées (conformes à la conception)
- PROD-05 : trajet Cloudflare → NOAA instable (522, délais dépassés). Externe ; non corrigeable sans ajouter un relais, ce qui est interdit.
- PROD-06 : `/api/health` ne vérifie pas les sources NOAA.
- PROD-07 : « à l'instant » affiché pour une réponse servie par un cache HTTP. La date de la mesure reste exacte.

### Profils (v3.2) — à valider
- Vérifier la v3.2.0 **en production** : questionnaire à la première visite (navigation privée), choix d'un profil, onglets masqués, Réglages et « Tout afficher », sur ordinateur et mobile. Seuls des tests locaux avec API simulée ont été faits.
- Faire relire le questionnaire et la composition des 5 profils par des utilisateurs réels ; ajuster `PROFILES` et `baseProfile` dans `src/lib/profiles.ts` si besoin.
- Les profils ne corrigent pas PROD-04 : tant que l'historique de Ma côte est affiché, `/api/point?part=history` est appelé.

### Vérifications à refaire après toute correction
`npm run lint && npm test && npm run build`, `node tests/e2e/smoke.cjs`, puis mesures **en production** sur des points non encore en cache. Un test local ne prouve pas le fonctionnement en production.
