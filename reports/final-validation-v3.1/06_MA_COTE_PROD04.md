# 06 — PROD-04 « Ma côte » : corrections et mesures en production

**Date :** 2026-12-21 (UTC). Ce rapport complète `04_ANOMALIES_RESTANTES.md` après la décision de l'utilisateur : « Corrige Ma côte avec l'historique au pas de 30 jours ».

Toutes les mesures ci-dessous ont été relevées réellement. Aucun test n'a été lancé après 21:43 UTC, à la demande de l'utilisateur (« arrête les tests »).

## 1. Corrections successives

| PR | Fusion | Changement | Résultat en production |
|---|---|---|---|
| https://github.com/nouhailler/Oceanor2/pull/6 | `1ae97cd` | historique au pas de 30 j ; série récente et historique découpés en 17 requêtes parallèles ; « Maximum à cette date » à ±15 j, fenêtre qui franchit le 1er janvier | **échec** : 5 points sur 5 en 502, délai dépassé (20:18 UTC). Le test local, sans limite de connexions, était trompeur |
| https://github.com/nouhailler/Oceanor2/pull/7 | `5e31ab1` | deux appels distincts (`/api/point` et `/api/point?part=history`) de 6 tranches chacun, pour respecter la limite de Cloudflare Workers (6 connexions simultanées) ; historique : 90 s par tranche, 100 s côté navigateur, cache 24 h ; affichage progressif | **partiel** (§3) |
| https://github.com/nouhailler/Oceanor2/pull/8 | `ed47718` | recherche de la maille la plus proche : 4 essais de 8 s, en alternant flux provisoire et définitif, au lieu de 25 s + 25 s | **aucune amélioration mesurable** du taux de réussite ; un échec est seulement signalé plus vite (32 s au lieu de 50 s) |

Changement de méthode (documenté dans `docs/METHODOLOGIE_SCIENTIFIQUE.md`) :
- **Historique** : un relevé tous les 30 jours depuis 1982, au lieu de 5 jours. Un pic de quelques jours peut échapper au « Maximum à cette date ».
- **Fenêtre** : ±15 jours, ce qui donne un relevé par année.
- **Années 1990** : le jeu ERDDAP y a des jours manquants. Pour Marseille, 40 à 43 années sur 45 sont couvertes selon la date de référence.

## 2. Mesures préalables, directement sur ERDDAP (depuis l'environnement de test)

| Requête (une maille) | Durée |
|---|---|
| historique depuis 1982 au pas de 5 j, une requête | aucune réponse en 180 s (deux fois) |
| historique depuis 1982 au pas de 30 j, une requête | 82 à 99 s |
| le même en 9 tranches parallèles | 11 à 17 s |
| 400 derniers jours, une requête | 66 s (provisoire) ; 41 s (définitif) |
| les mêmes en 8 tranches parallèles | 7 à 29 s |
| recherche de la maille (`sst[(last)]`, boîte de 1°) | 0,4 à 0,8 s |

## 3. Mesures en production (`https://oceanor2.pages.dev/api/point`)

« récent » = `/api/point?lat=…&lon=…` ; « historique » = même URL avec `&part=history`. Les deux appels sont lancés en même temps, comme le fait l'interface.

**20:50 UTC, version PR #7 (`5e31ab1`)**

| Point | Récent | Historique |
|---|---|---|
| Marseille (43,3 ; 5,3) | 200, 19,1 s | 502, 50,3 s |
| Brest (48,4 ; −4,5) | 200, 28,4 s | 200, 34,7 s |
| Pacifique équatorial (0 ; −140) | 200, 20,7 s | 200, 16,9 s |
| Sydney (−33,9 ; 151,3) | 502, 50,6 s | 502, 50,3 s |
| Biarritz (43,5 ; −1,65) | 200, 19,1 s | 200, 24,4 s |
| Gibraltar (36,0 ; −5,6) | 200, 8,6 s | 502, 50,3 s |

Bilan : 8 réussites sur 12. Tous les échecs surviennent à 50,3 s : la recherche de la maille, 25 s + 25 s, est restée sans réponse.

**21:36 UTC, version PR #8 (`ed47718`)**

| Point | Récent | Historique |
|---|---|---|
| Marseille | 200, 0,5 s (cache) | 502, 32,3 s |
| Brest | 200, 0,4 s (cache) | 200, 0,4 s (cache) |
| Pacifique équatorial | 200, 0,2 s (cache) | 200, 0,3 s (cache) |
| Sydney | 200, 40,4 s | 200, 20,2 s |
| Golfe du Morbihan (47,5 ; −3,2) | 502, 44,9 s | 200, 48,8 s |
| Mer Égée (38,0 ; 24,0) | 502, 32,4 s | 502, 12,1 s (HTTP 503 de la NOAA) |
| Hawaï (21,0 ; −157,5) | 200, 27,6 s | 200, 23,1 s |
| Le Cap (−34,5 ; 18,3) | 502, 32,5 s | 200, 28,9 s |

- **Appels servis par le cache** : 5 sur 5 réussis, en moins de 0,5 s.
- **Appels non servis par le cache** : **6 réussites sur 11**.

**21:42 UTC, relance des 5 appels en échec :** **0 sur 5.** Détail : 1 HTTP 503 de la NOAA en 17 s, 4 délais dépassés en 32 à 45 s. Pourtant, à 21:4x UTC :
- ERDDAP répondait en 0,4 à 0,7 s depuis l'environnement de test, à la même requête de recherche de maille ;
- `/api/data?zoneId=global&timeRange=30days` répondait 200 en 3,2 s en production ;
- `/api/map` répondait 200 en 1,2 s en production.

**Dans le navigateur, sur la prévisualisation Cloudflare de la PR #7 (20:4x UTC)** : Nice (ordinateur) se charge entièrement en 34 s, la Corse (mobile simulé, 390 px) en 14 s, sans erreur JavaScript.

## 4. Analyse

- **Le code n'est plus le facteur limitant.** Les délais par tranche, la limite de connexions et la taille des requêtes sont maîtrisés. Les mêmes requêtes aboutissent en 10 à 30 s depuis l'environnement de test, avec la limite de 6 connexions simulée.
- **Ce qui échoue.** Ce sont les requêtes ERDDAP émises **depuis Cloudflare** :
  - des connexions restent sans réponse, y compris pour la recherche de maille, une requête de quelques kilo-octets ;
  - la NOAA renvoie des HTTP 503.

  Dans le même temps, les petites requêtes `/api/data` et `/api/map` passent.
- **Hypothèse, non vérifiée.** ERDDAP limiterait ou mettrait en file les requêtes venant d'une même adresse sortante Cloudflare quand elles sont nombreuses et simultanées. Or Ma côte en émet jusqu'à 14 par point. Le serveur ERDDAP n'étant pas observable, cette hypothèse ne peut pas être confirmée.
- **Comportement de l'interface.** Il reste honnête :
  - la série récente et l'historique sont indépendants ;
  - chacun affiche ses données, ou une erreur explicite avec un bouton Réessayer ;
  - aucune valeur n'est substituée ;
  - une réponse réussie est mise en cache 6 h (récent) ou 24 h (historique), et la copie locale du navigateur prend le relais en cas d'échec ultérieur.

## 5. Statut de PROD-04

**Corrigée partiellement.** Ma côte affiche des données réelles en production, mais **le premier chargement d'un point jamais demandé échoue souvent** : de 1 sur 3 à près de 1 sur 2 selon le moment dans les mesures ci-dessus, et parfois aussi à la relance. Un point déjà chargé est servi instantanément par le cache. Cette réserve est **majeure** et figure dans le statut de clôture (`05_RAPPORT_FINAL_CLOTURE_V3.1.md`).

Pistes non réalisées, qui demandent une décision et une infrastructure :
- précalcul ou stockage des historiques (KV, R2 ou tâche planifiée) ;
- moins de requêtes ERDDAP par point, au prix d'un temps de réponse plus long par requête ;
- relance automatique côté client.
