# 🩺 Diagnostic du 2026-12-30 — « Oceanor ne fonctionne pas » (Ma côte, Nice)

**Contexte.** Capture de l'utilisateur sur `https://oceanor2.pages.dev/#/cote?lat=43.62&lon=7.3` (Nice) : carte de choix du point vide, bloc « Données indisponibles — Délai dépassé en interrogeant la NOAA ».
**Accord de l'utilisateur** pour un diagnostic limité (tests en production suspendus depuis le 2026-12-21) : « oui vas y pour le diagnostique ».
**Fenêtre** : 2026-12-30, 16:24 à 16:27 UTC. Environ 15 requêtes : production (`oceanor2.pages.dev`) et NOAA en direct (`coastwatch.pfeg.noaa.gov`) depuis l'environnement cloud de Claude.
Contenu et structure de chaque réponse contrôlés, pas seulement le code HTTP. Aucun secret n'est utilisé ni consigné.

## 1. Mesures

| Heure (UTC) | Requête | Résultat | Contenu |
|---|---|---|---|
| 16:24:21 | `GET /api/health` | 200 · 0,4 s | `{"success":true,...}` (ne teste pas la NOAA : PROD-06) |
| 16:24:21 | `GET /version.json` | 200 · 0,6 s | `3.2.2` : le correctif PROD-08 est déployé |
| 16:24:22 | `GET /api/map` | 200 · 1,0 s · `cf-cache-status: HIT` | relevé du **2026-12-28**, grille 90 × 180, 10 741 mailles océaniques, SST −1,8 à 32,3 °C, anomalie −8,39 à +7,61 °C |
| 16:24:31 | `GET /api/point?lat=43.62&lon=7.30` | 200 · **13,1 s** | maille 43,625 N / 7,375 E, 401 jours du 2025-11-08 au **2026-12-28** (15,6 °C, +1,85 °C) |
| 16:24:44 | même requête, ×2 | 200 · 0,26 s et 0,20 s | réponse en cache, identique |
| 16:24:55 | `GET /api/point?…&part=history` | **502 · 32,3 s** · `no-store` | `{"success":false,"error":"Délai dépassé en interrogeant la NOAA"}` |
| 16:25:54 | même requête | **502 · 32,3 s** | même erreur |
| 16:26:46 | même requête | 200 · 18,8 s | **509 relevés** du 1982-01-01 au 2026-11-26 (jeu définitif) |
| 16:27 | même requête | 200 · 0,4 s · `cf-cache-status: HIT` | servie depuis le cache Cloudflare (24 h) |
| 16:25 | NOAA en direct : recherche de maille (`sst[(last)][(0.0)][(43.12):1:(44.12)][(6.8):1:(7.8)]`), NRT, définitif, NRT | 200 · **0,67 s, 0,46 s, 0,39 s** | 25 lignes, 15 mailles océaniques ; dernières dates 2026-12-28 (NRT) et 2026-12-13 (définitif) |
| 16:25 | NOAA en direct : une tranche d'historique (1982-1989, pas de 30) | 200 · **4,9 s** | 98 relevés, 11,89 °C au 1982-01-01 |

## 2. Constats

1. **L'application fonctionne** : santé, carte du jour et série récente de Nice répondent avec des données réelles et à jour.
2. **Seul l'historique depuis 1982 échoue**, par intermittence (2 essais sur 3).
3. Les deux échecs durent **32 s**, soit exactement la recherche de maille : `QUICK_LOOKUP` fait 4 essais de 8 s (PR #8). L'échec se produit donc **avant** le chargement de l'historique, dont le délai est de 90 s par tranche.
4. **La NOAA n'est pas en cause** : en direct, la même recherche de maille répond en moins d'une seconde, et une tranche d'historique en 5 s.
5. **Cause** : l'appel d'historique (`part=history`) **refait la recherche de maille**, alors que la série récente vient de la trouver. Le cache mémoire du serveur n'est pas partagé entre les instances Cloudflare, qui traitent souvent les deux appels séparément. Depuis Cloudflare, ces petites requêtes restent parfois sans réponse (PROD-05). Quatre blocages de suite suffisent à faire échouer l'historique.
6. La carte vide de la capture relève vraisemblablement du même blocage, au moment de l'ouverture. Elle répondait au moment du diagnostic ; ce point n'a pas pu être reproduit.
7. Les échecs sont servis en `no-store` : ils ne restent pas en cache. Les succès sont mis en cache 24 h (historique) ou 1 h à 3 h (carte, série récente).

## 3. Corrections (v3.2.3)

- **Serveur** (`server/oceanApi.ts`) : `part=history` accepte `cellLat` et `cellLon`, la maille renvoyée par la série récente. Elle n'est acceptée que si elle est sur la grille OISST (centres à 0,125 + k × 0,25°) et à moins de 2,5° du point demandé ; sinon 400, sans requête NOAA. Avec elle, **aucune recherche de maille** n'est refaite. Sans elle, le comportement est inchangé.
- **Application** (`src/views/PointView.tsx`) : l'historique est demandé une fois la série récente reçue, avec sa maille. En cas d'échec, **un seul nouvel essai automatique**, annoncé (« La NOAA n'a pas répondu au premier essai : nouvel essai en cours… »). Après un second échec, l'erreur réelle s'affiche avec le bouton « Réessayer ».
- Aucune donnée de substitution, aucune source ajoutée, aucun calcul modifié.

## 4. Vérifications (locales)

- `tests/production-v31.test.ts` : 4 tests. Maille transmise : aucune recherche de maille. Recherche de maille bloquée : 502 sans maille, comme en production, et 200 avec. Mailles invalides : 400 sans requête NOAA. Méridien 0.
- `tests/e2e/smoke.cjs` : 3 contrôles. Maille transmise, nouvel essai annoncé puis réussi, deux échecs sans troisième essai. Ils **échouent** avec le code de `main` (`94b6d84`).
- Lint, 89 tests unitaires, build, `smoke.cjs` 38/38 : OK.

## 5. Limites

- **Non vérifié en production** après la correction.
- Les requêtes d'historique elles-mêmes passent toujours par le trajet Cloudflare → NOAA : elles peuvent encore se bloquer (délai de 90 s par tranche). Le nouvel essai automatique en atténue l'effet sans le supprimer. Le seul remède complet, un relais, est exclu par le gel (PROD-05).
- L'historique part désormais **après** la série récente, et non plus en parallèle : jusqu'à environ 13 s de plus au premier chargement d'un point, mais une étape de moins sujette au blocage.
