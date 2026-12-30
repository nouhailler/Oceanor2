# 01 — Audit préalable à la page de présentation (landing page)

*2026-12-30 · branche `claude/pensive-tesla-qvqnc9`, partie de `main` (`abc6763`, v3.2.3).*

Documents lus en entier : `README.md`, `CONTEXT.md`, `CHANGELOG.md`. Fichiers examinés : `index.html`, `vite.config.ts`, `src/main.tsx`, `src/App.tsx`, `src/lib/router.ts`, `src/index.css`, `src/hooks/*`, `src/components/*`, `public/sw.js`, `public/_headers`, `public/_routes.json`, `public/manifest.json`, `functions/api/[[route]].ts`, `tests/e2e/*`, `docs/assets/og-image.*`.

## 1. Architecture actuelle

- **SPA unique** : React 19, TypeScript strict, Vite 8, Tailwind CSS v4 (jetons de thème dans `src/index.css`, variante `dark` sur la classe `.dark` de `<html>`), icônes `lucide-react`. Aucune bibliothèque de routage ni de graphiques : graphiques SVG maison (`components/charts`), carte mondiale en canvas (`components/WorldMap.tsx`).
- **Un seul HTML** (`index.html`) : script en ligne qui applique le thème avant le premier rendu et désinscrit le service worker en local / iframe ; métadonnées SEO et de partage (Open Graph, Twitter, `og-image.jpg` 1200 × 630) ; polices Google Fonts (Plus Jakarta Sans, JetBrains Mono).
- **Routage par hash** (`src/lib/router.ts`) : `#/`, `#/explorer`, `#/climat`, `#/cote`, `#/enso`, `#/chaleur`, `#/apprendre`, `#/reglages`, paramètres dans la query du hash (`#/explorer?zone=mediterranean&range=5years`). `parse()` ne lit que `location.hash` ; `navigate()` écrit un hash relatif (`history.pushState(null, '', '#/…')`), donc indépendant du chemin de la page.
- **API** : `functions/api/[[route]].ts` (Cloudflare Pages Functions) et le middleware de `vite.config.ts` appellent le même `server/oceanApi.ts`. `_routes.json` n'envoie aux fonctions que `/api/*`.
- **PWA** : `public/sw.js` (`oceanor-v7`) : `/api` réseau seul ; navigation **réseau d'abord**, la réponse HTML étant rangée sous la clé `/` et resservie hors ligne pour **toute** navigation ; autres fichiers en *stale-while-revalidate*. Enregistré par `App.tsx` (hors localhost / iframe). `manifest.json` : `start_url: "/"`, pas d'`id`.

## 2. Points d'entrée

| Entrée | Rôle |
| --- | --- |
| `index.html` | page unique servie pour `/` et, faute de `404.html`, pour tout chemin inconnu (mode SPA de Cloudflare Pages) |
| `src/main.tsx` | `RootErrorBoundary` + `<App />` |
| `src/App.tsx` | coquille de l'application (en-tête, onglets, profil, PWA, mise à jour) |
| `functions/api/[[route]].ts` | API de production |

## 3. Solution retenue

**Une seule application Vite, un seul `index.html`, aiguillage par chemin dans `src/main.tsx`.**

- `/` → page de présentation (`src/landing/`), chargée en **module séparé** (`React.lazy`) : le code de l'application n'est ni modifié ni alourdi.
- `/app` (et `/app/…`) → application existante, **inchangée**, avec ses routes hash : `/app#/explorer?zone=mediterranean&range=5years`.
- **Compatibilité des liens existants** : un lien `https://oceanor2.pages.dev/#/…` (tous les liens partagés à ce jour) est réécrit **avant tout rendu** en `/app#/…` (`history.replaceState`, sans rechargement ni requête). Le hash est conservé à l'identique ; les ancres de la page de présentation (`#comprendre`…) ne commencent pas par `#/` et ne sont pas concernées.
- **PWA installée** : en mode `standalone`, `/` ouvre directement l'application (une installation existante, dont l'adresse de lancement reste `/`, n'arrive donc jamais sur la présentation). Le manifeste reçoit `id: "/"` (identité inchangée : c'est l'identité implicite actuelle) et `start_url: "/app"` pour les nouvelles installations.
- **Cloudflare Pages** : aucun réglage. `/app` n'existe pas en fichier, il reçoit donc `index.html` (mode SPA), comme le serveur de développement et `vite preview`. `_routes.json` et `_headers` restent valables.
- **Service worker** : **aucune modification nécessaire**. Les deux espaces partagent le même `index.html` ; la copie hors ligne rangée sous `/` sert donc aussi `/app`, et l'aiguillage se fait côté client. Les nouveaux fichiers (`/assets/…`) suivent la règle existante.
- **Styles** : la page de présentation a sa propre feuille (`src/landing/landing.css`), chargée avec son module, et ses propres jetons (palette demandée, Manrope / Inter). `src/index.css` exclut `src/landing/` de son analyse Tailwind (`@source not`) pour que le CSS de l'application ne grossisse pas.
- **Indépendance scientifique** : la page de présentation n'importe ni `services/api.ts`, ni `hooks/useApi.ts`, ni `lib/analysis.ts`, et n'appelle aucune route `/api`. Ses visuels sont des **captures datées** de l'application et des images d'archive créditées.

Alternative écartée : `/#/a-propos` (piste notée dans `CONTEXT.md` § 10) : elle garde l'application à `/` mais ne donne pas l'espace `/` demandé, et mélangerait la présentation à la coquille de l'application (en-tête, questionnaire au premier lancement). Alternative écartée : deux HTML (`/index.html`, `/app/index.html`) : le service worker range toute navigation sous `/` ; avec deux pages différentes, la copie hors ligne de l'application pourrait être la présentation, ce qui obligerait à modifier `sw.js`.

## 4. Fichiers concernés

| Fichier | Changement |
| --- | --- |
| `src/main.tsx` | aiguillage `/` ↔ `/app`, réécriture des anciens liens `/#/…`, chargement différé de la présentation |
| `src/lib/entry.ts` (nouveau) | logique pure de l'aiguillage, testée par `node:test` |
| `src/landing/*` (nouveau) | composants `Header`, `Hero`, `OceanDataSection`, `FeatureSection`, `ClimateSection`, `AudienceProfiles`, `ScientificTransparency`, `TechnicalFeatures`, `CallToAction`, `Footer`, `landing.css` |
| `public/landing/*` (nouveau) | images optimisées (captures, globe) |
| `index.html` | titre et description SEO, Open Graph, Twitter, `canonical`, données structurées JSON-LD, écran de chargement neutre |
| `public/manifest.json` | `id: "/"`, `start_url: "/app"` |
| `src/index.css` | `@source not "./landing"` |
| `src/App.tsx` | un lien « Présentation » vers `/` dans le pied de page (aucun autre changement) |
| `docs/assets/og-image.*` | nouvelle image de partage dans l'identité de la présentation |
| `tests/entry.test.ts`, `tests/e2e/landing.cjs` (nouveaux), `tests/e2e/smoke.cjs`, `tests/e2e/sw-update.cjs` | aiguillage, liens profonds, partage ; les parcours existants visent `/app` |
| `README.md`, `CONTEXT.md`, `CHANGELOG.md`, `docs/screenshots/landing/` | documentation et captures |

Non modifiés : `server/`, `functions/`, `src/services/`, `src/lib/analysis.ts`, `src/lib/profiles.ts`, `src/views/`, `public/sw.js`, `public/_routes.json`, `public/_headers`.

## 5. Risques pour l'application existante

| Risque | Mesure |
| --- | --- |
| Un lien partagé `/#/explorer?…` arrive sur la présentation | réécriture en `/app#/…` avant le premier rendu ; tests unitaires et navigateur |
| Une PWA déjà installée s'ouvre sur la présentation | mode `standalone` → application ; `id` du manifeste = identité actuelle |
| Hors ligne, `/app` ne s'ouvre plus | même `index.html` pour les deux espaces : la copie `/` du service worker convient ; vérifié par `sw-update.cjs` sur `/app` |
| Le CSS ou le JS de l'application grossit | présentation en module et feuille séparés ; tailles comparées avant / après |
| Un visiteur habitué tape `oceanor2.pages.dev` et voit la présentation au lieu de « Aujourd'hui » | **voulu** (`/` = présentation) ; bouton « Explorer Oceanor » en tête de page ; à confirmer par l'utilisateur après usage |
| Le titre de la page change pour les robots | le titre SEO demandé est dans `index.html` ; l'application continue de poser son propre titre (`document.title`) |
| Données présentées comme réelles alors qu'elles ne le sont pas | aucune valeur chiffrée « du jour » dans la présentation ; chaque capture porte sa date et sa source ; les captures des tests (API simulée) ne sont **jamais** utilisées comme illustration |

## 6. Point à arbitrer avant l'implémentation

Les captures « réelles » demandées exigent des données NOAA réelles. Or les requêtes vers la production et la NOAA sont **suspendues depuis le 2026-12-21** (`CONTEXT.md` § 11) et les tests navigateur existants n'utilisent que l'API **simulée**, dont les images ne doivent pas illustrer la présentation. La décision est demandée à l'utilisateur.
