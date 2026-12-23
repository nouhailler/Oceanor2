# Audit scientifique — v3.1

Méthodes détaillées : [`docs/METHODOLOGIE_SCIENTIFIQUE.md`](../../docs/METHODOLOGIE_SCIENTIFIQUE.md). Ce rapport donne le verdict par indicateur.

## Calculs validés

| Indicateur | Définition / unité | Vérification |
| --- | --- | --- |
| Moyenne pondérée régionale et mondiale | Σ wᵢxᵢ / Σ wᵢ, wᵢ = cos φᵢ, °C | tests avec valeurs calculées à la main (0° et 60°N → 2,0 et non 2,5) ; mailles nulles exclues des deux termes |
| Moyenne 60°S–60°N | même formule, filtre \|φ\| ≤ 60 | test dédié |
| Anomalie | valeur NOAA (réf. 1991–2020), non recalculée | lecture des colonnes ERDDAP `anom` ; `null` conservé (tests) |
| Normale affichée | SST − anomalie (°C) | cohérent avec la définition de l'anomalie |
| Régression linéaire | moindres carrés, °C/décennie | pente exacte, pente bruitée (0,02 retrouvée à 10⁻³), valeurs manquantes |
| ONI : seuils et épisodes | ±0,5 °C inclusifs, ≥ 5 saisons consécutives | tests seuils, changement de signe sans neutre, épisode en cours |
| OHC : conversion 10²² J → ZJ | × 10 | test du parseur |
| OHC : W/m² | ZJ/an × 10²¹ / 31 557 600 s / 5,101 × 10¹⁴ m² | test indépendant : 5 ZJ/an → 0,31 W/m² ; 10 ZJ/an → 0,62 W/m² (ordre de grandeur cohérent avec la littérature ≈ 0,5–1 W/m²) |
| Équivalent Hiroshima | J/s ÷ 6,3 × 10¹³ J | test indépendant : 5 ZJ/an → 2,5 /s |

## Calculs corrigés

| Indicateur | Défaut | Correction |
| --- | --- | --- |
| Moyenne « Méditerranée » | incluait la mer Noire (≈ 30 % des mailles de la boîte au nord de 40°N à l'est de 26,5°E) | exclusion identique client/serveur |
| État ENSO | une saison suffisait à afficher « La Niña » | « conditions » vs « épisode » (CPC) |

## Calculs partiellement validés

| Indicateur | Raison |
| --- | --- |
| Séries régionales | formule validée ; maille sous-échantillonnée (jusqu'à 12° pour Global/historique) : estimation, pas moyenne exhaustive |
| Moyennes et classements annuels | ≈ 12 relevés quotidiens par an : erreur d'échantillonnage non quantifiée |
| Maximum « à cette date » (Ma côte) | échantillon tous les 5 jours ±3 j *(depuis le 2026-12-21 : relevé tous les 30 jours, ±15 j)* |
| OHC | conversions validées ; structure exacte des fichiers NCEI non confirmée en direct |

## Méthodes simplifiées (assumées, documentées)

- **Épisodes de chaleur persistante** : seuil fixe sur l'anomalie régionale ≠ canicule marine (Hobday et al., 2016). Écarts : pas de p90 local saisonnier, pas de calcul par maille, pas de fusion d'épisodes, pas d'intensité cumulée ni de catégorie. Statut **D** conservé, signalé dans l'interface. Les données nécessaires (30 ans de SST quotidiennes par maille) ne sont pas interrogées par l'application ; leur ajout serait une nouvelle source/indicateur, exclu par le gel.
- **Intensité ENSO** (faible/modéré/fort/très fort) : convention courante, non officielle CPC.

## Limites scientifiques restantes

1. Tendances sans intervalle de confiance ni correction d'autocorrélation.
2. Carte et séries régionales à des dates et jeux différents (NRT vs définitif) — signalé.
3. Températures moyennes polaires incluant la SST sous glace (convention OISST).
4. Boîtes régionales rectangulaires (mailles parasites ou manquantes, voir la méthodologie §2).
5. OHC : incertitude élevée avant 2005 ; pente dépendante de la fenêtre de 15 ans.
6. Lissage bilinéaire de la carte (rendu) : les côtes mélangent visuellement l'océan et la couleur de la terre ; les valeurs lues au survol restent celles des mailles.
