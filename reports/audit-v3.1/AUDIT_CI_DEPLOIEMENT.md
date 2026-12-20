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

Il y avait **deux causes successives** ; la seconde était masquée par la première.

1. **Fichier invalide.** Étape de déploiement : `if: github.ref == 'refs/heads/main' && secrets.CLOUDFLARE_API_TOKEN != ''`. Le contexte `secrets` ne peut pas être référencé dans une condition `if:` (règle documentée de GitHub Actions) ; le fichier est rejeté avant de créer un job. **Confirmé** : après correction, le run 50677301439 porte le nom déclaré (« Deploy to Cloudflare Pages ») et crée un job.
2. **Action introuvable.** Ce job a échoué à l'étape « Set up job » : `##[error]Unable to resolve actions. Cannot access repositories 'cloudflare/pages-action'` (log réel du run 50677301439). Un `git ls-remote` anonyme sur `github.com/cloudflare/pages-action` demande une authentification (dépôt absent ou non public), alors que `cloudflare/wrangler-action` répond (tags `v3`, `v3.1`). Les actions étant toutes résolues avant la première étape, l'échec survenait même si l'étape de déploiement aurait été ignorée.

## Corrections (minimales)

1. `env: HAS_CF_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN != '' }}` au niveau du job (contexte autorisé) et `if: github.event_name == 'push' && github.ref == 'refs/heads/main' && env.HAS_CF_TOKEN == 'true'`.
2. `npm ci --legacy-peer-deps` au lieu de `npm install` (installation reproductible depuis le lockfile ; `.npmrc` impose déjà `legacy-peer-deps`).
3. Node **22** au lieu de 20 : Vite 8.3 et `@vitejs/plugin-react` 6 exigent `^20.19 || >=22.12` ; Node 20 est en fin de vie depuis avril 2026 ; la chaîne complète a été vérifiée localement avec Node 22.23.5 / npm 10.9.9. (Node 20 n'a pas été prouvé incompatible : le changement vise l'alignement sur la version vérifiée.)
4. Déploiement via `cloudflare/wrangler-action@v3` (`command: pages deploy dist --project-name=oceanor2`) à la place de `cloudflare/pages-action@v1` ; projet `oceanor2` : le bot Cloudflare déploie le projet `oceanor2`, alors que le workflow ciblait `oceanor`.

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

### Exécution réelle sur GitHub Actions (PR #2)

| Run | Commit | Résultat | Détail |
| --- | --- | --- | --- |
| 50677301439 | 790ec65 | failure | 1 job créé (cause 1 levée) ; échec « Set up job » : `cloudflare/pages-action` introuvable |
| **50677511013** | **40f1c47** | **success** | Checkout ✓ · Node 22 ✓ · `npm ci` ✓ (61 paquets) · lint ✓ · tests ✓ (`# tests 51 / # pass 51 / # fail 0`) · build ✓ · déploiement **ignoré** (événement `pull_request`, conforme) |

Premier run vert de l'historique du dépôt. Avertissement restant (non bloquant) : `actions/checkout@v4` et `actions/setup-node@v4` ciblent Node 20, exécutées en Node 24 par GitHub. ### Après fusion sur `main` (ajout post-audit)

| Run | Commit | Résultat | Détail |
| --- | --- | --- | --- |
| **50678095383** | **329f7c6** (main, fusion de la PR #2) | **success** | `npm ci` ✓ · lint ✓ · tests ✓ (`# tests 51 / # pass 51 / # fail 0`) · build ✓ · déploiement **ignoré** |

Sur un `push` vers `main`, l'étape de déploiement n'est ignorée que si `env.HAS_CF_TOKEN` vaut `false`. Elle a été ignorée, ce qui indique que le secret `CLOUDFLARE_API_TOKEN` **n'est pas défini** dans le dépôt. C'est une déduction : la valeur des secrets n'est pas lisible. L'étape `wrangler-action` n'a donc **jamais été exécutée**. Ce n'est pas un défaut, car la production est publiée par l'intégration Git Cloudflare : check « Cloudflare Pages » en succès sur 329f7c6.

## Déploiement Cloudflare Pages

- Le projet est aussi relié à Cloudflare Pages par l'**intégration Git** : la PR #1 (commit f5a90b6) puis la PR #2 (commit 40f1c47, check « Cloudflare Pages » : success) ont reçu « Deploy successful » du bot avec une URL de prévisualisation `*.oceanor2.pages.dev`. C'est la preuve de **construction et publication** ; elle ne prouve pas que l'application déployée obtient des données NOAA.
- L'étape `cloudflare/wrangler-action` du workflow ne s'exécute que si le secret `CLOUDFLARE_API_TOKEN` existe. D'après le run 50678095383, il est absent ; l'étape reste donc ignorée sans erreur. L'ajouter alors que l'intégration Git est active ferait déployer chaque commit deux fois (voir `CLOUDFLARE_DEPLOYMENT.md`).
- Production : check « Cloudflare Pages » en succès sur `main` @ 329f7c6 (intégration Git).
- **Non vérifié** : le fonctionnement de l'URL déployée (`curl` vers la preview : « connect_rejected, HTTP 403 » par le proxy de l'environnement d'audit), donc les appels réels de la fonction `/api/*` vers la NOAA.
