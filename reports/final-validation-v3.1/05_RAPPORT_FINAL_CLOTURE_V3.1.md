# 05 — Rapport final de clôture opérationnelle Oceanor v3.1

**Date :** 2026-12-21 (UTC).

**Version en production à la clôture :**
- `main` = `ed47718` (v3.1.0, correctifs PROD-01 à PROD-03, et Ma côte corrigée partiellement par les PR #6, #7 et #8, PROD-04) ;
- bundle servi `assets/index-DU4f3gOy.js`, identique au build local de `ed47718`.

**État avant la correction de Ma côte** (celui du statut initial NON CLOTURÉ, sections 1 à 7) :
- `main` = `a97b891` (v3.1.0 et correctifs PROD-01, PROD-02, PROD-03) ;
- bundle servi `assets/index-CzYBchdJ.js`, identique au build local de `a97b891`.

> *Correction du 2026-12-23 : l'en-tête indiquait encore `a97b891` comme version de clôture, en contradiction avec la note de clôture ci-dessous (`ed47718`). Signalé par la revue automatique de la PR #9.*

**Production :** https://oceanor2.pages.dev

# Statut : CLOTURÉ AVEC RÉSERVES

> **Mise à jour du 2026-12-21 au soir.** Le statut était **NON CLOTURÉ** (sections 1 à 7 ci-dessous, conservées telles quelles). Sur décision de l'utilisateur, « Ma côte » a été corrigée (PR #6, #7, #8 ; `06_MA_COTE_PROD04.md`), puis l'utilisateur a demandé la clôture.
>
> **Pourquoi « avec réserves » et pas « non clôturé ».** Les sept onglets affichent désormais des données NOAA réelles en production. Ma côte n'est plus vide : en production, 8 appels sur 12 ont réussi à 20:50 UTC, 6 sur 11 (hors cache) à 21:36 UTC, et les points déjà chargés sont servis par le cache.
>
> **Réserve majeure, à lire avant tout usage public.** Le **premier chargement** d'un point de Ma côte jamais demandé **échoue souvent** : de 1 sur 3 à près de 1 sur 2 selon le moment. Pendant un quart d'heure, il a même échoué à chaque relance (0 sur 5 à 21:42 UTC), alors que la NOAA répondait normalement ailleurs. L'échec est affiché honnêtement, avec un bouton Réessayer et aucune valeur de substitution. La cause se situe dans le trajet Cloudflare → ERDDAP ; elle n'est pas corrigeable dans le code sans stockage ni précalcul. C'est un statut **limite** : si un taux de réussite élevé au premier chargement est exigé pour Ma côte, le statut correct reste NON CLOTURÉ.
>
> **Autres réserves, inchangées :**
> - PROD-05 : séries « depuis 1982 » de l'Explorer souvent en échec au premier chargement ;
> - PROD-06 : `/api/health` ne vérifie pas que les sources NOAA répondent ;
> - PROD-07 : l'étiquette « à l'instant » peut accompagner une réponse servie par un cache ;
> - aucun appareil physique n'a été testé.
>
> Production à la clôture : `main` @ `ed47718`, CI et déploiement Cloudflare verts. Contrôles : lint OK, 69 tests sur 69, build OK, e2e 19/19. Aucun test n'a été lancé après 21:43 UTC, à la demande de l'utilisateur.

---

## Statut initial (avant correction de Ma côte) : NON CLOTURÉ

## 1. Justification

La v3.1 **ne peut pas être déclarée clôturée** : une fonctionnalité visible, **« Ma côte »**, ne fonctionne pas en production (PROD-04).

Les 4 points océaniques testés renvoient 502 « Délai dépassé » au bout de 45 à 50 s, avant comme après les correctifs. La cause est mesurée : l'historique d'une maille depuis 1982 demande environ 190 s à ERDDAP, contre 45 s autorisées.

La rendre fonctionnelle impose un changement fonctionnel ou scientifique : échantillonnage, période ou méthode du « Maximum à cette date ». Ce changement est exclu par le gel fonctionnel. Le rapport d'audit v3.1 posait déjà comme condition de validation que `/api/point?lat=43.3&lon=5.3` réponde `success: true`, et prévoyait « NON VALIDÉ — CORRECTIONS NÉCESSAIRES pour la partie concernée » en cas d'échec.

« CLOTURÉ AVEC RÉSERVES » a été écarté. Une réserve désigne une limite qui n'empêche pas l'usage. Ici, l'un des sept onglets n'affiche **aucune donnée**. Retenir ce statut reviendrait à choisir le statut le plus favorable pour terminer artificiellement.

Le statut n'est pas non plus « VALIDATION IMPOSSIBLE » : la production, les trois sources NOAA et l'interface ont été réellement testées, et les preuves sont dans les rapports 02 et 03.

## 2. Ce qui est validé en production (avec preuves)

| Élément | Verdict | Preuve |
|---|---|---|
| PR #3 fusionnée et vérifiée | VALIDÉ | `d44f912`, CI 50679845369 verte, Cloudflare OK (rapport 01) |
| Correctifs PR #4 déployés | VALIDÉ | `a97b891`, CI 50771287573 verte, Cloudflare OK, bundle identique |
| `/api/enso` | VALIDÉ | 922 saisons, SON 2026 = 2.73, identique au fichier CPC |
| `/api/ohc` | VALIDÉ | 0–700 m 2025 = 228,5 ZJ et 0–2000 m 2025 = 325,3 ZJ, identiques aux fichiers NCEI (format confirmé) |
| `/api/map` | VALIDÉ AVEC RÉSERVES | carte NRT du 2026-12-19 servie après correctif ; 502 passager observé une fois (PROD-05) |
| `/api/data`, ≤ 10 ans | VALIDÉ AVEC RÉSERVES | campagne B : 29/32 succès ; Niño 3.4 recalculé depuis ERDDAP brut, identique (30,07 °C ; +3,52 °C) |
| `/api/data`, « depuis 1982 » | VALIDÉ AVEC RÉSERVES | 2/8 succès en campagne B (servis par le cache edge) ; échecs 522 et délais dépassés externes (PROD-05) |
| Contrôle des paramètres (400/404) | VALIDÉ | 5/5 erreurs attendues reçues |
| `/api/health` | VALIDÉ AVEC RÉSERVES | répond, mais sans état des sources (PROD-06) |
| `/api/point` | **ÉCHEC** | 4/4 délais dépassés (PROD-04) |
| Interface : Aujourd'hui, Explorer (8 régions × 5 périodes), Années, El Niño, Chaleur, Comprendre | VALIDÉ | UI-3, ordinateur et mobile simulé (rapport 03) |
| Interface : Ma côte | **ÉCHEC** (erreur affichée honnêtement) | UI-3 |
| CSV, lien partagé, thème, navigation, Service Worker, copies locales | VALIDÉ | UI-3 |
| Hors ligne : coupure, copie locale datée, retour réseau | VALIDÉ | UI-3 (a) et sonde de 14:09 (b, c) |
| Mobile : aucun débordement horizontal | VALIDÉ (émulation seulement) | 390 px sur les 7 vues |
| Console | VALIDÉ | 0 erreur JavaScript ; seuls les messages « Failed to load resource » liés aux 50x |
| Données réelles uniquement | VALIDÉ | aucune valeur de substitution observée ; erreurs en `no-store` avec message explicite |

## 3. Corrections faites pendant la clôture

Isolées dans la PR https://github.com/nouhailler/Oceanor2/pull/4, en deux commits applicatifs séparés de la documentation.

| ID | Fichiers | Test de non-régression | Vérifié en production |
|---|---|---|---|
| PROD-01 : un nouvel essai sur 502/503/504 rapide | `server/oceanApi.ts` | `tests/production-v31.test.ts` (4 cas, en échec sans correctif) | non observable de l'extérieur |
| PROD-02 : cache de 600 s pour une carte ou un point en repli | `server/oceanApi.ts` | `tests/production-v31.test.ts` (4 cas, en échec sans correctif) | oui (carte NRT) ; cas du repli non déclenchable |
| PROD-03 : `grid-cols-1` sur deux grilles | `src/views/ClimateView.tsx`, `src/views/PointView.tsx` | `tests/e2e/smoke.cjs` (2 contrôles mobiles, en échec sans correctif) | oui (390 px) |

Aucune autre modification de code. Les éléments suivants sont **inchangés** :
- architecture ;
- sources de données ;
- calculs scientifiques ;
- dépendances ;
- secrets.

## 4. Contrôles techniques sur `main` (`a97b891`)

| Contrôle | Résultat |
|---|---|
| `npm run lint` (`tsc --noEmit`) | OK, code de sortie 0 |
| `npm test` | **59/59** |
| `npm run build` | OK, bundle `index-CzYBchdJ.js` = bundle servi en production |
| `tests/e2e/smoke.cjs` (API simulée, serveur de dev) | **19/19** |
| CI GitHub sur `main` | verte (run 50771287573) |
| Secrets | aucun secret, jeton ni valeur de variable d'environnement dans le code ni dans les rapports ; seuls des **noms** de secrets sont cités |

## 5. Non testé

- Appareils physiques, Safari/WebKit, Firefox, installation PWA.
- Previews Cloudflare `*.oceanor2.pages.dev` : réseau de l'environnement de test.
- Repli de `/api/map` vers le jeu définitif avec cache de 600 s, en production : non déclenchable sur commande.
- Nouvel essai sur 503, en production : non observable.
- Géolocalisation acceptée avec une position réelle.
- Accessibilité (lecteur d'écran, clavier).

## 6. Anomalies restantes

Détail dans `04_ANOMALIES_RESTANTES.md`.
- **PROD-04** (bloquante pour Ma côte) : décision fonctionnelle et scientifique à prendre hors gel.
- **PROD-05** (externe) : instabilité Cloudflare → ERDDAP, en particulier sur les séries « depuis 1982 ».
- **PROD-06** et **PROD-07** (mineures).

## 7. Conditions pour passer à « CLOTURÉ AVEC RÉSERVES »

1. Décider et réaliser, hors gel, une correction de PROD-04 : par exemple historique au pas de 30 jours, découpage par décennies ou précalcul. Faire valider l'impact sur « Maximum à cette date » et documenter la méthode dans `docs/METHODOLOGIE_SCIENTIFIQUE.md`.
2. Vérifier en production que `/api/point` répond `success: true` pour au moins Marseille, Brest, Pacifique équatorial et Sydney, et que l'onglet Ma côte affiche ses données.
3. Refaire le parcours G de `03_VALIDATION_INTERFACE_PRODUCTION.md`.
