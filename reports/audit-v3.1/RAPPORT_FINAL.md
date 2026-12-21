# Rapport final — Oceanor v3.1.0

Date : 2026-12-20 · Base : `main` @ 9d6381a · Corrections : PR #2 (`claude/vibrant-shannon-g62jqx`, commits 790ec65, 40f1c47 et suivant).

## A. État de l'application

Application React/Vite + Cloudflare Pages Functions, 7 onglets, 8 régions, 5 périodes, 3 sources NOAA (OISST v2.1 via ERDDAP, ONI du CPC, OHC du NCEI). Aucune donnée simulée en production ; hors connexion, seule une copie réellement reçue et datée est affichée.

L'audit a trouvé **17 anomalies** (2 P0, 4 P1, 6 P2, 5 P3), toutes corrigées avec un test ou une vérification de non-régression (ANOMALIES_CORRECTIONS.md). Les plus importantes :
- CI jamais fonctionnelle, pour deux causes successives ;
- Service Worker présentant des données anciennes comme fraîches ;
- mer Noire comptée dans la Méditerranée ;
- ENSO affiché en « phase » sans le critère des 5 saisons ;
- pas de repli NRT → définitif pour la série récente d'un point.

Aucune fonctionnalité supprimée, aucun module, source ou dépendance ajouté. **Périmètre gelé** (règles dans CONTEXT.md §6 et README).

## B. Tableau des fonctionnalités (synthèse ; détail dans MATRICE_FONCTIONNALITES.md)

Légende : **A** validée de bout en bout · **A\*** validée sauf sur données NOAA réelles · **B** fonctionnelle, preuve partielle · **C** fonctionnelle avec limite importante documentée · **D** méthode simplifiée assumée.

| Statut | Nombre | Fonctionnalités |
| --- | --- | --- |
| A | 8 | géolocalisation, conversions OHC, export CSV, lien partageable, hors connexion, statut des données, thèmes, glossaire/méthodologie |
| A\* | 8 | repli NRT, carte du jour, indicateurs globaux, classement, graphique, tendance, Ma côte, ENSO |
| B | 6 | séries OISST, périodes, OHC, responsive, mises à jour PWA, API commune |
| C | 3 | régions (limites des boîtes), années (≈ 12 relevés/an), maximum à cette date |
| D | 1 | épisodes de chaleur persistante (≠ canicule marine de Hobday) |

Le statut « A » repose sur l'application réelle exécutée dans Chromium, **avec une API simulée**. Aucune fonctionnalité n'a été observée avec de vraies réponses NOAA.

## C. Validation scientifique (détail dans AUDIT_SCIENTIFIQUE.md)

- **Validés par des tests à valeurs indépendantes** : pondération cos(lat), seuils et persistance ONI, conversions OHC (ZJ, W/m², équivalent Hiroshima), tendance par moindres carrés.
- **Corrigés** : moyenne méditerranéenne (mer Noire exclue), état ENSO.
- **Partiellement validés** : moyennes régionales sur maille sous-échantillonnée, moyennes annuelles, maximum à date, format NCEI.
- **Méthode simplifiée signalée dans l'interface** : épisodes de chaleur persistante.
- **Non présents** : intervalles de confiance des tendances, canicules marines au sens de Hobday.

## D. Résultats réels

| Vérification | Où | Résultat |
| --- | --- | --- |
| `npm ci --legacy-peer-deps` (node_modules supprimé) | local, Node 22.23.5 / npm 10.9.9 | OK |
| `npm run lint` (`tsc --noEmit`) | local + CI | OK |
| `npm test` | local + CI | **51/51** |
| `npm run build` | local + CI | OK (JS 348 kB, 111 kB gzip) |
| Parcours navigateur `tests/e2e/smoke.cjs` | local, Chromium, **API simulée** | 17/17 |
| GitHub Actions | run 50677301439 (790ec65) | échec : `cloudflare/pages-action` introuvable (2ᵉ cause révélée) |
| GitHub Actions | **run 50677511013 (40f1c47)** | **succès** : premier run vert du dépôt ; déploiement ignoré (PR) |
| Cloudflare Pages (intégration Git) | check « Cloudflare Pages », 40f1c47 | succès, URL de preview publiée |
| Accès à la preview `*.oceanor2.pages.dev` | depuis l'environnement d'audit | **impossible** (proxy : connect_rejected 403) |
| Appels NOAA réels (ERDDAP, CPC, NCEI) | depuis l'environnement d'audit | **impossible** (proxy : connect_rejected 403) |
| GitHub Actions après fusion (ajout post-audit) | **run 50678095383 (main @ 329f7c6)** | **succès** : lint, 51/51, build |
| Étape de déploiement `wrangler-action` | même run | **ignorée** : secret `CLOUDFLARE_API_TOKEN` absent (déduit), jamais exécutée |
| Cloudflare Pages (intégration Git), production | check « Cloudflare Pages », 329f7c6 | succès (construction et publication ; fonctionnement non observé) |

## E. Anomalies et réserves restantes

Aucune anomalie connue non corrigée. Restent :
- les limites documentées dans LIMITES_CONNues.md (20 points), notamment :
  - méthode simplifiée des épisodes de chaleur ;
  - tendances sans intervalle de confiance ;
  - moyennes annuelles échantillonnées ;
  - boîtes régionales rectangulaires ;
  - format NCEI non confirmé ;
- l'avertissement GitHub non bloquant : `actions/checkout@v4` et `actions/setup-node@v4` ciblent Node 20.

## F. Verdict

# AUDIT INCOMPLET

**Justification.** Code, calculs, tests, CI et build sont vérifiés, et la CI est verte. Mais l'audit n'a pas pu observer **une seule réponse réelle** des trois sources NOAA, ni l'application déployée : hôtes NOAA et `pages.dev` refusés par l'environnement d'audit. Or la promesse centrale d'Oceanor est d'afficher des données NOAA réelles. Les URL, syntaxes ERDDAP (`last-N`, jeu `ncdcOisst21NrtAgg`) et formats CPC/NCEI sont donc validés d'après la documentation et des réponses simulées, pas en conditions réelles. Conclure « validé » reviendrait à présenter une hypothèse comme un fait.

**Conditions pour passer à « VALIDÉ AVEC RÉSERVES — GEL FONCTIONNEL »**, à vérifier depuis un poste ayant accès à Internet sur la preview de la PR #2 ou après fusion :
1. `/api/health`, `/api/map`, `/api/data?zoneId=global&timeRange=30days`, `/api/data?zoneId=mediterranean&timeRange=all`, `/api/point?lat=43.3&lon=5.3`, `/api/enso` et `/api/ohc` répondent `success: true`, avec des dates récentes et des valeurs plausibles (anomalie globale de l'ordre de quelques dixièmes de °C).
2. Les onglets Aujourd'hui, Explorer, Années, Ma côte, El Niño et Chaleur s'affichent sans erreur et montrent le statut provisoire/définitif.
3. ~~Le premier run sur `main` après fusion est vert.~~ **Rempli** : run 50678095383 vert. Le déploiement GitHub est ignoré (secret absent) et la production est publiée par l'intégration Git.

Si l'un de ces points échoue, le verdict devient **NON VALIDÉ — CORRECTIONS NÉCESSAIRES** pour la partie concernée.

---

## G. Suite : validation en production (2026-12-21)

Les conditions 1 et 2 ci-dessus ont été vérifiées sur https://oceanor2.pages.dev. Le détail est dans `reports/final-validation-v3.1/`.

**Condition 1 : partiellement remplie.**
- Remplie pour `/api/health`, `/api/map` (carte NRT), `/api/data`, `/api/enso` et `/api/ohc`. Pour ENSO, OHC et Niño 3.4, les valeurs ont été recoupées exactement avec les fichiers NOAA.
- **Non remplie** pour `/api/point?lat=43.3&lon=5.3` : 502, délai dépassé, dû à l'historique ERDDAP trop lent (PROD-04).
- `/api/data?zoneId=mediterranean&timeRange=all` réussit, mais les séries « depuis 1982 » échouent souvent (522, délais dépassés) sur le trajet Cloudflare → NOAA (PROD-05).

**Condition 2 : remplie, sauf pour Ma côte.** L'onglet affiche honnêtement « Données indisponibles », sans valeur de substitution.

Trois anomalies de production ont été corrigées dans la PR #4 :
- PROD-01 : un nouvel essai sur 503 passager ;
- PROD-02 : cache de 600 s après un repli sur le jeu définitif ;
- PROD-03 : débordement mobile à 834 px.

Conformément à la règle ci-dessus, la partie « Ma côte » est **NON VALIDÉE — CORRECTIONS NÉCESSAIRES**.

**Statut de clôture : CLOTURÉ AVEC RÉSERVES** (d'abord NON CLOTURÉ, puis mis à jour le soir du 2026-12-21).

Ma côte a été corrigée sur décision de l'utilisateur : historique au pas de 30 jours, requêtes découpées (PR #6, #7, #8). Elle affiche des données réelles, mais **son premier chargement échoue encore souvent** à cause du trajet Cloudflare → NOAA.

Voir `reports/final-validation-v3.1/05_RAPPORT_FINAL_CLOTURE_V3.1.md` et `06_MA_COTE_PROD04.md`.
