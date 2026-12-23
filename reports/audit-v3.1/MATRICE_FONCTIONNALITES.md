# Matrice des fonctionnalités — audit v3.1

Catégories : **A** fonctionnelle et vérifiée · **B** implémentée non vérifiée · **C** partiellement fonctionnelle · **D** simulée / approximative · **E** non implémentée.

Types de preuve : **U** test unitaire (`npm test`) · **I** test d'intégration API avec réponses NOAA simulées (`tests/server.test.ts`, `tests/audit-v31.test.ts`) · **N** parcours navigateur Chromium avec API simulée (`tests/e2e/smoke.cjs`) · **—** aucune vérification de bout en bout contre les vrais serveurs NOAA (hôtes inaccessibles depuis l'environnement d'audit).

> Aucune fonctionnalité ne peut être classée **A** au sens strict « de bout en bout » : la récupération réelle depuis la NOAA n'a pas pu être exécutée. Une fonctionnalité est classée A lorsque **toute la chaîne interne** (parsing → calcul → affichage) est prouvée par U+I+N et que seule la disponibilité de la source externe reste à confirmer ; cette réserve est rappelée dans la colonne « Limites ».

| # | Fonctionnalité | Code responsable | Statut initial (v3.0) | Actions v3.1 | Statut final | Preuve | Limites |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Récupération OISST (séries régionales) | `getZoneSeries`, `aggregateZoneTable` | B | tests erreurs/JSON invalide/timeout | **B** | U, I | requêtes ERDDAP réelles (`last-N`) non exécutées |
| 2 | Repli NRT → définitif | `erddapLatest` | B (carte seulement ; point sans repli pour la série récente) | repli ajouté à la série récente du point | **A\*** | I | existence de `ncdcOisst21NrtAgg` non confirmée en direct |
| 3 | Carte mondiale du jour | `getGlobalMap`, `tableToGrid`, `WorldMap` | B | rejet d'une grille vide, légende complétée, statut provisoire | **A\*** | U, I, N | maille 2° ; lissage visuel aux côtes |
| 4 | Indicateurs globaux (anomalie, % surface) | `computeGridStats` | C (libellé « libres de glace » faux) | libellé corrigé, tests de pondération | **A\*** | U, N | dépend de la carte 2° |
| 5 | Classement des bassins | `useZoneRanking`, `boxMeanFromGrid` | C (mer Noire incluse dans Méditerranée, écart non expliqué avec Explorer) | exclusion mer Noire, mention des écarts | **A\*** | U, N | maille 2°, date NRT |
| 6 | 8 régions | `zones.ts`, `API_ZONES` | C (mer Noire) | exclusion client + serveur identiques | **C** | U, I | limites géographiques documentées (Alboran, mer du Nord ouest, mailles parasites Atlantique Nord) |
| 7 | 5 périodes (30 j → 1982) | `API_TIME_RANGES`, `chooseSpatialStride` | B | — | **B** | U, N | maille parfois grossière (jusqu'à 12°) ; relevés échantillonnés |
| 8 | Graphique température + normale / anomalie | `ExplorerView`, `LineChart` | B | — | **A\*** | N | — |
| 9 | Tendance °C/décennie | `computeSeriesMetrics`, `linearTrend` | B | tests indépendants (pente bruitée, valeurs manquantes) | **A\*** | U | pas d'intervalle de confiance |
| 10 | Épisodes de chaleur persistante | `detectWarmEpisodes` | D (présenté comme « inspiré » de Hobday sans limites explicites ; glossaire trompeur) | méthode simplifiée explicitée partout, glossaire corrigé, tests | **D** (assumé et documenté) | U, N | pas la méthode MHW (p90 local) |
| 11 | Années superposées, bandes, top 10, rang à date | `ClimateView`, `annualSummaries` | C (moyennes annuelles présentées comme exactes) | mention « estimée », tests années complètes | **C** | U, N | ≈ 12 relevés/an : rang d'années proches incertain |
| 12 | Ma côte : maille la plus proche, 400 j, historique | `getPointSeries`, `PointView` | C (pas de repli NRT pour la série récente) | repli, test 404 / coordonnées invalides | **A\*** | I, N | distance sans correction cos(lat) ; pas de recherche au-delà de ±2° |
| 13 | Ma côte : « record à cette date » | `sameDateAcrossYears` | C (présenté comme record) | renommé « Maximum à cette date », méthode affichée | **C** | U, N | échantillon 5 j ± 3 j *(depuis le 2026-12-21 : 30 j ± 15 j)* |
| 14 | Géolocalisation (refus géré) | `PointView.locate` | B | — | **A** | N | — |
| 15 | ENSO / ONI | `getOni`, `parseOni`, `ensoEpisodes`, `ensoStatus` | C (« Phase actuelle La Niña » dès 1 saison) | distinction conditions / épisode, tests seuils | **A\*** | U, I, N | intensités = convention non officielle |
| 16 | OHC 0–700 / 0–2000 m | `getOhc`, `parseNceiOhc` | B | tests de dégradation partielle | **B** | U, I | format et URL des fichiers NCEI non confirmés en direct |
| 17 | Conversions OHC (W/m², Hiroshima) | `ohcRate` | C (formules justes, hypothèses non affichées) | formules et hypothèses affichées, tests indépendants | **A** | U, N | équivalence pédagogique |
| 18 | Export CSV | `ExplorerView.exportCsv` | B | — | **A** | N (fichier téléchargé, 261 lignes) | séparateur « , » / point décimal |
| 19 | Lien partageable | `router.ts` | B | — | **A** | N | — |
| 20 | Mode hors connexion | `services/api.ts`, `sw.js`, `useApi` | C (le Service Worker servait des réponses en cache avec statut 200 → affichées « Données NOAA · à l'instant ») | SW réseau seul pour /api, date de copie affichée, rechargement au retour réseau | **A** | U (offline.test), N | en développement le SW est désactivé ; vérifié via la logique applicative |
| 21 | Statut provisoire / définitif / cache | `SourceTag` | E (non distingué hors carte) | ajouté (correction, pas nouveau module) | **A** | N | — |
| 22 | Thèmes clair / sombre | `useTheme`, `index.css` | B | — | **A** | N (captures v3.0) | — |
| 23 | Responsive / navigation mobile | `App.tsx` | B | — | **B** | captures mobiles v3.0 seulement | pas de test tactile |
| 24 | Mises à jour PWA | `useAppUpdater`, `sw.js` | B | — | **B** | — | non testable sans déploiement |
| 25 | Glossaire / méthodologie | `LearnView`, `climateGlossary.ts` | C (affirmation MHW erronée) | corrigé | **A** | lecture | — |
| 26 | API commune dev / prod | `server/oceanApi.ts`, `functions/api/[[route]].ts`, `vite.config.ts` | B | — | **B** | I (routeur) ; build Cloudflare réussi (commentaire bot) | fonction Cloudflare non exécutée par l'audit |

\* A\* = chaîne interne vérifiée ; disponibilité réelle de la source NOAA non vérifiée depuis l'environnement d'audit (voir `LIMITES_CONNues.md`).
