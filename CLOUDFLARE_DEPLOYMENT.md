# Déploiement Cloudflare Pages — Oceanor v3.1 (valable en v3.2)

> **v3.2.0 (2026-12-22)** : rien n'a changé dans le déploiement, les routes ni le cache. Le profil d'affichage est stocké dans le navigateur (`localStorage`, clé `oceanor-profile`) et n'implique aucun appel serveur.

Projet Cloudflare Pages : **`oceanor2`** (dépôt GitHub `nouhailler/Oceanor2`).

L'application est un site statique (`dist/`) plus des **Pages Functions** (`functions/api/[[route]].ts`) qui servent `/api/*` en appelant le code partagé `server/oceanApi.ts`. Les fonctions interrogent en direct trois hôtes NOAA : `coastwatch.pfeg.noaa.gov` (ERDDAP, OISST v2.1), `www.cpc.ncep.noaa.gov` (indice ONI) et `www.ncei.noaa.gov` (contenu thermique).

---

## Chemin de déploiement actuel : intégration Git Cloudflare

C'est le chemin qui déploie réellement aujourd'hui. Le projet `oceanor2` est relié au dépôt :
- chaque push sur `main` publie la production ;
- chaque pull request reçoit une URL de prévisualisation `*.oceanor2.pages.dev`, annoncée par le bot Cloudflare dans la PR.

Paramètres de build :
- **Framework preset** : `Vite`
- **Build command** : `npm run build`
- **Build output directory** : `dist`
- **Root directory** : `/`

Le dossier `functions/` est détecté automatiquement. L'installation suit `.npmrc` (`legacy-peer-deps=true`). Vite 8 exige Node `^20.19` ou `>=22.12` : si l'environnement de build Cloudflare utilise une version plus ancienne, définissez la variable de build `NODE_VERSION=22` dans le tableau de bord.

## Workflow GitHub Actions (`.github/workflows/deploy.yml`)

À chaque push sur `main` et à chaque pull request vers `main`, il exécute : `npm ci --legacy-peer-deps` → `npm run lint` → `npm test` → `npm run build` (Node 22). Ces contrôles ne déploient rien.

L'étape finale « Deploy to Cloudflare Pages » (`cloudflare/wrangler-action@v3`, `pages deploy dist --project-name=oceanor2`) est **optionnelle** :
- elle ne tourne que sur un push vers `main` **et** si le secret `CLOUDFLARE_API_TOKEN` existe (avec `CLOUDFLARE_ACCOUNT_ID`) ;
- sinon elle est ignorée sans erreur. C'est le cas actuellement : run 50678095383 sur `main` (329f7c6), étape « skipped ».

Comme l'intégration Git déploie déjà, ces secrets ne sont pas nécessaires. Les ajouter ferait déployer le même commit **deux fois**. N'ajoutez les secrets que si vous débranchez l'intégration Git au profit du workflow.

## Déploiement manuel (Wrangler)

```bash
npm run build
```

```bash
npx wrangler pages deploy dist --project-name oceanor2
```

## Cache et hors connexion

- **Cache edge Cloudflare** (`s-maxage`) et cache mémoire de la fonction, par route :
  - carte : 3 h ;
  - séries régionales et point : 6 h ;
  - ONI : 12 h ;
  - contenu thermique : 24 h.
- Les réponses en erreur sont envoyées avec `Cache-Control: no-store` et ne sont jamais mises en cache.
- **Service Worker** (`public/sw.js`) : il met en cache la coquille de l'application, mais **pas** les réponses `/api`, qui passent toujours par le réseau.
- **Hors connexion**, l'application affiche la dernière réponse **réellement reçue**, conservée dans le navigateur, avec sa date (« Copie locale du … »). Sans copie disponible, un message d'erreur s'affiche. **Aucune donnée synthétique ou simulée n'est jamais produite** : l'ancien générateur climatologique de secours a été supprimé en v3.0.

## Vérifier un déploiement

Sur l'URL de production ou de prévisualisation :

1. `GET /api/health` répond `success: true`.
2. Les routes `/api/map`, `/api/data?zoneId=global&timeRange=30days`, `/api/point?lat=43.3&lon=5.3`, `/api/enso` et `/api/ohc` répondent `success: true`, avec des dates récentes.
3. Les onglets s'affichent sans erreur et indiquent le statut « provisoire » ou « définitive » des données.

Ces vérifications n'ont pas pu être faites pendant l'audit v3.1 (hôtes inaccessibles depuis l'environnement d'audit) : voir `reports/audit-v3.1/RAPPORT_FINAL.md`, section F.
