# 🚀 Guide de Déploiement Cloudflare pour Oceanor

Ce projet est 100% prêt pour un déploiement instantané sur **Cloudflare Pages** (ou avec Cloudflare Workers).

---

## Option 1 : Déploiement via le tableau de bord Cloudflare Pages (Recommandé)

1. Connectez-vous à votre compte [Cloudflare Dashboard](https://dash.cloudflare.com/).
2. Rendez-vous dans **Workers & Pages** > **Create application** > onglet **Pages** > **Connect to Git**.
3. Sélectionnez votre dépôt GitHub (`Oceanor`).
4. Définissez les paramètres de build :
   - **Framework preset** : `Vite`
   - **Build command** : `npm run build`
   - **Build output directory** : `dist`
   - **Root directory** : `/`
5. Cliquez sur **Save and Deploy**.

> ✨ **Fonctions Cloudflare Edge incluses** : Cloudflare détectera automatiquement le dossier `functions/api/` et déploiera les fonctions serverless de proxy NOAA ERDDAP sur l'ensemble de son réseau mondial, avec mise en cache edge intégrée (12 à 24h).

---

## Option 2 : Déploiement direct en ligne de commande via Wrangler

Si vous souhaitez déployer directement depuis votre terminal sans connecter Git :

```bash
# 1. Compiler l'application
npm run build

# 2. Déployer sur Cloudflare Pages avec Wrangler
npx wrangler pages deploy dist --project-name oceanor
```

---

## 🛠 Ce qui a été mis à jour par rapport à l'ancienne version GitHub Pages :

1. **Suppression du chemin GitHub Pages (`base: '/Oceanor/'`)** :
   - L'application est désormais servie depuis la racine `/`.
   - Tous les actifs statiques, manifestes et le Service Worker utilisent des chemins racines absolus.

2. **Résolution du bug bloquant des coordonnées ERDDAP** :
   - Les longitudes sont désormais exprimées en degrés Est ($0^\circ$ à $360^\circ$) conformément aux spécifications du dataset NOAA OISST v2.1, éliminant les erreurs HTTP 404.

3. **Proxy Edge Cloudflare Functions (`functions/api/[[route]].ts`, logique dans `server/oceanApi.ts`)** :
   - Plus besoin de déployer un serveur Express séparé sur Render ou Railway.
   - Requêtes légères grâce à un échantillonnage spatial et temporel adaptatif (temps de réponse < 2s).
   - En-têtes `Cache-Control` pour tirer parti du CDN mondial Cloudflare.

4. **Service Worker PWA unifié (`public/sw.js`)** :
   - Scope `/` compatible tous domaines.
   - Cache shell et cache données avec stratégie Network-First / Cache fallback.

5. **Mode Hors-Ligne & Fallback intégré** :
   - Les données en cache sont immédiatement réinjectées dans l'interface en mode hors-ligne.
   - En cas d'indisponibilité momentanée du serveur NOAA, un dataset synthétisé calibré sur la climatologie OISST v2.1 assure la continuité de service.
