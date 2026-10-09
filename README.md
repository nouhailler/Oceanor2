# 🌊 Oceanor — Tableau de Bord Océanique Haute Précision NOAA OISST v2.1

[![React](https://img.shields.io/badge/React-19.0-61dafb?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-v4-06b6d4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Cloudflare](https://img.shields.io/badge/Cloudflare_Pages-Ready-f38020?logo=cloudflare&logoColor=white)](https://pages.cloudflare.com/)
[![License](https://img.shields.io/badge/Licence-MIT-green.svg)](./LICENSE)

**Oceanor** est une application web progressive (PWA) interactive et pédagogique conçue pour explorer, visualiser et comprendre l'évolution des températures de surface de la mer (**Sea Surface Temperature — SST**) ainsi que les anomalies thermiques marines à l'échelle planétaire, basées sur le jeu de données officiel **NOAA OISST v2.1** (Optimum Interpolation SST) et la normale climatologique trentenaire **1991–2020**.

---

## 🌟 Architecture Pédagogique de la Page d'Accueil

Oceanor repense la vulgarisation océanographique en plaçant **le sens des données avant la technicité**. La page d'accueil s'articule désormais autour d'un parcours en 4 étapes progressives :

1. **`01 — INTRODUCTION` : Que nous apprend l'océan sur le climat ?**
   - Mise en perspective de l'océan comme régulateur thermique planétaire (couvre plus de 70 % de la Terre et absorbe plus de 90 % de l'excédent de chaleur).
   - Présentation claire de la démarche d'observation comparative avec les normales trentenaires.
   - Accès rapide en un clic vers l'explorateur de données ou l'encyclopédie.

2. **`02 — CE QUE L'ON OBSERVE` : L'état de l'océan en un coup d'œil**
   - 4 cartes réactives répondant aux 4 questions clés formulées pour tous les publics :
     - **Température de surface** : *Combien de degrés mesure-t-on dans l'eau ?* (valeur instantanée en °C, dernier relevé).
     - **Écart à la normale** : *L'eau est-elle plus chaude ou plus froide que d'habitude ?* (anomalie relative vs 1991–2020 avec diagnostic verbal clair).
     - **Évolution dans le temps** : *Observe-t-on une variation durable ou une fluctuation ?* (tendance sur 30 jours, amplitude thermique saisonnière).
     - **Région observée** : *Que se passe-t-il dans cette partie du monde ?* (contexte géographique, statut ENSO / El Niño, lien direct pour changer de bassin).

3. **`03 — COMPRENDRE LE LIEN CLIMATIQUE` : Pourquoi est-ce important ?**
   - **L'océan stocke la chaleur** : Capacité thermique colossale, absorption et redistribution lente par les courants marins profonds.
   - **L'océan influence les phénomènes climatiques** : Couplage océan-atmosphère, téléconnexions mondiales (El Niño–La Niña, alizés, moussons).
   - **Le réchauffement transforme les milieux marins** : Canicules marines, stress thermique et blanchissement corallien, migration pélagique.
   - Passerelle directe vers l'Encyclopédie pour approfondir.

4. **`04 — EXPLORER LES DONNÉES` : Plongez dans les observations**
   - Sélecteurs interactifs de région et de période temporelle.
   - Graphique Canvas Retina bi-axial haute précision (courbe SST, anomalie, climatologie 1991–2020, export CSV/PNG).
   - Fiches méthodologiques détaillées (NOAA OISST v2.1, Norme OMM 1991–2020, Surveillance ENSO, Cloudflare Pages).

---

## 🌟 Points Forts & Fonctionnalités

### ☀️ Thème Clair & Sombre Haute Visibilité
- **Bascule en 1 clic** : Sélecteur de thème dans l'en-tête (icônes Soleil / Lune) avec mémorisation locale (`localStorage`) et détection automatique des préférences du système d'exploitation (`prefers-color-scheme`).
- **Rendu graphique adaptatif** : Le moteur de tracé Canvas HTML5 recalcule instantanément ses couleurs de grille, axes, légendes et dégradés thermiques selon le thème actif pour un contraste optimal en plein jour comme dans l'obscurité.

### 📖 Encyclopédie Climatique & Glossaire Interactif
- **Dictionnaire pédagogique intégré** : Accessible via le bouton *« 📖 Glossaire & Climat »*, regroupant les concepts clés de l'océanographie physique et des sciences du climat (SST, Anomalie thermique, Baseline trentenaire, Oscillations ENSO / El Niño / La Niña, Grille spatiale 0.25°, Canicules marines, etc.).
- **Filtres par thématique** : Classement par catégories (*Océanographie physique*, *El Niño & Oscillations*, *Régions & Bassins*, *Satellites & Données*, *Réchauffement global*).
- **Moteur de recherche instantané** : Recherche textuelle en direct sur les termes, définitions et sigles.
- **Détails approfondis par fiche** : Chaque concept propose un résumé en langage simple, une explication vulgarisée, des précisions scientifiques (formules, unités, marges d'erreur) et les conséquences écologiques concrètes.

### 💡 Infobulles Pédagogiques Intelligentes (Anti-Truncation Portal)
- **Vulgarisation pour tous les publics** : Chaque indicateur, carte de métrique, filtre temporel et zone géographique dispose d'une infobulle explicative détaillée conçue pour les utilisateurs non-scientifiques.
- **Architecture React Portal** : Rendu directement rattaché à `document.body` avec positionnement dynamique (`fixed`, `z-[99999]`), calcul des limites du viewport et détection de débordement pour éliminer tout masquage ou coupure derrière d'autres cartes ou conteneurs.

### 🛡️ Diagnostic Réseau & Résilience NOAA
- **Bannière d'état transparente** : Lorsqu'un serveur de données NOAA ERDDAP distant est ralenti, inaccessible ou soumis à un blocage CORS, Oceanor prévient l'utilisateur avec bienveillance et clarté.
- **Continuité de service multi-niveaux** :
  1. *Direct NOAA ERDDAP* (données satellites en temps réel).
  2. *Cache local navigateur* (rechargement instantané hors-ligne).
  3. *Modèle climatologique synthétisé* (calibré sur les séries historiques OISST v2.1) assurant une disponibilité permanente de l'interface et des graphiques.

### 📈 Graphique Bi-Axial Retina Haute Définition
- **Rendu Canvas HTML5 natif** calibré pour les écrans haute densité de pixels (`devicePixelRatio`).
- **Double axe Y indépendant** : Courbe SST en cyan (°C) à gauche et courbe d'Anomalie en fuchsia (°C) à droite.
- **Remplissage thermique dynamique** : Remplissage en rouge orangé au-dessus de 0°C (réchauffement / anomalie positive) et bleu glacier en dessous (refroidissement).
- **Crosshair interactif** avec affichage fluide au survol de la date, température exacte et écart à la normale.
- **Export instantané** des données affichées aux formats **CSV** (tableur) et **PNG** (haute résolution pour rapports).

### 📱 Application Web Progressive (PWA)
- **Installable** sur mobile (iOS / Android) et ordinateur (Windows / macOS / Linux) comme une application native.
- **Fonctionnement hors-ligne** grâce au Service Worker unifié (`/sw.js`) mettant en cache l'ensemble de l'application et les dernières données consultées.

---

## 🗺️ Zones Océaniques Suivies

| Zone | Région | Coordonnées | Intérêt Climatique |
| :--- | :--- | :--- | :--- |
| **Niño 3.4** | Pacifique Équatorial | $5^\circ\text{N}-5^\circ\text{S}, 170^\circ\text{W}-120^\circ\text{W}$ | Indice de référence mondial pour le suivi d'El Niño / La Niña |
| **Atlantique Nord** | Bassin Nord | $20^\circ\text{N}-60^\circ\text{N}, 80^\circ\text{W}-0^\circ\text{E}$ | Moteur du Gulf Stream, de la météo européenne et des ouragans |
| **Méditerranée** | Bassin fermé | $30^\circ\text{N}-46^\circ\text{N}, 6^\circ\text{W}-36^\circ\text{E}$ | Hotspot climatique vulnérable aux canicules marines extrêmes |
| **Océan Global** | 60°S à 60°N | $60^\circ\text{S}-60^\circ\text{N}, 0^\circ\text{E}-360^\circ\text{E}$ | Indicateur global du bilan thermique des océans de la Terre |
| **Mer du Nord** | Europe du Nord | $51^\circ\text{N}-62^\circ\text{N}, 4^\circ\text{W}-10^\circ\text{E}$ | Écosystèmes côtiers et pêcheries d'Europe du Nord-Ouest |

---

## 🏗️ Architecture Technique

```
Oceanor/
├── functions/api/            # Fonctions serverless Cloudflare Pages (Proxy NOAA & Cache Edge)
│   └── data.ts               # Proxy ERDDAP sécurisé avec cache mondial CDN
├── public/                   # Actifs statiques publics
│   ├── manifest.json         # Manifeste PWA pour installation mobile/desktop
│   └── sw.js                 # Service Worker (stratégie Cache-First shell + Network-First data)
├── src/
│   ├── components/           # Composants UI React
│   │   ├── AboutModal.tsx                # Modale d'informations et méthodologie
│   │   ├── ClimateEncyclopediaModal.tsx  # Encyclopédie & Glossaire interactif
│   │   ├── ConnectivityNotice.tsx        # Diagnostic réseau et explications vulgarisées
│   │   ├── Controls.tsx                  # Sélecteur de zones, périodes et rafraîchissement
│   │   ├── Header.tsx                    # Barre de navigation, thème clair/sombre, statut PWA
│   │   ├── InfoTooltip.tsx               # Infobulles intelligentes via React Portal
│   │   ├── MetricsCards.tsx              # Cartes KPIs (SST, Anomalie, ENSO, Extrêmes)
│   │   └── OceanChart.tsx                # Moteur graphique Canvas bi-axial Retina
│   ├── data/
│   │   └── climateGlossary.ts            # Base de connaissances encyclopédique structurée
│   ├── services/
│   │   ├── datasetFallback.ts            # Générateur climatologique de secours haute précision
│   │   ├── noaaService.ts                # Client de requêtage ERDDAP avec stride adaptatif
│   │   └── zones.ts                      # Définitions géographiques et périodes temporelles
│   ├── types/
│   │   └── index.ts                      # Schémas et interfaces TypeScript
│   ├── App.tsx               # Composant racine, orchestration d'état & thème
│   ├── index.css             # Tailwind CSS v4 & directives graphiques
│   └── main.tsx              # Point d'entrée de l'application
├── CLOUDFLARE_DEPLOYMENT.md  # Guide pas-à-pas pour déploiement Cloudflare
├── CONTEXT.md                # Contexte scientifique, métier et architecture
├── CHANGELOG.md              # Historique des versions et évolutions
├── package.json
└── vite.config.ts
```

---

## 🚀 Installation & Développement Local

### Prérequis
- **Node.js** version 20 ou supérieure
- Gestionnaire de paquets **npm**

### Lancement

```bash
# 1. Cloner le dépôt et entrer dans le dossier
git clone https://github.com/votre-compte/Oceanor.git
cd Oceanor

# 2. Installer les dépendances
npm install

# 3. Lancer le serveur de développement Vite
npm run dev

# 4. Vérifier la conformité TypeScript
npm run lint

# 5. Compiler pour la production
npm run build
```

L'application s'ouvre sur `http://localhost:3000`.

---

## 🌐 Déploiement

### Déploiement sur Cloudflare Pages (Recommandé)
1. Rendez-vous sur le [Tableau de bord Cloudflare](https://dash.cloudflare.com/) > **Workers & Pages** > **Create application** > **Pages**.
2. Connectez votre dépôt Git.
3. Paramètres de compilation :
   - **Framework preset** : `Vite`
   - **Build command** : `npm run build`
   - **Build output directory** : `dist`
4. Déployez ! Les fonctions serverless dans `functions/api/` sont déployées automatiquement sur les nœuds Edge mondiaux de Cloudflare.

Pour plus de précisions, consultez le guide dédié [CLOUDFLARE_DEPLOYMENT.md](./CLOUDFLARE_DEPLOYMENT.md).

---

## 🔬 Sources Scientifiques & Données

- **Organisme** : National Oceanic and Atmospheric Administration (NOAA) / National Centers for Environmental Information (NCEI)
- **Programme** : CoastWatch West Coast Node
- **Serveur de données** : ERDDAP (`https://coastwatch.pfeg.noaa.gov/erddap`)
- **Dataset** : `ncdcOisst21Agg` (NOAA Daily Optimum Interpolation SST, Version 2.1)
- **Climatologie de référence** : Période trentenaire 1991–2020 (recommandation OMM)
- **Résolution spatiale** : Grille mondiale de $0.25^\circ \times 0.25^\circ$
- **Fréquence** : Journalière avec analyse multi-satellites (AVHRR, VIIRS) et bouées in situ (Argo, bouées dérivantes)

---

## 📄 Licence

Ce projet est distribué sous licence open-source **MIT**. Les données océaniques sous-jacentes proviennent du domaine public du gouvernement fédéral des États-Unis (NOAA).

