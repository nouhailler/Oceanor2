# 02 — Validation des API en production

**URL testée :** https://oceanor2.pages.dev (production uniquement). Les URL de preview `*.oceanor2.pages.dev` n'ont pas été testées : le réseau de l'environnement de test ne les autorise pas.

**Outil :** script Node 22 (`fetch`). Il envoie des requêtes **séquentielles**, une à la fois, pour ne pas surcharger la NOAA. Il applique un délai client de 150 s par requête. Les réponses passent par le proxy HTTPS de l'environnement de test.

**Contrôles appliqués à chaque réponse :**
- statut HTTP, temps, `Content-Type` et JSON valide ;
- `success`, puis champs et types attendus ;
- tableaux non vides ;
- absence de `null`, de `NaN` et de valeurs hors bornes physiques ;
- dates ISO, cohérence de l'étendue temporelle avec la période demandée ;
- longitudes −180..180 ;
- jeu de données (provisoire NRT ou définitif) ;
- `Cache-Control`, `cf-cache-status` et `generatedAt`, pour savoir si la réponse est **fraîche (NOAA direct)** ou **servie par le cache edge**.

Un code 200 seul n'a jamais suffi à valider une ligne.

## 1. Campagnes réalisées

| Campagne | Version déployée | Début → fin (UTC) | Lignes |
|---|---|---|---|
| A — avant correctif | `d44f912` (v3.1.0) | 2026-12-21 08:25:42 → 08:48:39 | 54 |
| B — après correctif | `a97b891` (PR #4), bundle `assets/index-CzYBchdJ.js` identique au build local | 2026-12-21 09:36:51 → 09:51:12 | 54 |
| C — contrôles ciblés de `/api/map` | `a97b891` | 09:55, puis 14:07–14:09 | 5 requêtes |

## 2. Synthèse

| Famille | Campagne A (avant) | Campagne B (après) | Verdict final |
|---|---|---|---|
| `/api/health` | 200 | 200 | **VALIDÉ AVEC RÉSERVES** : ne renvoie que `{success, time}`, sans état des sources NOAA (PROD-06) |
| `/api/map` | 200, mais repli définitif du 28/11 figé 3 h alors que le NRT avait le 19/12 (PROD-02) | voir §4 : NRT du 19/12 servi, une erreur passagère 502 | **VALIDÉ AVEC RÉSERVES** |
| `/api/data`, 8 régions × 5 périodes | 11/40 succès ; 13 × 522, 10 × 503 rapides (PROD-01), 6 délais dépassés | 31/40 succès, dont 20 servis par le cache edge | **VALIDÉ AVEC RÉSERVES** : séries ≤ 10 ans servies ; « depuis 1982 » échoue souvent (PROD-05) |
| `/api/data`, paramètres invalides | 400 « Zone ou période inconnue » | idem | **VALIDÉ** |
| `/api/data` sans paramètre | 502 (délai) | 200 en 16,4 s (global, 1 an) | **VALIDÉ** |
| `/api/point`, 4 points océaniques | 4 × 502 (délai 45–50 s) | 4 × 502 (délai 45–49 s) | **ÉCHEC** (PROD-04) |
| `/api/point`, coordonnées invalides | 400 | 400 | **VALIDÉ** |
| `/api/point`, plein continent (25 N, 15 E) | 502 (délai) | 404 « Aucune maille océanique » en 50,9 s | **VALIDÉ AVEC RÉSERVES** (lent) |
| `/api/enso` | 200, 922 saisons | 200 | **VALIDÉ** : recoupement exact avec la CPC |
| `/api/ohc` | 200 en 13,5 s | 200 | **VALIDÉ** : recoupement exact avec NCEI, 0–700 et 0–2000 m |
| route inconnue | 404 | 404 | **VALIDÉ** |

> **Prudence sur la comparaison A/B.** La campagne B a bénéficié du cache edge rempli par la campagne A et par les tests d'interface : 20 des 31 succès de B sont des réponses en cache. L'écart entre 11/40 et 31/40 mesure donc **la disponibilité réelle vue par un visiteur** à ce moment-là. Il **ne prouve pas** l'efficacité du correctif PROD-01. Ce correctif est prouvé par les tests unitaires (`tests/production-v31.test.ts`). En production, on ne peut pas observer s'il y a eu un nouvel essai, car aucun en-tête ne l'indique.

> **Les erreurs restent honnêtes.** Toutes les erreurs observées sont des 502 avec `Cache-Control: no-store` et un message explicite. Aucune valeur de substitution n'est renvoyée, et aucune erreur n'est mise en cache.

## 3. Tableau des résultats — campagne B (après correctif, version déployée)

« Source » : *NOAA direct* = réponse générée pendant la requête ; *cache edge* = réponse générée plus tôt et servie par le cache Cloudflare (`cf-cache-status: HIT`).

**Réserves récurrentes**, issues du contrôle volontairement strict du script :
- « étendue 367 j » ou « 1838 j » : la période couvre quelques jours de plus que 365 × N, car le premier pas est aligné sur la grille ERDDAP ;
- « dernier point il y a 33 j » ou « 49 j » : l'échantillonnage par pas de 5 à 30 jours est aligné depuis le début de la série (limite connue n° 17) ;
- « résolution effective 4°, 8° ou 12° » : sous-échantillonnage spatial des grandes zones, documenté dans `docs/METHODOLOGIE_SCIENTIFIQUE.md`.

| Route / région | URL + paramètres | Statut HTTP | Temps | JSON valide | Données cohérentes | Source | Résultat | Commentaire |
|---|---|---|---|---|---|---|---|---|
| health | `/api/health` | 200 | 0.2 s | oui | oui | — | VALIDÉ AVEC RÉSERVES | ne rapporte pas l'état des sources NOAA (seulement un horodatage) — conforme au code · avant correctif : HTTP 200 en 0.4 s |
| map | `/api/map` | 200 | 0.1 s | oui | oui | cache edge · repli définitif | VALIDÉ AVEC RÉSERVES | date de la carte vieille de 23 j; jeu ncdcOisst21Agg (repli définitif) · avant correctif : HTTP 200 en 2.4 s |
| data nino34 30days | `/api/data?zoneId=nino34&timeRange=30days` | 200 | 0.0 s | oui | oui | cache edge | VALIDÉ | avant correctif : HTTP 200 en 3.3 s |
| data global 30days | `/api/data?zoneId=global&timeRange=30days` | 200 | 8.7 s | oui | oui | NOAA direct | VALIDÉ | avant correctif : HTTP 502 en 1.5 s « HTTP 503 (coastwatch.pfeg.noaa.gov) » |
| data northAtlantic 30days | `/api/data?zoneId=northAtlantic&timeRange=30days` | 200 | 7.0 s | oui | oui | NOAA direct | VALIDÉ | avant correctif : HTTP 502 en 39.4 s « HTTP 522 (coastwatch.pfeg.noaa.gov) » |
| data tropicalPacific 30days | `/api/data?zoneId=tropicalPacific&timeRange=30days` | 200 | 7.9 s | oui | oui | NOAA direct | VALIDÉ | avant correctif : HTTP 502 en 39.5 s « HTTP 522 (coastwatch.pfeg.noaa.gov) » |
| data northPacific 30days | `/api/data?zoneId=northPacific&timeRange=30days` | 200 | 8.3 s | oui | oui | NOAA direct | VALIDÉ | avant correctif : HTTP 502 en 39.4 s « HTTP 522 (coastwatch.pfeg.noaa.gov) » |
| data mediterranean 30days | `/api/data?zoneId=mediterranean&timeRange=30days` | 200 | 0.0 s | oui | oui | cache edge | VALIDÉ | avant correctif : HTTP 502 en 39.4 s « HTTP 522 (coastwatch.pfeg.noaa.gov) » |
| data northSea 30days | `/api/data?zoneId=northSea&timeRange=30days` | 200 | 5.6 s | oui | oui | NOAA direct | VALIDÉ | avant correctif : HTTP 502 en 8.2 s « HTTP 503 (coastwatch.pfeg.noaa.gov) » |
| data southernOcean 30days | `/api/data?zoneId=southernOcean&timeRange=30days` | 200 | 42.9 s | oui | oui | NOAA direct | VALIDÉ | avant correctif : HTTP 502 en 39.8 s « HTTP 522 (coastwatch.pfeg.noaa.gov) » |
| data nino34 1year | `/api/data?zoneId=nino34&timeRange=1year` | 200 | 0.1 s | oui | oui | cache edge | VALIDÉ AVEC RÉSERVES | étendue 367 j (attendu ≈ 365) · avant correctif : HTTP 502 en 39.4 s « HTTP 522 (coastwatch.pfeg.noaa.gov) » |
| data global 1year | `/api/data?zoneId=global&timeRange=1year` | 200 | 0.1 s | oui | oui | cache edge | VALIDÉ AVEC RÉSERVES | étendue 367 j (attendu ≈ 365); résolution effective 8° · avant correctif : HTTP 502 en 1.9 s « HTTP 503 (coastwatch.pfeg.noaa.gov) » |
| data northAtlantic 1year | `/api/data?zoneId=northAtlantic&timeRange=1year` | 200 | 0.1 s | oui | oui | cache edge | VALIDÉ AVEC RÉSERVES | étendue 367 j (attendu ≈ 365) · avant correctif : HTTP 502 en 39.0 s « HTTP 522 (coastwatch.pfeg.noaa.gov) » |
| data tropicalPacific 1year | `/api/data?zoneId=tropicalPacific&timeRange=1year` | 200 | 0.1 s | oui | oui | cache edge | VALIDÉ AVEC RÉSERVES | étendue 367 j (attendu ≈ 365) · avant correctif : HTTP 502 en 39.5 s « HTTP 522 (coastwatch.pfeg.noaa.gov) » |
| data northPacific 1year | `/api/data?zoneId=northPacific&timeRange=1year` | 200 | 0.1 s | oui | oui | cache edge | VALIDÉ AVEC RÉSERVES | étendue 367 j (attendu ≈ 365) · avant correctif : HTTP 200 en 31.4 s |
| data mediterranean 1year | `/api/data?zoneId=mediterranean&timeRange=1year` | 200 | 0.1 s | oui | oui | cache edge | VALIDÉ AVEC RÉSERVES | étendue 367 j (attendu ≈ 365) · avant correctif : HTTP 502 en 1.6 s « HTTP 503 (coastwatch.pfeg.noaa.gov) » |
| data northSea 1year | `/api/data?zoneId=northSea&timeRange=1year` | 200 | 0.0 s | oui | oui | cache edge | VALIDÉ AVEC RÉSERVES | étendue 367 j (attendu ≈ 365) · avant correctif : HTTP 200 en 8.3 s |
| data southernOcean 1year | `/api/data?zoneId=southernOcean&timeRange=1year` | 200 | 0.1 s | oui | oui | cache edge | VALIDÉ AVEC RÉSERVES | étendue 367 j (attendu ≈ 365) · avant correctif : HTTP 502 en 7.2 s « HTTP 503 (coastwatch.pfeg.noaa.gov) » |
| data nino34 5years | `/api/data?zoneId=nino34&timeRange=5years` | 200 | 0.1 s | oui | oui | cache edge | VALIDÉ AVEC RÉSERVES | étendue 1838 j (attendu ≈ 1825) · avant correctif : HTTP 200 en 24.1 s |
| data global 5years | `/api/data?zoneId=global&timeRange=5years` | 502 | 30.9 s | oui | — (pas de données) | — | ÉCHEC | « HTTP 503 (coastwatch.pfeg.noaa.gov) » · avant correctif : HTTP 502 en 39.5 s « HTTP 522 (coastwatch.pfeg.noaa.gov) » |
| data northAtlantic 5years | `/api/data?zoneId=northAtlantic&timeRange=5years` | 200 | 45.1 s | oui | oui | NOAA direct | VALIDÉ AVEC RÉSERVES | étendue 1838 j (attendu ≈ 1825) · avant correctif : HTTP 502 en 7.9 s « HTTP 503 (coastwatch.pfeg.noaa.gov) » |
| data tropicalPacific 5years | `/api/data?zoneId=tropicalPacific&timeRange=5years` | 200 | 0.4 s | oui | oui | cache edge | VALIDÉ AVEC RÉSERVES | étendue 1838 j (attendu ≈ 1825) · avant correctif : HTTP 200 en 21.5 s |
| data northPacific 5years | `/api/data?zoneId=northPacific&timeRange=5years` | 200 | 30.7 s | oui | oui | NOAA direct | VALIDÉ AVEC RÉSERVES | étendue 1838 j (attendu ≈ 1825) · avant correctif : HTTP 502 en 1.3 s « HTTP 503 (coastwatch.pfeg.noaa.gov) » |
| data mediterranean 5years | `/api/data?zoneId=mediterranean&timeRange=5years` | 200 | 0.1 s | oui | oui | cache edge | VALIDÉ AVEC RÉSERVES | étendue 1838 j (attendu ≈ 1825) · avant correctif : HTTP 200 en 14.1 s |
| data northSea 5years | `/api/data?zoneId=northSea&timeRange=5years` | 200 | 22.6 s | oui | oui | NOAA direct | VALIDÉ AVEC RÉSERVES | étendue 1838 j (attendu ≈ 1825) · avant correctif : HTTP 502 en 39.5 s « HTTP 522 (coastwatch.pfeg.noaa.gov) » |
| data southernOcean 5years | `/api/data?zoneId=southernOcean&timeRange=5years` | 200 | 27.2 s | oui | oui | NOAA direct | VALIDÉ AVEC RÉSERVES | étendue 1838 j (attendu ≈ 1825); résolution effective 4° · avant correctif : HTTP 502 en 39.8 s « HTTP 522 (coastwatch.pfeg.noaa.gov) » |
| data nino34 10years | `/api/data?zoneId=nino34&timeRange=10years` | 502 | 4.1 s | oui | — (pas de données) | — | ÉCHEC | « HTTP 503 (coastwatch.pfeg.noaa.gov) » · avant correctif : HTTP 502 en 45.4 s « Délai dépassé en interrogeant la NOAA » |
| data global 10years | `/api/data?zoneId=global&timeRange=10years` | 200 | 0.3 s | oui | oui | cache edge | VALIDÉ AVEC RÉSERVES | étendue 3660 j (attendu ≈ 3650); dernier point il y a 33 j; résolution effective 8° · avant correctif : HTTP 200 en 13.4 s |
| data northAtlantic 10years | `/api/data?zoneId=northAtlantic&timeRange=10years` | 200 | 0.1 s | oui | oui | cache edge | VALIDÉ AVEC RÉSERVES | étendue 3660 j (attendu ≈ 3650); dernier point il y a 33 j · avant correctif : HTTP 200 en 20.4 s |
| data tropicalPacific 10years | `/api/data?zoneId=tropicalPacific&timeRange=10years` | 200 | 0.0 s | oui | oui | cache edge | VALIDÉ AVEC RÉSERVES | étendue 3660 j (attendu ≈ 3650); dernier point il y a 33 j · avant correctif : HTTP 200 en 24.5 s |
| data northPacific 10years | `/api/data?zoneId=northPacific&timeRange=10years` | 200 | 0.1 s | oui | oui | cache edge | VALIDÉ AVEC RÉSERVES | étendue 3660 j (attendu ≈ 3650); dernier point il y a 33 j · avant correctif : HTTP 200 en 39.1 s |
| data mediterranean 10years | `/api/data?zoneId=mediterranean&timeRange=10years` | 200 | 0.1 s | oui | oui | cache edge | VALIDÉ AVEC RÉSERVES | étendue 3660 j (attendu ≈ 3650); dernier point il y a 33 j · avant correctif : HTTP 200 en 31.0 s |
| data northSea 10years | `/api/data?zoneId=northSea&timeRange=10years` | 502 | 45.1 s | oui | — (pas de données) | — | ÉCHEC | « Délai dépassé en interrogeant la NOAA » · avant correctif : HTTP 502 en 45.0 s « Délai dépassé en interrogeant la NOAA » |
| data southernOcean 10years | `/api/data?zoneId=southernOcean&timeRange=10years` | 200 | 41.4 s | oui | oui | NOAA direct | VALIDÉ AVEC RÉSERVES | étendue 3660 j (attendu ≈ 3650); dernier point il y a 33 j; résolution effective 4° · avant correctif : HTTP 502 en 1.7 s « HTTP 503 (coastwatch.pfeg.noaa.gov) » |
| data nino34 all | `/api/data?zoneId=nino34&timeRange=all` | 502 | 45.4 s | oui | — (pas de données) | — | ÉCHEC | « Délai dépassé en interrogeant la NOAA » · avant correctif : HTTP 502 en 1.3 s « HTTP 503 (coastwatch.pfeg.noaa.gov) » |
| data global all | `/api/data?zoneId=global&timeRange=all` | 200 | 0.4 s | oui | oui | cache edge | VALIDÉ AVEC RÉSERVES | dernier point il y a 49 j; résolution effective 12° · avant correctif : HTTP 502 en 1.4 s « HTTP 503 (coastwatch.pfeg.noaa.gov) » |
| data northAtlantic all | `/api/data?zoneId=northAtlantic&timeRange=all` | 502 | 45.1 s | oui | — (pas de données) | — | ÉCHEC | « Délai dépassé en interrogeant la NOAA » · avant correctif : HTTP 502 en 45.1 s « Délai dépassé en interrogeant la NOAA » |
| data tropicalPacific all | `/api/data?zoneId=tropicalPacific&timeRange=all` | 502 | 45.3 s | oui | — (pas de données) | — | ÉCHEC | « Délai dépassé en interrogeant la NOAA » · avant correctif : HTTP 502 en 39.2 s « HTTP 522 (coastwatch.pfeg.noaa.gov) » |
| data northPacific all | `/api/data?zoneId=northPacific&timeRange=all` | 502 | 39.6 s | oui | — (pas de données) | — | ÉCHEC | « HTTP 522 (coastwatch.pfeg.noaa.gov) » · avant correctif : HTTP 502 en 45.4 s « Délai dépassé en interrogeant la NOAA » |
| data mediterranean all | `/api/data?zoneId=mediterranean&timeRange=all` | 200 | 0.4 s | oui | oui | cache edge | VALIDÉ AVEC RÉSERVES | dernier point il y a 49 j · avant correctif : HTTP 502 en 45.4 s « Délai dépassé en interrogeant la NOAA » |
| data northSea all | `/api/data?zoneId=northSea&timeRange=all` | 502 | 39.0 s | oui | — (pas de données) | — | ÉCHEC | « HTTP 522 (coastwatch.pfeg.noaa.gov) » · avant correctif : HTTP 502 en 39.3 s « HTTP 522 (coastwatch.pfeg.noaa.gov) » |
| data southernOcean all | `/api/data?zoneId=southernOcean&timeRange=all` | 502 | 39.4 s | oui | — (pas de données) | — | ÉCHEC | « HTTP 522 (coastwatch.pfeg.noaa.gov) » · avant correctif : HTTP 502 en 45.4 s « Délai dépassé en interrogeant la NOAA » |
| data zone invalide (attendu 400) | `/api/data?zoneId=atlantis&timeRange=30days` | 400 | 0.4 s | oui | oui (erreur attendue) | — | VALIDÉ | « Zone ou période inconnue » · avant correctif : HTTP 400 en 0.3 s |
| data période invalide (attendu 400) | `/api/data?zoneId=global&timeRange=century` | 400 | 0.1 s | oui | oui (erreur attendue) | — | VALIDÉ | « Zone ou période inconnue » · avant correctif : HTTP 400 en 0.0 s |
| data sans paramètre (défaut global/1an) | `/api/data` | 200 | 16.4 s | oui | oui | NOAA direct | VALIDÉ | avant correctif : HTTP 502 en 45.1 s « Délai dépassé en interrogeant la NOAA » |
| point Marseille (côte) | `/api/point?lat=43.3&lon=5.3` | 502 | 45.5 s | oui | — (pas de données) | — | ÉCHEC | « Délai dépassé en interrogeant la NOAA » · avant correctif : HTTP 502 en 46.1 s « Délai dépassé en interrogeant la NOAA » |
| point Brest (côte) | `/api/point?lat=48.4&lon=-4.5` | 502 | 45.9 s | oui | — (pas de données) | — | ÉCHEC | « Délai dépassé en interrogeant la NOAA » · avant correctif : HTTP 502 en 46.0 s « Délai dépassé en interrogeant la NOAA » |
| point Pacifique équatorial | `/api/point?lat=0&lon=-140` | 502 | 45.8 s | oui | — (pas de données) | — | ÉCHEC | « Délai dépassé en interrogeant la NOAA » · avant correctif : HTTP 502 en 46.0 s « Délai dépassé en interrogeant la NOAA » |
| point Sydney (lon > 0, hémisphère S) | `/api/point?lat=-33.9&lon=151.3` | 502 | 49.1 s | oui | — (pas de données) | — | ÉCHEC | « Délai dépassé en interrogeant la NOAA » · avant correctif : HTTP 502 en 50.4 s « Délai dépassé en interrogeant la NOAA » |
| point coordonnées invalides (attendu 400) | `/api/point?lat=abc&lon=5` | 400 | 0.3 s | oui | oui (erreur attendue) | — | VALIDÉ | « Coordonnées invalides » · avant correctif : HTTP 400 en 0.4 s |
| point en plein continent (attendu 404) | `/api/point?lat=25&lon=15` | 404 | 50.9 s | oui | oui (erreur attendue) | — | VALIDÉ | « Aucune maille océanique à proximité de ce point » · avant correctif : HTTP 502 en 50.1 s |
| enso | `/api/enso` | 200 | 0.5 s | oui | oui | cache edge | VALIDÉ | avant correctif : HTTP 200 en 0.4 s |
| ohc | `/api/ohc` | 200 | 0.1 s | oui | oui | cache edge | VALIDÉ | avant correctif : HTTP 200 en 13.5 s |
| route inconnue (attendu 404) | `/api/nope` | 404 | 0.1 s | oui | oui (erreur attendue) | — | VALIDÉ | « Route inconnue : /api/nope » · avant correctif : HTTP 404 en 0.0 s |

Ligne `map` de la campagne B : l'entrée du cache edge avait été écrite à 08:25:44 par **l'ancienne version**, avec `s-maxage=10800`. Elle est restée servie jusqu'à son expiration. Le comportement de la nouvelle version est donné au §4.

Lignes négatives de la campagne A : dans le premier passage, le script marquait à tort « ÉCHEC » des réponses 400/404 pourtant correctes. Le script a été corrigé. Les codes reçus (400, 400, 400, 404) étaient bien ceux attendus.

## 4. `/api/map` après correctif (PROD-02)

| Heure (UTC) | Requête | Résultat |
|---|---|---|
| 09:55:20 | `/api/map` | 200, `HIT`, `age: 5375`, `s-maxage=10800`. Carte du **2026-11-28**, jeu définitif, générée à 08:25:44 par l'ancienne version et encore dans le cache edge |
| 09:55:28 | `/api/map?verif=<horodatage>` (clé de cache différente, donc exécution par la nouvelle version) | 200 en 1,0 s. Carte **2026-12-19**, jeu `ncdcOisst21NrtAgg` (NRT) |
| 09:55:34 | idem | 200 en 0,9 s. Carte 2026-12-19, NRT |
| 14:07:38 | `/api/map` (ancienne entrée expirée) | **502 en 50,5 s**, « Délai dépassé en interrogeant la NOAA », `no-store`. À la même minute, ERDDAP répondait en 0,4 s depuis l'environnement de test (`time[last]` NRT et définitif) : défaillance passagère du trajet Cloudflare → NOAA (PROD-05) |
| 14:08:35 | `/api/map` | 200 en 1,2 s, `s-maxage=10800`. Carte **2026-12-19**, NRT, générée pendant la requête |

**Conclusion PROD-02 :** en production, la nouvelle version sert la carte NRT la plus récente. Le cache court de 600 s appliqué à un repli n'a **pas pu être observé** en production : il aurait fallu que le NRT échoue pendant le test. Ce cas est couvert par les tests unitaires (en-tête exact `public, max-age=600, s-maxage=600`, et mémo expiré après 600 s).

## 5. Recoupements directs avec les sources NOAA

Effectués pendant la campagne B. Les valeurs de l'API sont comparées aux fichiers sources, téléchargés directement à la même heure.

| Recoupement | Source NOAA | API Oceanor | Résultat |
|---|---|---|---|
| ONI (CPC `oni.ascii.txt`) | 922 saisons ; dernière SON 2026 = 2.73 | 922 saisons ; SON 2026 = 2.73 | **identique** |
| OHC 0–700 m (NCEI `h22-w0-700m.dat`) | 71 années ; 2025 = 22.845 × 10²² J | 2025 = 228.5 ZJ | **identique** (× 10, arrondi 0,1) |
| OHC 0–2000 m (NCEI `h22-w0-2000m.dat`) | 21 années (2005–2025) ; 2025 = 32.533 × 10²² J | 2025 = 325.3 ZJ | **identique**. Le format NCEI (colonnes YEAR WO WOse NH NHse SH SHse) est désormais **confirmé** en conditions réelles |
| Niño 3.4, 2026-11-28 (ERDDAP brut, pas 2, moyenne pondérée cos φ recalculée) | SST 30.068 °C ; anomalie 3.524 °C | 30.07 ; 3.52 | **identique** |
| Dernière date du jeu définitif | 2026-11-28T12:00:00Z | carte de repli du 2026-11-28 | cohérent |
| Dernière date du jeu NRT | 503 lors du recoupement de la campagne B ; 2026-12-19 lors des sondes de 08:2x et de 09:55 | carte NRT du 2026-12-19 (§4) | cohérent |

## 6. Ce qui n'a pas pu être testé

- **Preview Cloudflare des PR** : hôtes `*.oceanor2.pages.dev` non autorisés par le réseau de l'environnement de test.
- **Repli `/api/map` → définitif avec cache de 600 s, en production** : condition non reproductible sur commande (voir §4).
- **Nouvel essai sur 503 en production** : non observable de l'extérieur. Couvert uniquement par les tests unitaires.
- **Charge et concurrence réelles** : volontairement non testées, pour ne pas surcharger le service public ERDDAP.
