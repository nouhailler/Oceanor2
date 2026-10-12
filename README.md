<p align="center">
  <img src="./public/oceanor-logo.svg" width="130" height="130" alt="Oceanor Logo" />
</p>

<h1 align="center">🌊 Oceanor — Tableau de Bord Océanique & Climatologique NOAA OISST v2.1</h1>

<p align="center">
  <strong>Surveillance planétaire des températures de surface de la mer (SST), anomalies thermiques et vulgarisation climatique haute précision</strong>
</p>

<p align="center">
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-19.0-61dafb?logo=react&logoColor=black" alt="React 19" /></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-5.x-3178c6?logo=typescript&logoColor=white" alt="TypeScript" /></a>
  <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/TailwindCSS-v4-06b6d4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" /></a>
  <a href="https://pages.cloudflare.com/"><img src="https://img.shields.io/badge/Cloudflare_Pages-Ready-f38020?logo=cloudflare&logoColor=white" alt="Cloudflare Pages" /></a>
  <a href="#pwa"><img src="https://img.shields.io/badge/PWA-Installable_%26_Offline_First-10b981?logo=pwa&logoColor=white" alt="PWA" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/Licence-MIT-blue.svg" alt="Licence MIT" /></a>
</p>

---

## 📸 Aperçu de l'Application

<p align="center">
  <img src="./public/screenshot-dashboard.svg" width="100%" alt="Capture d'écran du Tableau de Bord Oceanor" style="border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.5);" />
</p>

---

## 🎯 À Propos d'Oceanor

**Oceanor** est une application web progressive (PWA) interactive et pédagogique conçue pour explorer, visualiser et comprendre l'évolution des températures de surface de la mer (**Sea Surface Temperature — SST**) ainsi que les anomalies thermiques marines à l'échelle planétaire, basées sur le jeu de données officiel **NOAA OISST v2.1** (Optimum Interpolation SST) et la normale climatologique trentenaire **1991–2020** de l'Organisation Météorologique Mondiale (OMM).

L'application transforme des séries de données scientifiques complexes en un **outil pédagogique qui explique les résultats**, en distinguant clairement les fluctuations météorologiques de court terme des tendances climatiques de fond.

---

## 🌟 Nouvelles Fonctionnalités & Innovations (v2.6.0)

### 🍔 Menu Hamburger Catégorisé
- **Regroupement ergonomique** de l'ensemble des fonctionnalités de l'application réparties en 6 catégories claires :
  1. 🧭 **Parcours & Sections** : *01 Intro*, *02 Ce que l'on observe*, *03 Comprendre le climat*, *04 Explorer les données*.
  2. 🌍 **Bassins Océaniques** : *Niño 3.4*, *Océan Global (60°S–60°N)*, *Atlantique Nord*, *Mer Méditerranée*, *Pacifique Nord*, *Océan Austral*.
  3. ⏱️ **Échelles Temporelles** : *30 jours*, *1 an*, *5 ans*, *20 ans*, *Climatologie 1981–présent*.
  4. 📊 **Outils d'Analyse** : Accès direct au panneau d'interprétation, téléchargement CSV, export PNG et actualisation des flux NOAA.
  5. 📚 **Savoirs & Pédagogie** : *Encyclopédie & Glossaire*, *Méthodologie NOAA OISST*, *Visite Guidée Interactive*.
  6. ⚙️ **Système & Application** : *Paramètres Système*, *Mentions Légales*, *Bascule Thème*, *Installation PWA*.

### ⚙️ Menu des Paramètres Système & Gestion des Versions
- Panneau dédié accessible depuis le header et le menu hamburger :
  - **Date de sortie officielle** du build (`9 Octobre 2026`).
  - **Date et heure de la dernière vérification** (horodatage temps réel et persistance locale).
  - 🔄 **Bouton « Vérifier les mises à jour »** : interroge le Service Worker et le fichier de release avec retour visuel immédiat.
  - ⚡ **Bouton « Forcer la mise à jour »** : purge instantanément les caches applicatifs, nettoie les données et recharge la dernière version serveur sans délai.
  - 🧹 **Purger le cache des données** : réinitialise le stockage local des télémesures sans affecter les préférences de l'utilisateur.
  - 📶 **Diagnostics en direct** : connectivité réseau, statut du Service Worker et mémoire locale.

### 🔄 Mises à Jour Automatiques en Arrière-Plan
- Système intelligent de veille de nouvelles versions (`useAppUpdater`) :
  - **Vérification périodique toutes les 15 minutes** en arrière-plan sans interrompre la lecture de l'utilisateur.
  - Vérification automatique à la reprise de focus de l'onglet (`visibilitychange`) et lors de la reconnexion à Internet.
  - Détection automatique des nouveaux Service Workers prêts à être déployés.
  - **Toast de notification discret** informant l'utilisateur d'une nouvelle version avec bouton « Mettre à jour maintenant ».
  - Interrupteur marche/arrêt dans les Paramètres système pour activer ou désactiver les vérifications automatiques.

### ☀️ Thème Clair & Sombre Haute Fidélité
- **Thème Sombre Abyssal** : Optimisé pour l'observation nocturne et la réduction de la fatigue visuelle (fonds `#070b14`, contrastes cyan néon et fuchsia).
- **Thème Clair Océanique** : Palette lumineuse soignée (fonds `slate-50` / `white`, bordures douces, contrastes certifiés WCAG).
- **Tracé Canvas Adaptatif** : Le moteur de dessin bi-axial adapte en temps réel les grilles, labels d'axes, courbes et dégradés de remplissage thermique selon le thème actif.

### ⚖️ Onboarding Légal & Clause de Non-Responsabilité
- **Information obligatoire au premier lancement** (`LegalOnboardingModal.tsx`) :
  - **Clause formelle de non-responsabilité (Disclaimer)** : L'auteur et l'éditeur d'Oceanor déclinent expressément toute responsabilité quant à l'exactitude des données et leur utilisation opérationnelle, décisionnelle ou professionnelle.
  - Données à but purement **informatif, éducatif et de recherche**.
  - Traçabilité et droits de propriété des jeux de données publics NOAA CoastWatch / ERDDAP.
  - Confidentialité totale : aucune collecte de données personnelles, cookies publicitaires ou trackers tiers.
  - Case d'engagement obligatoire et accès direct à la visite guidée.

### 🧭 Onboarding Contextuel & Infobulles Pédagogiques
- **Visite guidée interactive pas-à-pas** (`ContextualTour.tsx`) guidant l'utilisateur à travers les 5 zones stratégiques :
  1. Le Menu Hamburger & Paramètres Système
  2. Les Métriques Clés en un coup d'œil
  3. La Console de Région et Période
  4. Le Panneau d'interprétation « Que signifie cette observation ? »
  5. Le Graphique Canvas bi-axial et les exports
- **Infobulles enrichies** réparties sur chaque carte et option pour démystifier le jargon océanographique pour les utilisateurs novices.

### 📲 Bouton & Guide d'Installation de l'Application (PWA)
- Bouton d'installation toujours disponible dans le Header et le Menu Hamburger.
- Modal d'accompagnement guidé (`InstallAppModal.tsx`) :
  - Installation directe en 1 clic si le navigateur supporte `beforeinstallprompt` (Chrome Desktop, Android).
  - Guide pas-à-pas illustré pour **iPhone / iPad (iOS Safari)** : *Partager > Sur l'écran d'accueil > Ajouter*.
  - Guide pour ordinateur de bureau (Chrome, Edge, Brave).
  - Détection automatique du mode autonome (*Standalone*).

### 🛰️ Échantillonnage Spatial Haute Fidélité & Correction de Latitude
- **Résolution Native 0.25°** : Prise en compte de la grille native quart de degré de NOAA OISST v2.1.
- **Indices de Grille Adaptatifs** : Le pas d'échantillonnage s'applique aux indices de cellule (stride 2 = 0.5°, stride 4 = 1.0°, stride 8 = 2.0°) selon la dimension de la zone pour garantir une densité de mesure optimale.
- **Pondération par le Cosinus de la Latitude** : Calcul de la moyenne surfacique réelle pondérée par $\cos(\text{latitude})$, évitant la sur-représentation des hautes latitudes par rapport aux zones équatoriales.

---

## 🔬 Panneau d'Interprétation : « Que signifie cette observation ? »

Situé juste au-dessus du graphique interactif, ce module apporte la réponse aux questions fondamentales de vulgarisation :
1. **Évaluation de l'écart thermique** : Calcul en direct de l'anomalie (°C) par rapport à la moyenne trentenaire 1991–2020.
2. **Lien avec le climat global** : Rôle régulateur de la zone, phénomène El Niño–La Niña dans le Pacifique, canicules marines.
3. **Échelle temporelle & Tendance** : Régression linéaire sur la série, calcul de la pente par décennie (°C/décennie), indice de détermination $R^2$, et distinction entre variations météorologiques courtes et dérives de long terme.
4. **Traçabilité de la source** : Badge de certification (*Télémesure NOAA OISST v2.1*, *Cache local navigateur* ou *Modèle de secours statistique*).

---

## 🗺️ Zones Océaniques Suivies

| Zone | Région | Coordonnées | Intérêt Climatique |
| :--- | :--- | :--- | :--- |
| **Niño 3.4** | Pacifique Équatorial | $5^\circ\text{S}-5^\circ\text{N}, 170^\circ\text{W}-120^\circ\text{W}$ | Indice mondial officiel pour le suivi d'El Niño / La Niña (ONI) |
| **Océan Global** | 60°S à 60°N | $60^\circ\text{S}-60^\circ\text{N}, 0^\circ\text{E}-360^\circ\text{E}$ | Thermomètre planétaire du réchauffement et bilan thermique global |
| **Atlantique Nord** | Bassin Nord | $0^\circ\text{N}-60^\circ\text{N}, 80^\circ\text{W}-0^\circ\text{E}$ | Moteur de l'AMOC, canicules marines et genèse cyclonique |
| **Pacifique Tropical** | Bassin tropical étendu | $20^\circ\text{S}-20^\circ\text{N}, 180^\circ\text{E}-80^\circ\text{W}$ | Grand réservoir thermique Indo-Pacifique et circulation de Walker |
| **Pacifique Nord** | Bassin boréal | $0^\circ\text{N}-60^\circ\text{N}, 180^\circ\text{E}-100^\circ\text{W}$ | Oscillation Décennale du Pacifique (PDO) et canicules "The Blob" |
| **Mer Méditerranée** | Bassin semi-fermé | $30^\circ\text{N}-46^\circ\text{N}, 0^\circ\text{E}-360^\circ\text{E}$ ($0^\circ-36^\circ\text{E}$) | Sentinelle climatique se réchauffant 20% plus vite que la moyenne |
| **Mer du Nord** | Bassin bordier tempéré | $51^\circ\text{N}-62^\circ\text{N}, 0^\circ\text{E}-10^\circ\text{E}$ | Écosystèmes halieutiques froids, vagues de chaleur boréales |
| **Océan Austral** | Hautes latitudes antarctiques | $70^\circ\text{S}-50^\circ\text{S}, 0^\circ\text{E}-360^\circ\text{E}$ | Principal puits mondial d'absorption de CO2 et de chaleur |

---

## 🏗️ Structure du Projet

```
Oceanor/
├── public/
│   ├── oceanor-logo.svg              # Logo officiel vectoriel de l'application
│   ├── screenshot-dashboard.svg      # Capture d'écran vectorielle haute définition
│   ├── favicon.svg                   # Icône de navigateur haute résolution
│   ├── manifest.json                 # Manifeste PWA pour installation
│   ├── version.json                  # Fichier de version et release notes pour MAJ auto
│   └── sw.js                         # Service Worker PWA (Offline First)
├── functions/api/
│   └── data.ts                       # Proxy Cloudflare Edge pour NOAA ERDDAP
├── src/
│   ├── components/
│   │   ├── HamburgerMenu.tsx         # 🍔 Menu hamburger catégorisé
│   │   ├── SystemSettingsModal.tsx   # ⚙️ Paramètres système, vérification & forcer MAJ
│   │   ├── LegalOnboardingModal.tsx  # ⚖️ Onboarding légal & non-responsabilité
│   │   ├── ContextualTour.tsx        # 🧭 Visite guidée contextuelle interactive
│   │   ├── InstallAppModal.tsx       # 📲 Modal d'installation PWA tous appareils
│   │   ├── UpdateNotificationToast.tsx # 🔄 Toast de mise à jour automatique
│   │   ├── ClimateInterpretationPanel.tsx # 💡 Panneau « Que signifie cette observation ? »
│   │   ├── IntroductionSection.tsx   # 01 — Introduction
│   │   ├── ObservationSection.tsx    # 02 — Ce que l'on observe
│   │   ├── ClimateUnderstandingSection.tsx # 03 — Comprendre le climat
│   │   ├── DataExplorerSection.tsx   # 04 — Explorer les données
│   │   ├── OceanChart.tsx            # Graphique Canvas bi-axial Retina
│   │   ├── Controls.tsx              # Sélecteurs de zones & échelles temporelles
│   │   ├── MetricsCards.tsx          # Cartes d'indicateurs
│   │   ├── ClimateEncyclopediaModal.tsx # Encyclopédie et glossaire climatique
│   │   ├── AboutModal.tsx            # Documentation méthodologique
│   │   ├── Header.tsx                # Barre supérieure avec menu & boutons rapides
│   │   └── InfoTooltip.tsx           # Infobulles intelligentes React Portal
│   ├── hooks/
│   │   ├── useAppUpdater.ts          # 🔄 Gestion des mises à jour & arrière-plan
│   │   └── useOceanData.ts           # Requêtage des séries temporelles NOAA
│   ├── data/
│   │   └── climateGlossary.ts        # Base de données encyclopédique
│   ├── types/
│   │   └── index.ts                  # Définitions TypeScript strictes
│   ├── App.tsx                       # Orchestration racine de l'application
│   └── main.tsx                      # Point d'entrée React
├── CONTEXT.md                        # Documentation de contexte scientifique et métier
├── CHANGELOG.md                      # Journal des versions (v2.6.0)
├── package.json
└── vite.config.ts
```

---

## 🚀 Démarrage Rapide

```bash
# 1. Cloner le projet
git clone https://github.com/nouhailler/Oceanor.git
cd Oceanor

# 2. Installer les dépendances
npm install

# 3. Lancer en local
npm run dev

# 4. Vérifier les types TypeScript
npm run lint

# 5. Compiler la version de production
npm run build
```

---

## ⚖️ Mentions Légales & Non-Responsabilité

L'auteur et le développeur de l'application Oceanor **déclinent toute responsabilité** quant à l'exactitude, la fraîcheur, l'exhaustivité des données affichées ou les éventuelles interruptions des serveurs distants. Les données, calculs d'anomalies, régressions et interprétations sont diffusés à titre **strictement informatif, éducatif et de vulgarisation scientifique**. Aucune décision opérationnelle, professionnelle ou de sécurité maritime ne doit être fondée sur ces relevés.

---

## 📄 Licence

Projet distribué sous licence open-source **MIT**. Données sous-jacentes : domaine public NOAA / NCEI.
