# Audit global — Oceanor v3.1

Date : 2026-12-20 · Base auditée : `main` @ 9d6381a (v3.0.0) · Branche de correction : `claude/vibrant-shannon-g62jqx`.

## Méthode

1. Lecture intégrale du code (`server/`, `functions/`, `src/`, `public/sw.js`, workflow, configuration) **sans modification**.
2. Exécution de l'état initial : `npm run lint` OK, `npm test` 20/20, `npm run build` OK.
3. Historique CI lu via l'API GitHub (runs, jobs, commentaires du bot Cloudflare).
4. Tentative d'accès aux sources réelles : refusée par le proxy de l'environnement (voir AUDIT_DONNEES.md).
5. Corrections ciblées des anomalies avérées (P0 → P3), chacune avec un test ou une vérification de non-régression ; aucun module ajouté, aucune fonctionnalité supprimée, aucune source ajoutée, aucune dépendance modifiée.
6. Revérification complète et parcours navigateur réel sur API simulée.

## Constats principaux (avant corrections)

| Domaine | Constat | Gravité |
| --- | --- | --- |
| CI | workflow invalide : **aucun** job exécuté depuis l'introduction de la condition sur `secrets` ; puis action `cloudflare/pages-action` introuvable ; aucun run vert dans l'historique | P0 |
| Hors ligne | Service Worker renvoyant des données anciennes présentées comme fraîches | P1 |
| Science | Méditerranée incluant la mer Noire ; ENSO « phase » sans critère de persistance | P1 |
| Données | série récente de « Ma côte » sans repli NRT → définitif | P1 |
| Robustesse | grille vide acceptée → plantage côté client | P2 |
| Transparence | statut provisoire/définitif peu visible ; épisodes de chaleur, moyennes annuelles et « record » formulés de façon trop affirmative | P2 |
| Documentation | CONTEXT.md décrivant des composants v2 disparus et des limites de régions fausses ; lockfile `react-example 0.0.0` | P3 |

Bilan : 17 anomalies (2 P0, 4 P1, 6 P2, 5 P3 — la seconde P0, action Cloudflare introuvable, n'est apparue qu'après correction de la première), toutes corrigées — voir ANOMALIES_CORRECTIONS.md. 26 fonctionnalités classées — voir MATRICE_FONCTIONNALITES.md.

## Points solides constatés (non modifiés)

- Aucune donnée simulée dans le code de production ; anomalies manquantes conservées à `null`.
- Pondération cos(lat) correcte et cohérente client/serveur.
- Volume des requêtes ERDDAP borné ; erreurs non mises en cache ; timeouts.
- API unique partagée entre développement et production.
- Tests portant sur des valeurs calculées indépendamment.

## Parcours utilisateurs

Vérifiés dans Chromium (Playwright), application réelle servie par Vite, **API simulée** : 17/17 (détail dans AUDIT_TESTS.md). Non vérifiés : mobile tactile, installation PWA, application déployée.

## Conclusion

Le code est cohérent, testé et documenté ; les défauts de fond trouvés sont corrigés. L'audit ne peut cependant pas être déclaré complet : **aucune réponse réelle des sources NOAA et aucun déploiement n'ont pu être observés** depuis l'environnement d'audit. Verdict et conditions de levée : RAPPORT_FINAL.md.
