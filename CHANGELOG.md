# 📋 Journal des Modifications (CHANGELOG)

Toutes les modifications notables apportées au projet **Oceanor** sont documentées dans ce fichier.
Le format est basé sur [Keep a Changelog](https://keepachangelog.com/fr/1.0.0/) et ce projet adhère à la spécification [Semantic Versioning](https://semver.org/lang/fr/).

---

## [2.4.0] — 2026-10-09

### 🧭 Modifié & Amélioré
- **Refonte intégrale de la Page d'Accueil selon un parcours narratif en 4 étapes** :
  - **`01 — INTRODUCTION` : Que nous apprend l'océan sur le climat ?**
    - Section d'introduction accessible expliquant l'importance de l'océan comme régulateur thermique planétaire (+90 % de l'excédent de chaleur absorbé).
    - Repères clés sur la norme trentenaire 1991–2020 et la couverture spatiale satellitaire 0.25°.
    - Liens d'accès rapide pour plonger directement dans les données ou consulter l'encyclopédie.
  - **`02 — CE QUE L'ON OBSERVE` : L'état de l'océan en un coup d'œil**
    - 4 blocs d'observation répondant directement aux questions vulgarisées formulées pour les utilisateurs non-spécialistes :
      1. *Température de surface* : Combien de degrés mesure-t-on dans l'eau ? (valeur en °C, dernier relevé).
      2. *Écart à la normale* : L'eau est-elle plus chaude ou plus froide que d'habitude ? (anomalie relative vs climatologie OMM 1991–2020 avec diagnostic verbal explicite).
      3. *Évolution dans le temps* : Observe-t-on une variation durable ou une fluctuation ? (tendance à 30 jours, amplitude min/max).
      4. *Région observée* : Que se passe-t-il dans cette partie du monde ? (statut ENSO, coordonnées et enjeu climatique régional).
  - **`03 — COMPRENDRE LE LIEN CLIMATIQUE` : Pourquoi est-ce important ?**
    - 3 modules didactiques approfondis :
      1. *L'océan stocke la chaleur* : Capacité thermique de l'eau, rôle d'amortisseur planétaire et lente restitution par les courants profonds.
      2. *L'océan influence les phénomènes climatiques* : Couplage océan-atmosphère, téléconnexions mondiales (El Niño–La Niña, alizés, moussons).
      3. *Le réchauffement transforme les milieux marins* : Canicules marines, stress thermique et blanchissement corallien, hypoxie et migrations écologiques.
    - Bannière de liaison directe vers l'Encyclopédie climatique.
  - **`04 — EXPLORER LES DONNÉES` : Plongez dans les observations**
    - Regroupement des sélecteurs de zones et de périodes temporelles (`Controls.tsx`), du graphique Canvas bi-axial haute précision (`OceanChart.tsx`) et des 4 fiches méthodologiques techniques (Capteurs OISST v2.1, Norme OMM 1991–2020, Surveillance ENSO, Architecture Cloudflare).
- **Navigation et Expérience Utilisateur** :
  - Ajout d'une barre de navigation rapide sticky permettant de basculer instantanément entre les sections `01`, `02`, `03` et `04`.
  - Bouton flottant de retour rapide en haut de page.
  - Maintien intégral de la compatibilité Thème Clair / Thème Sombre et support PWA hors-ligne.

---

## [2.3.0] — 2026-10-09

### ☀️ Ajouté
- **Système de Thème Clair & Sombre complet** :
  - Bouton interactif de bascule Clair / Sombre avec icônes Soleil / Lune intégré dans la barre de navigation supérieure (`Header.tsx`).
  - Mémorisation automatique du choix de thème dans le `localStorage` (`oceanor-theme`).
  - Détection automatique des préférences d'affichage du système d'exploitation (`prefers-color-scheme`).
  - Configuration de la directive Tailwind CSS v4 `@custom-variant dark (&:where(.dark, .dark *));` dans `src/index.css`.
  - Adaptation dynamique de la balise `<html class="dark">` / `<html class="light">`.
- **Moteur Graphique Canvas HTML5 adaptatif** (`OceanChart.tsx`) :
  - Tracé en temps réel des quadrillages et des axes selon le thème (tons ardoise clair en mode jour, bleu nuit profond en mode sombre).
  - Étiquettes, graduations temporelles et unités (°C) recalibrées pour une lisibilité parfaite dans les deux modes.
  - Curseur crosshair et panneau flottant d'inspection au survol ajustés au thème actif.
- **Thématisation complète de l'ensemble des composants** :
  - Cartes d'indicateurs KPIs (`MetricsCards.tsx`).
  - Barre de filtres et boutons de sélection de zones/périodes (`Controls.tsx`).
  - Fiches de l'Encyclopédie climatique et modale méthodologique (`ClimateEncyclopediaModal.tsx`, `AboutModal.tsx`).
  - Bannière de connectivité et diagnostic réseau (`ConnectivityNotice.tsx`).
  - Infobulles intelligentes (`InfoTooltip.tsx`).

---

## [2.2.0] — 2026-10-08

### 📖 Ajouté
- **Encyclopédie Climatique & Glossaire Interactif** (`src/components/ClimateEncyclopediaModal.tsx`) :
  - Intégration d'un dictionnaire scientifique complet (`src/data/climateGlossary.ts`) couvrant les concepts fondamentaux de l'océanographie et de la climatologie (SST, Anomalie thermique marine, Baseline trentenaire 1991–2020, Oscillations ENSO / El Niño / La Niña, Résolution 0.25°, Canicules marines, etc.).
  - Fiches didactiques structurées avec résumé en 1 phrase accessible aux débutants, explication approfondie, encadré scientifique (formules mathématiques, unités, marges d'erreur), impact écologique concret et rappels d'événements historiques majeurs.
  - Filtre par thématiques (*Tous les termes*, *Océanographie physique*, *El Niño & Oscillations*, *Régions & Bassins*, *Satellites & Données*, *Réchauffement global*).
  - Moteur de recherche textuelle instantané avec surlignage des résultats et compteurs dynamiques.
  - Bouton d'accès direct dans la barre de navigation (*« 📖 Glossaire & Climat »*).

---

## [2.1.0] — 2026-10-08

### 💡 Ajouté
- **Système d'Infobulles Pédagogiques Avancées** (`src/components/InfoTooltip.tsx`) :
  - Couverture exhaustive de toutes les zones de l'application : cartes de métriques, sélecteur de zones géographiques, boutons de période temporelle, axes du graphique et indicateurs de connectivité.
  - Explications vulgarisées détaillées pour permettre aux utilisateurs non scientifiques de comprendre immédiatement le sens de chaque donnée.
  - **Résolution du problème d'affichage et de coupure** :
    - Architecture basée sur **React Portal** (`createPortal`) avec rendu direct sur `document.body`.
    - Indice d'élévation maximal (`z-[99999]`) prévenant tout passage derrière d'autres cartes ou conteneurs avec `overflow: hidden`.
    - Calcul géométrique dynamique du positionnement avec `getBoundingClientRect()`, détection des bordures du viewport et auto-recentrage automatique.
- **Bannière de Diagnostic Réseau & Résilience Pédagogique** (`src/components/ConnectivityNotice.tsx`) :
  - Message explicatif bienveillant en langage clair lors d'un ralentissement ou d'une indisponibilité temporaire des serveurs distants NOAA ERDDAP.
  - Accordéon dépliable *« Pourquoi ce message ? »* détaillant les raisons techniques (maintenance fédérale NOAA, latence intercontinentale, blocages CORS).
  - Bascule transparente sur le cache local ou le modèle synthétique de secours OISST v2.1 avec badge d'information.

---

## [2.0.0] — 2026-10-07

### 🚀 Modifié & Amélioré
- **Correction critique du système de coordonnées NOAA ERDDAP** :
  - Conversion des longitudes Ouest en degrés Est ($0.125^\circ \text{ à } 359.875^\circ$) selon la norme matricielle du dataset OISST v2.1.
  - Élimination des erreurs HTTP 404 systématiques sur les requêtes ERDDAP.
- **Migration d'architecture vers Cloudflare Pages** :
  - Remplacement de l'ancien hébergement GitHub Pages (`base: '/Oceanor/'`) par une architecture racine (`/`).
  - Ajout des fonctions serverless Cloudflare Edge (`functions/api/data.ts`) agissant en proxy d'agrégation et de mise en cache mondiale (Edge CDN).
- **Échantillonnage Adaptatif (Stride)** :
  - Calcul dynamique du pas de sous-échantillonnage temporel et spatial selon la durée demandée (30 jours, 1 an, 5 ans, 10 ans).
  - Réduction du volume de téléchargement de données par un facteur 100 et chargement en moins de 2 secondes.
- **Moteur Graphique Canvas Retina Haute Définition** :
  - Rendu bi-axial avec courbe SST en cyan (°C) et courbe d'anomalie en rose (°C).
  - Ligne de zéro pointillée et dégradé thermique automatique (rouge > 0°C, bleu < 0°C).
  - Outil crosshair interactif au survol et export instantané en **CSV** et **PNG**.
- **Support PWA Hors-ligne complet** :
  - Service Worker unifié `/sw.js` assurant le fonctionnement de l'application sans connexion Internet.
  - Réhydratation automatique des données consultées depuis le cache local.

---

## [1.0.0] — 2026-09-15

### 📦 Initial
- Prototype initial de visualisation des températures océaniques NOAA.
- Affichage de séries temporelles brutes pour les bassins océaniques majeurs.
