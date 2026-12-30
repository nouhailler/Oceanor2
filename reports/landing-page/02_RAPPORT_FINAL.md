# 02 — Rapport final : page de présentation Oceanor (v3.3.0)

*2026-12-30 · branche `claude/pensive-tesla-qvqnc9` · audit préalable : [01_AUDIT_PREALABLE.md](./01_AUDIT_PREALABLE.md)*

**Statut : fusionné sur `main` le 2026-12-30 (PR #21, `2894077`, rebase) ; CI verte et déploiement Cloudflare Pages réussi. Non vérifié en production.**

## 1. Architecture retenue

Une seule application Vite et un seul `index.html`, aiguillés par chemin dans `src/main.tsx` (logique pure dans `src/lib/entry.ts`) :

| Adresse demandée | Résultat |
| --- | --- |
| `/` | page de présentation (`src/landing/`, module chargé à part) |
| `/#observer` (ancre de section) | page de présentation, défilée à la section |
| `/app`, `/app/`, `/app/index.html` | application, inchangée |
| `/app#/explorer?zone=mediterranean&range=5years` | application, vue Explorer partagée |
| `/#/…` (tout ancien lien partagé) | réécrit en `/app#/…` (`history.replaceState`, sans rechargement) |
| `/` en PWA installée (`display-mode: standalone`) | application |
| chemin inconnu | page de présentation (repli SPA de Cloudflare Pages) |

- **Service worker** : non modifié. Les deux espaces ayant le même HTML, la copie hors ligne rangée sous `/` sert aussi `/app`.
- **Manifeste** : `id: "/"` (égal à l'identité implicite d'avant : les installations existantes restent la même application) et `start_url: "/app"`.
- **Indépendance** : la présentation n'appelle aucune route `/api` et n'importe ni `services/api.ts`, ni `useApi`, ni `lib/analysis.ts` (test unitaire et contrôle navigateur). Elle réutilise `useTheme` et les définitions de `lib/profiles.ts`.
- **Poids** : l'application gagne 1,3 Ko gzip de JS (aiguillage et chargeur de module) et 0,04 Ko gzip de CSS. La présentation : 13,1 Ko de JS et 5,4 Ko de CSS gzip ; images WebP chargées à la demande (globe du hero : 62 Ko en 760 px, 155 Ko en 1400 px).

## 2. Fichiers

**Créés**

| Fichier | Rôle |
| --- | --- |
| `src/lib/entry.ts` | aiguillage `/` ↔ `/app`, `appLink()` |
| `src/landing/LandingPage.tsx` | assemblage, titre, polices Manrope / Inter, apparitions progressives |
| `src/landing/Header.tsx` | navigation fixe semi-transparente, section active, thème, menu mobile |
| `src/landing/Hero.tsx` | section 1 |
| `src/landing/OceanDataSection.tsx` | section 2 |
| `src/landing/FeatureSection.tsx` | section 3 |
| `src/landing/ClimateSection.tsx` | section 4 |
| `src/landing/AudienceProfiles.tsx` | section 5 |
| `src/landing/ScientificTransparency.tsx` | section 6 |
| `src/landing/TechnicalFeatures.tsx` | section 7 |
| `src/landing/CallToAction.tsx` | section 8 |
| `src/landing/Footer.tsx` | section 9 |
| `src/landing/Capture.tsx`, `content.ts`, `landing.css` | figure légendée, liens et dates, styles (préfixe `lp-`) |
| `public/landing/*.webp` (20 fichiers, 1,0 Mo) | captures réelles et globes |
| `docs/assets/landing/README.md`, `captures.cjs`, `globe.py`, `noaa-map-2026-12-28.json` | provenance et reproduction des images |
| `docs/screenshots/landing/*.webp` | captures de la page (ordinateur, mobile, thème sombre) |
| `tests/entry.test.ts`, `tests/e2e/landing.cjs`, `tests/e2e/sw-landing.cjs` | tests |
| `reports/landing-page/01_AUDIT_PREALABLE.md`, `02_RAPPORT_FINAL.md` | rapports |

**Modifiés**

| Fichier | Changement |
| --- | --- |
| `src/main.tsx` | aiguillage avant le premier rendu, présentation en `React.lazy` |
| `src/App.tsx` | lien « Présentation » dans le pied de page (seul changement) |
| `src/index.css` | `@source not "./landing"` |
| `index.html` | titre, description, `canonical`, Open Graph, Twitter, JSON-LD, texte de chargement neutre |
| `public/manifest.json` | `id`, `start_url` |
| `public/og-image.jpg`, `docs/assets/og-image.html` | image de partage dans la nouvelle identité (même adresse, 1200 × 630, 119 Ko) |
| `package.json`, `package-lock.json`, `src/hooks/useAppUpdater.ts`, `public/version.json` | version 3.3.0 |
| `tests/e2e/smoke.cjs`, `tests/e2e/sw-update.cjs` | parcours de l'application sur `/app` |
| `README.md`, `CONTEXT.md`, `CHANGELOG.md` | documentation |

**Non modifiés** : `server/`, `functions/`, `src/services/`, `src/lib/analysis.ts`, `src/lib/profiles.ts`, `src/views/`, `src/components/`, `public/sw.js`, `public/_routes.json`, `public/_headers`.

## 3. Fonctionnalités réalisées

- **Direction artistique** : palette demandée (#061827, #0B3550, #1677A8, #35C6C5, #F1F7FA, gris bleutés), Manrope pour les titres, Inter pour les textes, sections sombres et claires alternées ; en thème sombre, les sections claires passent en bleu profond (#0A2336).
- **9 sections** conformes au cahier des charges, titres et textes repris tels quels. Les quatre indicateurs du hero sont statiques (« Données NOAA », « Depuis 1982 », « 8 régions océaniques », « Gratuite et open source ») : aucune statistique en temps réel.
- **Visuels réels** : 14 captures de l'application, chacune légendée « Capture réelle » avec la date de la donnée. Le globe du hero superpose l'anomalie NOAA réelle du 28 décembre 2026 à l'image NASA Blue Marble, avec l'échelle de couleurs de l'application ; l'image de l'appel à l'action est la même image NASA, sans donnée. Le seul élément non issu de données (un schéma de profondeur) a été retiré pendant la relecture.
- **Transparence** : six engagements, et un tableau « Mesuré / Calculé / Simplifié / Pédagogique » aligné sur la légende de `docs/METHODOLOGIE_SCIENTIFIQUE.md` (lien vers le document sur GitHub).
- **Profils** : les cinq profils, leurs parties masquées et un compteur « n / 14 parties affichées » sont lus dans `lib/profiles.ts`, donc toujours à jour.
- **Expérience** : navigation fixe semi-transparente, section active surlignée, ancres, défilement fluide, apparitions progressives, survols discrets ; tout est désactivé avec `prefers-reduced-motion`. Pas de WebGL.
- **Accessibilité** : un seul `h1`, une section par `h2`, lien d'évitement, focus visible (3 px), menu mobile au clavier (Échap rend le focus), `aria-current`, `aria-pressed`, `aria-expanded`, textes alternatifs descriptifs, contrastes ≥ 4,5:1 mesurés dans les deux thèmes.

## 4. Captures d'écran

| Fichier | Contenu |
| --- | --- |
| [`landing-desktop.webp`](../../docs/screenshots/landing/landing-desktop.webp) | ordinateur 1440 px, hero, thème clair |
| [`landing-desktop-observer-dark.webp`](../../docs/screenshots/landing/landing-desktop-observer-dark.webp) | section « Observer », thème sombre |
| [`landing-desktop-profils.webp`](../../docs/screenshots/landing/landing-desktop-profils.webp) | section « Pour tous » |
| [`landing-desktop-full.webp`](../../docs/screenshots/landing/landing-desktop-full.webp) | page entière, 1440 px (réduite à 1200) |
| [`landing-mobile.webp`](../../docs/screenshots/landing/landing-mobile.webp) | iPhone 13 (390 px) |

## 5. Résultats des tests (2026-12-30, en local)

| Contrôle | Résultat |
| --- | --- |
| `npm run lint` (TypeScript strict) | ✅ aucune erreur |
| `npm test` | ✅ **99/99** : les 89 tests existants (le README en annonçait 85, chiffre antérieur à la v3.2.3) et 10 nouveaux |
| `npm run build` | ✅ |
| `tests/e2e/smoke.cjs` (application, API simulée) | ✅ **38/38**, sur `/app` |
| `tests/e2e/landing.cjs` (présentation) | ✅ **44/44** sur le serveur de développement et ✅ **44/44** sur le build de production (`vite preview`) |
| `tests/e2e/sw-update.cjs` (vrai service worker, 3.2.3 → 3.3.0) | ✅ **4/4** |
| `tests/e2e/sw-landing.cjs` (vrai service worker, hors ligne) | ✅ **5/5** |
| Routage Cloudflare Pages (`wrangler pages dev dist`) | ✅ `/`, `/app`, `/app/`, `/app?x=1`, chemin inconnu → `index.html` 200 ; fichiers statiques servis avec leur type |

Les parcours navigateur utilisent l'**API simulée** : ils valident l'interface et la navigation, **pas** les services NOAA en production. Les captures réelles ont seules interrogé la NOAA (§ 7).

## 6. Vérification des routes

Contrôlées dans `landing.cjs` (URL finale et contenu affiché) :
- `/#/explorer?zone=mediterranean&range=5years` → `/app#/explorer?zone=mediterranean&range=5years`, « Mer Méditerranée » ;
- `/#/cote?lat=43.2&lon=5.25` → `/app#/cote?lat=43.2&lon=5.25`, point chargé ;
- `/#/` → `/app#/` ; `/#/enso` → `/app#/enso` ;
- `/app#/chaleur`, `/app#/climat`, `/app/#/reglages` ouverts directement ;
- `/#observer` reste sur la présentation (ancre, pas un lien d'application) ;
- « Précédent » après une réécriture revient à la vue partagée (pas d'entrée d'historique en trop) ;
- les onglets de l'application restent sous `/app` ; « Explorer Oceanor » mène à `/app#/`, « Présentation » ramène à `/` ;
- les six liens « Ouvrir … » ouvrent chacun la bonne vue ;
- PWA installée simulée : `/` → `/app`.

## 7. Requêtes NOAA

Avec l'accord de l'utilisateur, le 2026-12-30 de 17:43 à 17:48 UTC, depuis le serveur de développement local : 7 appels `/api` distincts, chacun une seule fois, enregistrés puis rejoués pour toutes les captures. La production Cloudflare n'a pas été sollicitée. Détail : [`docs/assets/landing/README.md`](../../docs/assets/landing/README.md).

## 8. Limites restantes

- **Non vérifié en production** : `/` et `/app` sur Cloudflare, PWA réellement installée, aperçus de partage des réseaux sociaux, Lighthouse.
- **Captures figées** au 28–30 décembre 2026 : exactes car datées, mais elles vieillissent ; les refaire demande des requêtes NOAA.
- **Mise à jour depuis la 3.2.3** : un visiteur qui clique « Mettre à jour maintenant » sur `/` sans hash arrive sur la présentation (l'ancienne version recharge la même adresse). Un visiteur habitué à `oceanor2.pages.dev` voit désormais la présentation ; le bouton « Explorer Oceanor » est en tête de page.
- **Métadonnées partagées** : `/` et `/app` reçoivent le même `index.html`, donc les mêmes balises de partage et la même adresse canonique (`/`). L'application continue de poser son propre titre d'onglet.
- **Licence** : MIT annoncée (README, présentation, JSON-LD), mais le dépôt n'a pas de fichier `LICENSE`, et `src/App.tsx` porte un en-tête `SPDX-License-Identifier: Apache-2.0` hérité. À trancher par le détenteur des droits.
- **Polices** : Manrope et Inter sont chargées depuis Google Fonts, comme les polices existantes de l'application.
- **Manifeste** : le nom reste « Oceanor - NOAA SST Dashboard » (non demandé, inchangé).
- Lecteurs d'écran réels (NVDA, VoiceOver) et appareils physiques : non testés (émulation Chromium seulement).

## 9. Déploiement

1. ✅ PR relue ; aperçu Cloudflare de la branche déployé (non contrôlé depuis la session).
2. Sur l'aperçu, vérifier `/`, `/app`, un ancien lien `/#/explorer?zone=mediterranean&range=5years`, et l'absence d'appel `/api` sur `/`.
3. ✅ Fusion sur `main` à la demande de l'utilisateur (2026-12-30, rebase) : l'intégration Git de Cloudflare Pages a publié la production (déploiement réussi).
4. Après publication, avec l'accord de l'utilisateur : contrôles du § 8 en production, et rafraîchissement des aperçus de partage dans les outils de débogage des réseaux sociaux.
5. Ne pas ajouter de `404.html` à la racine du site : il désactiverait le repli SPA dont dépend `/app`.
