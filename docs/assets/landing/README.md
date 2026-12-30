# Images de la page de présentation — provenance

Toutes les images de `public/landing/` sont **fixes**. Aucune n'est une valeur du jour : chaque légende de la page donne la date de la donnée. Aucune ne vient de l'API simulée des tests (`tests/e2e/mock-api.cjs`).

## Captures de l'application (`Capture réelle`)

- **Quand** : 2026-12-30, 17:43–17:48 UTC, avec l'accord de l'utilisateur (requêtes NOAA suspendues depuis le 2026-12-21, `CONTEXT.md` § 11).
- **Comment** : serveur de développement local (`npm run dev`), qui interroge directement la NOAA avec le même code que la production (`server/oceanApi.ts`). La production Cloudflare n'a pas été sollicitée.
- **Requêtes** : 7 appels `/api` distincts, chacun fait une seule fois (le serveur les découpe en une ou plusieurs requêtes NOAA, jusqu'à 6 pour Ma côte) ; les captures suivantes ont rejoué les réponses enregistrées à l'identique.

| Appel | Données reçues |
| --- | --- |
| `/api/map` | carte du **2026-12-28**, jeu provisoire `ncdcOisst21NrtAgg`, grille 2° (copie : `noaa-map-2026-12-28.json`) |
| `/api/data?zoneId=mediterranean&timeRange=5years` | 2021-11-27 → 2026-12-09, jeu définitif, 261 relevés |
| `/api/data?zoneId=global&timeRange=all` | 1982-01-01 → 2026-12-03, jeu définitif, 508 relevés |
| `/api/point?lat=43.20&lon=5.25` (Marseille) | 2025-11-08 → 2026-12-28, jeu provisoire |
| `/api/point?…&part=history` | 1982-01-01 → 2026-11-26, jeu définitif, pas de 30 jours |
| `/api/enso` | ONI 1950 → SON 2026 (NOAA CPC) |
| `/api/ohc` | contenu thermique NCEI, 0–2000 m de 2005 à 2025 |

- **Script** : `captures.cjs` (enregistre puis rejoue). Les PNG obtenus sont convertis en WebP (qualité 80, largeur 1200 à 1600 px, variantes 800 px) avec Pillow.
- Le questionnaire et les Réglages ne contiennent aucune donnée.

## Globes

- `globe-anomalies.webp` (hero, image de partage) : image **NASA Visible Earth « Blue Marble »** (domaine public ; copie 4096 × 2048 du dépôt `vasturiano/three-globe`, MIT) en projection orthographique, avec l'**anomalie NOAA OISST v2.1 du 2026-12-28** (`noaa-map-2026-12-28.json`) superposée sur l'océan, palette identique à la carte de l'application (`ANOM_STOPS`). Les mailles de 2° sont lissées et prolongées de deux mailles vers la côte, puis masquées par le masque d'eau de la NASA.
- `globe-pacific.webp` (appel à l'action) : même image NASA, sans aucune donnée.
- Script : `globe.py` (Python 3, numpy, Pillow).

```bash
python3 docs/assets/landing/globe.py earth-blue-marble.jpg earth-water.png docs/assets/landing/noaa-map-2026-12-28.json public/landing/globe-anomalies.webp 18 -35 1600
```

```bash
python3 docs/assets/landing/globe.py earth-blue-marble.jpg earth-water.png - public/landing/globe-pacific.webp -8 -160 1600
```

## Mettre à jour les images

Refaire les captures demande de nouvelles requêtes NOAA : demander d'abord l'accord de l'utilisateur, puis mettre à jour les dates dans `src/landing/content.ts` (`CAPTURE_DATE`, `MAP_DATE`) et dans les légendes des composants.
