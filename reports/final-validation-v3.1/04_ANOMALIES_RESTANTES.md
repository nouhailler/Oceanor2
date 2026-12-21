# 04 — Anomalies constatées en production et anomalies restantes

Chaque anomalie a été **documentée avant toute correction**. Pour chacune :
1. reproduction en production ;
2. recherche de l'origine dans le code ou chez la source ;
3. décision sur son caractère bloquant ;
4. correctif minimal, accompagné d'un test qui échoue sans le correctif ;
5. vérification locale, puis nouvelle vérification **sur la production déployée**.

Les anomalies dont la correction modifierait une méthode scientifique ou une fonctionnalité **n'ont pas été corrigées**. Elles sont enregistrées comme réserves distinctes.

## Récapitulatif

| ID | Gravité | Composant | Statut |
|---|---|---|---|
| PROD-01 | majeure | API, erreurs 503 passagères de la NOAA | **corrigée**, vérifiée par des tests unitaires ; effet en production non isolable |
| PROD-02 | majeure | API `/api/map`, repli figé 3 h | **corrigée**, vérifiée en production |
| PROD-03 | majeure (mobile) | interface, débordement à 834 px | **corrigée**, vérifiée en production (mobile simulé) |
| PROD-04 | **majeure** (était bloquante) | API `/api/point`, historique trop lent | **corrigée partiellement** sur décision de l'utilisateur (PR #6, #7, #8) : données réelles affichées, mais premier chargement souvent en échec ; voir `06_MA_COTE_PROD04.md` |
| PROD-05 | majeure | trajet Cloudflare → NOAA ERDDAP (522, délais dépassés) | **externe**, non corrigeable dans le code |
| PROD-06 | mineure | `/api/health` sans état des sources | **non corrigée** (conforme à la conception) |
| PROD-07 | mineure | étiquette « à l'instant » | **non corrigée** (contrat client/API) |

---

## PROD-01 — Une erreur 503 passagère d'ERDDAP faisait échouer la requête

- **Constat.** Pendant la campagne A, 10 des 29 échecs de `/api/data` sont des 502 « HTTP 503 (coastwatch.pfeg.noaa.gov) » obtenus en 1 à 8 s. La même requête, rejouée directement vers ERDDAP, répondait souvent 503, 503, puis 200.
- **Origine.** ERDDAP renvoie des 503 intermittents quand il est chargé. `getJson` et `getText` (`server/oceanApi.ts`) abandonnaient dès la première réponse non OK.
- **Bloquante ?** Non, mais elle provoquait des pannes évitables, visibles par l'utilisateur.
- **Correctif** (commit `dfde856`) :
  - un **seul** nouvel essai, après 1,5 s ;
  - uniquement sur 502, 503 ou 504 ;
  - uniquement si la première tentative a duré moins de 10 s, pour rester sous le délai serveur de 45 s.

  Les erreurs 404, 500, les délais dépassés et les échecs lents ne sont pas relancés. Aucune donnée n'est substituée.
- **Tests** (`tests/production-v31.test.ts`, 4 cas) :
  - 503 puis succès → 200, 2 appels ;
  - 503 persistant → 502, 2 appels ;
  - 404 et 500 → 1 appel ;
  - 503 lent → 1 appel.

  Sur le code sans correctif, ces 4 cas échouent.
- **Production.** Le nouvel essai n'est pas observable de l'extérieur, car aucun en-tête ne l'indique. Des 503 restent visibles après correctif (2 cas sur 40 en campagne B). Ils correspondent à une indisponibilité qui a persisté au nouvel essai, ou à une première tentative trop lente pour être relancée.

## PROD-02 — Carte du jour figée 3 h sur le jeu définitif

- **Constat** (campagne A, 08:25 UTC). `/api/map` servait la carte du **2026-11-28** (jeu définitif, en repli) avec `s-maxage=10800`. Le jeu NRT contenait pourtant des données jusqu'au **2026-12-19**. Le repli s'était produit sur des 503 NRT passagers, puis avait été mis en cache 3 h, à la fois dans le cache edge et dans le mémo du worker.
- **Origine.** La durée de cache ne distinguait pas une réponse NRT d'une réponse de repli.
- **Bloquante ?** Non, mais l'accueil affichait une donnée vieille de 23 jours alors qu'une donnée de 2 jours était disponible.
- **Correctif** (commit `dfde856`). Quand la réponse provient du jeu définitif en repli (`map` et `point`) :
  - en-tête `Cache-Control: public, max-age=600, s-maxage=600` ;
  - mémo du worker limité à 600 s.

  Les réponses NRT gardent leur durée normale.
- **Tests** (4 cas) :
  - NRT → `s-maxage=10800` ;
  - repli → en-tête exact à 600 s ;
  - mémo : ancienne carte à 599 s, NRT après 601 s ;
  - NRT toujours en cache après 30 min.
- **Production.** La nouvelle version a servi la carte **NRT du 2026-12-19**, d'abord sur une clé de cache neuve (09:55), puis sur l'URL canonique une fois l'ancienne entrée du cache edge expirée (14:08). Le cache court après repli n'a pas pu être déclenché en production (voir rapport 02 §4).

## PROD-03 — Années et Ma côte élargissaient la page à 834 px sur mobile

- **Constat** (UI-2, iPhone 13 simulé). Une fois le graphique chargé, la vue Années mesurait 834 px pour 390 px d'écran. Le contenu débordait et interceptait le clic sur la barre de navigation du bas.
- **Origine.** `BarChart` et `LineChart` démarrent à 800 px de large (`useState(800)`) puis mesurent leur conteneur (`ResizeObserver`). Dans une grille sans `grid-cols-*` explicite, la colonne implicite prend la largeur minimale du contenu (800 px), ce qui entretient cette largeur.
- **Correctif** (commit `a97b891`). Ajout de `grid-cols-1` à deux grilles :
  - `src/views/ClimateView.tsx` (l. 170) ;
  - `src/views/PointView.tsx` (l. 211).

  Aucun autre changement.
- **Test.** `tests/e2e/smoke.cjs` : iPhone 13, `#/climat` et `#/cote?lat=43.2&lon=5.25`, contrôle `scrollWidth ≤ 391`. Sans correctif : échec à 834/834 px. Avec correctif : 19/19.
- **Production.** UI-3 : 390 px sur les 7 vues (mobile simulé), Années chargée avec ses données.

## PROD-04 — « Ma côte » ne se charge pas en production (RÉSERVE DISTINCTE, NON CORRIGÉE)

> **Mise à jour (2026-12-21, soir).** Sur décision de l'utilisateur, l'historique est passé au pas de 30 jours et les requêtes ont été découpées (PR #6, #7, #8). Ma côte affiche désormais des données réelles en production. Mais le premier chargement d'un point non encore en cache échoue encore souvent : 6 réussites sur 11 appels à 21:36 UTC, et 0 sur 5 à la relance de 21:42. Statut : **corrigée partiellement**. Détails et mesures : `06_MA_COTE_PROD04.md`. Le texte ci-dessous décrit la situation **avant** ces corrections.

- **Constat.** `/api/point` renvoie **502 « Délai dépassé en interrogeant la NOAA »** au bout de 45 à 50 s pour les 4 points océaniques testés (Marseille, Brest, Pacifique équatorial, Sydney), avant comme après correctif. L'interface affiche « Données indisponibles » et précise qu'aucune valeur de substitution n'est montrée.
- **Origine** (mesures directes sur ERDDAP depuis l'environnement de test) :
  - l'historique d'une seule maille de 1982 à aujourd'hui, au pas de 5 jours (`[(1982-01-01):5:last]`, jeu définitif), n'a pas répondu en 180 s, deux fois ;
  - le même historique depuis 2016 répond en 45,5 s (793 lignes, environ 57 ms par pas de temps) ;
  - l'historique complet demande donc environ 190 s, alors que le délai serveur est de 45 s et le délai client de 50 s.

  La lenteur vient de la façon dont ERDDAP lit une série temporelle sur ses fichiers quotidiens. Ce n'est pas un défaut de code.
- **Bloquante ?** **Oui pour la fonctionnalité « Ma côte »**, qui ne peut afficher aucune donnée. Les six autres onglets ne sont pas touchés.
- **Pourquoi elle n'est pas corrigée.** Toute correction efficace modifie la fonctionnalité ou la méthode :
  - échantillonnage plus grossier ;
  - période réduite ;
  - autre calcul du « Maximum à cette date » ;
  - découpage en plusieurs requêtes et assemblage côté client ;
  - précalcul hors ligne.

  La mission interdit d'entreprendre une telle modification pendant la clôture. Elle est consignée ici pour une décision ultérieure.
- **Pistes** (à arbitrer, non réalisées) :
  - (1) historique depuis 1982 au pas de 30 jours en une requête (≈ 30 s, à mesurer) ;
  - (2) découpage par décennies en requêtes parallèles ;
  - (3) agrégat précalculé et mis en cache longue durée.

## PROD-05 — Trajet Cloudflare → NOAA instable (EXTERNE)

- **Constat** :
  - campagne A : 13 erreurs **522** (Cloudflare ne parvient pas à se connecter à `coastwatch.pfeg.noaa.gov`, environ 39 s) et 6 délais dépassés à 45 s ;
  - campagne B : 3 erreurs 522 et 4 délais dépassés sur `/api/data`, surtout sur les séries « depuis 1982 », plus les 4 délais de `/api/point` (PROD-04) ;
  - 14:07 UTC : `/api/map` en 502 au bout de 50 s, alors qu'ERDDAP répondait en 0,4 s depuis l'environnement de test à la même minute.
- **Origine.** Connectivité et charge entre le réseau Cloudflare et le serveur ERDDAP de la NOAA (service public gratuit). Les mêmes requêtes aboutissent souvent par un autre trajet.
- **Corrigeable dans le code ?** Non, sans ajouter une source ou un relais, ce qui est interdit. Le comportement actuel est correct :
  - erreur explicite, `no-store` ;
  - copie locale datée côté client si elle existe ;
  - aucune donnée inventée.

  Le cache edge (3 à 24 h selon la route) atténue le problème dès qu'une requête a réussi.

## PROD-06 — `/api/health` ne vérifie pas les sources (mineure)

`/api/health` renvoie seulement `{ success: true, time }`. Ce comportement est conforme au code et à sa documentation, mais un 200 n'indique **pas** que la NOAA est joignable. Ajouter une vérification des dépendances serait une nouvelle fonctionnalité : non réalisé.

## PROD-07 — « Données NOAA · à l'instant » après un cache HTTP (mineure)

Le client horodate la réponse à sa réception (`fetchedAt` = heure du navigateur). Une réponse servie par le cache HTTP du navigateur ou par le cache edge reçoit donc l'étiquette « à l'instant ». La date de la **mesure** affichée reste exacte. Corriger impose de modifier le contrat client/API : non réalisé (voir rapport 03 §5).

---

## Limites connues mises à jour (`reports/audit-v3.1/LIMITES_CONNues.md`)

- **Limite 1** (appels réels aux sources NOAA jamais observés) : **levée**. ERDDAP, CPC et NCEI ont été interrogés réellement depuis la production et en direct ; recoupements exacts (rapport 02 §5).
- **Limite 2** (format NCEI non confirmé) : **levée**. Les fichiers `h22-w0-700m.dat` et `h22-w0-2000m.dat` ont été lus ; leurs colonnes sont conformes au parseur.
