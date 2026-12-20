# Audit des sources et de la qualité des données — v3.1

## Accessibilité depuis l'environnement d'audit

Les trois hôtes de données ont été **refusés par le proxy réseau** de l'environnement d'audit (`coastwatch.pfeg.noaa.gov`, `www.cpc.ncep.noaa.gov` : « connect_rejected, HTTP 403 — this session's network settings don't allow this host » ; `www.ncei.noaa.gov` non testé pour la même raison). **Aucune réponse réelle n'a pu être récupérée.** Toutes les vérifications ci-dessous portent sur le code et sur des réponses simulées au format documenté des sources.

## NOAA OISST v2.1 / ERDDAP

| Point | Constat | Statut |
| --- | --- | --- |
| Variables | `sst` et `anom` demandées ensemble, `[(0.0)]` pour `zlev` | conforme au schéma du jeu (à confirmer en direct) |
| Unités | °C, aucune conversion | OK |
| Dates | colonne `time` tronquée à `YYYY-MM-DD`, dates non conformes ignorées | OK (tests) |
| Fenêtres relatives | index `last-N:pas:last` | syntaxe ERDDAP documentée ; dernière date ≤ dernier jour publié − (pas − 1) |
| Historique | à partir du 1982-01-01 (le jeu commence le 1981-09-01) | OK |
| Résolution | 0,25° native ; sous-échantillonnage 1 à 64 | documenté, affiché |
| Erreurs HTTP | relayées en 502 avec l'hôte | tests |
| Timeouts | 25 s (45 s séries longues) côté serveur, 50 s côté client | test AbortError |
| Réponse vide | séries : 502 « Aucune donnée » ; carte : 502 depuis v3.1 | tests |
| JSON invalide | 502 | test |
| Valeurs invalides | non numériques / NaN ignorées ; anomalie absente = `null` | tests |
| NRT vs définitif | carte et série récente du point : NRT puis repli ; séries longues : définitif | volontaire, documenté, affiché |
| Cohérence récent / historique (Ma côte) | récent NRT, historique définitif ; la comparaison « même date » mélange les deux pour l'année en cours | signalé (statut provisoire) |

## NOAA CPC / ONI

Parsing ligne à ligne `SAISON ANNÉE TOTAL ANOM` ; lignes non conformes ignorées ; ordre du fichier conservé (le fichier est chronologique) ; fichier sans ligne valide → 502. Pas de doublon généré par le parseur. Mise à jour mensuelle par la CPC ; cache serveur 12 h.

## NOAA NCEI / OHC

Fichiers annuels `h22-w0-700m.dat` et `h22-w0-2000m.dat` ; colonnes lues : année, valeur mondiale, erreur standard (10²² J). Une profondeur indisponible n'empêche pas l'autre ; les deux indisponibles → 502. **Risque** : la présence du fichier annuel 0–2000 m et l'ordre des colonnes n'ont pas pu être confirmés en direct.

## Cache

| Niveau | Durée | Clé | Invalidation |
| --- | --- | --- | --- |
| Mémoire serveur | 3 h (carte), 6 h (séries, point), 12 h (ONI), 24 h (OHC) | route + paramètres | expiration ; erreurs jamais mises en cache (test) |
| Edge Cloudflare | `s-maxage` identique | URL complète | expiration |
| Navigateur | illimitée, utilisée **seulement en cas d'échec** | `oceanor:v3:` + chemin | écrasée à chaque succès ; « Vider le cache » |
| Service Worker | API **non** mise en cache (v3.1) | — | — |

## Mode hors connexion

Vérifié (tests Node + navigateur, API simulée) : seule une réponse réellement reçue est conservée ; sa date de récupération est affichée (« Copie locale du … ») ; aucune fausse actualisation ; au retour du réseau, nouvelle requête et retour au statut « Données NOAA ». Défaut corrigé : le Service Worker pouvait présenter une copie comme fraîche (AN-02).
