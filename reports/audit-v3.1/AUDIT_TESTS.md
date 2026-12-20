# Audit des tests — v3.1

## Point de départ (v3.0, mesuré le 2026-12-20 avant toute modification)

`npm run lint` OK · `npm test` **20/20** · `npm run build` OK.
Faiblesses : aucun test des erreurs réseau (délai, JSON invalide, grille vide), du repli NRT, du mode hors ligne, des règles ENSO « conditions/épisode », des conversions OHC avec valeurs indépendantes, ni de parcours navigateur.

## Après v3.1

| Fichier | Type | Tests | Contenu |
| --- | --- | --- | --- |
| `tests/analysis.test.ts` | unitaire | 11 | régression, métriques, épisodes, agrégats annuels, grille, ENSO, OHC |
| `tests/server.test.ts` | unitaire + intégration (fetch simulé) | 9 | parseurs ONI/NCEI, agrégation ERDDAP, grille, stride, routeur |
| `tests/audit-v31.test.ts` | unitaire + intégration (fetch simulé) | 27 | pondération (valeurs calculées à la main), mer Noire, tendance bruitée, années incomplètes, épisodes (manquants, pas de 7 j), ENSO, conversions OHC indépendantes, repli NRT, grille vide, JSON invalide, délai, ONI vide, OHC partiel/total, point 404/400/repli, non-mise en cache des erreurs |
| `tests/offline.test.ts` | unitaire (navigateur simulé) | 4 | copie locale, date d'origine conservée, 502 avec/sans copie, échec n'écrasant pas la copie |
| `tests/e2e/smoke.cjs` | **bout en bout navigateur, API simulée** (hors CI) | 17 vérifications | voir ci-dessous |

Toutes les données de test sont synthétiques et marquées comme telles ; les valeurs attendues sont calculées indépendamment de la fonction testée.

### Résultats exécutés

```
npm test            → # tests 51  # pass 51  # fail 0
npm run lint        → tsc --noEmit, aucune erreur
npm run build       → ✓ built
npm ci --legacy-peer-deps (node_modules supprimé au préalable) → OK
node tests/e2e/smoke.cjs (Chromium, API simulée) → 17 PASS / 0 FAIL
```

Sur GitHub Actions (Ubuntu, Node 22), `# tests 51 / # pass 51 / # fail 0`, avec lint et build réussis, dans deux runs :
- run 50677511013 (PR, commit 40f1c47) ;
- run 50678095383 (`main`, commit 329f7c6).

Parcours e2e : chargement + carte · indicateurs globaux · statut provisoire · changement de région (URL) · changement de période (URL) · tendance 5 ans · mention méthode simplifiée · export CSV (261 lignes, `oceanor_mediterranean_5years.csv`) · lien partagé restaurant la vue · ENSO conditions/épisode · OHC + formule · Années · géolocalisation refusée · Ma côte · hors ligne (copie locale datée) · retour réseau (nouvelle requête, statut live) · aucune erreur console inattendue.

Une première exécution e2e a échoué sur 3 points dus au **script** (sélecteur de texte trop tôt ; rechargement complet hors ligne impossible en développement où le Service Worker est volontairement désactivé) ; le script a été corrigé pour simuler la coupure sans recharger l'application. Ces échecs ne provenaient pas de l'application.

## Ce qui n'a PAS été testé

- Aucune requête réelle vers la NOAA (hôtes bloqués) : pas de test d'intégration contre les vraies sources.
- Le Service Worker en production (désactivé en développement) : seule la logique applicative hors ligne est testée.
- La fonction Cloudflare `functions/api/[[route]].ts` n'a pas été exécutée (pas de `wrangler`) ; son cœur (`handleApiRequest`) l'est.
- Pas de test tactile/mobile automatisé dans cette version (captures mobiles v3.0 seulement).
- Le parcours e2e n'est pas exécuté en CI (Playwright n'est pas une dépendance du projet ; ajout non justifié pendant le gel).
