# Méthodologie scientifique d'Oceanor (v3.1, valable en v3.2)

> **v3.2.0 (2026-12-22)** : aucune méthode n'a changé. Les profils d'affichage ne font que masquer ou réafficher des parties de l'interface ; les valeurs et les calculs décrits ici sont identiques quel que soit le profil.

Ce document décrit ce qu'Oceanor **mesure** (valeurs publiées par la NOAA), ce qu'il **calcule** (statistiques dérivées), et ce qu'il **estime ou simplifie**. Chaque indicateur renvoie au code qui le produit.

> Légende : **Mesuré** = valeur publiée par la source, seulement agrégée. **Calculé** = statistique dérivée exacte selon la méthode décrite. **Simplifié** = méthode volontairement plus simple que la référence scientifique citée. **Pédagogique** = équivalence d'ordre de grandeur, non physique.

---

## 1. Sources

| Source | Produit | Variables | Unité | Accès | Code |
| --- | --- | --- | --- | --- | --- |
| NOAA NCEI / ERDDAP CoastWatch | OISST v2.1 **définitif** `ncdcOisst21Agg` (latence ≈ 2 semaines) | `sst`, `anom` | °C | `https://coastwatch.pfeg.noaa.gov/erddap/griddap/…json` | `server/oceanApi.ts` |
| idem | OISST v2.1 **quasi temps réel** `ncdcOisst21NrtAgg` (latence ≈ 1–2 j, **provisoire**, remplacé ensuite par le définitif) | `sst`, `anom` | °C | idem | idem |
| NOAA Climate Prediction Center | Indice ONI (ERSST v5) | ONI | °C | `https://www.cpc.ncep.noaa.gov/data/indices/oni.ascii.txt` | `getOni`, `parseOni` |
| NOAA NCEI | Contenu thermique annuel mondial 0–700 m et 0–2000 m (`h22-w0-700m.dat`, `h22-w0-2000m.dat`) | anomalie et erreur standard | 10²² J (converti en ZJ = 10²¹ J) | `https://www.ncei.noaa.gov/data/oceans/woa/DATA_ANALYSIS/3M_HEAT_CONTENT/…` | `getOhc`, `parseNceiOhc` |

OISST v2.1 : interpolation optimale quotidienne sur grille régulière 0,25° × 0,25° (Huang et al., 2021, *J. Climate* 34, 2923–2939), combinant satellites AVHRR, bouées, navires et Argo. L'anomalie `anom` est **fournie par la NOAA** par rapport à la climatologie journalière **1991–2020** ; Oceanor ne recalcule pas de climatologie.

### Stratégie de sélection du jeu OISST (volontaire)

| Fonction | Jeu utilisé | Justification |
| --- | --- | --- |
| `getGlobalMap` (carte du jour) | NRT, repli sur définitif | montrer l'état le plus récent |
| `getPointSeries` – recherche de maille et 400 derniers jours | NRT, repli sur définitif | idem |
| `getPointSeries` – historique depuis 1982 | définitif | homogénéité de la série longue |
| `getZoneSeries` (Explorer, Années) | définitif | homogénéité ; tendances calculées sur données finales |

Conséquence assumée : la carte (NRT, dernier jour) et les séries régionales (définitif, ≈ 2 semaines plus tôt, autre maille) **ne portent pas sur la même date** et peuvent différer de quelques centièmes à dixièmes de degré. L'interface affiche « provisoire » / « définitive » à côté de chaque source et le signale dans le classement des bassins.

---

## 2. Température et anomalie — moyennes géographiques (Calculé)

- **Définition** : anomalie(t) = SST(t) − SST climatologique 1991–2020 du même jour calendaire (valeur NOAA).
- **Moyenne régionale** : moyenne pondérée par la surface des mailles d'une grille régulière en latitude-longitude, poids `w = cos(φ)` (`aggregateZoneTable`, `computeGridStats`, `boxMeanFromGrid`).
- **Données manquantes** : les mailles terrestres (valeur nulle) sont exclues du numérateur **et** du dénominateur ; une anomalie absente reste `null`, jamais 0.
- **Maille** : pour borner le volume ERDDAP (≤ 200 000 valeurs par requête), un sous-échantillonnage spatial (pas de 1 à 64 mailles de 0,25°) est choisi selon la taille de la zone et la durée (`chooseSpatialStride`). La moyenne régionale est donc une **estimation sur un sous-échantillon régulier** de la grille, d'autant plus grossière que la zone est vaste et la période longue (ex. Global 60°S–60°N sur l'historique : maille 12°). La maille effective est affichée sous chaque graphique.
- **Échantillonnage temporel** : 30 j → quotidien ; 1 an → 1 jour sur 2 ; 5 ans → 1/7 ; 10 ans → 1/14 ; historique → 1/30. Ce sont des **relevés quotidiens échantillonnés**, pas des moyennes hebdomadaires ou mensuelles. Les fenêtres relatives utilisent l'index ERDDAP `last-N` : la dernière date peut précéder le dernier jour publié d'au plus (pas − 1) jours.
- **Carte** : grille mondiale 2° (1 maille sur 8). Indicateurs du jour : anomalie moyenne pondérée (globe et 60°S–60°N), température moyenne (toutes mailles océaniques, **glace de mer incluse** : OISST fournit une SST sous la glace), part de surface > 0, ≥ +1 °C, ≤ −1 °C.

### Régions (boîtes lat/lon, longitudes 0–360°E)

| Région | Latitudes | Longitudes | Remarques / limites |
| --- | --- | --- | --- |
| Niño 3.4 | 5°S–5°N | 190–240°E | définition NOAA standard |
| Global | 60°S–60°N | 0–360 | exclut les mers polaires |
| Atlantique Nord | 0–60°N | 280–360°E | inclut golfe du Mexique et Caraïbes ; quelques mailles du Pacifique panaméen (80–77°W) et de la baie d'Hudson |
| Pacifique tropical | 20°S–20°N | 180–280°E | |
| Pacifique Nord | 0–60°N | 180–260°E | partie orientale seulement (n'inclut pas Kuroshio ouest) |
| Méditerranée | 30–46°N | 0–36°E | **mer Noire et mer de Marmara exclues depuis v3.1** (boîte 40,25–47°N / 26,5–42°E) ; le bassin d'Alboran (< 0°) n'est pas inclus |
| Mer du Nord | 51–62°N | 0–10°E | n'inclut pas la partie ouest (0–4°W) ; inclut Skagerrak |
| Océan Austral | 70–50°S | 0–360 | mailles sous glace incluses |

---

## 3. Tendances, records, classements (Calculé, avec limites)

- **Tendance** : régression linéaire par moindres carrés de l'anomalie sur le temps, exprimée en °C/décennie (`linearTrend`, `computeSeriesMetrics`). Affichée seulement pour des séries ≥ 3 ans. **Aucun intervalle de confiance ni test de significativité** (autocorrélation non prise en compte) : la pente est descriptive.
- **Variation sur 30 jours** : différence d'anomalie entre le dernier relevé et le relevé le plus proche de J−30 (tolérance ±10 j).
- **Percentile du dernier relevé** : part des relevés de la période affichée dont l'anomalie est inférieure — relatif à la période choisie, pas un record absolu.
- **Moyenne annuelle** (onglet Années) : moyenne des relevés de l'année (≈ 12 relevés quotidiens espacés de 30 j) → **estimation** de la moyenne annuelle, avec une erreur d'échantillonnage pouvant inverser le rang d'années proches. Une année est « complète » si elle compte ≥ 90 % des relevés attendus ; seules les années complètes entrent dans le classement et la tendance.
- **Année en cours « à date »** : rang de la moyenne du 1er janvier au dernier jour disponible, comparée à la même fenêtre des autres années.
- **Ma côte — maximum à cette date** : pour chaque année, on retient le relevé le plus proche de la même date calendaire, à ±15 jours ; le maximum de ces relevés est affiché.
  - La fenêtre franchit le 1er janvier : pour le 31 décembre 2014, un relevé du 3 janvier 2015 compte pour 2014. Seules les années couvertes par les données sont retenues.
  - Depuis 1982, la série est échantillonnée tous les 30 jours sur le jeu définitif, et complétée par les 400 derniers jours quotidiens.
  - Ce n'est **pas** un record absolu quotidien : un pic de quelques jours entre deux relevés n'est pas vu.
  - *Pourquoi 30 jours (v3.1, 2026-12-21)* : au pas de 5 jours, l'historique d'une seule maille demandait plus de 180 s à ERDDAP, et Ma côte ne se chargeait jamais en production (délai de 45 s). Même au pas de 30 jours, une requête unique prend 80 à 100 s.
  - *Deux appels, 6 tranches chacun* : `/api/point` renvoie les 400 derniers jours quotidiens, tous issus du même jeu (provisoire, sinon définitif en entier). `/api/point?part=history` renvoie l'historique depuis 1982 au pas de 30 jours. Chaque appel découpe sa série en 6 tranches parallèles, le maximum de connexions simultanées qu'autorise Cloudflare Workers ; au-delà, les requêtes attendent et expirent. L'historique, chargé en arrière-plan pendant que la série récente s'affiche, dispose de 90 s côté serveur et 100 s côté navigateur ; s'il échoue, l'écran l'indique sans valeur de substitution. Mesuré sur Cloudflare le 2026-12-21 : 12 à 33 s pour la série récente, 11 à 34 s pour l'historique. La méthode et les valeurs restent les mêmes ; seul le découpage change.
  - *Années 1990* : le jeu ERDDAP a des jours manquants (par exemple 163 jours seulement en 1993). Le pas porte sur les index, donc l'écart réel entre deux relevés y dépasse 30 jours. Certaines années de cette période n'ont alors aucun relevé à ±15 jours de la date et n'apparaissent pas dans « chaque année ». Mesuré pour Marseille : 40 à 43 années sur 45 selon la date ; les années manquantes sont toutes dans les années 1990.
- **Ma côte — tendance locale** : régression des moyennes annuelles de SST des années complètes (une seule maille 0,25°). Au pas de 30 jours, une moyenne annuelle repose sur environ 12 relevés. Une année est « complète » si elle en a au moins 90 % (au moins 11), ce qui écarte les années à jours manquants des années 1990.

---

## 4. Épisodes de chaleur persistante (Simplifié)

Fonction `detectWarmEpisodes` (`src/lib/analysis.ts`).

**Méthode Oceanor** : épisode = suite de relevés consécutifs dont l'anomalie **régionale moyenne** est ≥ un **seuil fixe** choisi (+0,5 / +1 / +1,5 / +2 °C), d'une durée ≥ max(5 j, 2 pas d'échantillonnage). Durée = dernier − premier relevé + pas. Un relevé manquant ou un écart > 1,5 pas interrompt l'épisode. Restitués : dates, durée, pic, anomalie moyenne, épisode en cours.

**Référence** : Hobday et al. (2016), *Prog. Oceanogr.* 141, 227–238 ; catégories : Hobday et al. (2018), *Oceanography* 31(2). Canicule marine = SST au-dessus du **90e percentile climatologique journalier local** (fenêtre de 11 jours, période de base ≥ 30 ans) pendant ≥ 5 jours, fusion des épisodes séparés de ≤ 2 jours, intensités max / moyenne / cumulée, catégories I–IV selon le multiple de (p90 − climatologie).

| Point de la méthode classique | Oceanor |
| --- | --- |
| Seuil p90 climatologique local et saisonnier | ✗ seuil fixe sur l'anomalie |
| Calcul par maille | ✗ sur la moyenne régionale |
| Données quotidiennes | ✗ sauf période 30 j |
| ≥ 5 jours | ✓ (en jours estimés) |
| Fusion des épisodes séparés de ≤ 2 j | ✗ |
| Épisode en cours | ✓ |
| Intensité cumulée, catégories | ✗ |

Les percentiles journaliers par maille ne sont pas disponibles via les données déjà interrogées (OISST ERDDAP ne publie que l'anomalie à la moyenne, pas le p90) ; les calculer imposerait de télécharger 30 ans de données quotidiennes par maille. Conformément au gel fonctionnel, l'indicateur est **conservé et présenté comme simplifié** : ce n'est pas une détection officielle de canicules marines.

---

## 5. ENSO / ONI (Mesuré + règles CPC)

- **ONI** : moyenne glissante sur 3 mois de l'anomalie ERSST v5 dans Niño 3.4, publiée par la CPC (valeur lue telle quelle, base climatologique glissante définie par la CPC).
- **Conditions** El Niño / La Niña : ONI ≥ +0,5 °C / ≤ −0,5 °C (seuils inclusifs).
- **Épisode** : ≥ 5 saisons glissantes consécutives au-delà du même seuil (`ensoEpisodes`, `ensoStatus`). Depuis v3.1, l'interface distingue « Conditions La Niña (2/5) » d'un « Épisode La Niña » établi.
- **Intensité** (faible 0,5–0,9 ; modérée 1,0–1,4 ; forte 1,5–1,9 ; très forte ≥ 2,0) : **convention d'usage courant, non officielle CPC**.
- Le « Niño 3.4 » de l'onglet Explorer est une anomalie OISST journalière : ce **n'est pas** l'ONI et ne permet pas de diagnostiquer un épisode.

---

## 6. Contenu thermique océanique (Mesuré + conversions calculées)

- **Données** : anomalies annuelles mondiales NCEI (Levitus et al., 2012 ; mises à jour NCEI), référence climatologique 1955–2006, unité source 10²² J, converties en ZJ (×10). Erreur standard affichée en zone ombrée.
- **Accumulation (ZJ/an)** : pente de la régression linéaire sur les 15 dernières années disponibles (`ohcRate`).
- **Puissance moyenne (W/m²)** = pente × 10²¹ J ÷ (365,25 × 86 400 s) ÷ 5,101 × 10¹⁴ m² (surface **totale** du globe, convention du déséquilibre énergétique terrestre). *Exemple : 10 ZJ/an → 3,17 × 10¹⁴ W → 0,62 W/m².*
- **Équivalent Hiroshima (Pédagogique)** = puissance (J/s) ÷ 6,3 × 10¹³ J (≈ 15 kt TNT × 4,184 × 10¹² J/kt). Ordre de grandeur, non mesuré.
- **Comparaison à la consommation humaine** : constante pédagogique ≈ 0,6 ZJ/an (≈ 600 EJ d'énergie primaire, ordre de grandeur AIE).
- Limites : couverture faible avant l'ère Argo (≈ 2005), surtout sous 700 m ; la pente dépend de la fenêtre choisie.

---

## 7. Données hors ligne et cache

- Serveur : cache mémoire (3 à 24 h selon la route) + cache edge Cloudflare (`s-maxage`) ; les erreurs ne sont jamais mises en cache.
- Navigateur : seule la **dernière réponse réelle** est conservée (localStorage) ; en cas d'échec réseau elle est affichée comme « Copie locale du <date de récupération> ». Le Service Worker ne sert jamais l'API depuis son cache (v3.1). Au retour du réseau, la vue se recharge automatiquement.
- Aucune donnée simulée n'est utilisée par l'application ; les seules données synthétiques du dépôt sont dans `tests/`.
