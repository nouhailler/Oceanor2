# Audit CI et déploiement — v3.1

## Historique des exécutions (API GitHub, 2026-12-20)

| Run | Événement | Commit | Résultat | Jobs |
| --- | --- | --- | --- | --- |
| 49289459290 | push main | 9d6381a (v3.0) | failure | **0** |
| 49260943445 | push branche | f5a90b6 | failure | **0** |
| 49257577582 | push main | 5877765 | failure | **0** |
| 38462416824, 38299943812 | push main | 99dd6d4, 916d107 | failure | — |
| 38075369760 … 37911868104 | « Deploy to GitHub Pages » (ancien workflow) | 77c776d … 855a52f | failure | — |

Le nom de run affiché est le chemin du fichier (`.github/workflows/deploy.yml`) au lieu du `name:` déclaré et **aucun job** n'est créé : signature d'un **fichier de workflow invalide** rejeté au moment du parsing, avant toute installation. Ce n'est donc ni Node.js, ni npm, ni Vite, ni TypeScript.

## Cause

Étape de déploiement : `if: github.ref == 'refs/heads/main' && secrets.CLOUDFLARE_API_TOKEN != ''`. La documentation GitHub Actions indique que le contexte `secrets` ne peut pas être référencé directement dans une condition `if:` ; l'expression est rejetée (« Unrecognized named-value: 'secrets' »). Le message exact n'est pas exposé par l'API REST (0 job, pas de log) ; la conclusion repose sur cette règle documentée et sur la signature « 0 job ». **À confirmer par le premier run après fusion.**

## Corrections (minimales)

1. `env: HAS_CF_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN != '' }}` au niveau du job (contexte autorisé) et `if: github.event_name == 'push' && github.ref == 'refs/heads/main' && env.HAS_CF_TOKEN == 'true'`.
2. `npm ci --legacy-peer-deps` au lieu de `npm install` (installation reproductible depuis le lockfile ; `.npmrc` impose déjà `legacy-peer-deps`).
3. Node **22** au lieu de 20 : Vite 8.3 et `@vitejs/plugin-react` 6 exigent `^20.19 || >=22.12` ; Node 20 est en fin de vie depuis avril 2026 ; la chaîne complète a été vérifiée localement avec Node 22.23.5 / npm 10.9.9. (Node 20 n'a pas été prouvé incompatible : le changement vise l'alignement sur la version vérifiée.)
4. `projectName: oceanor2` : le bot Cloudflare de la PR #1 déploie le projet `oceanor2`, alors que le workflow ciblait `oceanor`.

Ordre garanti : checkout → Node → `npm ci` → lint → tests → build → déploiement ; chaque étape échouée arrête le job, le déploiement ne peut donc pas s'exécuter si un contrôle échoue.

## Vérifications effectuées

```
rm -rf node_modules && npm ci --legacy-peer-deps   → OK
npm run lint                                       → OK
npm test                                           → 51/51
npm run build                                      → OK
python yaml.safe_load(deploy.yml)                  → structure valide (7 étapes, env HAS_CF_TOKEN)
```

`actionlint` n'a pas pu être téléchargé (accès au dépôt refusé dans cette session).

## Déploiement Cloudflare Pages

- Le projet est aussi relié à Cloudflare Pages par l'**intégration Git** : la PR #1 a reçu « Deploy successful » avec URL de prévisualisation (commentaire du bot, commit f5a90b6). C'est la seule preuve de déploiement disponible.
- L'étape `cloudflare/pages-action` du workflow ne s'exécute que si le secret `CLOUDFLARE_API_TOKEN` existe ; sa présence n'a pas pu être vérifiée (les secrets ne sont pas lisibles). Si l'intégration Git suffit, cette étape restera ignorée sans erreur.
- **Non vérifié** : le fonctionnement de l'URL déployée (hôte `*.pages.dev` non accessible depuis l'environnement d'audit), donc les appels réels de la fonction `/api/*` vers la NOAA.
