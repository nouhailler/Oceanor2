<p align="center">
  <img src="./public/oceanor-logo.svg" width="110" height="110" alt="Oceanor" />
</p>

<h1 align="center">Oceanor</h1>

<p align="center"><strong>L'état de l'océan, aujourd'hui — à partir des seules données NOAA, interrogées en direct.</strong></p>

<p align="center">
  React 19 · TypeScript · Tailwind CSS v4 · Cloudflare Pages Functions · PWA
</p>

---

## Ce que fait Oceanor

| Onglet | Ce qu'on y trouve | Source |
| --- | --- | --- |
| **Aujourd'hui** | Carte mondiale du jour (anomalie ou température), anomalie globale 60°S–60°N, part de l'océan plus chaud que la normale, classement des bassins, extrêmes du jour | NOAA OISST v2.1 (ERDDAP, flux quasi temps réel) |
| **Explorer** | 8 régions × 5 périodes (30 j → depuis 1982), température vs normale saisonnière, anomalie, tendance décennale, **détection d'épisodes de chaleur persistante**, export CSV, lien partageable | NOAA OISST v2.1 |
| **Années** | Toutes les années depuis 1982 superposées, **bandes du réchauffement**, top 10 des années les plus chaudes, rang de l'année en cours à date | NOAA OISST v2.1 |
| **Ma côte** | Température de l'eau en n'importe quel point (géolocalisation, plages, clic sur la carte), normale de saison, record à cette date, même jour chaque année depuis 1982 | NOAA OISST v2.1 (maille 0,25°) |
| **El Niño** | Indice ONI officiel, phase en cours, critère de persistance (5 saisons), épisodes historiques les plus intenses | NOAA Climate Prediction Center |
| **Chaleur** | Contenu thermique 0–700 m / 0–2000 m, rythme d'accumulation (ZJ/an, W/m², équivalent Hiroshima/s) | NOAA NCEI |
| **Comprendre** | Méthodologie, sources, glossaire interactif | — |

### Aucune donnée simulée
Toutes les valeurs affichées proviennent des serveurs NOAA au moment de la consultation. En cas d'indisponibilité :
1. la dernière réponse **réelle** conservée dans le navigateur est affichée, avec la mention « Copie locale » ;
2. sinon, un message d'erreur explicite remplace le graphique. Aucune valeur n'est jamais inventée.

## Architecture

```
server/oceanApi.ts           # Logique API partagée : requêtes ERDDAP / CPC / NCEI, agrégation, cache mémoire
functions/api/[[route]].ts   # Cloudflare Pages Function (production) + cache edge
vite.config.ts               # Le serveur de dev sert /api/* avec exactement le même code
src/
  App.tsx                    # Coquille : en-tête, onglets, navigation mobile, PWA
  views/                     # Une vue par onglet
  components/                # UI (cartes, statistiques), graphiques SVG, carte mondiale canvas
  lib/analysis.ts            # Statistiques pures (tendances, épisodes, ENSO, grille…) — testées
  services/api.ts            # Client réseau + copie locale de secours
tests/                       # node:test (analyse + parseurs/routeur serveur)
```

### Routes API
| Route | Description |
| --- | --- |
| `GET /api/data?zoneId=&timeRange=` | Série régionale moyenne (pondération cos(lat)). `timeRange` : `30days`, `1year`, `5years`, `10years`, `all` |
| `GET /api/map` | Grille mondiale du dernier jour disponible (2°), SST + anomalie |
| `GET /api/point?lat=&lon=` | Maille océanique la plus proche : 400 derniers jours + historique depuis 1982 |
| `GET /api/enso` | Indice ONI (CPC) |
| `GET /api/ohc` | Contenu thermique NCEI 0–700 m et 0–2000 m |

La résolution spatiale des requêtes régionales est choisie automatiquement pour borner le volume de données (≤ 200 000 valeurs par requête).

## Développement

```bash
npm install --legacy-peer-deps
```

```bash
npm run dev      # http://localhost:3000 (API /api/* incluse)
```

```bash
npm run lint && npm test && npm run build
```

Le déploiement Cloudflare Pages est décrit dans [CLOUDFLARE_DEPLOYMENT.md](./CLOUDFLARE_DEPLOYMENT.md). Hôtes sortants utilisés : `coastwatch.pfeg.noaa.gov`, `www.cpc.ncep.noaa.gov`, `www.ncei.noaa.gov`.

## Avertissement
Application éducative. Les données NOAA sont fournies « en l'état » et ne doivent pas servir à des décisions opérationnelles (navigation, sécurité en mer, pêche…).

## Licence
MIT
