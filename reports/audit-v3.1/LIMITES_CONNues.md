# Limites connues — v3.1

Limites assumées et documentées à la date du gel. Aucune n'est masquée dans l'interface quand elle change l'interprétation d'une valeur.

## Non vérifié dans cet audit

1. **Appels réels aux sources NOAA** (ERDDAP, CPC, NCEI) : hôtes refusés par le proxy de l'environnement d'audit. Le format des réponses est supposé d'après la documentation des services ; aucune réponse réelle n'a été lue pendant l'audit.
   *Mise à jour 2026-12-21 : levée. Les trois sources ont été interrogées réellement, depuis la production et en direct, avec des recoupements exacts (ONI, OHC, Niño 3.4). Voir `reports/final-validation-v3.1/02_VALIDATION_API_PRODUCTION.md`.*
2. **Format des fichiers NCEI OHC** (présence du fichier annuel 0–2000 m, ordre des colonnes) : non confirmé.
   *Mise à jour 2026-12-21 : levée. `h22-w0-700m.dat` (71 années) et `h22-w0-2000m.dat` (21 années, 2005–2025) ont été lus. Les colonnes YEAR WO WOse NH NHse SH SHse sont conformes au parseur.*
3. **Déploiement Cloudflare** (preview et production) : URL `*.pages.dev` inaccessible depuis l'environnement d'audit.
   *Mise à jour 2026-12-21 : production testée (API et interface). Les previews restent non testées.*
4. **Fonction Cloudflare** : non exécutée (pas de `wrangler`) ; durée CPU du parsing des grandes réponses ERDDAP non mesurée.
5. **Service Worker et mise à jour PWA** en production : non testés (désactivés en développement).
   *Mise à jour 2026-12-21 : Service Worker actif en production, comportement hors ligne vérifié. La mise à jour PWA n'est pas testée.*
6. **Usage mobile tactile** : non testé automatiquement en v3.1.
   *Mise à jour 2026-12-21 : testé en production par émulation iPhone 13 (Playwright). Le débordement à 834 px a été corrigé (PROD-03). Aucun appareil physique n'a été testé.*

## Scientifiques

7. Épisodes de chaleur persistante : méthode simplifiée, **pas** des canicules marines au sens de Hobday et al. (2016) (catégorie D).
8. Tendances par moindres carrés sans intervalle de confiance ni correction d'autocorrélation.
9. Moyennes annuelles et classements calculés sur environ 12 relevés par an (pas de 30 jours sur « Depuis 1982 »).
10. Résolution effective grossière pour les grandes régions et les longues périodes (jusqu'à 12° pour l'océan global depuis 1982) : estimation de la moyenne régionale.
11. Boîtes rectangulaires : Atlantique Nord inclut quelques mailles du Pacifique est et de la baie d'Hudson ; Méditerranée sans la mer d'Alboran ; Mer du Nord sans 0–4°W ; Pacifique Nord limité à l'est de 180°.
12. Températures moyennes polaires incluant la SST sous la glace de mer (convention OISST).
13. Libellés d'intensité ENSO (faible → très fort) : convention courante, non officielle.
14. OHC : incertitude plus forte avant 2005 (avant Argo) ; le rythme affiché dépend de la fenêtre de 15 ans.

## Données et techniques

15. Carte et séries régionales à des dates et jeux différents (NRT pour la carte, définitif pour les séries longues) ; affiché par l'étiquette de source.
16. Ma côte : maille la plus proche recherchée dans ±2° par distance en degrés sans facteur cos(lat) ; maximum « à cette date » sur un échantillon tous les 5 jours.
   *Mise à jour 2026-12-21 (PROD-04, PR #6 à #8) : l'historique est désormais au pas de 30 jours depuis 1982 ; le maximum « à cette date » retient, pour chaque année, le relevé le plus proche de la date à ±15 jours (fenêtre qui franchit le 1er janvier). Les années 1990 ont des jours manquants dans le jeu définitif : 40 à 43 années sur 45 sont couvertes. La recherche de maille est inchangée (±0,5° puis ±2°, distance en degrés sans facteur cos(lat)). Voir `docs/METHODOLOGIE_SCIENTIFIQUE.md` § 3.*
17. Explorer : la dernière date d'une série au pas de N jours peut précéder le dernier jour publié de N−1 jours au plus.
18. Requêtes simultanées identiques non dédupliquées côté serveur.
19. Le parcours navigateur (`tests/e2e/smoke.cjs`) utilise une API **simulée** et n'est pas exécuté en CI.
20. L'étape de déploiement du workflow GitHub (`wrangler-action`) ne s'exécute que si le secret `CLOUDFLARE_API_TOKEN` existe. Elle a été ignorée sur `main` (run 50678095383), donc le secret est absent et l'étape n'a jamais été exécutée. La production est publiée par l'intégration Git Cloudflare.
