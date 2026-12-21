# 03 — Validation fonctionnelle de l'interface en production

**URL :** https://oceanor2.pages.dev. Chaque parcours clique sur les vrais onglets de l'application et attend les **vraies réponses NOAA** de `/api/*`, sans API simulée.

**Navigateur :** Chromium (Playwright) sans interface graphique. Deux profils :
- **ordinateur** : 1440 × 900 ;
- **mobile simulé** : profil « iPhone 13 » de Playwright (390 × 844, tactile, user-agent iOS).

> **L'émulation mobile ne remplace pas un vrai téléphone.** Elle reproduit la taille d'écran, le tactile et le user-agent, mais pas le moteur Safari/WebKit d'iOS, les performances réelles, le réseau mobile ni le comportement d'installation PWA. **Aucun test n'a été fait sur un appareil physique.**

## 1. Passages réalisés

| Passage | Version | Horaire (UTC) | Usage |
|---|---|---|---|
| UI-1 | `d44f912` | 2026-12-21 matin | **invalidé** : le script utilisait les identifiants de vue comme chemins d'URL et retombait sur l'accueil. Seuls ses résultats El Niño et Explorer sont valables ; ils sont repris par UI-2 |
| UI-2 | `d44f912` (avant correctif) | 2026-12-21 ≈ 09:05–09:11 | a mis en évidence PROD-03 (débordement mobile de 834 px). Le passage mobile s’est arrêté sur ce défaut (clic intercepté) |
| UI-3 | `a97b891` (après correctif, version déployée) | 2026-12-21 09:55:20 → 09:59:28 | **passage de référence**, détaillé ci-dessous |
| Sonde hors ligne | `a97b891` | 2026-12-21 14:09 | refait les cas (b) et (c), faussés dans UI-3 par le banc de test (§4) |

## 2. Résultats UI-3 (ordinateur et mobile simulé)

Les deux profils donnent les mêmes résultats sur toutes les lignes, sauf mention contraire.

| Parcours | Vérification | Ordinateur | Mobile simulé | Preuve / commentaire |
|---|---|---|---|---|
| A — Carte | chargement de l'accueil | OK, 1,86 s | OK, 1,65 s | `/api/map` 200 en 1,1 s / 1,0 s |
| A | indicateurs affichés | OK | OK | « L'océan mondial est +0,92 °C plus chaud que la normale. » |
| A | date et statut des données | OK | OK | « Relevé du 28 novembre 2026 · il y a 23 j », jeu définitif. C'était le repli encore dans le cache edge à 09:55 (voir rapport 02 §4) ; le statut « définitif » affiché est exact |
| A | survol de la carte | OK | OK | une valeur s'affiche |
| B — Régions | 8 régions de l'Explorer | 8/8 OK | 8/8 OK | `/api/data` 200 pour chaque région, 183 points (période par défaut 1 an) |
| C — Historique et tendances | Méditerranée, 5 périodes | 5/5 OK | 5/5 OK | URL `?zone=mediterranean&range=…` mise à jour ; tendance absente pour 30 j et 1 an, affichée à partir de 5 ans (comportement prévu) |
| D — Épisodes de chaleur | libellé | OK | OK | présentés comme « Indicateur simplifié », avec la mention explicite « ce n'est pas la détection officielle des canicules marines (90e percentile local, Hobday et al. 2016) » ; **pas** présentés comme des vagues de chaleur marines au sens de Hobday |
| C — Années | Global depuis 1982 | OK, 200 en 0,2 s | OK, 200 en 0,16 s | servi par le cache edge. Dans UI-2, la même requête avait échoué (502, Cloudflare→NOAA 522, 39 s) avec le message « Données indisponibles » |
| G — Ma côte | géolocalisation refusée | OK | OK | « Autorisation de localisation refusée » |
| G | Marseille (43,20 ; 5,25) | **ÉCHEC** | **ÉCHEC** | `/api/point` 502 après 45,7 s / 45,5 s, « Délai dépassé en interrogeant la NOAA ». L'interface affiche honnêtement « Données indisponibles » et « Aucune valeur de substitution n'est affichée » (PROD-04) |
| E — ENSO | état et ONI | OK | OK | 200 en 0,29 s ; « Épisode El Niño », ONI +2,7 °C, SON 2026 = 2.73, 5/5 saisons |
| F — OHC | 0–700 et 0–2000 m | OK | OK | 0–700 m : 71 ans (→ 2025) ; 0–2000 m : 21 ans (→ 2025) ; formule affichée |
| Comprendre | page méthodologie | OK | OK | |
| Export CSV | Méditerranée depuis 1982 | OK | OK | `oceanor_mediterranean_all.csv`, 507 lignes, de `1982-01-01,15.93,-0.51,16.44` à `2026-11-02,22.05,1.14,20.91` |
| Partage | lien restaurant la vue | OK | OK | `/explorer?zone=mediterranean&range=all` restauré dans un nouvel onglet |
| Thème | bascule et mémorisation | OK | OK | clair → sombre, conservé après rechargement |
| Navigation | 7 onglets | 7/7 | 7/7 | sur mobile, par la barre de navigation du bas |
| Mise en page | aucun débordement horizontal | OK, 7 vues | **OK, 7 vues** | `scrollWidth ≤ innerWidth` (390 px). Avant correctif (UI-2) : Années et Ma côte faisaient 834 px (PROD-03) |
| Historique local | copies `localStorage` | OK | OK | clés `oceanor:v3:/api/…` présentes |
| Service Worker | enregistrement | actif | actif | |
| Hors ligne (a) | coupure réseau complète | OK | OK | badge « Hors ligne » et étiquette « Copie locale du 21/12/2026 09:56:44 » (09:58:48 sur mobile) |
| Hors ligne (b) | échec de `/api/enso` seul | faussé par le banc de test | faussé par le banc de test | voir §4 : refait, **OK** |
| Hors ligne (c) | retour du réseau | faussé par le banc de test | faussé par le banc de test | voir §4 : refait, **OK** |
| Console | erreurs JavaScript (`pageerror`) | 0 | 0 | |
| Console | messages d'erreur | 2 | 2 | « Failed to load resource » : 502 de `/api/point` et 503 renvoyé volontairement par le Service Worker pendant le test hors ligne. Aucune autre erreur |
| Réseau | requêtes `/api` en échec | 1/18 | 1/18 | `/api/point` uniquement |

Captures (non versionnées, dans l'espace de travail du test) : `ui3/desktop-0x-*.png` et `ui3/mobile-0x-*.png`.

## 3. Avant correctif (UI-2) : faits marquants

- **Ordinateur.** Tout est OK, sauf :
  - Années : 502 (522 Cloudflare → NOAA) au bout de 39 s ;
  - Ma côte : aucune réponse en 65 s.

  Dans les deux cas, l'erreur est affichée honnêtement.
- **Mobile simulé.** Années répond 200 en 39,7 s. Mais la page s'étend alors sur **834 px** pour un écran de 390 px. Le clic suivant sur « Ma côte », dans la barre du bas, est intercepté par le contenu (PROD-03).

  Cause : `BarChart` et `LineChart` démarrent à 800 px de large et mesurent ensuite leur conteneur. Dans une colonne de grille implicite, cette largeur minimale s'auto-entretient.

  Correctif : `grid-cols-1` sur les deux grilles concernées (`ClimateView.tsx`, `PointView.tsx`). Il est couvert par un test de non-régression dans `tests/e2e/smoke.cjs` et vérifié en production par UI-3 (390 px sur les 7 vues).

## 4. Hors ligne : cas (b) et (c) refaits

Dans UI-3, le cas (b) affichait « Données NOAA · à l'instant » au lieu de « Copie locale », et le cas (c) ne voyait aucune nouvelle requête.

**Cause : le banc de test, pas l'application.**
- `public/sw.js` relaie lui-même les requêtes `/api/*` (réseau uniquement). Le routage Playwright `page.route` n'intercepte pas les requêtes émises par un Service Worker. La requête « coupée » est donc partie normalement sur le réseau, et la réponse réelle s'est affichée.
- Le cas (c) en découle : la vue affichait des données fraîches, et non une copie locale. Le hook `useApi` ne recharge au retour du réseau que si la vue est en erreur ou sur une copie locale. Aucune requête n'était donc attendue.

**Refait à 14:09 UTC** sur la production, avec le Service Worker bloqué dans le contexte de test (`serviceWorkers: 'block'`) pour que l'interception fonctionne :

| Étape | Résultat |
|---|---|
| 1. Chargement en ligne d'El Niño | « Données NOAA · à l'instant » |
| 2. `/api/enso` coupée (1 requête interceptée) | **« Copie locale du 21/12/2026 14:09:04 »**, indice ONI toujours affiché |
| 3. Événement `online` | **nouvelle requête `/api/enso` HTTP 200** ; étiquette revenue à « Données NOAA · à l'instant » |

Les trois comportements attendus sont **vérifiés en production**. Limite de cette vérification : l'étape 2 a été faite sans Service Worker. Avec le Service Worker, une vraie coupure réseau mène au même chemin : c'est le cas (a), vérifié dans UI-3 avec le Service Worker actif.

## 5. Réserve d'affichage constatée (PROD-07, mineure)

L'étiquette « Données NOAA · à l'instant » donne l'heure de **réception par le navigateur**, pas l'heure de production de la donnée par le serveur. La réponse `/api/*` peut être servie par le cache HTTP du navigateur (`max-age` jusqu'à 3600 s) ou par le cache edge (jusqu'à 24 h selon la route). L'étiquette « à l'instant » peut donc accompagner une réponse produite plus tôt.

La **date de la mesure** affichée (par exemple « Relevé du 28 novembre 2026 ») reste exacte. Seule la fraîcheur de la récupération est surestimée. La corriger demanderait de modifier le contrat API ou client (utiliser `generatedAt`), ce qui sort du périmètre gelé.

## 6. Non testé

- Appareils physiques iOS et Android, Safari/WebKit, Firefox.
- Installation PWA (ajout à l'écran d'accueil).
- Géolocalisation **acceptée** avec une position réelle : seul le refus a été testé. Le lieu prédéfini « Marseille » (`src/data/places.ts`) passe par le même appel `/api/point`.
- Lecteurs d'écran et accessibilité au clavier : non audités dans cette clôture.
