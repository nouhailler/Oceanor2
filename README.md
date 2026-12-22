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
| **Explorer** | 8 régions × 5 périodes (30 j → depuis 1982), température vs normale saisonnière, anomalie, tendance décennale, épisodes de chaleur persistante (**indicateur simplifié**, pas une canicule marine au sens de Hobday 2016), export CSV, lien partageable | NOAA OISST v2.1 |
| **Années** | Toutes les années depuis 1982 superposées, **bandes du réchauffement**, top 10 des années les plus chaudes, rang de l'année en cours à date | NOAA OISST v2.1 |
| **Ma côte** | Température de l'eau en n'importe quel point (géolocalisation, plages, clic sur la carte), normale de saison, maximum à cette date, relevé le plus proche de cette date (±15 j) chaque année depuis 1982, historique au pas de 30 jours | NOAA OISST v2.1 (maille 0,25°) |
| **El Niño** | Indice ONI officiel, état actuel (« conditions » puis « épisode » après 5 saisons consécutives, règle CPC), épisodes historiques les plus intenses | NOAA Climate Prediction Center |
| **Chaleur** | Contenu thermique 0–700 m / 0–2000 m, rythme d'accumulation (ZJ/an, W/m², équivalent Hiroshima/s) | NOAA NCEI |
| **Comprendre** | Méthodologie, sources, glossaire interactif | — |
| **Réglages** (engrenage) | Profil d'affichage, parties masquées ou affichées, « Tout afficher », questionnaire à refaire | — |

### Questionnaire d'accueil et profils
Au premier lancement, six questions (activité, connaissance du domaine, vocabulaire connu, attentes, ce que la personne veut améliorer, ce qui lui serait utile ou inutile) proposent un **profil** :

| Profil | Pour qui | Masqué par défaut |
| --- | --- | --- |
| Découverte | curieux qui débute | Explorer, El Niño, Chaleur, classement et extrêmes du jour, anomalie annuelle |
| En mer | baignade, voile, pêche, plongée, surf | Explorer, Années, El Niño, Chaleur, classement des bassins |
| Enseignement | enseignants, élèves, étudiants | export CSV, épisodes de chaleur persistante |
| Passionné | public informé, journalistes | export CSV |
| Complet | métiers de l'océan et du climat | rien |

Le profil est ensuite ajusté aux réponses : une attente ou une partie jugée utile est réaffichée, une partie jugée inutile est masquée. On peut passer le questionnaire (tout est alors affiché). Dans **Réglages**, on change de profil, on masque ou réaffiche chaque partie, ou on rétablit tout d'un clic. Un lien vers un onglet masqué propose de l'ouvrir une fois ou de le réafficher. Masquer ne change aucune donnée ni aucun calcul ; l'historique de Ma côte masqué n'est pas demandé au serveur. Les réponses et le profil restent dans le navigateur (`localStorage`, clé `oceanor-profile`), rien n'est envoyé.

### Aucune donnée simulée
Toutes les valeurs affichées proviennent des serveurs NOAA au moment de la consultation. En cas d'indisponibilité :
1. la dernière réponse **réelle** conservée dans le navigateur est affichée, avec la mention « Copie locale du <date de récupération> » ;
2. sinon, un message d'erreur explicite remplace le graphique. Aucune valeur n'est jamais inventée.

Statut des données : la carte et la série récente d'un point utilisent le flux **provisoire** NOAA (`ncdcOisst21NrtAgg`, 1–2 jours de retard) avec repli sur le jeu **définitif** (`ncdcOisst21Agg`) ; les séries longues utilisent le définitif. Le statut est affiché à côté de chaque valeur.

Méthodes, formules et limites : [docs/METHODOLOGIE_SCIENTIFIQUE.md](./docs/METHODOLOGIE_SCIENTIFIQUE.md). Audit v3.1 : [reports/audit-v3.1/](./reports/audit-v3.1/RAPPORT_FINAL.md).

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
  lib/profiles.ts            # Profils d'affichage et questionnaire d'accueil — testés
  services/api.ts            # Client réseau + copie locale de secours
tests/                       # node:test (analyse, serveur, audit v3.1, hors ligne) ; e2e/ = parcours navigateur, API simulée
```

### Routes API
| Route | Description |
| --- | --- |
| `GET /api/data?zoneId=&timeRange=` | Série régionale moyenne (pondération cos(lat)). `timeRange` : `30days`, `1year`, `5years`, `10years`, `all` |
| `GET /api/map` | Grille mondiale du dernier jour disponible (2°), SST + anomalie |
| `GET /api/point?lat=&lon=` | Maille océanique la plus proche : 400 derniers jours (flux provisoire, repli définitif), en 6 tranches parallèles |
| `GET /api/point?lat=&lon=&part=history` | Historique de la même maille depuis 1982, au pas de 30 jours, en 6 tranches (cache 24 h) |
| `GET /api/enso` | Indice ONI (CPC) |
| `GET /api/ohc` | Contenu thermique NCEI 0–700 m et 0–2000 m |

La résolution spatiale des requêtes régionales est choisie automatiquement pour borner le volume de données (≤ 200 000 valeurs par requête).

## Développement

```bash
npm ci --legacy-peer-deps
```

```bash
npm run dev      # http://localhost:3000 (API /api/* incluse)
```

```bash
npm run lint && npm test && npm run build
```

Parcours navigateur avec une API **simulée** (nécessite Playwright, non exécuté en CI ; voir l'en-tête du script) :

```bash
node tests/e2e/smoke.cjs
```

Node.js 22 (Vite 8 exige `^20.19 || >=22.12`). La CI GitHub Actions (`.github/workflows/deploy.yml`) exécute lint, tests et build à chaque push et pull request.

## État actuel (2026-12-22)

**v3.2.0** (questionnaire d'accueil et profils d'affichage) fusionnée sur `main` (PR #11, CI verte), sur la base de la v3.1 **clôturée avec réserves**. Le déploiement de la v3.2.0 sur https://oceanor2.pages.dev n'a pas encore été vérifié en production. Rapports de validation en production : [reports/final-validation-v3.1/](./reports/final-validation-v3.1/05_RAPPORT_FINAL_CLOTURE_V3.1.md).

Limite connue principale : dans **Ma côte**, le premier chargement d'un point pas encore en cache échoue encore souvent en production (trajet Cloudflare → NOAA lent ou en erreur 503). Les données affichées sont toujours réelles ; en cas d'échec, un message d'erreur et un bouton « Réessayer » s'affichent. Ce qu'il reste à faire est listé dans [CONTEXT.md](./CONTEXT.md#8-reste-à-faire).

## Gel fonctionnel
Le périmètre des données est gelé à la v3.1.0 (7 onglets, 8 régions, 5 périodes, 3 sources NOAA). La v3.2.0 ajoute, à la demande de l'utilisateur, le questionnaire d'accueil et les profils d'affichage, sans nouvelle donnée ni nouveau calcul. Seules les corrections d'anomalies avec test de non-régression, les mises à jour de sécurité, les adaptations à un changement de format d'une source existante et les corrections de documentation sont admises — voir [CONTEXT.md](./CONTEXT.md#6-gel-fonctionnel-v31).

Le déploiement Cloudflare Pages est décrit dans [CLOUDFLARE_DEPLOYMENT.md](./CLOUDFLARE_DEPLOYMENT.md). Hôtes sortants utilisés : `coastwatch.pfeg.noaa.gov`, `www.cpc.ncep.noaa.gov`, `www.ncei.noaa.gov`.

## Avertissement
Application éducative. Les données NOAA sont fournies « en l'état » et ne doivent pas servir à des décisions opérationnelles (navigation, sécurité en mer, pêche…).

## Licence
MIT
