# 🧭 CONTEXT — Référence, historique et feuille de route d'Oceanor (v3.3 + tutoriel vidéo)

> **À lire en premier par toute personne (ou tout agent) qui reprend le projet.** Ce document décrit l'état **réel** du code à la version 3.3.0 (v3.1.0 + questionnaire d'accueil et profils d'affichage + page de présentation sur `/`, application sur `/app`), **tout ce qui a été fait** jusqu'ici (§ 9) et **tout ce qu'il reste à faire** (§ 10), avec les règles de travail en vigueur (§ 11). Les méthodes sont détaillées dans [`docs/METHODOLOGIE_SCIENTIFIQUE.md`](docs/METHODOLOGIE_SCIENTIFIQUE.md) ; l'audit et ses preuves dans [`reports/audit-v3.1/`](reports/audit-v3.1/). Les composants des versions 2.x (menu hamburger, visite guidée, modales, graphique Canvas, générateur climatologique de secours) **n'existent plus** depuis la v3.0.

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
- **Deux espaces, un seul `index.html`** (v3.3.0) : `src/main.tsx` aiguille avant le premier rendu selon `src/lib/entry.ts` (logique pure, testée) :
  - `/` → page de présentation (`src/landing/`, chargée en module séparé avec sa feuille `landing.css`, exclue de l'analyse Tailwind de `src/index.css` par `@source not`) ;
  - `/app`, `/app/…` → application inchangée, routes hash comprises (`/app#/explorer?…`) ;
  - `/#/…` (anciens liens) → réécrit en `/app#/…` par `history.replaceState`, hash et query conservés ;
  - mode `standalone` (PWA installée) sur `/` → application. Manifeste : `id: "/"` (identité implicite d'avant, donc inchangée), `start_url: "/app"`.
  - Cloudflare Pages sert `index.html` pour `/app` faute de `404.html` (mode SPA). Le service worker range toute navigation sous la clé `/` : comme les deux espaces ont le même HTML, la copie hors ligne convient aux deux, sans modifier `sw.js`.
  - La présentation n'importe ni `services/api.ts`, ni `useApi`, ni `lib/analysis.ts` (vérifié par `tests/entry.test.ts`) ; elle réutilise `useTheme` (clé `oceanor-theme`, partagée avec l'application) et les définitions de `lib/profiles.ts`.

## 5. ERDDAP

- Coordonnées en degrés Est (`lon < 0 → lon + 360`).
- Pas d'échantillonnage (*stride*) en **indices** de grille (1 = 0,25°), choisi par `chooseSpatialStride` pour borner chaque requête à 200 000 valeurs ; la résolution effective est renvoyée (`resolutionDeg`) et affichée.
- Carte : stride 8 (2°). Jeux : `ncdcOisst21NrtAgg` (provisoire, ~1–2 j de retard) puis `ncdcOisst21Agg` (définitif, ~2 semaines) en repli pour la carte et la série récente d'un point ; séries longues sur le définitif.
- Moyennes spatiales pondérées par cos(latitude), mailles terrestres (NaN) exclues.
- **Ma côte** : Cloudflare Workers limite à 6 les connexions sortantes simultanées par appel. La série récente et l'historique font donc chacun 6 tranches (`MAX_PARALLEL_SOURCES`), dans deux appels séparés. Les tranches de l'historique sont alignées sur la grille de 30 jours depuis le 1982-01-01, chacune se terminant la veille du début de la suivante. La recherche de maille fait 4 essais de 8 s (NRT, définitif, NRT, définitif). Le jeu définitif a des jours manquants dans les années 1990 : 40 à 43 années sur 45 couvertes.

## 6. Profils d'affichage (v3.2.0)

### Principe
Un profil **masque** des parties existantes ; il ne crée ni ne modifie aucune donnée ni aucun calcul. Tout est réaffichable dans les Réglages.

### Fichiers
| Fichier | Rôle |
| --- | --- |
| `src/lib/profiles.ts` | Logique pure, testée : catalogue `FEATURES` (14 parties), `PROFILES` (5), questionnaire (`USEFUL_ITEMS`, `TERMS`), `baseProfile`, `recommend`, `parseState`, `isVisible`, `setHidden`, `isAdjusted` |
| `src/hooks/useProfile.tsx` | `ProfileProvider` et `useProfile()` : état partagé, lecture et écriture `localStorage` (clé `oceanor-profile`), `firstRun` si rien n'est enregistré |
| `src/components/Onboarding.tsx` | Questionnaire (accueil, 6 questions, résultat), affiché en plein écran au premier lancement ; fenêtre modale : piège du focus, Échap, retour du focus (v3.2.1) |
| `src/views/SettingsView.tsx` | Réglages (`#/reglages`, bouton engrenage de l'en-tête) : profil actuel, « Tout afficher », « Refaire le questionnaire », choix du profil, interrupteur par partie |
| `src/App.tsx` | Filtre des onglets (bureau et mobile), écran « onglet masqué » (« Ouvrir cette fois » pour la session ou « Réafficher l'onglet ») |
| `src/lib/router.ts` | Vue `settings` hors onglets (`nav: false`) |

### Parties masquables (14)
- **Onglets** : `view.explorer`, `view.climate`, `view.point`, `view.enso`, `view.heat`, `view.learn`.
- **Aujourd'hui** : `overview.ranking` (classement des bassins), `overview.extremes` (extrêmes du jour), `overview.enso` (encadré El Niño, rattaché à `view.enso`).
- **Explorer** : `explorer.episodes` (épisodes de chaleur et surlignage sur le graphique), `explorer.export` (bouton CSV).
- **Années** : `climate.stripes` (bandes du réchauffement), `climate.annual` (anomalie annuelle et top 10).
- **Ma côte** : `point.history` (historique depuis 1982, maximum à cette date, tendance locale). Masqué, l'appel `/api/point?part=history` n'est **pas** fait.

Une partie dont l'onglet est masqué est invisible. Réafficher une partie réaffiche son onglet. Jamais masqués : l'en-tête, la carte et les indicateurs du jour, la carte « Ma côte » de l'accueil si l'onglet est visible, les Réglages.

### Profils
| Id | Libellé | Masqué |
| --- | --- | --- |
| `decouverte` | Découverte | classement, extrêmes, encadré El Niño, Explorer, anomalie annuelle, El Niño, Chaleur |
| `mer` | En mer | classement, encadré El Niño, Explorer, Années, El Niño, Chaleur |
| `education` | Enseignement | épisodes de chaleur, export CSV |
| `passionne` | Passionné | export CSV |
| `complet` | Complet | rien |

### Règles de recommandation (`baseProfile`, puis `recommend`)
1. Score de connaissance = niveau (0–3) + score de vocabulaire (0 terme → 0 ; 1–2 → 1 ; 3–4 → 2 ; 5–6 → 3).
2. Recherche (activité ou amélioration) → **Complet** ; score ≥ 5 → **Complet**.
3. Enseignement (activité) ou « mes cours » → **Enseignement**.
4. Activités en mer ou « mes sorties » → **En mer**.
5. Journalisme ou « mes articles » → **Passionné**.
6. Sinon : score ≤ 2 → **Découverte**, au-delà → **Passionné**.
7. Ajustements : les attentes réaffichent ce qui les sert ; « Utile » réaffiche (et l'emporte sur tout) ; « Inutile » masque (et l'emporte sur les attentes). Chaque ajustement produit une raison affichée.
8. Choisir un autre profil sur l'écran final l'applique **sans** ajustement. « Passer » ou « Tout afficher » enregistre **Complet**.

### Stockage
`{"profile": "<id>", "hidden": ["<partie>", …]}`. Absent → premier lancement (questionnaire). Illisible ou profil inconnu → tout afficher. Parties inconnues ignorées. Les réponses au questionnaire ne sont **pas** conservées.

## 7. Gel fonctionnel

Le périmètre fonctionnel est **gelé** à la v3.1.0 : 7 onglets, 8 régions, 5 périodes, 3 sources NOAA (OISST/ERDDAP, CPC ONI, NCEI OHC). Sont seuls autorisés ensuite :
1. corrections d'anomalies avérées, chacune avec un test de non-régression ;
2. mises à jour de sécurité des dépendances ;
3. adaptations imposées par un changement de format ou d'URL d'une source **existante** ;
4. corrections de documentation et d'accessibilité sans changement de comportement.

Toute nouvelle source, région, vue ou indicateur relève d'une version majeure ultérieure, après revue.

**Exception décidée par l'utilisateur (v3.3.0, 2026-12-30)** : page de présentation sur `/` et application déplacée sur `/app`, anciens liens conservés. Aucune donnée ni aucun calcul n'est ajouté ou modifié.

**Exception décidée par l'utilisateur (v3.2.0, 2026-12-22)** : questionnaire d'accueil, profils d'affichage et page Réglages. Ils ne font que masquer ou réafficher des parties existantes : aucune source, région, donnée ni calcul n'est ajouté ou modifié. Toute autre évolution fonctionnelle demande de nouveau une décision explicite de l'utilisateur.

## 8. Maintenance

- Glossaire : `src/data/climateGlossary.ts`.
- Une région se définit **à deux endroits** (`src/services/zones.ts` et `API_ZONES` dans `server/oceanApi.ts`) ; le test `audit-v31` vérifie leur égalité.
- Ma côte : l'historique (`part=history`) est demandé **avec la maille de la série récente** (`cellLat`, `cellLon`) ; ne pas revenir à une recherche de maille par appel, qui échouait depuis Cloudflare (diagnostic du 2026-12-30).
- Une nouvelle partie masquable s'ajoute dans `FEATURES` (`src/lib/profiles.ts`), puis dans la vue avec `useProfile().show(id)`. Les tests `profiles` vérifient que profils et réponses ne visent que des parties connues.
- Version : `package.json`, `package-lock.json` (2 lignes en tête), `src/hooks/useAppUpdater.ts` (`APP_CURRENT_VERSION`) et `public/version.json` (lu par la notification de mise à jour).
- Service worker (`public/sw.js`) : la page HTML est demandée **au réseau d'abord** (cache seulement hors ligne) ; ne jamais la repasser en cache d'abord, sinon « Mettre à jour maintenant » recharge l'ancienne version (PROD-08). Changer `CACHE_VERSION` à chaque modification du fichier. L'API n'est jamais mise en cache par le service worker.
- Image de partage (`og:image`, `twitter:image`) : `public/og-image.jpg`, 1200 × 630, **fixe** (aucun chiffre du jour, pour ne jamais présenter une donnée périmée comme actuelle). Source `docs/assets/og-image.html`, régénération `node docs/assets/og-image.cjs`. Les balises de partage de `index.html` donnent des adresses **absolues** vers `https://oceanor2.pages.dev` : à changer si le domaine change.
- Vérification : `npm run lint && npm test && npm run build` ; parcours navigateur (API simulée) : `npm run dev` puis `node tests/e2e/smoke.cjs` et `node tests/e2e/landing.cjs` (voir l'en-tête des scripts) ; service worker : `tests/e2e/sw-update.cjs` et `tests/e2e/sw-landing.cjs` sur des builds.
- Page de présentation : images fixes dans `public/landing/` ; provenance et régénération dans `docs/assets/landing/README.md` (captures réelles enregistrées puis rejouées, globe NASA Blue Marble + anomalie NOAA du 2026-12-28). Refaire une capture demande des requêtes NOAA (accord de l'utilisateur), puis la mise à jour de `CAPTURE_DATE` / `MAP_DATE` (`src/landing/content.ts`) et des légendes. Ne pas ajouter de `404.html` à la racine (le repli SPA de Cloudflare, dont dépend `/app`, serait désactivé). Les liens de la présentation vers l'application passent par `appLink()` (`src/lib/entry.ts`).
- Fusion des PR : rebase sur `main` (historique linéaire). Une PR n'est fusionnée qu'à la demande explicite de l'utilisateur.
- Environnement cloud Claude « Oceanor2 » : hôtes autorisés `oceanor2.pages.dev`, `claude-vibrant-shannon-g62jq.oceanor2.pages.dev` (aperçu de la branche), `coastwatch.pfeg.noaa.gov`, `www.cpc.ncep.noaa.gov`, `www.ncei.noaa.gov`. Node `fetch` passe par le proxy avec `NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt`. Annuler un run GitHub Actions depuis cet environnement est refusé (403) : l'utilisateur le fait dans l'interface GitHub.

## 9. Historique — ce qui a été fait

### Avant la v3.0
Prototype (commits `e485955` → `5877765`) : tableau de bord en récit, zones océaniques, carte d'anomalies, comparaisons saisonnières. Il reposait en partie sur des **données statiques ou simulées**.

### v3.0.0 — 2026-12-14 · PR #1 (`9d6381a`)
Demande : « design moderne », « enlever tout ce qui est données statiques et remplacer par des données dynamiques ».
- Suppression de tous les générateurs et séries codées en dur ; API unifiée `server/oceanApi.ts` partagée entre Cloudflare et le serveur de dev.
- Nouvelle interface à 7 onglets, thème clair/sombre, navigation mobile, graphiques SVG, carte mondiale cliquable, Ma côte, Années, El Niño, Chaleur, export CSV, liens partageables.

### v3.1.0 — 2026-12-20 · PR #2 (`329f7c6`) et PR #3 (`d44f912`)
Mission « audit final, validation scientifique et gel fonctionnel ».
- CI réparée (workflow invalide, action Cloudflare introuvable) : premier run vert du dépôt.
- Corrections : Service Worker qui servait des réponses `/api` périmées, mer Noire incluse dans la Méditerranée, ENSO « conditions » / « épisode », statut provisoire / définitif, carte vide.
- `docs/METHODOLOGIE_SCIENTIFIQUE.md`, rapports `reports/audit-v3.1/` (10 fichiers), 51 tests.
- PR #3 : guide `CLOUDFLARE_DEPLOYMENT.md` et résultats CI après fusion.

### Clôture opérationnelle v3.1 — 2026-12-21 · PR #4, #5
Mission « clôture opérationnelle et validation finale » en production.
- **PROD-01** (`dfde856`) : un seul nouvel essai sur 502/503/504 rapide de la NOAA.
- **PROD-02** (`dfde856`) : cache de 10 min seulement pour une réponse servie en repli sur le jeu définitif.
- **PROD-03** (`a97b891`) : Années et Ma côte n'élargissent plus la page à 834 px sur mobile.
- PR #5 (`a8196eb`) : rapports `reports/final-validation-v3.1/01` à `05` ; statut initial **NON CLOTURÉ** à cause de PROD-04.

### Ma côte au pas de 30 jours (PROD-04) — 2026-12-21 · PR #6, #7, #8
Demande : « Corrige Ma côte avec l'historique au pas de 30 jours ».
- PR #6 (`f9669dd`, `1ae97cd`) : historique au pas de 30 jours, requêtes en tranches, maximum à ±15 jours franchissant le 1er janvier. **Échec en production** (17 requêtes parallèles, au-delà des 6 connexions de Cloudflare) alors que tout passait en local.
- PR #7 (`90008b6`, `5e31ab1`) : deux appels de 6 tranches chacun (série récente puis `part=history`), tranches contiguës, tests de concurrence. Fonctionne **partiellement**.
- PR #8 (`ed47718`) : recherche de maille en 4 essais de 8 s alternant NRT et définitif. **Pas d'amélioration mesurable.**
- Mesures réelles (détail : `06_MA_COTE_PROD04.md`) : à 21:36 UTC, 6 appels réussis sur 11 hors cache ; à 21:42 UTC, 0 sur 5, alors que la NOAA répondait en 0,4–0,7 s depuis l'environnement de test.

### Clôture avec réserves — 2026-12-21 · PR #9 (`3e1fab0`), PR #10 (`6ce58ac`)
- PR #9 : rapport `06_MA_COTE_PROD04.md`, rapports 04 et 05 mis à jour : **CLOTURÉ AVEC RÉSERVES**. La revue Codex a signalé une incohérence d'en-tête dans le rapport 05 (§ 10).
- L'utilisateur a demandé d'**arrêter les tests** contre la production et la NOAA (21:43 UTC) et d'arrêter la CI.
- PR #10 : README, CONTEXT (reste à faire) et CHANGELOG.

### v3.2.0 — 2026-12-22 · PR #11 (`06ca474`), PR #12 (`9a241e2`), PR #13 (`367506d`), PR #14 (`db37f88`)
Demande : page d'accueil qui pose des questions (connaissances, attentes, activité, niveau, vocabulaire, ce qu'il faut améliorer, ce qui est utile ou inutile), profils qui masquent des parties, Réglages pour changer de profil ou tout réafficher.
- Questionnaire, 5 profils, 14 parties masquables, Réglages, écran « onglet masqué » (§ 6).
- Tests : 16 tests `profiles` (total 85) et 12 contrôles navigateur (total 30), captures ordinateur et iPhone 13 sans débordement.
- CI verte ; **pas de vérification en production** (tests arrêtés à la demande de l'utilisateur).
- PR #12 : documentation de l'état après fusion.

- PR #13 : README illustré, CONTEXT complet (historique, feuille de route, règles), CHANGELOG.
- PR #14 : corrections de documentation (en-tête du rapport 05, limite 16 de Ma côte, documents « valables en v3.2 »).

### v3.2.1 — 2026-12-23 · PR #15 (`18d5624`)
Demande : « Corrige le focus clavier et Échap du questionnaire ».
- Piège du focus (Tab, Maj+Tab), Échap (« Annuler » ou « Passer »), retour du focus au bouton d'origine.
- 3 nouveaux contrôles navigateur (total 33) ; sans le correctif, le focus sortait 47 fois sur 50 et Échap ne fermait rien.
- PR #16 (`02b208c`) : documentation après la fusion.

### Image de partage — 2026-12-28 (non versionné) · PR #17 (`dc4ce68`)
Question de l'utilisateur : « Est ce que Oceanor a une landing page ? » Réponse : non, l'application s'ouvre sur « Aujourd'hui ». Constat : `twitter:card` annonçait une grande image qui n'existait pas, et `og:title` (« Oceanor - NOAA SST Dashboard ») différait du titre de la page. Option retenue par l'utilisateur : corriger le partage sans créer de page de présentation.
- `public/og-image.jpg` (1200 × 630, 72 Ko), balises `og:image`, `og:url`, `og:locale`, `og:site_name`, `twitter:title`, `twitter:description`, `twitter:image` ; titres alignés.
- 2 contrôles navigateur (total 35), qui échouent sur l'ancien `index.html`.
- Version inchangée (3.2.1) : rien ne change dans l'application elle-même.


### v3.2.2 — 2026-12-30 · PROD-08 · PR #18 (`94b6d84`)
Signalement de l'utilisateur (capture d'écran) : le bandeau « Mise à jour Oceanor disponible ! » revenait en permanence, même après « Mettre à jour maintenant ».
- **Cause** (reproduite en local avec le vrai service worker, 3.2.0 → 3.2.1) : `public/sw.js` servait la page HTML depuis son cache (*stale-while-revalidate*). Le rechargement réaffichait l'ancienne page, donc l'ancien bundle et l'ancien `APP_CURRENT_VERSION`, qui annonçait de nouveau la mise à jour. Il fallait plusieurs clics avant que le cache soit rafraîchi.
- **Correctif** : navigation **réseau d'abord**, cache seulement hors ligne ; `CACHE_VERSION` `oceanor-v7` (l'activation purge les anciens caches). Rien d'autre ne change.
- **Test** : `tests/e2e/sw-update.cjs` (4 contrôles). Sans le correctif : après un clic, l'ancien bundle reste chargé et le bandeau revient. Avec : un clic suffit, de 3.2.0 comme de 3.2.1 vers 3.2.2, et l'application s'ouvre hors ligne.
- **Non vérifié** en production ni sur un appareil réel. Les utilisateurs en 3.2.1 verront le bandeau une dernière fois : leur ancien service worker sert encore l'ancienne page au premier chargement, le nouveau prend la main au clic.

### v3.2.3 — 2026-12-30 · diagnostic de Ma côte (PROD-04) · PR #19 (`eb6436c`)
Signalement de l'utilisateur (capture, Nice) : « j'ai l'impression que Oceanor ne fonctionne pas ». Diagnostic en production avec son accord ([rapport](reports/diagnostic-2026-12-30/DIAGNOSTIC_MA_COTE.md)) : carte et série récente fonctionnelles ; historique en échec 2 fois sur 3, à 32 s, dans la recherche de maille ; NOAA en direct en moins d'une seconde.
- Serveur : `part=history` accepte `cellLat`/`cellLon` (grille OISST, à moins de 2,5° du point, sinon 400) et ne refait alors pas la recherche de maille.
- Application : historique demandé après la série récente, avec sa maille ; un seul nouvel essai automatique, annoncé.
- 4 tests unitaires et 3 contrôles navigateur, qui échouent avec le code précédent. Non vérifié en production.
- Fusion : conflit de version avec `main` (la branche portait l'ancienne copie, identique, du commit de la PR #18, réécrit par la fusion en rebase) ; résolu en gardant la v3.2.3, contenu fusionné identique au commit testé. Relecture Codex terminée sans remarque.
- Leçon : après chaque fusion en rebase, repartir de `main` avant le travail suivant (`git checkout -B <branche> origin/main`).

### v3.3.0 — 2026-12-30 · page de présentation · PR #21 (`2894077`)
Demande : « landing page immersive et scientifique » « OCEANOR — Ocean Science & Climate Intelligence », `/` pour la présentation, `/app` pour l'application, sans casser les liens partageables.
- Audit préalable : [`reports/landing-page/01_AUDIT_PREALABLE.md`](reports/landing-page/01_AUDIT_PREALABLE.md) ; rapport final : [`02_RAPPORT_FINAL.md`](reports/landing-page/02_RAPPORT_FINAL.md).
- Aiguillage `/` ↔ `/app` (§ 4), 9 sections et pied de page (`src/landing/`), SEO (titre, description, canonique, Open Graph, Twitter, JSON-LD `WebApplication`), nouvelle image de partage, manifeste (`id`, `start_url`), lien « Présentation » dans le pied de page de l'application.
- Captures réelles : avec l'accord de l'utilisateur, 7 appels `/api` du serveur de développement local vers la NOAA (17:43–17:48 UTC), enregistrés puis rejoués ; production non sollicitée.
- Tests : 10 tests unitaires (`entry.test.ts`, total 99), `landing.cjs` (44 contrôles), `sw-landing.cjs` (5) ; `smoke.cjs` (38) et `sw-update.cjs` (4) passent sur `/app`. **Non vérifié en production.**
- `public/sw.js`, l'API, les sources et les calculs ne sont pas modifiés.
- Fusion en rebase sur `main` à la demande de l'utilisateur (2026-12-30, 18:35 UTC) ; CI verte et déploiement Cloudflare Pages réussi sur `main`. Le contenu servi en production n'a pas été contrôlé.

### Tutoriel vidéo (Video Studio) — 2026-12-30 · PR #23 (brouillon, **en cours**)
Demande : préparer, si Video Studio peut réellement piloter l'application, un tutoriel pédagogique en français d'environ 10 minutes pour débutants, avec sous-titres, chapitres et éléments éditoriaux YouTube. Sans ajouter de fonctionnalité à Video Studio, sans inventer de commande, sans toucher aux données réelles. Tout le détail et la reprise : **§ 12**.
- Video Studio v0.3.0 installé globalement (accord de l'utilisateur), voix Piper `fr-siwis`, pilote `runtime` compatible avec Oceanor.
- Attributs `data-demo-id` ajoutés dans 11 fichiers de `src/` (aucune logique modifiée), `tsconfig.json` exclut `video/`, `.gitignore` ignore les dossiers générés.
- Scénario `tutoriel-fr` (70 étapes, 8 chapitres + introduction et conclusion) et 10 fixtures : réponses **réelles** de l'API Oceanor (NOAA), enregistrées le 2026-12-30 depuis le serveur de développement, rejouées en mode `offline`.
- Une première vidéo complète a été générée et examinée (9 min 21 s) ; une seconde génération (≈ 10 min) a été **interrompue** le soir du 2026-12-30 à la demande de l'utilisateur (extinction de la machine). **La vidéo finale n'existe pas encore.**

### Leçons retenues
- Un test local ne prouve rien en production : PR #6 passait en local et échouait sur Cloudflare (limite de 6 connexions).
- Un code HTTP 200 ne suffit pas : contrôler le contenu et la structure des réponses.
- Le stride ERDDAP compte des **indices**, pas des jours ; le jeu définitif a des jours manquants dans les années 1990.
- Dans un Worker, les requêtes au-delà de 6 attendent leur tour pendant que leur délai court déjà.

## 10. Feuille de route — ce qu'il reste à faire

État au **2026-12-30 (soir)** : sur `main`, **v3.3.0** (`2894077`, PR #21 : page de présentation sur `/`, application sur `/app`), après la v3.2.3 (PR #19 : historique de Ma côte plus fiable, après diagnostic en production) et la v3.2.2 (PR #18, correctif PROD-08 de la mise à jour PWA) ; CI verte ; déploiement Cloudflare de la v3.3.0 réussi ; v3.2.2, v3.2.3 et v3.3.0 **non vérifiées en production** (seule la présence de la 3.2.2 a été constatée pendant le diagnostic). PR ouverte : **#23** (tutoriel vidéo, brouillon, en cours, voir § 12). La v3.1 reste clôturée **avec réserves**. Les tests contre la production et la NOAA sont **suspendus** depuis le 2026-12-21 à 21:43 UTC à la demande de l'utilisateur : **demander son accord avant toute nouvelle campagne**.

### 🎬 Priorité 0 — Terminer le tutoriel vidéo (PR #23, en cours)
Reprise pas à pas : **§ 12.7**. En résumé : réinstaller Video Studio, relancer `video-studio generate --scenario tutoriel-fr`, vérifier la vidéo, écrire la description YouTube, compléter le rapport final.

### 🔴 Priorité 1 — Vérifier la v3.2.x en production
Après accord de l'utilisateur, sur https://oceanor2.pages.dev, en navigation privée, sur ordinateur **et** mobile :
- [ ] le bundle servi correspond au build de `main` ;
- [ ] le questionnaire s'affiche à la première visite, et pas à la suivante ;
- [ ] chaque profil masque bien ce qu'il annonce (onglets du haut **et** barre mobile) ;
- [ ] « Passer », « Tout afficher », « Refaire le questionnaire » ;
- [ ] Réglages : interrupteurs, profil « ajusté » ;
- [ ] lien direct vers un onglet masqué : « Ouvrir cette fois » et « Réafficher l'onglet » ;
- [ ] Ma côte avec historique masqué : aucun appel `part=history` ;
- [ ] notification de mise à jour vers 3.2.1 pour un visiteur qui avait la 3.1.0 en cache (PWA) ;
- [ ] questionnaire au clavier : Tab et Maj+Tab restent dans la fenêtre, Échap la ferme, le focus revient au bouton d'origine (v3.2.1) ;
- [ ] aucune erreur dans la console.

### 🔴 Priorité 2 — Ma côte, premier chargement (PROD-04, réserve majeure)
- **Constat** : hors cache, 6 appels réussis sur 11 (21:36 UTC), puis 0 sur 5 (21:42 UTC). Au même moment, ERDDAP répondait en 0,4–0,7 s depuis l'environnement de test, `/api/data` et `/api/map` répondaient en production.
- **Échecs observés** : recherche de maille en échec après 4 × 8 s = 32 s, erreurs 503 de la NOAA, série récente au-delà de 44 s.
- [x] **Diagnostic du 2026-12-30** ([rapport](reports/diagnostic-2026-12-30/DIAGNOSTIC_MA_COTE.md)) : l'historique échouait à 32 s dans la **recherche de maille**, refaite par l'appel d'historique alors que la série récente l'avait trouvée. La NOAA répondait en direct en moins d'une seconde : ce sont des connexions depuis Cloudflare qui restent bloquées (PROD-05).
- [x] **v3.2.3** : l'historique reprend la maille de la série récente (`cellLat`, `cellLon`, vérifiés par le serveur) et un nouvel essai automatique unique est fait en cas d'échec.
- [ ] Vérifier la v3.2.3 en production (taux de succès de l'historique hors cache, avec l'accord de l'utilisateur).
- [ ] Toujours ouvert : les requêtes ERDDAP elles-mêmes peuvent se bloquer depuis Cloudflare. Hypothèse **non vérifiée** d'une limitation par adresse IP de sortie : à mesurer dans les journaux Cloudflare (`wrangler pages deployment tail`).
- **Pistes à arbitrer avec l'utilisateur** (chacune change la fonctionnalité ou l'architecture) :
  - moins de requêtes parallèles par appel ;
  - mise en cache plus longue de la maille trouvée, ou calcul de la maille côté client à partir de la carte du jour ;
  - précalcul de l'historique des points les plus consultés ;
  - historique plus court par défaut, chargé en entier à la demande.
- [ ] Après correction : nouvelle mesure **en production** sur des points jamais demandés (Marseille, Brest, Pacifique, Sydney, Morbihan, Égée, Hawaï, Le Cap).

### ✅ Priorité 3 — Documentation à corriger (faite le 2026-12-23)
- [x] `reports/final-validation-v3.1/05_RAPPORT_FINAL_CLOTURE_V3.1.md` : en-tête corrigé, version de clôture `ed47718` (bundle `index-DU4f3gOy.js`) ; l'ancien bloc `a97b891` est conservé et relabellisé « état avant la correction de Ma côte ».
- [x] `reports/audit-v3.1/LIMITES_CONNues.md`, limite 16 : note de mise à jour (pas de 30 jours, ±15 jours, années 1990) ; mêmes précisions dans `AUDIT_SCIENTIFIQUE.md` et `MATRICE_FONCTIONNALITES.md`.
- [x] `docs/METHODOLOGIE_SCIENTIFIQUE.md` et `CLOUDFLARE_DEPLOYMENT.md` : titrés « valable en v3.2 », avec une note indiquant que rien n'a changé.

### 🟡 Priorité 4 — Profils (v3.2)
- [ ] Faire tester le questionnaire par de vrais utilisateurs de chaque type ; ajuster `PROFILES` et `baseProfile` si besoin.
- [x] Accessibilité du questionnaire au clavier (v3.2.1, 2026-12-23) : le focus reste dans la fenêtre (Tab, Maj+Tab), Échap la ferme (« Annuler », ou « Passer » au premier lancement), le focus revient au bouton d'origine. 3 contrôles navigateur, qui échouent sans le correctif.
- [ ] Vérifier le questionnaire avec un vrai lecteur d'écran (NVDA, VoiceOver) : jamais fait.
- [ ] Le reste de la page n'est pas rendu inerte (`inert`) pendant le questionnaire : le piège du focus suffit au clavier, mais un lecteur d'écran peut encore parcourir l'arrière-plan selon sa prise en charge de `aria-modal`.
- [ ] Le profil est propre à chaque navigateur (pas de synchronisation, par conception) ; les réponses ne sont pas conservées, donc « Refaire le questionnaire » repart de zéro.
- [ ] Un visiteur qui arrive par un lien partagé voit d'abord le questionnaire : vérifier que c'est souhaité.
- Les profils ne corrigent pas PROD-04 : tant que l'historique de Ma côte est affiché, `/api/point?part=history` est appelé.

### 🟡 Priorité 5 — Qualité et technique
- [ ] Vérifier l'aperçu d'un lien partagé (WhatsApp, LinkedIn, X, Facebook) après déploiement : jamais fait. Les réseaux gardent l'ancien aperçu en cache quelques jours ; l'outil de débogage de chaque réseau permet de le rafraîchir.
- [x] Page de présentation (v3.3.0, 2026-12-30) : sur `/`, l'application passant à `/app` à la demande de l'utilisateur ; anciens liens `/#/…` conservés.
- [ ] v3.3.0 en production (avec l'accord de l'utilisateur) : `/` et `/app` servis par Cloudflare, anciens liens partagés, PWA déjà installée (doit s'ouvrir sur l'application), bandeau de mise à jour depuis la 3.2.3, aperçus de partage (nouvelle image), Lighthouse.
- [ ] Un visiteur en 3.2.3 qui clique « Mettre à jour maintenant » depuis `/` (sans hash) arrive sur la présentation, plus sur « Aujourd'hui » : effet attendu de `/` = présentation, à confirmer par l'utilisateur.
- [ ] Licence : le README annonce MIT et la présentation aussi, mais le dépôt n'a **pas de fichier `LICENSE`**, et `src/App.tsx` porte encore un en-tête `SPDX-License-Identifier: Apache-2.0` hérité. Décision du détenteur des droits.
- [ ] Captures de la présentation datées du 2026-12-30 : à refaire de temps en temps (accord pour les requêtes NOAA), sans quoi elles vieillissent (elles restent exactes, car datées).
- [ ] Manifeste PWA (proposé le 2026-12-30, non demandé) : `name` encore « Oceanor - NOAA SST Dashboard », icône 192 px déclarée `any maskable` (à séparer, avec une icône maskable dédiée), pas de champ `id`, pas de `screenshots`.
- [ ] Exécuter le parcours navigateur (`tests/e2e/smoke.cjs`) en CI : il ne tourne qu'en local aujourd'hui.
- [ ] Secret `CLOUDFLARE_API_TOKEN` absent : l'étape de déploiement du workflow ne s'exécute jamais ; la production passe par l'intégration Git Cloudflare. Ajouter le secret ou retirer l'étape.
- [ ] Mise à jour PWA en production : jamais testée sur le site réel. En local, `tests/e2e/sw-update.cjs` la vérifie avec le vrai service worker depuis la v3.2.2 (PROD-08).
- [ ] Exécuter `tests/e2e/sw-update.cjs` en CI (il demande deux builds : la version de `main` et celle de la PR).
- [ ] Aucun appareil mobile physique testé (émulation iPhone 13 seulement).
- [ ] Durée CPU de la fonction Cloudflare sur les grandes réponses ERDDAP : non mesurée.
- [ ] Requêtes simultanées identiques non dédupliquées côté serveur.

### ⚪ Anomalies mineures et limites assumées (non corrigées, conformes à la conception)
- PROD-05 : trajet Cloudflare → NOAA instable (522, délais dépassés). Externe ; non corrigeable sans ajouter un relais, ce qui est interdit.
- PROD-06 : `/api/health` ne vérifie pas les sources NOAA.
- PROD-07 : « à l'instant » affiché pour une réponse servie par un cache HTTP ; la date de la mesure reste exacte.
- Scientifiques (voir `LIMITES_CONNues.md`) : épisodes de chaleur simplifiés (pas Hobday 2016), tendances sans intervalle de confiance, moyennes annuelles sur ~12 relevés par an, résolution grossière des grandes régions sur longue période, boîtes rectangulaires, SST sous la glace incluse, libellés d'intensité ENSO non officiels, incertitude OHC avant 2005.

### ✅ Vérifications à refaire après toute modification
1. `npm run lint && npm test && npm run build` ;
2. `npm run dev` puis `node tests/e2e/smoke.cjs` ;
3. CI verte sur la PR ;
4. après fusion, mesures **en production** (avec accord de l'utilisateur) : contenu des réponses, pas seulement le code HTTP.

## 11. Règles de travail en vigueur

Fixées par l'utilisateur et toujours applicables :
- 🧊 Périmètre gelé : aucune nouvelle fonctionnalité ni modification de fonctionnalité sans demande explicite ; pas de refactorisation sans nécessité ; préserver architecture, données, calculs scientifiques et choix techniques.
- 📝 Toute anomalie est **documentée avant** d'être corrigée, avec un test qui échoue sans le correctif.
- 🚫 Ne jamais masquer une erreur de source, remplacer des données indisponibles par des données fictives, ni présenter des données de démonstration ou de repli comme réelles.
- 🔬 Aucune validation sans preuve vérifiable ; ne jamais inventer ou simuler un résultat de test ; ne pas prétendre avoir fait un test navigateur ou vérifié un déploiement qui n'a pas eu lieu.
- 🌐 Un test local n'est pas une preuve de fonctionnement en production ; un HTTP 200 ne suffit pas.
- 🧾 Distinguer clairement vérifications réalisées, vérifications impossibles et anomalies constatées ; ne pas choisir le statut le plus favorable pour clore artificiellement.
- 🔐 Ne jamais afficher ni enregistrer de secrets, jetons ou variables sensibles ; ne pas modifier les secrets.
- 📦 Pas de nouvelle source de données ; pas de changement arbitraire de dépendances.
- 🔀 Ne fusionner une PR qu'à la demande de l'utilisateur, et jamais si les contrôles révèlent un problème bloquant.
- ⏸️ Tests contre la production et la NOAA suspendus depuis le 2026-12-21 : demander l'accord avant de reprendre.

## 12. 🎬 Tutoriel vidéo avec Video Studio (en cours au 2026-12-30)

### 12.1 Demande de l'utilisateur
Analyser le dépôt et, **si Video Studio peut réellement piloter l'application**, préparer un tutoriel pédagogique en français d'environ 10 minutes pour débutants, ainsi que ses sous-titres, chapitres et éléments éditoriaux YouTube. Contraintes fixées (toutes toujours valables) :
- 🧰 Ne rien ajouter à Video Studio ; n'inventer ni commande, ni API, ni comportement ; propriétés de scénario documentées seulement ; pas de `navigate` par `url` si le routeur ne le gère pas.
- 🔐 Données fictives ou réelles figées, non personnelles ; aucun secret lu, filmé ou publié ; aucune action destructive, aucun achat, envoi réel, changement de compte ; ne pas désactiver de protection de l'application.
- 🌐 Éviter les services externes ; une fixture doit être présentée comme telle, jamais comme une fonction réelle. **Mode `refresh` uniquement avec l'accord de l'utilisateur** (il contacte des services externes et met à jour le HAR).
- 📦 Demander l'accord avant toute installation qui télécharge des composants (accord donné le 2026-12-30 : « Installer Video Studio ») ; **ne pas ajouter Video Studio au `package.json`**.
- 🧾 Ne jamais prétendre qu'une synthèse, une vidéo ou une vérification a eu lieu si ce n'est pas le cas ; si la vidéo ne peut pas être examinée, la déclarer non vérifiée.
- 📑 Commandes à lancer dans l'ordre : `video-studio list`, `video-studio validate --scenario tutoriel-fr`, `video-studio generate --scenario tutoriel-fr`.
- ⏱️ Chapitres YouTube, à vérifier **après le rendu final** : premier à 00:00, au moins 3, aucun après la fin, chaque intervalle ≥ 10 s. Si une règle échoue : modifier le scénario et régénérer, **jamais** les horaires à la main. Titres de chapitre conformes aux séquences réelles.
- 👀 Examiner réellement la vidéo finale (début, transitions, images de chaque chapitre, fin) ; corriger tout défaut et régénérer avant de livrer.
- 🔗 Description YouTube : uniquement des liens vérifiés, et la mention que les données de démonstration sont figées et rejouées.
- 📦 Livrables attendus, seulement s'ils sont réellement produits : `video/video.config.ts`, `video/scenarios/tutoriel-fr.ts`, narration et WAV par phrase (`video/cache/tts/`), et dans `video/output/` : `tutoriel-fr.mp4`, `.srt`, `.vtt`, `.chapters.txt`, `.report.json`, `youtube-title.txt`, `youtube-description.txt`, `youtube-tags.txt`, `youtube-comment.txt`, `youtube-social-post.txt`. Rapport final en trois parties : « Implémenté et vérifié », « Implémenté mais non vérifié », « Non implémenté / bloqué ».

### 12.2 Compatibilité constatée
- Oceanor est une application web : le pilote **`runtime`** de Video Studio convient (étapes `navigate`, `click`, `type`, `highlight`, `scroll`, `narrate`, `wait` sur des attributs `data-demo-id`).
- Le routeur d'Oceanor n'écoute que `hashchange` ; le `navigate` par `url` de Video Studio fait `pushState` + `popstate` et **ne fonctionnerait pas** : chaque changement de vue du scénario est un **clic** sur un onglet.
- L'application est sur `/app` (la racine est la présentation) : `driver.url: '/app'`.
- Les routes `/api/*` ne sont servies qu'en développement (middleware Vite) ou par Cloudflare : le serveur statique de Video Studio ne les sert pas, d'où les **fixtures** (§ 12.4).
- La validation statique de Video Studio reconnaît `data-demo-id="x"`, `data-demo-id={`prefix-${…}`}` et `demoIdPrefix="x"`, mais **pas** une prop `demoId={`…`}` : d'où `'data-demo-id'` passé tel quel à `PlaceRow` et `Choice`.

### 12.3 Ce qui est dans le dépôt (commit `d4a913a` et suivant, branche `claude/great-carson-3xfel3`)
| Fichier | Contenu |
| --- | --- |
| `src/App.tsx`, `src/components/Onboarding.tsx`, `src/components/ui/index.tsx`, `src/views/{Overview,Explorer,Point,Climate,Settings,Learn,Enso,Heat}View.tsx` | Attributs `data-demo-id` seulement (onglets, indicateurs, graphiques, questionnaire, glossaire…). `Segmented` gagne une prop optionnelle `demoIdPrefix`. **Aucune logique modifiée.** |
| `tsconfig.json` | `"exclude": ["node_modules", "dist", "video"]` : sans cela `npm run lint` (CI) échoue sur l'import de `@nouhailler/video-studio`, qui n'est pas une dépendance du projet |
| `.gitignore` | Ajouté par `video-studio init` : `video/audio/`, `video/cache/`, `video/recordings/`, `video/build/`, `video/output/` |
| `video/video.config.ts` | Pilote runtime sur `/app`, disposition `desktop`, `capture.deviceScaleFactor: 1`, réseau `offline` + 10 fixtures, prononciations (NOAA → « Noa », ONI → « O N I », CSV → « C S V », oceanor2.pages.dev), thème (logo, couleurs `#38bdf8`) |
| `video/scenarios/tutoriel-fr.ts` | Scénario `tutoriel-fr` : 70 étapes, 72 narrations, horloge `2026-12-30T21:30:00+01:00` (Europe/Paris), carte d'introduction et de conclusion (liens `https://oceanor2.pages.dev/app` et `https://github.com/nouhailler/oceanor2`) |
| `video/fixtures/network/*.json` | 10 réponses **réelles** de l'API (`success: true`), enregistrées le 2026-12-30 entre 20:20 et 20:28 UTC depuis `npx vite --port 3000` : `map` (relevé du 2026-12-29), `enso`, `ohc`, `point-marseille` (`lat=43.20&lon=5.25`), `point-marseille-history` (`cellLat=43.125&cellLon=5.125`), `data-{global-1year, global-all, mediterranean-1year, mediterranean-5years, mediterranean-all}` |
| `video/editorial/youtube-{title,tags,comment,social-post}.txt` | **Brouillons** des éléments YouTube (à recopier dans `video/output/` une fois la vidéo finale validée). `youtube-description.txt` **pas encore écrit** : il attend les horaires réels des chapitres |
| `video/outils/mesure-decalage.py` | Script de contrôle : décalage entre chaque clic enregistré et son apparition à l'image |

### 12.4 Données montrées dans la vidéo
- Réponses réelles NOAA du **30 décembre 2026**, figées et rejouées à l'identique (dit dans la narration de la présentation et à écrire dans la description YouTube).
- Seule requête externe pendant la capture : Google Fonts (bloquée en mode `offline`, remplacée par une police système). Aucun appel à la production ni à la NOAA pendant les captures.
- Chiffres annoncés par la voix, tous vérifiés à l'écran : anomalie mondiale +0,94 °C, 74 % de la surface plus chaude ; Marseille 15,0 °C, +1,5 °C, maximum à cette date 15,5 °C en 2022, tendance +0,46 °C/déc. ; Années : +0,19 °C/déc., 2026 première sur 39, top 10 composé d'années postérieures à 2014 ; Explorer global 1 an : +0,93 °C, 97 % ; ONI SON 2026 : 2,7 °C, très fort ; chaleur 0–2000 m : +224 ZJ entre 2005 et 2025 ; Méditerranée : 0,89 °C au classement, sur 5 ans +1,39 °C et +1,72 °C/déc.

### 12.5 Chapitres (séquences réelles du scénario)
Introduction · Présentation d'Oceanor · Le questionnaire d'accueil (réponses : curiosité, niveau débutant, aucun terme, eau près de chez soi + réchauffement, connaissances → profil « Découverte ») · Découvrir l'interface · Ma côte : l'eau près de chez vous (Marseille) · Années : le réchauffement depuis 1982 · Réglages et fonctions avancées (Tout afficher, Explorer, El Niño, Chaleur ; Partager et CSV seulement mis en évidence, jamais cliqués) · Exemple pratique : la Méditerranée · Conclusion.

### 12.6 Ce qui a été fait et vérifié le 2026-12-30
- ✅ `npm run lint` et `npm test` (99/99) après l'ajout des attributs ; lint à nouveau après la modification de `tsconfig.json`. **À relancer** sur le dernier commit (la CI de la PR #23 le fait aussi).
- ✅ `video-studio setup` : voix `fr-siwis`, `fr-tom`, `en-alba`, navigateur de rendu. Il a fallu autoriser dans l'environnement réseau `huggingface.co`, `us.aws.cdn.hf.co`, `cas-bridge.xethub.hf.co`, `cdn-lfs.hf.co`, `cdn.playwright.dev`, `playwright.download.prss.microsoft.com`, `remotion.media`, et lancer `NODE_USE_ENV_PROXY=1 video-studio setup` (le téléchargeur de Remotion ignore sinon le proxy).
- ✅ `video-studio list`, `validate` (OK, 70 étapes), `audio` (OK, voix 8 min 39 s).
- ✅ **Première génération complète** (`generate`, 68 étapes) : MP4 H.264 1920×1080 30 i/s, AAC 48 kHz stéréo, **561,0 s (9 min 21 s)**, 144 sous-titres (≤ 42 caractères par ligne, 2 lignes au plus, horaires cohérents), 9 chapitres conformes aux règles YouTube (00:00 Introduction, 00:14, 01:06, 02:33, 03:42, 04:43, 05:26, 07:29, 08:59 Conclusion). Rapport `ok: true`, volume moyen −19,9 dB. Images examinées : introduction, chaque chapitre, transitions, conclusion : correctes.
- ✅ **Défaut corrigé** : dans une capture précédente, l'image prenait jusqu'à 2 s de retard sur les événements dans la seconde moitié (rendu logiciel trop lourd dans le conteneur à 4 processeurs, avec le serveur de développement actif). Correctif : `capture.deviceScaleFactor: 1` (le screencast est de toute façon en pixels CSS 1440×900) et arrêt du serveur de développement pendant la capture. Décalage mesuré ensuite : **≤ 0,2 s** sur toute la vidéo (`video/outils/mesure-decalage.py`).
- ✅ Liens vérifiés (HTTP 200) : https://oceanor2.pages.dev, https://oceanor2.pages.dev/app, https://github.com/nouhailler/oceanor2.
- ✏️ Vidéo jugée un peu courte (9 min 21 s pour ≈ 10 min) : 2 étapes ajoutées (recul à Marseille, chiffres Méditerranée sur 5 ans) et la phrase sur les périodes d'Explorer reformulée ; narration de « Adopter ce profil » raccourcie (la mention « les réponses restent sur cet appareil » a été déplacée dans la présentation du questionnaire). Validation OK, voix synthétisée (3 phrases nouvelles).
- ⏹️ **Seconde génération interrompue** à l'étape 39/70 de l'enregistrement, à la demande de l'utilisateur (extinction de la machine). Rien de cette génération n'est utilisable.

### 12.7 ▶️ Reprise : tout ce qu'il reste à faire, dans l'ordre
Le conteneur cloud est éphémère : demain, **rien de ce qui est hors du dépôt n'existera plus** (Video Studio, voix, cache, vidéos, `node_modules`).
1. **Réinstaller** (avec l'accord déjà donné ; à reconfirmer si l'environnement a changé) :
   - `npm ci --legacy-peer-deps`
   - `npm install -g github:nouhailler/video-studio#v0.3.0`
   - `NODE_USE_ENV_PROXY=1 video-studio setup` (hôtes réseau du § 12.6 nécessaires ; s'ils ne sont plus autorisés, les redemander).
2. **Ne pas lancer** `npm run dev` ni rien de lourd pendant `generate` (le décalage image/voix revient sinon).
3. Lancer dans l'ordre : `video-studio list`, `video-studio validate --scenario tutoriel-fr`, `video-studio generate --scenario tutoriel-fr` (≈ 11 min d'enregistrement + ≈ 30 min de rendu dans le conteneur). Lire toute erreur.
4. Contrôler `video/output/tutoriel-fr.report.json` (`ok: true`) et le MP4 avec `ffprobe` : H.264 1920×1080 à 30 i/s, AAC, **durée visée 9 min 30 – 10 min 30**.
5. Mesurer le décalage : `python3 video/outils/mesure-decalage.py video/recordings/tutoriel-fr/capture.json video/recordings/tutoriel-fr/screen.mp4` (attendu ≤ 0,3 s).
6. **Examiner la vidéo finale** : début, transitions, au moins une image par chapitre (dont les deux nouvelles étapes : 15,5 °C / 2022 / +0,46, et +1,39 / +1,72), fin ; relire le SRT et le VTT.
7. Vérifier `tutoriel-fr.chapters.txt` contre les règles YouTube (§ 12.1). Si une règle échoue : corriger le scénario et régénérer, sans retoucher les horaires.
8. Écrire `video/output/youtube-description.txt` : présentation, chapitres **copiés du `.chapters.txt` final**, liens vérifiés (https://oceanor2.pages.dev, https://oceanor2.pages.dev/app, https://github.com/nouhailler/oceanor2), mention « données réelles de la NOAA du 30 décembre 2026, enregistrées puis rejouées à l'identique (figées) », caractère éducatif (pas pour décider d'une sortie en mer).
9. Copier `video/editorial/*.txt` dans `video/output/` et les relire contre la vidéo finale (titre ≤ 100 caractères, liens, chiffres).
10. Relancer `npm run lint && npm test && npm run build` ; vérifier que la CI de la PR #23 est verte.
11. Décider avec l'utilisateur si les petits fichiers texte de `video/output/` (SRT, VTT, chapitres, rapport, textes YouTube) doivent être versionnés (le dossier est ignoré par git ; le MP4 de ≈ 57 Mo ne doit pas l'être).
12. Mettre à jour README, CONTEXT (§ 9, § 10, § 12) et CHANGELOG ; commit, push sur `claude/great-carson-3xfel3`, description de la PR #23 complétée.
13. Rapport final en français, en trois parties (« Implémenté et vérifié », « Implémenté mais non vérifié », « Non implémenté / bloqué »), avec la liste des fichiers et des commandes réellement exécutées.

### 12.8 Limites connues du tutoriel
- Après un clic qui change la mise en page, le cadre de mise en évidence peut rester un instant à l'ancienne position (comportement de Video Studio, non modifiable ici).
- Police système à la place de Plus Jakarta Sans (Google Fonts bloqué en mode `offline`).
- Les valeurs datent du 30 décembre 2026 : l'application réelle affichera des chiffres plus récents (dit dans la vidéo et dans le commentaire épinglé).
- Rendu lent dans le conteneur cloud (≈ 30 min pour 9 min 21 s de vidéo).
