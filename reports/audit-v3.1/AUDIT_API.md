# Audit de l'API — v3.1

Code unique : `server/oceanApi.ts`, exposé par `functions/api/[[route]].ts` (Cloudflare Pages, + cache edge) et par le middleware de `vite.config.ts` (développement). Les deux appellent `handleApiRequest` : comportement identique par construction.

| Route | Paramètres | Succès | Erreurs | Tests |
| --- | --- | --- | --- | --- |
| `GET /api/data` | `zoneId` (8 valeurs), `timeRange` (`30days`, `1year`, `5years`, `10years`, `all`) | série `{date, timestamp, sst, anom}` + `dataset`, `resolutionDeg`, `stepDays` | 400 zone/période inconnue ; 502 source, vide, JSON invalide, délai | routeur, URL ERDDAP générée, 502 |
| `GET /api/map` | — | grille `lats`, `lons`, `sst`, `anom` (row-major), `date`, `dataset` | 502 (dont grille vide depuis v3.1) | repli NRT→final, grille vide |
| `GET /api/point` | `lat`, `lon` (décimaux, lon −180..360) | `cell`, `recent`, `history`, `dataset`, `historyDataset` | 400 coordonnées invalides ; 404 aucune maille océanique à ±2° ; 502 | 404, 400, repli de la série récente |
| `GET /api/enso` | — | ONI chronologique | 502 | fichier vide, délai, erreurs non mises en cache |
| `GET /api/ohc` | — | `ohc700`, `ohc2000` (ZJ) | 502 si les deux échouent | dégradation partielle, double échec |
| `GET /api/health` | — | horodatage | — | — |
| autre | — | — | 404 | — |

En-têtes : `Access-Control-Allow-Origin: *`, `Cache-Control` adapté au succès, `no-store` sur erreur.

## Constats

- **Volume** : ≤ 200 000 valeurs par requête ERDDAP (≈ 10–15 Mo JSON au maximum). Le coût CPU du parsing dans une fonction Cloudflare n'a pas été mesuré (non exécuté en conditions réelles) — risque documenté dans `LIMITES_CONNues.md`.
- **Requêtes concurrentes** identiques non dédupliquées (deux requêtes simultanées interrogent deux fois la NOAA avant mise en cache) — impact faible.
- **Recherche de maille** (`/api/point`) : distance euclidienne en degrés sans facteur cos(lat), boîte non circulaire au méridien 0 : la maille retenue peut ne pas être la plus proche à quelques kilomètres près — sans incidence sur la validité des valeurs, la maille utilisée est renvoyée et affichée.
- Défauts corrigés : grille vide (AN-06), repli NRT de la série récente (AN-05), exclusion mer Noire (AN-03).
