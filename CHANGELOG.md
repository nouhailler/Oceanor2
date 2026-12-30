# 📋 Journal des Modifications (CHANGELOG)

Toutes les modifications notables apportées au projet **Oceanor** sont documentées dans ce fichier.
Le format est basé sur [Keep a Changelog](https://keepachangelog.com/fr/1.0.0/) et ce projet adhère à la spécification [Semantic Versioning](https://semver.org/lang/fr/).

---

## [Non versionné] — 2026-12-30 · tutoriel vidéo (en cours)

*Branche `claude/great-carson-3xfel3`, PR #23 en brouillon. **Travail interrompu** le soir du 2026-12-30 : la vidéo finale n'est pas encore générée. Reprise : `CONTEXT.md` § 12.7.*

### 🎬 Tutoriel pédagogique en français avec Video Studio v0.3.0
Ajouté à la demande de l'utilisateur. Aucune fonctionnalité, donnée, route API ni aucun calcul de l'application n'est modifié.

#### Ajouté
- ⚙️ `video/video.config.ts` : pilote `runtime` sur `/app`, disposition bureau, `capture.deviceScaleFactor: 1`, réseau `offline`, 10 fixtures, prononciations (NOAA, ONI, CSV, adresse du site), thème Oceanor.
- 📝 `video/scenarios/tutoriel-fr.ts` : 70 étapes, 72 narrations ; introduction, 7 chapitres (présentation, questionnaire d'accueil, interface, Ma côte à Marseille, Années, Réglages et fonctions avancées, exemple Méditerranée), conclusion avec les liens de l'application et du code source.
- 🛰️ `video/fixtures/network/` : 10 réponses **réelles** de l'API Oceanor (NOAA), enregistrées le 2026-12-30 (20:20–20:28 UTC) depuis le serveur de développement local, rejouées à l'identique ; la vidéo le dit.
- ✍️ `video/editorial/` : brouillons du titre, des mots-clés, du commentaire épinglé et de la publication pour YouTube (description à écrire après le rendu final).
- 🔍 `video/outils/mesure-decalage.py` : mesure du décalage entre chaque clic enregistré et son apparition à l'image.
- 🏷️ Attributs `data-demo-id` dans `App.tsx`, `Onboarding.tsx`, `ui/index.tsx` (prop optionnelle `demoIdPrefix` de `Segmented`) et 8 vues : repères pour le pilotage, sans effet sur le comportement.

#### Modifié
- 🧪 `tsconfig.json` : exclut `video/` (sinon `npm run lint` échoue sur l'import de `@nouhailler/video-studio`, qui n'est pas une dépendance du projet).
- 🙈 `.gitignore` : dossiers générés par Video Studio (`video/audio/`, `video/cache/`, `video/recordings/`, `video/build/`, `video/output/`).

#### Vérifié
- `npm run lint`, `npm test` (99/99) après l'ajout des attributs ; `video-studio validate` et `audio` OK.
- Première génération complète : MP4 H.264 1920×1080 30 i/s, AAC 48 kHz, 9 min 21 s, 144 sous-titres, 9 chapitres conformes aux règles YouTube, rapport `ok: true` ; images de chaque chapitre examinées.
- Décalage image / événements ramené de ≈ 2 s à ≤ 0,2 s (`deviceScaleFactor: 1`, serveur de développement arrêté pendant la capture).

#### Reste à faire
- Seconde génération (≈ 10 min, deux étapes ajoutées) interrompue : à relancer, examiner, puis écrire la description YouTube et le rapport final.

---

## [3.3.0] — 2026-12-30

*Fusionnée sur `main` (PR #21, `2894077`) ; CI verte, déploiement Cloudflare Pages réussi ; non vérifiée en production.*

### Page de présentation « OCEANOR — Ocean Science & Climate Intelligence »
Ajoutée à la demande de l'utilisateur. Aucune source, donnée, route API ni aucun calcul n'est ajouté ou modifié ; le service worker n'est pas modifié.

#### Ajouté
- 🌊 **Page de présentation sur `/`** (`src/landing/`) : hero (globe NASA Blue Marble et anomalie NOAA du 28 décembre 2026), « Observer l'océan » (carte du jour, anomalie ou température), « Un océan, plusieurs perspectives » (6 vues avec lien direct), « La température de surface ne raconte pas toute l'histoire » (surface, ENSO, contenu thermique), « La science accessible à chacun » (5 profils, tirés de `lib/profiles.ts`), « Des données réelles. Une méthodologie documentée. » (engagements ; mesuré, calculé, simplifié, pédagogique), « Une application moderne », appel à l'action, pied de page.
- 🖼️ **Captures réelles datées** (`public/landing/`, WebP) : prises le 30 décembre 2026 avec des données NOAA réelles, chacune légendée « Capture réelle » avec sa date et sa source. Provenance et scripts : `docs/assets/landing/`.
- ♿ Navigation fixe semi-transparente, ancres, menu mobile accessible (Échap, focus), lien « Aller au contenu », défilement fluide et apparitions progressives désactivés si `prefers-reduced-motion`. Thèmes clair et sombre, partagés avec l'application.
- 🔎 SEO : titre « Oceanor — Explorer et comprendre l'évolution des océans », description, `canonical`, Open Graph, Twitter Card, données structurées JSON-LD `WebApplication`, nouvelle image de partage 1200 × 630.
- 🔗 Lien « Présentation » dans le pied de page de l'application.

#### Modifié
- 🚪 **L'application est servie sur `/app`** (`src/main.tsx`, `src/lib/entry.ts`). Les anciens liens `/#/…` sont réécrits en `/app#/…` avant le premier rendu, sans rechargement, avec le même hash. Une PWA installée qui se lance sur `/` ouvre l'application.
- 📲 Manifeste : `id: "/"` (identité de l'application installée inchangée) et `start_url: "/app"`.
- La présentation est chargée en module séparé : +1,3 Ko (gzip) de JavaScript et +0,1 Ko de CSS pour l'application ; la présentation elle-même pèse 13,5 Ko de JS et 5,4 Ko de CSS (gzip), plus ses images, chargées à la demande.

#### Tests
- `tests/entry.test.ts` : 10 tests (aiguillage, anciens liens, PWA installée, manifeste, indépendance vis-à-vis de l'API et des calculs). Total : 99 tests.
- `tests/e2e/landing.cjs` : 44 contrôles (aucun appel `/api` sur la présentation, liens profonds anciens et nouveaux, six liens de fonctionnalités, PWA installée, thèmes, réduction des animations, clavier, 1920/1366/768/390/360 px, contrastes ≥ 4,5:1, SEO et partage), en développement et sur le build de production.
- `tests/e2e/sw-landing.cjs` : 5 contrôles avec le vrai service worker (présentation et application hors ligne).
- `tests/e2e/smoke.cjs` (38/38) et `tests/e2e/sw-update.cjs` (4/4, 3.2.3 → 3.3.0) visent désormais `/app`.
- Routage Cloudflare vérifié en local avec `wrangler pages dev` (`/app`, `/app/` → `index.html`). **Non vérifié en production.**

#### Limites
- Captures et globe figés au 28–30 décembre 2026 (datés) ; les refaire demande des requêtes NOAA.
- Un visiteur en 3.2.3 qui met à jour depuis `/` sans hash arrive désormais sur la présentation.
- Pas de fichier `LICENSE` dans le dépôt, alors que la licence MIT est annoncée.

---

## [Non versionné] — 2026-12-30 · documentation

- `README.md` : PR #18 et #19 fusionnées, état de Ma côte après le diagnostic, ligne « page de présentation : aucune ».
- `CONTEXT.md` § 9 et § 10 : PR #17, #18 et #19 avec leurs commits, conflit de fusion et leçon, état au 2026-12-30, landing page et manifeste PWA à la feuille de route.
- `CHANGELOG.md` : sections « Livraison » de la 3.2.2 et de la 3.2.3.

---

## [3.2.3] — 2026-12-30

### Historique de Ma côte plus fiable (PROD-04)

#### Diagnostic
- En production, avec l'accord de l'utilisateur (16:24–16:27 UTC, environ 15 requêtes) : carte du jour et série récente de Nice **fonctionnelles**. L'historique depuis 1982 échouait **2 fois sur 3**, en 502 « Délai dépassé » au bout de **32 s**, soit la recherche de maille (4 × 8 s). La même recherche envoyée directement à la NOAA répondait en **moins d'une seconde**. Rapport : `reports/diagnostic-2026-12-30/DIAGNOSTIC_MA_COTE.md`.

#### Corrigé
- 🗺️ **Recherche de maille en double** : l'appel d'historique refaisait la recherche déjà faite par la série récente. Il reçoit désormais la maille (`cellLat`, `cellLon`), que le serveur vérifie : grille OISST, à moins de 2,5° du point, sinon 400 sans requête NOAA.
- 🔁 **Nouvel essai automatique**, un seul, si l'historique échoue, avec le message « La NOAA n'a pas répondu au premier essai : nouvel essai en cours… ». Après un second échec, l'erreur réelle reste affichée avec « Réessayer ».

#### Tests
- 4 tests unitaires (`production-v31.test.ts`) et 3 contrôles navigateur (`smoke.cjs`, total 38) ; les contrôles navigateur échouent avec le code précédent.
- Lint, 89 tests unitaires, build : OK. **Non vérifié** en production.

#### Livraison
- PR #19, fusionnée sur `main` (`eb6436c`), CI verte, relecture Codex sans remarque. Un conflit de numéro de version avec `main` a été résolu en gardant la 3.2.3 ; le contenu fusionné est identique au commit testé.

#### Limites
- Les requêtes d'historique peuvent encore se bloquer depuis Cloudflare (PROD-05) ; seul un relais, exclu par le gel, l'éviterait. L'historique part après la série récente, et non plus en parallèle.

---

## [3.2.2] — 2026-12-30

### Mise à jour de l'application corrigée (PROD-08)

#### Corrigé
- 🔁 **« Mettre à jour maintenant » en boucle** : le bandeau « Mise à jour Oceanor disponible ! » revenait après chaque clic. Le service worker servait la page HTML depuis son cache, donc le rechargement réaffichait l'ancienne version, qui annonçait de nouveau la mise à jour. La page est désormais demandée **au réseau d'abord** ; le cache ne sert plus que hors ligne. Cache renommé `oceanor-v7` (les anciens caches sont purgés à l'activation).

#### Tests
- Nouveau `tests/e2e/sw-update.cjs` : 4 contrôles avec le **vrai service worker** (build ancien puis build nouveau servis sur 127.0.0.1, en-têtes de cache de Cloudflare Pages, API simulée). Sans le correctif, l'ancienne version reste chargée après le clic et le bandeau revient. Avec : un clic suffit (3.2.0 → 3.2.2 et 3.2.1 → 3.2.2), et l'application s'ouvre hors ligne.
- Lint, 85 tests unitaires, build, `smoke.cjs` 35/35 : OK.
- **Non vérifié** en production ni sur un appareil réel. Les utilisateurs en 3.2.1 verront le bandeau une dernière fois.

#### Livraison
- PR #18, fusionnée sur `main` (`94b6d84`) à la demande de l'utilisateur pendant que la CI GitHub tournait encore ; aperçu Cloudflare réussi. Version 3.2.2 constatée en ligne (`version.json`) pendant le diagnostic du 2026-12-30.

---

## [Non versionné] — 2026-12-28 · image de partage

Rien ne change dans l'application ; la version reste 3.2.1.

#### Corrigé
- 🖼️ **Aperçu des liens partagés** : `twitter:card` annonçait une grande image qui n'existait pas, si bien qu'un lien Oceanor s'affichait sans visuel. Ajout de `public/og-image.jpg` (1200 × 630, 72 Ko, image fixe sans chiffre du jour) et des balises `og:image`, `og:image:width/height/alt`, `og:url`, `og:locale`, `og:site_name`, `twitter:title`, `twitter:description`, `twitter:image`.
- 🏷️ **Titre de partage** : `og:title` passe de « Oceanor - NOAA SST Dashboard » à « Oceanor — L'état de l'océan aujourd'hui », comme le titre de la page.

#### Ajouté
- `docs/assets/og-image.html` (source de l'image) et `docs/assets/og-image.cjs` (régénération avec Playwright).

#### Tests
- 2 contrôles dans `tests/e2e/smoke.cjs` (total 35) : titres alignés, image absolue servie en JPEG 1200 × 630. Ils échouent sur l'ancien `index.html`.
- Lint, 85 tests unitaires, build : OK. **Non vérifié** dans les aperçus réels des réseaux sociaux.

#### Livraison
- PR #17, fusionnée sur `main` (`dc4ce68`), CI verte.

---

## [Non versionné] — 2026-12-25 · documentation

- `README.md` : état actuel daté du 2026-12-25, PR #11 et #15, lecteur d'écran non testé.
- `CONTEXT.md` § 9 et § 10 : PR #15 et son commit, vérification en production étendue à la v3.2.1 (questionnaire au clavier, notification de mise à jour vers 3.2.1).
- `CHANGELOG.md` : section « Livraison » de la 3.2.1.

---

## [3.2.1] — 2026-12-23

### Questionnaire d'accueil accessible au clavier

#### Corrigé
- ⌨️ **Focus clavier** : Tab et Maj+Tab bouclent dans le questionnaire au lieu de passer à la page en arrière-plan.
- ⎋ **Échap** ferme le questionnaire : « Annuler » quand il est relancé depuis les Réglages, « Passer » (tout afficher) au premier lancement.
- ↩️ À la fermeture, le focus revient au bouton qui a ouvert le questionnaire.

#### Tests
- 3 contrôles dans `tests/e2e/smoke.cjs` (total 33). Sans le correctif : le focus sort 47 fois sur 50 tabulations et Échap ne ferme pas la fenêtre.
- Lint, 85 tests unitaires, build : OK. Non vérifié en production ni avec un lecteur d'écran.

#### Livraison
- PR #15, fusionnée sur `main` (`18d5624`), CI verte.

---

## [Non versionné] — 2026-12-23 · corrections de documentation

Documentation seule, aucun changement de code ni de comportement.

#### Corrigé
- 🏁 `reports/final-validation-v3.1/05_RAPPORT_FINAL_CLOTURE_V3.1.md` : l'en-tête donnait `a97b891` comme version de clôture, en contradiction avec la note de clôture. Il donne désormais `ed47718` (bundle `index-DU4f3gOy.js`) ; l'ancien bloc est conservé comme « état avant la correction de Ma côte ».
- 🔍 `reports/audit-v3.1/LIMITES_CONNues.md` (limite 16), `AUDIT_SCIENTIFIQUE.md`, `MATRICE_FONCTIONNALITES.md` : le maximum « à cette date » de Ma côte est décrit au pas de 30 jours, à ±15 jours, et non plus sur un relevé tous les 5 jours.
- 📐 `docs/METHODOLOGIE_SCIENTIFIQUE.md` et ☁️ `CLOUDFLARE_DEPLOYMENT.md` : précisés « valables en v3.2 », aucune méthode ni aucun déploiement n'ayant changé.
- 🧭 `CONTEXT.md` § 10 : priorité 3 cochée.

#### Reste ouvert
- Questionnaire d'accueil : pas de piège du focus ni de fermeture par Échap (correction de code, `CONTEXT.md` § 10, priorité 4). *Corrigé en 3.2.1.*

---

## [Non versionné] — 2026-12-22 · documentation complète du projet

Documentation seule, aucun changement de code ni de comportement.

#### Documentation
- 📘 `README.md` réécrit : badges, icônes, sommaire, tableau des onglets, questionnaire et profils, sources de données, état actuel, architecture, routes API, développement, tests (85 unitaires, 30 contrôles navigateur), déploiement, gel fonctionnel, index de la documentation.
- 🧭 `CONTEXT.md` complété :
  - § 6 *Profils d'affichage* : fichiers, 14 parties masquables, 5 profils, règles de recommandation, format de stockage ;
  - § 8 *Maintenance* : ajout d'une partie masquable, fichiers de version, fusion des PR, environnement cloud ;
  - § 9 *Historique* : du prototype à la v3.2.0, PR #1 à #12 avec leurs commits, mesures et leçons retenues ;
  - § 10 *Feuille de route* : vérification de la v3.2.0 en production, diagnostic de Ma côte (PROD-04), corrections de documentation, suites des profils (accessibilité du questionnaire), qualité et CI, limites assumées ;
  - § 11 *Règles de travail* fixées par l'utilisateur.

#### Relevé pendant la mise à jour (non corrigé)
- `reports/audit-v3.1/LIMITES_CONNues.md`, limite 16 : décrit encore un maximum sur un relevé tous les 5 jours (désormais ±15 jours, pas de 30 jours).
- Questionnaire d'accueil : pas de piège du focus ni de fermeture par Échap.

---

## [3.2.0] — 2026-12-22

### Questionnaire d'accueil et profils d'affichage
Ajouté à la demande de l'utilisateur. Aucune source, donnée ni calcul n'est ajouté ou modifié : les profils masquent ou réaffichent des parties existantes.

#### Ajouté
- **Questionnaire d'accueil** au premier lancement : activité, connaissance du domaine, vocabulaire connu, attentes, ce que la personne veut améliorer, ce qui lui serait utile ou inutile. Il propose un profil, l'explique, et permet d'en choisir un autre ou de tout afficher. Il peut être passé ou refait.
- **5 profils** : Découverte, En mer, Enseignement, Passionné, Complet. Le profil proposé est ajusté aux réponses (attentes et parties jugées utiles réaffichées, parties jugées inutiles masquées).
- **Réglages** (icône d'engrenage, `#/reglages`) : changer de profil, afficher ou masquer chacune des 14 parties, « Tout afficher ».
- Lien vers un onglet masqué : message avec « Ouvrir cette fois » ou « Réafficher l'onglet ».
- Historique de Ma côte masqué : il n'est plus demandé au serveur.
- Tests : `tests/profiles.test.ts` (16 tests) et 12 contrôles du parcours d'accueil et des réglages dans `tests/e2e/smoke.cjs`.

#### Confidentialité
- Réponses et profil enregistrés dans le navigateur uniquement (`localStorage`, clé `oceanor-profile`). Rien n'est envoyé.

#### Livraison
- PR #11, fusionnée sur `main` (`06ca474`), CI verte.
- Vérifié en local : lint, 85 tests, build, 30 contrôles navigateur (API simulée), rendu ordinateur et mobile.
- **Non vérifié en production** à ce jour.

---

## [Non versionné] — 2026-12-21 · clôture v3.1 avec réserves

#### Documentation
- Rapports de clôture (PR #9) : `reports/final-validation-v3.1/06_MA_COTE_PROD04.md` (mesures de Ma côte en production), rapports 04 et 05 mis à jour. Statut : **CLOTURÉ AVEC RÉSERVES**.
- `README.md` : description de Ma côte, route `/api/point?part=history`, état actuel et limite connue.
- `CONTEXT.md` : fonctionnement de Ma côte sous la limite de 6 connexions de Cloudflare, et nouvelle section « Reste à faire ».

#### Connu, non corrigé
- Ma côte : le premier chargement d'un point pas encore en cache échoue encore souvent en production (PROD-04). La cause est à établir ; voir `CONTEXT.md` §8.
- Rapport 05 : l'en-tête de la version en production est incohérent avec la note de clôture (`a97b891` / `ed47718`).

---

## [Non versionné] — 2026-12-21 · correctifs de production

PROD-01 à 03 : déployés en production (`main` @ a97b891, PR #4). Le numéro de version reste 3.1.0 : aucune fonctionnalité n'est ajoutée. Le détail et les preuves sont dans `reports/final-validation-v3.1/`.

#### Corrigé
- **API — erreur 503 passagère de la NOAA** (PROD-01) : une réponse 502, 503 ou 504 rapide d'une source déclenche un seul nouvel essai après 1,5 s. Avant, la requête échouait immédiatement.
- **API — carte figée sur le jeu définitif** (PROD-02) : une carte ou un point servi en repli sur le jeu définitif n'est plus mis en cache que 10 min (contre 3 à 6 h auparavant). La carte provisoire la plus récente reprend ainsi la main dès que la NOAA répond.
- **Mobile — Années et Ma côte** (PROD-03) : la page n'est plus élargie à 834 px sur un écran de 390 px, et la barre de navigation reste cliquable.

#### Ajouté (tests et documentation)
- `tests/production-v31.test.ts` (8 tests) et 2 contrôles mobiles dans `tests/e2e/smoke.cjs`.
- Rapports de validation en production : `reports/final-validation-v3.1/`.

#### Corrigé partiellement (PROD-04, décision de l'utilisateur du 2026-12-21)
- **Ma côte** ne se chargeait pas en production : les requêtes ERDDAP dépassaient le délai de 45 s.
  - L'historique depuis 1982 passe du pas de 5 jours au **pas de 30 jours**.
  - Il est servi par un appel séparé, `/api/point?part=history` (délai de 90 s, cache 24 h).
  - Chaque appel découpe sa série en 6 tranches parallèles, la limite de connexions de Cloudflare Workers.
  - La série récente s'affiche d'abord ; l'historique suit, ou affiche une erreur explicite.
  - Mesuré sur Cloudflare : 12 à 34 s quand la NOAA répond.
  - La recherche de la maille la plus proche fait 4 essais courts de 8 s (PR #8).
  - **Réserve.** Le premier chargement d'un point échoue encore souvent : 6 réussites sur 11 appels à 21:36 UTC, à cause du trajet Cloudflare → NOAA. Voir `reports/final-validation-v3.1/06_MA_COTE_PROD04.md`.
- **Maximum à cette date** : la fenêtre passe de ±3 à **±15 jours** pour retrouver un relevé par année, et franchit le 1er janvier. Libellés mis à jour. La méthode est décrite dans `docs/METHODOLOGIE_SCIENTIFIQUE.md`.

---

## [3.1.0] — 2026-12-20

### Audit final, validation scientifique et gel fonctionnel
Aucune fonctionnalité ajoutée ni supprimée. Détail et preuves : `reports/audit-v3.1/`.

#### Corrigé
- **CI** : le workflow GitHub Actions était invalide (contexte `secrets` dans un `if:` d'étape) et échouait sans exécuter aucun job ; condition déplacée dans une variable d'environnement du job ; l'action `cloudflare/pages-action`, devenue introuvable, remplacée par `cloudflare/wrangler-action@v3` ; `npm ci`, Node 22, projet Cloudflare `oceanor2`. Premier run vert du dépôt.
- **Hors connexion** : le Service Worker servait des réponses `/api` en cache comme si elles étaient fraîches ; l'API est désormais réseau uniquement, la copie locale datée de l'application prend le relais, rechargement automatique au retour du réseau.
- **Méditerranée** : la mer Noire était incluse dans la moyenne ; elle est exclue côté serveur et client.
- **El Niño** : une seule saison au-delà de ±0,5 °C affichait « La Niña / El Niño » ; distinction « conditions » / « épisode » (5 saisons, règle CPC).
- **Ma côte** : la série récente utilise le flux provisoire avec repli sur le définitif ; statut de chaque jeu renvoyé.
- **Carte** : une grille vide renvoie une erreur explicite au lieu d'une carte vide.
- Libellés : épisodes de chaleur présentés comme indicateur simplifié (≠ canicule marine), glace de mer incluse dans les températures moyennes, formules OHC, légende de la carte jusqu'à +4,5 °C, statut provisoire/définitif et date des copies locales.

#### Ajouté (documentation et tests)
- `docs/METHODOLOGIE_SCIENTIFIQUE.md`, rapports `reports/audit-v3.1/`.
- Tests : pondération, exclusions, tendances, épisodes, ENSO, conversions OHC, robustesse API (repli, vide, JSON invalide, délai), mode hors ligne (51 tests) ; parcours navigateur `tests/e2e/smoke.cjs` sur API simulée.

---

## [3.0.0] — 2026-12-14

### Refonte complète — données NOAA en direct & nouvelle interface
- **Fin des données statiques et simulées** : suppression du générateur de séries de secours (`datasetFallback.ts`), de la carte mondiale calculée par formules (`mapService.ts`), des séries de contenu thermique codées en dur (`oceanHeatContentService.ts`) et de la comparaison saisonnière basée sur des données générées. Hors ligne, seule la dernière réponse réelle est affichée (« Copie locale »).
- **API unifiée** (`server/oceanApi.ts`), partagée entre Cloudflare Pages (`functions/api/[[route]].ts`) et le serveur de dev : `/api/data`, `/api/map`, `/api/point`, `/api/enso`, `/api/ohc`.
- **Nouvelle interface** : navigation par onglets (Aujourd'hui, Explorer, Années, Ma côte, El Niño, Chaleur, Comprendre), design system clair/sombre, barre de navigation mobile, graphiques SVG interactifs.
- **Nouvelles fonctionnalités** : carte mondiale du jour cliquable ; « Ma côte » (géolocalisation, plages, historique d'un point depuis 1982) ; années superposées, bandes du réchauffement et classement ; indice ONI officiel et épisodes El Niño / La Niña ; contenu thermique NCEI ; détection d'épisodes de chaleur persistante ; export CSV et liens partageables.
- Suppression des modules de prototypage (menu hamburger, visite guidée, console de debug, modales multiples) et des dépendances inutilisées.
- Nouveaux tests unitaires (`tests/analysis.test.ts`, `tests/server.test.ts`).

---

## [2.6.2] — 2026-10-11

### 🔬 Corrigé & Amélioré — Rigueur Scientifique de la Dynamique Temporelle & Distinction ENSO / Indice ONI
- **Correction du calcul d'évolution temporelle** (`useOceanData.ts`, `ObservationSection.tsx`, `types/index.ts`) :
  - **Fenêtre calendaire réelle définie** : Abandon définitif de la soustraction d'indices fixes (`data[data.length - 4]`) qui produisait un écart variable et trompeur selon la période choisie (9j sur 1 an, 21j sur 5 ans, 42j sur 10 ans, 90j sur historique).
  - Recherche dynamique du point le plus proche de la fenêtre cible de **30 jours calendaires réels** (`lastPoint.timestamp - 30 jours`), calculant le nombre exact de jours écoulés (`comparisonDaysSpan`) et les dates réelles comparées (`comparisonReferenceDate` et `comparisonEndDate`).
  - **Distinction stricte entre Température Brute et Anomalie** :
    - Calcul explicite de $\Delta \text{Anomalie}$ (`anomChange`) : élimine le cycle saisonnier naturel astronomique et mesure la véritable dérive par rapport aux normales 1991–2020.
    - Calcul explicite de $\Delta \text{SST brute}$ (`rawSstChange`) : indique la variation physique mesurée dans l'eau tout en précisant la part du rythme saisonnier normal.
  - **Précision sémantique et réserve scientifique** :
    - Renommage de la carte 03 en « **Fluctuations à court terme** » et « **Dynamique récente** » au lieu d'une fausse « tendance sur 30 jours ».
    - Réserve explicite des termes « **Tendance climatique** » ou « **Réchauffement durable** » aux séries pluriannuelles ($\ge 3$ ans) via régression linéaire exprimée en **°C / décennie** (`longTermTrendSlopePerDecade`).
- **Préservation et intégrité des données d'anomalie manquantes** (`noaaService.ts`, `functions/api/data.ts`, `vite.config.ts`, `useOceanData.ts`, `OceanChart.tsx`, `ObservationSection.tsx`, `ClimateInterpretationPanel.tsx`, `types/index.ts`) :
  - **Suppression du remplacement arbitraire par zéro (`?? 0`)** : Abandon de l'attribution d'une anomalie artificielle de 0 °C en cas de valeur absente dans les flux ERDDAP NOAA ou les agrégations. Une anomalie manquante est désormais strictement conservée en tant que `null` (`anom: number | null`).
  - **Vérification rigoureuse de la correspondance temporelle** : Validation du format des dates `YYYY-MM-DD` et vérification de la présence effective de la date dans la série d'anomalie avant toute fusion avec les relevés SST.
  - **Exclusion des points manquants des diagnostics** :
    - Les calculs de variation récente ($\Delta \text{Anomalie}$), de régression linéaire de fond et d'interprétation ENSO excluent automatiquement les points sans anomalie.
    - L'interface signale explicitement « Donnée manquante / Non disponible » sans feindre un état « exactement à la normale ».
    - Le graphique Canvas interrompt proprement la courbe d'anomalie et les zones ombrées en cas de trou de données sans générer de pic trompeur vers zéro.
- **Distinction rigoureuse du suivi ENSO vs Diagnostic officiel ONI** (`useOceanData.ts`, `ObservationSection.tsx`, `OceanChart.tsx`, `AboutModal.tsx`, `DataExplorerSection.tsx`) :
  - **Désolidarisation d'un point de mesure et d'un diagnostic officiel** :
    - Une anomalie ponctuelle isolée n'est plus qualifiée de « Diagnostic El Niño » ou « Régime actif ».
    - Structuration en 3 niveaux scientifiques étanches :
      1. **Observation** : anomalie ponctuelle instantanée mesurée dans la boîte Niño 3.4 à la date du relevé.
      2. **Interprétation** : anomalie compatible avec une phase chaude ($\ge +0,5$ °C) ou froide ($\le -0,5$ °C), ou plage neutre.
      3. **Diagnostic ENSO officiel (Indice ONI)** : calcul de la moyenne glissante sur 3 mois (~90 jours, `threeMonthMeanAnom`) et rappel formel que la déclaration officielle NOAA/CPC requiert un indice ONI $\ge \pm 0,5$ °C persistant pendant au moins 5 saisons glissantes consécutives.
  - **Protection de la moyenne du Pacifique Tropical étendu** :
    - Suppression stricte de l'application des seuils Niño 3.4 ($\pm 0,5$ °C) à la moyenne du Pacifique tropical dans son ensemble (20°S–20°N, 180°–80°W), avec affichage d'une note méthodologique explicite.
  - **Graphique interactif (`OceanChart.tsx`) & Infobulles** :
    - Remplacement des mentions « Condition El Niño » par « Anomalie compatible phase chaude (seuil indicatif $\ge +0,5$ °C ; diagnostic officiel requiert persistance 3 mois / 5 trimestres ONI) ».

---

## [2.6.1] — 2026-10-10

### 🔬 Corrigé & Amélioré — Échantillonnage Spatial NOAA & Stabilité Cloudflare Pages
- **Correction de l'échantillonnage spatial NOAA OISST v2.1** (`noaaService.ts`, `zones.ts`, `functions/api/data.ts`) :
  - Distinction formelle entre les coordonnées géographiques et les **indices de grille** de la résolution native 0.25° de NOAA OISST v2.1.
  - Stratégie d'échantillonnage adaptative par région et horizon temporel (`getOptimalSpatialStride`) :
    - Pour les zones resserrées (ex: Niño 3.4 : 10° latitude), le pas spatial est resserré à 2 indices (maille de 0.5°) afin d'éviter la sous-densité de points de mesure.
    - Pour les zones globales et étendues, utilisation d'un pas de 4 à 8 indices (1.0° à 2.0°) équilibrant précision statistique et débit réseau.
  - **Intégration de la pondération par le cosinus de la latitude** ($\cos(\text{lat})$) dans le calcul des moyennes régionales et mondiales (`parseAndAggregateErddap`) :
    - Correction de la diminution de surface des cellules avec la latitude (à 60°, une cellule a une surface deux fois moindre qu'à l'équateur).
    - Les moyennes obtenues reflètent désormais fidèlement la moyenne surfacique réelle et sont validées contre les références officielles NOAA.
- **Bouton & Console de Diagnostic 'Debug'** (`DebugModal.tsx`, `debugLogger.ts`, footer `App.tsx`) :
  - Ajout d'un bouton « Debug » stylisé dans le pied de page (et dans le menu Hamburger sous *Système & Mentions Légales*) ouvrant une modale complète d'investigation.
  - **Network Status** : connectivité `navigator.onLine`, type de connexion effective, mesure de latence HTTP en direct avec ping interactif.
  - **Service Worker State** : statut d'enregistrement, présence de contrôleur, détection d'iFrame sandbox AI Studio, et bouton de purge immédiate des workers et caches.
  - **Storage Quota** : quota Storage API (`navigator.storage.estimate()`), clés et taille de `localStorage` et `sessionStorage`.
  - **Journal d'Erreurs & Runtime Logs** : ring buffer interceptant les exceptions `window.onerror`, rejets de promesses, `console.error` et avertissements avec détails techniques, traces de pile et fonction de copie du rapport de diagnostic.
  - Boutons de secours et réinitialisation d'urgence intégrés dans `RootErrorBoundary` et dans la modale.
- **Résolution de l'écran blanc & Déploiement Cloudflare Pages** :
  - Résolution du conflit de dépendances amont `esbuild` vs `vite@8.3` via configuration stricte `.npmrc` (`legacy-peer-deps=true`).
  - Suppression des dépendances redondantes provoquant des erreurs `ERESOLVE` lors du build automatisé Cloudflare Pages.
  - Renforcement des contrôles de sécurité et des fallbacks React pour garantir l'affichage permanent sans écran blanc même en conditions réseau dégradées.

---

## [2.6.0] — 2026-10-09

### 🚀 Ajouté — Navigation Catégorisée, Gestion Système & Onboarding Légal
- **Menu Hamburger Catégorisé** (`HamburgerMenu.tsx`) :
  - Tiroir latéral moderne responsive regroupant l'ensemble des fonctionnalités de l'application réparties en 6 catégories :
    1. *Parcours & Sections du Dashboard* (01 Introduction, 02 Ce que l'on observe, 03 Comprendre le climat, 04 Explorer les données).
    2. *Bassins Océaniques* (Niño 3.4, Océan Global, Atlantique Nord, Méditerranée, Pacifique Nord, Océan Austral).
    3. *Échelles Temporelles* (30 jours, 1 an, 5 ans, 20 ans, Climatologie complète 1981–présent).
    4. *Outils d'Analyse & Exports* (Panneau d'interprétation, Export CSV, Export image PNG, Rechargement NOAA).
    5. *Savoirs & Pédagogie* (Encyclopédie & Glossaire, Méthodologie scientifique NOAA, Visite guidée).
    6. *Système, Sécurité & Légal* (Paramètres système, Mentions légales, Installation PWA).
  - Raccourcis directs en tête de tiroir pour la bascule de thème, les paramètres et l'installation.
- **Panneau des Paramètres Système & Gestion des Versions** (`SystemSettingsModal.tsx`) :
  - Affichage de la date de sortie officielle (`9 Octobre 2026`) et du numéro de version (`v2.6.0`).
  - Affichage de la date et de l'heure de la dernière vérification effectuée avec mémorisation locale.
  - Bouton **« Vérifier les mises à jour »** avec interrogation du Service Worker et de `version.json`.
  - Bouton **« Forcer la mise à jour »** avec nettoyage complet des caches mémoire `CacheStorage`, dé-enregistrement des Service Workers obsolètes et rafraîchissement sans cache.
  - Diagnostics d'exécution : connectivité réseau, statut du Service Worker, mémoire cache et bouton de purge des données locales.
- **Système de Mises à Jour Automatiques en Arrière-Plan** (`useAppUpdater.ts`) :
  - Vérification périodique en tâche de fond toutes les 15 minutes.
  - Vérification automatique lors de la reprise de focus de l'application (`visibilitychange`) et lors du retour de la connectivité réseau (`online`).
  - Toast de notification élégant (`UpdateNotificationToast.tsx`) permettant d'appliquer la mise à jour sans perdre son contexte.
  - Interrupteur marche/arrêt de l'auto-update dans les paramètres système.
- **Onboarding Légal & Clause de Non-Responsabilité** (`LegalOnboardingModal.tsx`) :
  - Affichage obligatoire au premier lancement de l'application avec clause expresse de non-responsabilité (l'auteur et l'éditeur ne sauraient être tenus responsables de l'exactitude des données ou des décisions opérationnelles prises).
  - Précisions sur la nature éducative, informative et de recherche des données fournies.
  - Respect strict de la vie privée (aucune télémétrie ni traceur tiers, stockage purement local des préférences).
  - Case d'engagement obligatoire et proposition d'enchainer sur la visite guidée.
- **Visite Guidée Interactive Contextuelle** (`ContextualTour.tsx`) :
  - Guide pas-à-pas en 5 étapes avec défilement fluide vers les sections ciblées et infobulles contextuelles enrichies.
- **Bouton & Guide d'Installation de l'Application (PWA)** (`InstallAppModal.tsx`) :
  - Bouton d'installation persistant dans le header et le menu hamburger.
  - Support de l'installation native 1-clic pour navigateurs compatibles et guide pas-à-pas illustré pour iOS Safari et Desktop.
- **Identité Visuelle & Documentation** :
  - Création du logo officiel vectoriel d'Oceanor (`oceanor-logo.svg`).
  - Capture d'écran haute définition vectorielle du tableau de bord (`screenshot-dashboard.svg`).
  - Enrichissement complet du `README.md` avec logo, badges, capture d'écran, icônes et markdowns.

---

## [2.5.0] — 2026-10-09

### 🎯 Ajouté & Révolution Fonctionnelle
- **Module d'Interprétation Contextualisée : « Que signifie cette observation ? »** (`ClimateInterpretationPanel.tsx`) :
  - Intégration d'un panneau d'interprétation scientifique et climatique en temps réel placé directement au-dessus du graphique principal de la section `04 — EXPLORER LES DONNÉES`.
  - **Diagnostic immédiat de l'anomalie** :
    - Qualification visuelle et sémantique adaptative (*Une eau plus chaude que la normale*, *Une eau plus froide que la normale*, *Une température proche de la normale*, ou *Forte anomalie*).
    - Affichage proéminent de l'écart mesuré en °C avec rappel de la climatologie de référence 1991–2020 et date exacte du relevé.
  - **Volet 1 : « Que signifie cette valeur ? »** :
    - Déclenchement d'une explication didactique taillée sur mesure selon le signe et l'amplitude de l'anomalie.
    - Distinction explicite entre une pulsation thermique passagère et les critères d'une canicule marine reconnue (≥ 90ᵉ percentile pendant 5 jours consécutifs).
  - **Volet 2 : « Quel est le lien avec le climat ? »** :
    - **Analyse statistique de régression linéaire en temps réel** : calcul de la pente en °C / décennie et du coefficient de détermination $R^2$ sur la série de données affichée.
    - **Différenciation temporelle stricte** : signalement explicite des périodes courtes (< 90-120 jours) comme relevant de la météo/dynamique immédiate ne permettant pas de déduire une tendance séculaire.
    - Identification des hausses ou baisses confirmées sur séries pluriannuelles et mise en perspective avec l'accumulation d'énergie dans l'océan superficiel.
  - **Volet 3 : « Définitions et contexte scientifique » & Traçabilité** :
    - Identification claire de la source (*Télémesure NOAA OISST v2.1 live*, *Cache local navigateur*, ou bannière d'alerte sans ambiguïté si *Modèle de secours statistique*).
    - Liens de référence officiels vers le Service océanique national de la NOAA (NOS) et l'Organisation Météorologique Mondiale (OMM 1991–2020).
    - Bouton d'action directe pour ouvrir l'Encyclopédie et le Glossaire Climatique intégrés.

---

## [2.4.0] — 2026-10-09

### 🧭 Modifié & Amélioré
- **Refonte intégrale de la Page d'Accueil selon un parcours narratif en 4 étapes** :
  - **`01 — INTRODUCTION` : Que nous apprend l'océan sur le climat ?**
    - Section d'introduction accessible expliquant l'importance de l'océan comme régulateur thermique planétaire (+90 % de l'excédent de chaleur absorbé).
    - Repères clés sur la norme trentenaire 1991–2020 et la couverture spatiale satellitaire 0.25°.
    - Liens d'accès rapide pour plonger directement dans les données ou consulter l'encyclopédie.
  - **`02 — CE QUE L'ON OBSERVE` : L'état de l'océan en un coup d'œil**
    - 4 blocs d'observation répondant directement aux questions vulgarisées formulées pour les utilisateurs non-spécialistes :
      1. *Température de surface* : Combien de degrés mesure-t-on dans l'eau ? (valeur en °C, dernier relevé).
      2. *Écart à la normale* : L'eau est-elle plus chaude ou plus froide que d'habitude ? (anomalie relative vs climatologie OMM 1991–2020 avec diagnostic verbal explicite).
      3. *Évolution dans le temps* : Observe-t-on une variation durable ou une fluctuation ? (tendance à 30 jours, amplitude min/max).
      4. *Région observée* : Que se passe-t-il dans cette partie du monde ? (statut ENSO, coordonnées et enjeu climatique régional).
  - **`03 — COMPRENDRE LE LIEN CLIMATIQUE` : Pourquoi est-ce important ?**
    - 3 modules didactiques approfondis :
      1. *L'océan stocke la chaleur* : Capacité thermique de l'eau, rôle d'amortisseur planétaire et lente restitution par les courants profonds.
      2. *L'océan influence les phénomènes climatiques* : Couplage océan-atmosphère, téléconnexions mondiales (El Niño–La Niña, alizés, moussons).
      3. *Le réchauffement transforme les milieux marins* : Canicules marines, stress thermique et blanchissement corallien, hypoxie et migrations écologiques.
    - Bannière de liaison directe vers l'Encyclopédie climatique.
  - **`04 — EXPLORER LES DONNÉES` : Plongez dans les observations**
    - Regroupement des sélecteurs de zones et de périodes temporelles (`Controls.tsx`), du graphique Canvas bi-axial haute précision (`OceanChart.tsx`) et des 4 fiches méthodologiques techniques (Capteurs OISST v2.1, Norme OMM 1991–2020, Surveillance ENSO, Architecture Cloudflare).
- **Navigation et Expérience Utilisateur** :
  - Ajout d'une barre de navigation rapide sticky permettant de basculer instantanément entre les sections `01`, `02`, `03` et `04`.
  - Bouton flottant de retour rapide en haut de page.
  - Maintien intégral de la compatibilité Thème Clair / Thème Sombre et support PWA hors-ligne.

---

## [2.3.0] — 2026-10-09

### ☀️ Ajouté
- **Système de Thème Clair & Sombre complet** :
  - Bouton interactif de bascule Clair / Sombre avec icônes Soleil / Lune intégré dans la barre de navigation supérieure (`Header.tsx`).
  - Mémorisation automatique du choix de thème dans le `localStorage` (`oceanor-theme`).
  - Détection automatique des préférences d'affichage du système d'exploitation (`prefers-color-scheme`).
  - Configuration de la directive Tailwind CSS v4 `@custom-variant dark (&:where(.dark, .dark *));` dans `src/index.css`.
  - Adaptation dynamique de la balise `<html class="dark">` / `<html class="light">`.
- **Moteur Graphique Canvas HTML5 adaptatif** (`OceanChart.tsx`) :
  - Tracé en temps réel des quadrillages et des axes selon le thème (tons ardoise clair en mode jour, bleu nuit profond en mode sombre).
  - Étiquettes, graduations temporelles et unités (°C) recalibrées pour une lisibilité parfaite dans les deux modes.
  - Curseur crosshair et panneau flottant d'inspection au survol ajustés au thème actif.
- **Thématisation complète de l'ensemble des composants** :
  - Cartes d'indicateurs KPIs (`MetricsCards.tsx`).
  - Barre de filtres et boutons de sélection de zones/périodes (`Controls.tsx`).
  - Fiches de l'Encyclopédie climatique et modale méthodologique (`ClimateEncyclopediaModal.tsx`, `AboutModal.tsx`).
  - Bannière de connectivité et diagnostic réseau (`ConnectivityNotice.tsx`).
  - Infobulles intelligentes (`InfoTooltip.tsx`).

---

## [2.2.0] — 2026-10-08

### 📖 Ajouté
- **Encyclopédie Climatique & Glossaire Interactif** (`src/components/ClimateEncyclopediaModal.tsx`) :
  - Intégration d'un dictionnaire scientifique complet (`src/data/climateGlossary.ts`) couvrant les concepts fondamentaux de l'océanographie et de la climatologie (SST, Anomalie thermique marine, Baseline trentenaire 1991–2020, Oscillations ENSO / El Niño / La Niña, Résolution 0.25°, Canicules marines, etc.).
  - Fiches didactiques structurées avec résumé en 1 phrase accessible aux débutants, explication approfondie, encadré scientifique (formules mathématiques, unités, marges d'erreur), impact écologique concret et rappels d'événements historiques majeurs.
  - Filtre par thématiques (*Tous les termes*, *Océanographie physique*, *El Niño & Oscillations*, *Régions & Bassins*, *Satellites & Données*, *Réchauffement global*).
  - Moteur de recherche textuelle instantané avec surlignage des résultats et compteurs dynamiques.
  - Bouton d'accès direct dans la barre de navigation (*« 📖 Glossaire & Climat »*).

---

## [2.1.0] — 2026-10-08

### 💡 Ajouté
- **Système d'Infobulles Pédagogiques Avancées** (`src/components/InfoTooltip.tsx`) :
  - Couverture exhaustive de toutes les zones de l'application : cartes de métriques, sélecteur de zones géographiques, boutons de période temporelle, axes du graphique et indicateurs de connectivité.
  - Explications vulgarisées détaillées pour permettre aux utilisateurs non scientifiques de comprendre immédiatement le sens de chaque donnée.
  - **Résolution du problème d'affichage et de coupure** :
    - Architecture basée sur **React Portal** (`createPortal`) avec rendu direct sur `document.body`.
    - Indice d'élévation maximal (`z-[99999]`) prévenant tout passage derrière d'autres cartes ou conteneurs avec `overflow: hidden`.
    - Calcul géométrique dynamique du positionnement avec `getBoundingClientRect()`, détection des bordures du viewport et auto-recentrage automatique.
- **Bannière de Diagnostic Réseau & Résilience Pédagogique** (`src/components/ConnectivityNotice.tsx`) :
  - Message explicatif bienveillant en langage clair lors d'un ralentissement ou d'une indisponibilité temporaire des serveurs distants NOAA ERDDAP.
  - Accordéon dépliable *« Pourquoi ce message ? »* détaillant les raisons techniques (maintenance fédérale NOAA, latence intercontinentale, blocages CORS).
  - Bascule transparente sur le cache local ou le modèle synthétique de secours OISST v2.1 avec badge d'information.

---

## [2.0.0] — 2026-10-07

### 🚀 Modifié & Amélioré
- **Correction critique du système de coordonnées NOAA ERDDAP** :
  - Conversion des longitudes Ouest en degrés Est ($0.125^\circ \text{ à } 359.875^\circ$) selon la norme matricielle du dataset OISST v2.1.
  - Élimination des erreurs HTTP 404 systématiques sur les requêtes ERDDAP.
- **Migration d'architecture vers Cloudflare Pages** :
  - Remplacement de l'ancien hébergement GitHub Pages (`base: '/Oceanor/'`) par une architecture racine (`/`).
  - Ajout des fonctions serverless Cloudflare Edge (`functions/api/data.ts`) agissant en proxy d'agrégation et de mise en cache mondiale (Edge CDN).
- **Échantillonnage Adaptatif (Stride)** :
  - Calcul dynamique du pas de sous-échantillonnage temporel et spatial selon la durée demandée (30 jours, 1 an, 5 ans, 10 ans).
  - Réduction du volume de téléchargement de données par un facteur 100 et chargement en moins de 2 secondes.
- **Moteur Graphique Canvas Retina Haute Définition** :
  - Rendu bi-axial avec courbe SST en cyan (°C) et courbe d'anomalie en rose (°C).
  - Ligne de zéro pointillée et dégradé thermique automatique (rouge > 0°C, bleu < 0°C).
  - Outil crosshair interactif au survol et export instantané en **CSV** et **PNG**.
- **Support PWA Hors-ligne complet** :
  - Service Worker unifié `/sw.js` assurant le fonctionnement de l'application sans connexion Internet.
  - Réhydratation automatique des données consultées depuis le cache local.

---

## [1.0.0] — 2026-09-15

### 📦 Initial
- Prototype initial de visualisation des températures océaniques NOAA.
- Affichage de séries temporelles brutes pour les bassins océaniques majeurs.
