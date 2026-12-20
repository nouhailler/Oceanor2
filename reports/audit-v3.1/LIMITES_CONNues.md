# Limites connues — v3.1

Limites assumées et documentées à la date du gel. Aucune n'est masquée dans l'interface quand elle change l'interprétation d'une valeur.

## Non vérifié dans cet audit

1. **Appels réels aux sources NOAA** (ERDDAP, CPC, NCEI) : hôtes refusés par le proxy de l'environnement d'audit. Le format des réponses est supposé d'après la documentation des services ; aucune réponse réelle n'a été lue pendant l'audit.
2. **Format des fichiers NCEI OHC** (présence du fichier annuel 0–2000 m, ordre des colonnes) : non confirmé.
3. **Déploiement Cloudflare** (preview et production) : URL `*.pages.dev` inaccessible depuis l'environnement d'audit.
4. **Fonction Cloudflare** : non exécutée (pas de `wrangler`) ; durée CPU du parsing des grandes réponses ERDDAP non mesurée.
5. **Service Worker et mise à jour PWA** en production : non testés (désactivés en développement).
6. **Usage mobile tactile** : non testé automatiquement en v3.1.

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
17. Explorer : la dernière date d'une série au pas de N jours peut précéder le dernier jour publié de N−1 jours au plus.
18. Requêtes simultanées identiques non dédupliquées côté serveur.
19. Le parcours navigateur (`tests/e2e/smoke.cjs`) utilise une API **simulée** et n'est pas exécuté en CI.
20. L'étape de déploiement du workflow GitHub (`wrangler-action`) ne s'exécute que si le secret `CLOUDFLARE_API_TOKEN` existe. Elle a été ignorée sur `main` (run 50678095383), donc le secret est absent et l'étape n'a jamais été exécutée. La production est publiée par l'intégration Git Cloudflare.
