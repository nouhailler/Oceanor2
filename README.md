<p align="center">
  <img src="./public/oceanor-logo.svg" width="110" height="110" alt="Oceanor" />
</p>

<h1 align="center">🌊 Oceanor</h1>

<p align="center"><strong>L'état de l'océan, aujourd'hui — à partir des seules données NOAA, interrogées en direct.</strong></p>

<p align="center">
  <img alt="Version" src="https://img.shields.io/badge/version-3.3.0-0ea5e9" />
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white" />
  <img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white" />
  <img alt="Tailwind CSS v4" src="https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?logo=tailwindcss&logoColor=white" />
  <img alt="Cloudflare Pages" src="https://img.shields.io/badge/Cloudflare-Pages-f38020?logo=cloudflare&logoColor=white" />
  <img alt="PWA" src="https://img.shields.io/badge/PWA-hors_ligne-5a0fc8" />
  <img alt="Données NOAA" src="https://img.shields.io/badge/donn%C3%A9es-NOAA-005a9c" />
  <img alt="Licence MIT" src="https://img.shields.io/badge/licence-MIT-22c55e" />
</p>

<p align="center">
  🌐 <a href="https://oceanor2.pages.dev"><strong>oceanor2.pages.dev</strong></a> (présentation)
  · 🚀 <a href="https://oceanor2.pages.dev/app">application</a>
  · 📐 <a href="./docs/METHODOLOGIE_SCIENTIFIQUE.md">Méthodologie</a>
  · 🧭 <a href="./CONTEXT.md">Contexte et feuille de route</a>
  · 📋 <a href="./CHANGELOG.md">Journal des modifications</a>
</p>

---

## 📑 Sommaire

- [🌊 Page de présentation et adresses](#-page-de-présentation-et-adresses)
- [✨ Ce que fait Oceanor](#-ce-que-fait-oceanor)
- [🧑‍🤝‍🧑 Questionnaire d'accueil et profils](#-questionnaire-daccueil-et-profils)
- [🛰️ Données : uniquement des mesures réelles](#️-données--uniquement-des-mesures-réelles)
- [🚦 État actuel](#-état-actuel)
- [🏗️ Architecture](#️-architecture)
- [🔌 Routes API](#-routes-api)
- [🛠️ Développement](#️-développement)
- [✅ Tests](#-tests)
- [☁️ Déploiement](#️-déploiement)
- [🎬 Tutoriel vidéo (Video Studio)](#-tutoriel-vidéo-video-studio)
- [🧊 Gel fonctionnel](#-gel-fonctionnel)
- [📚 Documentation](#-documentation)
- [⚠️ Avertissement](#️-avertissement)

---

## 🌊 Page de présentation et adresses

*Nouveauté de la v3.3.0.* L'adresse d'origine présente le projet ; l'application, inchangée, est à `/app`.

| Adresse | Contenu |
| --- | --- |
| `/` | **Page de présentation** « OCEANOR — Ocean Science & Climate Intelligence » : hero, carte du jour, six vues, climat, profils, transparence scientifique, technique, appel à l'action |
| `/app` | **Application** (s'ouvre sur « Aujourd'hui ») ; vues en hash : `/app#/explorer?zone=mediterranean&range=5years`, `/app#/cote?lat=43.2&lon=5.25`… |
| `/#/…` | **Ancien lien partagé** : réécrit sans rechargement en `/app#/…`, même vue, mêmes paramètres |

- 📲 Une PWA déjà installée (lancée sur `/`) ouvre directement l'application ; les nouvelles installations se lancent sur `/app` (manifeste : `id: "/"`, `start_url: "/app"`).
- 🖼️ Les visuels de la présentation sont des **captures réelles datées** (données NOAA du 28 décembre 2026, prises le 30 décembre) et l'image NASA Blue Marble : aucune valeur « du jour » n'y est affichée. Provenance : [docs/assets/landing/README.md](./docs/assets/landing/README.md).
- 🚫 La présentation n'appelle aucune route `/api` et n'utilise aucun calcul scientifique ; elle est chargée à part (module et feuille de style séparés).

<p align="center">
  <img src="./docs/screenshots/landing/landing-desktop.webp" width="640" alt="Page de présentation d'Oceanor sur ordinateur : titre « L'océan change. Mesurons son évolution. » et globe des anomalies de température" />
  <img src="./docs/screenshots/landing/landing-mobile.webp" width="190" alt="Page de présentation d'Oceanor sur téléphone" />
</p>

---

## ✨ Ce que fait Oceanor

| | Onglet | Ce qu'on y trouve | Source |
| :---: | --- | --- | --- |
| 🌍 | **Aujourd'hui** | Carte mondiale du jour (anomalie ou température), anomalie globale 60°S–60°N, part de l'océan plus chaud que la normale, classement des bassins, extrêmes du jour, encadré El Niño | NOAA OISST v2.1 (ERDDAP, flux quasi temps réel) |
| 📈 | **Explorer** | 8 régions × 5 périodes (30 j → depuis 1982), température vs normale saisonnière, anomalie, tendance décennale, épisodes de chaleur persistante (**indicateur simplifié**, pas une canicule marine au sens de Hobday 2016), export CSV, lien partageable | NOAA OISST v2.1 |
| 🗓️ | **Années** | Toutes les années depuis 1982 superposées, **bandes du réchauffement**, anomalie annuelle, top 10 des années les plus chaudes, rang de l'année en cours à date | NOAA OISST v2.1 |
| 📍 | **Ma côte** | Température de l'eau en n'importe quel point (géolocalisation, plages, clic sur la carte), normale de saison, maximum à cette date, relevé le plus proche de cette date (±15 j) chaque année depuis 1982, historique au pas de 30 jours | NOAA OISST v2.1 (maille 0,25°) |
| 🌀 | **El Niño** | Indice ONI officiel, état actuel (« conditions » puis « épisode » après 5 saisons consécutives, règle CPC), épisodes historiques les plus intenses | NOAA Climate Prediction Center |
| 🔥 | **Chaleur** | Contenu thermique 0–700 m / 0–2000 m, rythme d'accumulation (ZJ/an, W/m², équivalent Hiroshima/s) | NOAA NCEI |
| 📖 | **Comprendre** | Méthodologie, sources, glossaire interactif | — |
| ⚙️ | **Réglages** (engrenage) | Profil d'affichage, parties masquées ou affichées, « Tout afficher », questionnaire à refaire | — |

> 💡 Toutes les vues sont accessibles par une **URL partageable** (`/app#/explorer?zone=mediterranean&range=5years`, `/app#/cote?lat=43.2&lon=5.25`… ; les anciens liens `/#/…` restent valables), en thème clair ou sombre, sur ordinateur comme sur mobile.

---

## 🧑‍🤝‍🧑 Questionnaire d'accueil et profils

*Nouveauté de la v3.2.0.* Au premier lancement, **six questions** (environ une minute) proposent un profil :

1. 👤 **Activité** : curiosité, activités en mer, enseignement, journalisme, recherche ;
2. 🎓 **Connaissance du domaine** : de « je débute » à « je suis du domaine » ;
3. 🔤 **Vocabulaire** : termes que la personne saurait expliquer (anomalie, normale 1991–2020, El Niño, ONI, contenu thermique, zettajoule) ;
4. 🎯 **Attentes** envers l'application (plusieurs réponses) ;
5. 🚀 **Ce qu'elle veut améliorer** grâce à l'application ;
6. 👍👎 **Utile ou inutile** : dix éléments, chacun « Utile », « Sans avis » ou « Inutile ».

| Profil | Pour qui | Masqué par défaut |
| --- | --- | --- |
| 🌱 **Découverte** | curieux qui débute | Explorer, El Niño, Chaleur, classement et extrêmes du jour, anomalie annuelle |
| ⛵ **En mer** | baignade, voile, pêche, plongée, surf | Explorer, Années, El Niño, Chaleur, classement des bassins |
| 🏫 **Enseignement** | enseignants, élèves, étudiants | export CSV, épisodes de chaleur persistante |
| 🔭 **Passionné** | public informé, journalistes | export CSV |
| 🧪 **Complet** | métiers de l'océan et du climat | rien |

- 🔧 Le profil proposé est **ajusté aux réponses** : une attente ou une partie jugée utile est réaffichée, une partie jugée inutile est masquée. L'écran final explique pourquoi.
- ⏭️ Le questionnaire peut être **passé** (tout est alors affiché) et **refait** à tout moment.
- ⌨️ Accessible au clavier : le focus reste dans la fenêtre (Tab, Maj+Tab), **Échap** la ferme (« Annuler », ou « Passer » au premier lancement) et le focus revient au bouton d'origine.
- ⚙️ Dans **Réglages**, on change de profil, on masque ou réaffiche chacune des **14 parties**, ou on rétablit tout d'un clic (**« Tout afficher »**).
- 🔗 Un lien vers un onglet masqué propose de l'**ouvrir une fois** ou de le **réafficher**.
- 🧮 Masquer ne change **aucune donnée ni aucun calcul**. L'historique de Ma côte masqué n'est pas demandé au serveur.
- 🔒 Les réponses et le profil restent **dans le navigateur** (`localStorage`, clé `oceanor-profile`) : rien n'est envoyé.
- 🗺️ La carte et les indicateurs du jour, ainsi que les Réglages, ne sont **jamais masqués**.

---

## 🛰️ Données : uniquement des mesures réelles

> **Aucune donnée simulée.** Toutes les valeurs affichées proviennent des serveurs NOAA au moment de la consultation.

En cas d'indisponibilité :
1. 💾 la dernière réponse **réelle** conservée dans le navigateur est affichée, avec la mention « Copie locale du &lt;date de récupération&gt; » ;
2. 🚫 sinon, un message d'erreur explicite et un bouton « Réessayer » remplacent le graphique. **Aucune valeur n'est jamais inventée.**

| Jeu | Usage | Retard |
| --- | --- | --- |
| `ncdcOisst21NrtAgg` (**provisoire**) | carte du jour, série récente d'un point | ~1–2 jours |
| `ncdcOisst21Agg` (**définitif**) | séries longues ; repli si le provisoire échoue | ~2 semaines |

Le statut (provisoire / définitif, en direct / copie locale) est affiché à côté de chaque valeur. Normale climatique : **1991–2020**. Méthodes, formules et limites : [docs/METHODOLOGIE_SCIENTIFIQUE.md](./docs/METHODOLOGIE_SCIENTIFIQUE.md).

---

## 🚦 État actuel

*Au 2026-12-30 (soir, après la v3.3.0, tutoriel vidéo en cours).*

| | Élément | État |
| :---: | --- | --- |
| ✅ | **v3.2.0** (questionnaire d'accueil et profils, PR #11) et **v3.2.1** (questionnaire accessible au clavier, PR #15) | fusionnées sur `main`, CI verte, testées en local |
| ✅ | **v3.2.2** : « Mettre à jour maintenant » ne boucle plus (PROD-08, PR #18) | fusionnée sur `main`, testée en local avec le vrai service worker |
| ✅ | **v3.2.3** : historique de Ma côte plus fiable (PROD-04, PR #19, [diagnostic du 2026-12-30](./reports/diagnostic-2026-12-30/DIAGNOSTIC_MA_COTE.md)) | fusionnée sur `main`, CI verte, testée en local ; réduit les échecs sans les supprimer |
| ✅ | **v3.3.0** : page de présentation sur `/`, application sur `/app` (PR #21) | fusionnée sur `main` le 2026-12-30 (`2894077`), CI verte, déploiement Cloudflare réussi ; testée en local (lint, 99 tests, build, 3 parcours navigateur) ; **non vérifiée en production** |
| ⏳ | Questionnaire au **lecteur d'écran** | pas encore testé |
| ⏳ | v3.2.x et v3.3.0 **en production** | **pas encore vérifiées** sur https://oceanor2.pages.dev (tests en production suspendus) |
| ✅ | v3.1 (audit, validation, gel) | **clôturée avec réserves** — [rapport final](./reports/final-validation-v3.1/05_RAPPORT_FINAL_CLOTURE_V3.1.md) |
| ⚠️ | **Ma côte** en production | le **premier chargement** d'un point pas encore en cache peut échouer (trajet Cloudflare → NOAA lent ou bloqué) — PROD-04. Le 2026-12-30, l'historique échouait 2 fois sur 3 ; la v3.2.3 supprime l'étape en cause et retente une fois, sans garantie |
| 🎬 | **Tutoriel vidéo** en français (Video Studio, PR #23 en brouillon) | scénario, fixtures et attributs `data-demo-id` poussés ; première vidéo générée et examinée (9 min 21 s) ; **version finale pas encore générée** (génération interrompue le 2026-12-30) |
| ⚠️ | Trajet Cloudflare → NOAA | instable par moments (erreurs 522, délais dépassés) — PROD-05, externe |

Les données affichées sont toujours réelles ; en cas d'échec, un message d'erreur et un bouton « Réessayer » s'affichent. 👉 Ce qu'il reste à faire, dans l'ordre : [CONTEXT.md § Feuille de route](./CONTEXT.md#10-feuille-de-route--ce-quil-reste-à-faire).

---

## 🏗️ Architecture

```
server/oceanApi.ts           # 🔌 Logique API partagée : requêtes ERDDAP / CPC / NCEI, agrégation, cache mémoire
functions/api/[[route]].ts   # ☁️ Cloudflare Pages Function (production) + cache edge
vite.config.ts               # 🧪 Le serveur de dev sert /api/* avec exactement le même code
src/
  main.tsx                   # 🚪 Aiguillage : `/` → présentation (module à part), `/app` → application, `/#/…` → `/app#/…`
  lib/entry.ts               # 🧭 Logique pure de l'aiguillage — testée
  landing/                   # 🌊 Page de présentation : composants Header, Hero, OceanDataSection, FeatureSection, ClimateSection,
                             #    AudienceProfiles, ScientificTransparency, TechnicalFeatures, CallToAction, Footer + landing.css
  App.tsx                    # 🐚 Coquille : en-tête, onglets, navigation mobile, PWA, questionnaire, onglets masqués
  views/                     # 🖼️ Une vue par onglet + SettingsView (Réglages)
  components/                # 🧩 UI (cartes, statistiques), graphiques SVG, carte mondiale canvas, Onboarding
  hooks/                     # 🪝 useApi (réseau), useProfile (profil d'affichage), useTheme, useAppUpdater
  lib/analysis.ts            # 📊 Statistiques pures (tendances, épisodes, ENSO, grille…) — testées
  lib/profiles.ts            # 🧑‍🤝‍🧑 Profils d'affichage et questionnaire d'accueil — testés
  services/api.ts            # 💾 Client réseau + copie locale de secours
public/sw.js                 # 📴 Service Worker (coquille de l'application uniquement, jamais /api) — inchangé en v3.3.0
public/landing/              # 🖼️ Images de la présentation (captures réelles datées, globes NASA) — provenance : docs/assets/landing/
tests/                       # ✅ node:test (analyse, serveur, audit v3.1, production, hors ligne, profils)
tests/e2e/                   # 🤖 Parcours navigateur Playwright sur API simulée
```

---

## 🔌 Routes API

| Route | Description |
| --- | --- |
| `GET /api/data?zoneId=&timeRange=` | Série régionale moyenne (pondération cos(lat)). `timeRange` : `30days`, `1year`, `5years`, `10years`, `all` |
| `GET /api/map` | Grille mondiale du dernier jour disponible (2°), SST + anomalie |
| `GET /api/point?lat=&lon=` | Maille océanique la plus proche : 400 derniers jours (flux provisoire, repli définitif), en 6 tranches parallèles |
| `GET /api/point?lat=&lon=&part=history` | Historique de la même maille depuis 1982, au pas de 30 jours, en 6 tranches (cache 24 h) |
| `GET /api/enso` | Indice ONI (CPC) |
| `GET /api/ohc` | Contenu thermique NCEI 0–700 m et 0–2000 m |
| `GET /api/health` | Vivacité de l'API (ne vérifie **pas** les sources NOAA) |

La résolution spatiale des requêtes régionales est choisie automatiquement pour borner le volume de données (≤ 200 000 valeurs par requête). Cloudflare Workers limite chaque appel à **6 connexions sortantes simultanées** : aucun appel n'en ouvre davantage.

---

## 🛠️ Développement

> 🟢 Node.js **22** (Vite 8 exige `^20.19 || >=22.12`).

Installer les dépendances :

```bash
npm ci --legacy-peer-deps
```

Lancer le serveur de développement (http://localhost:3000, API `/api/*` incluse) :

```bash
npm run dev
```

Vérifier avant tout commit :

```bash
npm run lint && npm test && npm run build
```

---

## ✅ Tests

| Commande | Contenu | En CI |
| --- | --- | :---: |
| `npm run lint` | TypeScript strict (`tsc --noEmit`) | ✅ |
| `npm test` | **99 tests** `node:test` : analyse, serveur, audit v3.1, correctifs de production, hors ligne, profils, aiguillage présentation / application | ✅ |
| `npm run build` | build de production Vite | ✅ |
| `node tests/e2e/smoke.cjs` | **38 contrôles** navigateur de l'application sur `/app` (Playwright, API **simulée**) dont mobile, hors ligne, questionnaire, Réglages et partage | ❌ |
| `node tests/e2e/landing.cjs` | **44 contrôles** de la présentation : aucun appel `/api`, liens profonds anciens et nouveaux, PWA installée, thèmes, réduction des animations, clavier, 5 tailles d'écran, contrastes, SEO | ❌ |
| `node tests/e2e/sw-landing.cjs <build>` | **5 contrôles** avec le **vrai service worker** : présentation et application hors ligne, ancien lien hors ligne | ❌ |
| `node tests/e2e/sw-update.cjs <build ancien> <build nouveau>` | **4 contrôles** de mise à jour PWA avec le **vrai service worker** (servi sur 127.0.0.1, API simulée) ; mode d'emploi en tête du script | ❌ |

Le parcours navigateur exige `npm run dev` en parallèle et Playwright installé (voir l'en-tête du script) :

```bash
node tests/e2e/smoke.cjs
```

> ⚠️ Un test local ne prouve pas le fonctionnement en production : la NOAA et Cloudflare n'y sont pas sollicités.

---

## ☁️ Déploiement

- 🚀 Chaque push sur `main` est publié par l'**intégration Git de Cloudflare Pages** (projet `oceanor2`). Chaque branche reçoit un aperçu.
- 🤖 La CI GitHub Actions (`.github/workflows/deploy.yml`) exécute lint, tests et build à chaque push et pull request.
- 🌐 Hôtes sortants : `coastwatch.pfeg.noaa.gov`, `www.cpc.ncep.noaa.gov`, `www.ncei.noaa.gov`.
- 🖼️ Partage sur les réseaux sociaux : image fixe `public/og-image.jpg` (1200 × 630), déclarée en `og:image` et `twitter:image` dans `index.html`. Source : `docs/assets/og-image.html` ; régénération : `node docs/assets/og-image.cjs`.
- 🔀 `/app` n'existe pas en fichier : Cloudflare Pages sert `index.html` (mode SPA, faute de `404.html`), vérifié en local avec `wrangler pages dev`. **Ne pas ajouter de `404.html`** à la racine, ce qui désactiverait ce repli.
- 📘 Détails : [CLOUDFLARE_DEPLOYMENT.md](./CLOUDFLARE_DEPLOYMENT.md).

---

## 🎬 Tutoriel vidéo (Video Studio)

> 🚧 **En cours** (PR #23, brouillon) : la vidéo finale n'est pas encore générée. Reprise pas à pas : [CONTEXT.md § 12.7](./CONTEXT.md#127-️-reprise--tout-ce-quil-reste-à-faire-dans-lordre).

Un tutoriel pédagogique en français (≈ 10 min, pour débutants) est produit avec [Video Studio](https://github.com/nouhailler/video-studio) v0.3.0, qui pilote l'application dans un navigateur, la commente avec une voix de synthèse et assemble vidéo, sous-titres et chapitres.

| | Élément | Où |
| :---: | --- | --- |
| ⚙️ | Configuration (pilote `runtime` sur `/app`, réseau `offline`, prononciations, thème) | `video/video.config.ts` |
| 📝 | Scénario `tutoriel-fr` : 70 étapes, introduction, 7 chapitres, conclusion | `video/scenarios/tutoriel-fr.ts` |
| 🛰️ | Réponses **réelles** de l'API (NOAA) du 30 décembre 2026, **figées et rejouées** | `video/fixtures/network/` |
| ✍️ | Brouillons YouTube (titre, mots-clés, commentaire, publication) | `video/editorial/` |
| 🔍 | Contrôle du décalage image / événements | `video/outils/mesure-decalage.py` |
| 🎞️ | Vidéo, voix, sous-titres, chapitres, rapport (générés, **non versionnés**) | `video/output/`, `video/cache/`, `video/recordings/`, `video/build/`, `video/audio/` |

🎯 **Chapitres** : Présentation d'Oceanor · Le questionnaire d'accueil · Découvrir l'interface · Ma côte · Années · Réglages et fonctions avancées · Exemple pratique : la Méditerranée.

Video Studio n'est **pas** une dépendance du projet (absent du `package.json`) ; `video/` est exclu de `tsconfig.json`. Les attributs `data-demo-id` ajoutés dans l'interface ne changent aucun comportement.

```bash
npm install -g github:nouhailler/video-studio#v0.3.0
```

```bash
NODE_USE_ENV_PROXY=1 video-studio setup
```

```bash
video-studio list && video-studio validate --scenario tutoriel-fr
```

```bash
video-studio generate --scenario tutoriel-fr
```

> ⚠️ Aucun service externe n'est contacté pendant la capture (mode `offline`) ; le mode `refresh` (qui interroge les services réels) ne s'utilise qu'avec l'accord du responsable du projet. Fermez le serveur de développement pendant `generate` : un processeur chargé décale l'image par rapport à la voix.

---

## 🧊 Gel fonctionnel

Le périmètre des **données** est gelé à la v3.1.0 : 7 onglets, 8 régions, 5 périodes, 3 sources NOAA. Seules sont admises les corrections d'anomalies avec test de non-régression, les mises à jour de sécurité, les adaptations à un changement de format d'une source existante et les corrections de documentation. La v3.2.0 ajoute, **à la demande de l'utilisateur**, le questionnaire d'accueil et les profils d'affichage, et la v3.3.0 une page de présentation, sans nouvelle donnée ni nouveau calcul. Voir [CONTEXT.md § Gel fonctionnel](./CONTEXT.md#7-gel-fonctionnel).

---

## 📚 Documentation

| Document | Contenu |
| --- | --- |
| 🧭 [CONTEXT.md](./CONTEXT.md) | Référence technique, historique complet du projet, feuille de route |
| 📐 [docs/METHODOLOGIE_SCIENTIFIQUE.md](./docs/METHODOLOGIE_SCIENTIFIQUE.md) | Sources, formules, méthodes et limites scientifiques |
| 📋 [CHANGELOG.md](./CHANGELOG.md) | Journal des modifications par version |
| ☁️ [CLOUDFLARE_DEPLOYMENT.md](./CLOUDFLARE_DEPLOYMENT.md) | Déploiement Cloudflare Pages, cache, vérification |
| 🔍 [reports/audit-v3.1/](./reports/audit-v3.1/RAPPORT_FINAL.md) | Audit v3.1 : API, données, science, tests, CI, limites connues |
| 🏁 [reports/final-validation-v3.1/](./reports/final-validation-v3.1/05_RAPPORT_FINAL_CLOTURE_V3.1.md) | Validation en production et clôture v3.1, mesures de Ma côte |
| 🩺 [reports/diagnostic-2026-12-30/](./reports/diagnostic-2026-12-30/DIAGNOSTIC_MA_COTE.md) | Diagnostic en production de Ma côte (historique en échec à 32 s) et correction v3.2.3 |
| 🌊 [reports/landing-page/](./reports/landing-page/02_RAPPORT_FINAL.md) | Page de présentation v3.3.0 : audit préalable, architecture, tests, captures, limites |
| 🎬 [video/](./video/scenarios/tutoriel-fr.ts) | Tutoriel vidéo Video Studio : configuration, scénario, fixtures ; état et reprise dans CONTEXT.md § 12 |
| 🖼️ [docs/assets/landing/](./docs/assets/landing/README.md) | Provenance des images de la présentation (captures réelles, globes NASA + NOAA) |

---

## ⚠️ Avertissement

Application **éducative**. Les données NOAA sont fournies « en l'état » et ne doivent pas servir à des décisions opérationnelles (navigation, sécurité en mer, pêche…).

## 📄 Licence

MIT
