# 🧠 CONTEXT — Document de Référence Scientifique & Architecture d'Oceanor

Ce document fournit le contexte scientifique, technique et fonctionnel complet du projet **Oceanor**, à destination des développeurs, scientifiques et contributeurs.

---

## 1. Contexte du Projet & Problématique

### 1.1 Constat Initial
L'océan absorbe plus de **90 % de l'excédent thermique** accumulé dans le système terrestre en raison des émissions de gaz à effet de serre d'origine anthropique. Ses variations thermiques de surface conditionnent :
- La formation, l'intensité et la trajectoire des cyclones tropicaux et tempêtes.
- Les équilibres biologiques marins (blanchissement corallien, canicules marines, migration des espèces piscicoles).
- Les grands cycles météorologiques continentaux (sécheresses, moussons, inondations).

Cependant, les plateformes officielles de données océanographiques (comme les serveurs ERDDAP de la NOAA ou de Copernicus) sont généralement conçues pour des chercheurs : interfaces austères, formats NetCDF complexes, requêtes lourdes et manque d'explications pédagogiques pour les non-spécialistes.

### 1.2 Mission d'Oceanor
Oceanor vise à réconcilier **haute rigueur scientifique** et **accessibilité grand public** grâce à :
1. Une interface réactive, élégante et fluide proposant un **thème clair** et un **thème sombre**.
2. Des séries temporelles précises issues du jeu de données satellite **NOAA OISST v2.1**.
3. Une **vulgarisation intégrée** à travers des infobulles intelligentes et une **Encyclopédie climatique interactive** complète.
4. Une **résilience réseau absolue** : affichage transparent de l'état de connexion et bascule automatique sur données climatiques en cas d'indisponibilité des serveurs distants.

### 1.3 Architecture Narrative et Parcours Utilisateur
Afin de placer le sens des données avant la technicité, la page d'accueil suit un parcours d'apprentissage séquentiel en 4 étapes clés :
1. **01 — INTRODUCTION : Que nous apprend l'océan sur le climat ?**
   - Mise en situation de l'océan comme régulateur du climat mondial.
   - Présentation de la démarche comparative (température actuelle vs normale trentenaire OMM 1991–2020).
2. **02 — CE QUE L'ON OBSERVE : L'état de l'océan en un coup d'œil**
   - 4 cartes d'observation directe répondant aux 4 questions fondamentales :
     - *Température de surface* : Combien de degrés mesure-t-on dans l'eau ?
     - *Écart à la normale* : L'eau est-elle plus chaude ou plus froide que d'habitude ?
     - *Évolution dans le temps* : Observe-t-on une variation durable ou une fluctuation ?
     - *Région observée* : Que se passe-t-il dans cette partie du monde ?
3. **03 — COMPRENDRE LE LIEN CLIMATIQUE : Pourquoi est-ce important ?**
   - Analyse des 3 leviers fondamentaux :
     - *L'océan stocke la chaleur* (absorbe > 90 % de l'excès d'énergie, redistribution lente).
     - *L'océan influence les phénomènes climatiques* (variations du Pacifique tropical, cycles El Niño–La Niña, téléconnexions).
     - *Le réchauffement transforme les milieux marins* (canicules marines, stress corallien, migrations écologiques).
4. **04 — EXPLORER LES DONNÉES : Plongez dans les observations**
   - Console interactive avec sélecteurs de région et de période, graphique Canvas Retina haute précision et fiches méthodologiques.

---

## 2. Fondements Scientifiques & Océanographiques

### 2.1 La Température de Surface de la Mer (SST)
- **Définition** : La SST (*Sea Surface Temperature*) correspond à la température mesurée dans la tranche d'eau la plus superficielle de l'océan.
- **Acquisition** : Elle est mesurée par radiométrie infrarouge et micro-ondes satellitaire (AVHRR, VIIRS), calibrée par des mesures in situ issues de navires marchands, de bouées dérivantes et du réseau international de profileurs autonomes **Argo**.
- **Jeu de données NOAA OISST v2.1** (*Optimum Interpolation SST*) : C'est le standard de référence mondial compilé par le NCEI (*National Centers for Environmental Information*). Il produit une carte mondiale interpolée quotidienne à la résolution spatiale de **0.25° de latitude par 0.25° de longitude** (environ 28 km à l'équateur).

### 2.2 L'Anomalie Thermique Marine
L'observation de la température brute ne suffit pas à détecter un dérèglement : l'océan se réchauffe naturellement en été et se refroidit en hiver.
Pour éliminer ce signal saisonnier périodique, les océanographes calculent l'**anomalie** :
$$\text{Anomalie}(t) = \text{SST}_{\text{observée}}(t) - \text{SST}_{\text{climatologie}}(\text{jour de l'année})$$
- Une anomalie de **+1.5 °C** signifie que l'eau est 1.5 °C plus chaude que la moyenne historique calculée sur 30 ans pour ce jour précis du calendrier.
- Une anomalie positive prolongée (> 5 jours consécutifs au-dessus du 90e percentile) caractérise une **canicule marine** (*Marine Heatwave*).

### 2.3 La Normale Climatologique Trentenaire (1991–2020)
L'Organisation Météorologique Mondiale (OMM) préconise d'établir les références de "temps normal" sur des blocs calendaires fixes de 30 années consécutives afin de moyenner les fluctuations décennales aléatoires. La baseline **1991–2020** est le standard actuel utilisé dans OISST v2.1.

### 2.4 Bassins et Régions d'Étude

#### A. Région Niño 3.4 (Pacifique Équatorial : $5^\circ\text{N}-5^\circ\text{S}, 170^\circ\text{W}-120^\circ\text{W}$)
- **Phénomène ENSO** (*El Niño Southern Oscillation*) : Couplage océan-atmosphère majeur de la planète.
- **Diagnostic** :
  - **El Niño** : Anomalie $> +0.5^\circ\text{C}$ sur plusieurs mois (eaux anormalement chaudes, affaiblissement des alizés, précipitations intenses sur l'Amérique du Sud, sécheresses en Océanie).
  - **La Niña** : Anomalie $< -0.5^\circ\text{C}$ (eaux froides par résurgence côtière intense, alizés puissants, saisons des ouragans atlantiques amplifiées).
  - **Neutre** : Entre $-0.5^\circ\text{C}$ et $+0.5^\circ\text{C}$.

#### B. Atlantique Nord ($20^\circ\text{N}-60^\circ\text{N}, 80^\circ\text{W}-0^\circ\text{E}$)
Bassin déterminant pour la circulation méridienne de retournement atlantique (**AMOC**), la formation des tempêtes hivernales frappant l'Europe et le carburant thermique des cyclones tropicaux caribéens.

#### C. Mer Méditerranée ($30^\circ\text{N}-46^\circ\text{N}, 6^\circ\text{W}-36^\circ\text{E}$)
Mer semi-fermée considérée par le GIEC comme un « point chaud » (*hotspot*) du réchauffement climatique planétaire, sujette à des canicules sous-marines répétées destructrices pour la faune benthique et les posidonies.

#### D. Océan Global ($60^\circ\text{S}-60^\circ\text{N}$)
Agrégation planétaire couvrant la majeure partie des eaux libres du globe hors glaces de mer polaires permanentes.

#### E. Mer du Nord ($51^\circ\text{N}-62^\circ\text{N}, 4^\circ\text{W}-10^\circ\text{E}$)
Bassin peu profond tempéré à forte productivité biologique et économique, très sensible aux forçages thermiques atmosphériques continentaux.

---

## 3. Architecture Technique de l'Application

### 3.1 Stack Logique
- **Frontend Core** : React 19, TypeScript en mode strict, Vite.
- **Feuilles de style** : Tailwind CSS v4 avec intégration `@custom-variant dark (&:where(.dark, .dark *));`.
- **Moteur Graphique** : HTML5 Canvas 2D natif, calibré en résolution Retina (`window.devicePixelRatio`).
- **Gestionnaire d'état** : React Hooks modulaires (`useState`, `useEffect`, `useCallback`, `useRef`, `useMemo`).
- **PWA & Offline** : Service Worker `/sw.js` (Scope `/`), Manifeste `manifest.json`.
- **Serverless Edge** : Cloudflare Pages Functions (`functions/api/data.ts`) avec cache CDN mondial.

---

## 4. Choix de Conception & Expérience Utilisateur (UX)

### 4.1 Système de Thème Clair & Sombre
- **Objectif** : Assurer une lisibilité irréprochable dans tous les environnements d'affichage (salles de conférence éclairées, travail nocturne, écrans nomades en plein jour).
- **Implémentation** :
  - Détection automatique au premier chargement via `window.matchMedia('(prefers-color-scheme: dark)')`.
  - Mémorisation du choix utilisateur dans `localStorage.getItem('oceanor-theme')`.
  - Synchronisation instantanée sur la classe CSS `.dark` appliquée à `document.documentElement`.
  - Le composant `OceanChart` écoute la variable `theme` et redessine immédiatement le Canvas avec la palette de couleurs appropriée (fonds, axes, textes, quadrillages et bulles de survol).

### 4.2 Système d'Infobulles par Portails React (Anti-Truncation Engine)
- **Le Problème** : Les infobulles traditionnelles positionnées en `absolute` au sein de conteneurs flex, grid ou cartes stylisées avec `overflow: hidden` subissent des masquages, des troncatures ou des collisions de `z-index`.
- **La Solution Oceanor** (`src/components/InfoTooltip.tsx`) :
  - **Téléportation par React Portal** : L'infobulle est directement instanciée en enfant de `document.body`.
  - **Calcul dynamique de géométrie** : À chaque ouverture (clic ou survol), `getBoundingClientRect()` détermine les coordonnées absolues du bouton déclencheur.
  - **Détection des bords d'écran** : Le composant vérifie si l'infobulle dépasse à droite ou à gauche du viewport et inverse son ancrage de manière adaptative.
  - **Z-Index absolu** (`z-[99999]`) garantissant qu'aucun élément de l'interface ne peut recouvrir le texte explicatif.

### 4.3 Diagnostic Réseau & Continuité de Service
- **Le Problème** : Les serveurs publics ERDDAP de la NOAA peuvent subir des temps de latence élevés, des redémarrages de maintenance ou des restrictions CORS lorsqu'ils sont contactés directement depuis le navigateur.
- **La Stratégie Oceanor** (`src/components/ConnectivityNotice.tsx`, `noaaService.ts`) :
  - En cas d'anomalie réseau, l'application ne bloque jamais l'utilisateur avec une page blanche d'erreur.
  - Une bannière de diagnostic pédagogique informe l'utilisateur de manière rassurante et explicite.
  - L'application bascule automatiquement sur les données mises en cache localement ou sur le générateur climatologique calibré OISST v2.1 (`datasetFallback.ts`), avec affichage d'un badge de provenance clair (*« NOAA Direct »*, *« Cache Local »*, *« Climatologie »*).

### 4.4 Encyclopédie Climatique Intégrée
- Composant dédié `ClimateEncyclopediaModal.tsx` et base de données structurée `climateGlossary.ts`.
- Chaque entrée comprend :
  - Terme complet et abréviation usuelle.
  - Catégorisation thématique.
  - Résumé en 1 phrase accessible à un élève du primaire/collège.
  - Explication vulgarisée approfondie.
  - Précisions scientifiques (équations, unités, incertitudes de mesure).
  - Conséquences écologiques et météorologiques concrètes.
  - Exemples historiques marquants (ex: été 2023 en Atlantique Nord, canicule méditerranéenne 2022).

---

## 5. Spécificités de l'API NOAA ERDDAP

### 5.1 Système de Coordonnées OISST v2.1
Contrairement aux conventions cartographiques standards WGS84 qui expriment les longitudes entre $-180^\circ$ et $+180^\circ$, la grille matricielle OISST v2.1 ERDDAP utilise **strictement des degrés Est allant de $0.125^\circ$ à $359.875^\circ$**.
- Une coordonnée comme $120^\circ\text{W}$ doit être convertie en $240^\circ\text{E}$ :
  $$\text{longitude}_{\text{ERDDAP}} = \text{lon} < 0 \ ? \ (\text{lon} + 360) : \text{lon}$$
- L'omission de cette conversion entraînait historiquement des erreurs HTTP 404 immédiates renvoyées par le serveur de la NOAA.

### 5.2 Échantillonnage Adaptatif (Stride)
Télécharger l'intégralité des cellules de grille quotidiennes sur 5 ou 10 ans représente plusieurs gigaoctets de données matricielles. Oceanor utilise un paramètre de **stride spatial et temporel** dynamique :
- Sur 30 jours : pas quotidien, résolution spatiale fine.
- Sur 5 ans / 10 ans : pas temporel de 7 jours, stride spatial de 4 à 8 points de grille.
Cette optimisation divise le payload réseau par 100 et garantit des requêtes sous les 2 secondes.

---

## 6. Guide de Contribution & Maintenance

- **Ajout d'un terme au glossaire** : Éditer `src/data/climateGlossary.ts` en respectant l'interface `GlossaryTerm`.
- **Ajout d'une zone géographique** : Définir la zone dans `src/services/zones.ts` avec ses coordonnées limites `lat: [min, max]` et `lon: [min, max]` (en degrés Est).
- **Modification des palettes graphiques** : Ajuster la méthode de tracé Canvas dans `src/components/OceanChart.tsx` pour synchroniser les modes clair et sombre.
