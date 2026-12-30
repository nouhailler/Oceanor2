// Tutoriel débutant d'Oceanor (≈ 10 min). Chaque `narrate` est à la fois affiché et parlé.
// Cibles : attributs data-demo-id posés dans src/ (aucune logique modifiée).
// Données : réponses réelles de l'API Oceanor (NOAA) du 30 décembre 2026, rejouées à l'identique
// (fixtures « réel figé » de video/video.config.ts).
import { defineScenario, type RuntimeStep } from '@nouhailler/video-studio'

export default defineScenario<RuntimeStep>({
  id: 'tutoriel-fr',
  video: {
    title: 'Oceanor : bien débuter',
    description: 'Tutoriel pour débuter avec Oceanor, l’application qui montre l’état de l’océan à partir des données NOAA.',
    language: 'fr',
    voiceEnabled: true,
    resolution: { width: 1920, height: 1080 },
    fps: 30,
    // Heure simulée : soirée du 30 décembre 2026, jour de l'enregistrement des données.
    clock: '2026-12-30T21:30:00+01:00',
    timezone: 'Europe/Paris',
    intro: {
      eyebrow: 'Tutoriel',
      title: 'Oceanor : bien débuter',
      tagline: 'L’état de l’océan, à partir des données de la NOAA',
      narration:
        'Bienvenue dans ce tutoriel consacré à Oceanor. En une dizaine de minutes, vous allez apprendre à lire l’état de l’océan du jour, à trouver la température de l’eau près de chez vous, et à replacer une valeur dans plus de quarante ans de mesures satellites.',
    },
    outro: {
      title: 'À vous de jouer',
      bullets: [
        'Le questionnaire d’accueil adapte l’affichage',
        'Aujourd’hui : la carte et les indicateurs du jour',
        'Ma côte : l’eau d’un lieu, depuis 1982',
        'Réglages : tout réafficher à tout moment',
        'Comprendre : la méthode et le glossaire',
      ],
      links: [
        { label: 'Application', url: 'https://oceanor2.pages.dev/app' },
        { label: 'Code source', url: 'https://github.com/nouhailler/oceanor2' },
      ],
      narration:
        'Vous savez maintenant choisir un profil, lire la carte du jour, consulter votre côte et vérifier une tendance. Oceanor est une application éducative, à ne pas utiliser pour décider d’une sortie en mer. Elle est en ligne sur oceanor2.pages.dev, et son code source est sur GitHub. Merci d’avoir suivi ce tutoriel.',
    },
    firstChapter: 'Présentation d’Oceanor',
  },
  scenario: {
    name: 'tutoriel-fr',
    label: 'Bien débuter avec Oceanor',
    steps: [
      // ── Présentation ─────────────────────────────────────────────────────────
      {
        type: 'narrate',
        text: 'Oceanor affiche l’état de l’océan à partir des seules mesures de la NOAA, l’agence américaine chargée de l’océan et de l’atmosphère : températures de surface par satellite, indice El Niño et chaleur accumulée en profondeur.',
      },
      {
        type: 'narrate',
        text: 'L’application s’adresse aux curieux, aux personnes qui vont en mer, aux enseignants comme aux journalistes. Elle ne montre aucune valeur inventée : si une source ne répond pas, un message le dit clairement.',
      },
      {
        type: 'narrate',
        text: 'Pour ce tutoriel, les réponses de la NOAA du 30 décembre 2026 ont été enregistrées, puis rejouées à l’identique. Les valeurs que vous allez voir correspondent donc à cette date.',
      },
      {
        type: 'highlight',
        target: 'onb-etape-welcome',
        narrate: 'Au premier lancement, Oceanor propose un court questionnaire de six questions. Il sert à choisir un profil d’affichage : certaines parties sont masquées pour commencer, mais les données restent les mêmes. Les réponses restent sur cet appareil.',
      },

      // ── Questionnaire d'accueil ─────────────────────────────────────────────
      {
        type: 'click',
        target: 'onb-suivant',
        narrate: 'Répondons comme une personne qui découvre le sujet. Cliquons sur Commencer.',
        video: { chapter: 'Le questionnaire d’accueil', transition: 'fade' },
      },
      { type: 'click', target: 'onb-activite-curious', narrate: 'Première question : notre activité. Choisissons simple curiosité.' },
      { type: 'click', target: 'onb-suivant', narrate: 'Puis Continuer.' },
      { type: 'click', target: 'onb-niveau-0', narrate: 'Deuxième question : notre niveau. Nous débutons.' },
      { type: 'click', target: 'onb-suivant', narrate: 'On passe à la suite.' },
      {
        type: 'highlight',
        target: 'onb-etape-terms',
        narrate: 'La troisième question liste des termes comme anomalie ou El Niño. Nous n’en cochons aucun : l’application les explique.',
      },
      { type: 'click', target: 'onb-suivant', narrate: 'Continuons.' },
      { type: 'click', target: 'onb-attente-local', narrate: 'Quatrième question : nos attentes. Plusieurs réponses sont possibles. Nous voulons connaître la température de l’eau près de chez nous…' },
      { type: 'click', target: 'onb-attente-warming', narrate: '… et comprendre le réchauffement de l’océan.' },
      { type: 'click', target: 'onb-suivant', narrate: 'Question suivante.' },
      { type: 'click', target: 'onb-ameliorer-knowledge', narrate: 'Cinquième question : ce que nous voulons améliorer. Nos connaissances.' },
      { type: 'click', target: 'onb-suivant', narrate: 'Continuons.' },
      {
        type: 'highlight',
        target: 'onb-etape-useful',
        narrate: 'La sixième question est facultative : on peut juger chaque partie utile ou inutile. Laissons-la telle quelle.',
      },
      { type: 'click', target: 'onb-suivant', narrate: 'Cliquons sur Voir mon profil.' },
      {
        type: 'highlight',
        target: 'onb-etape-result',
        narrate: 'Oceanor propose le profil Découverte et explique pourquoi. Comme nous voulons comprendre le réchauffement, il réaffiche l’onglet Chaleur et l’anomalie annuelle.',
        video: { zoom: 1.15 },
      },
      { type: 'click', target: 'onb-adopter', narrate: 'Adoptons ce profil.' },

      // ── Découverte de l'interface ───────────────────────────────────────────
      {
        type: 'highlight',
        target: 'onglets',
        narrate: 'Voici l’écran Aujourd’hui. En haut, les onglets : Aujourd’hui, Années, Ma côte, Chaleur et Comprendre. Les onglets plus spécialisés sont masqués par notre profil.',
        video: { chapter: 'Découvrir l’interface', transition: 'fade' },
      },
      {
        type: 'highlight',
        target: 'aujourdhui-titre',
        narrate: 'Le titre résume la situation du jour : l’océan mondial est 0,94 degré plus chaud que la normale, calculée sur la période 1991 à 2020. Le relevé date du 29 décembre.',
      },
      {
        type: 'highlight',
        target: 'aujourdhui-indicateurs',
        narrate: 'Quatre indicateurs complètent ce chiffre. Par exemple, 74 % de la surface océanique est plus chaude que la normale.',
      },
      {
        type: 'highlight',
        target: 'carte-du-jour',
        narrate: 'Dessous, la carte mondiale du jour. Chaque case colore l’anomalie : en rouge, l’eau est plus chaude que d’habitude, en bleu, plus froide.',
      },
      {
        type: 'click',
        target: 'carte-mode-sst',
        narrate: 'Le bouton Température affiche plutôt la température réelle de l’eau, des pôles glacés aux tropiques.',
      },
      { type: 'click', target: 'carte-mode-anom', narrate: 'Revenons à l’anomalie, plus parlante pour suivre le réchauffement.' },
      {
        type: 'click',
        target: 'bouton-theme',
        narrate: 'En haut à droite, ce bouton passe du thème sombre au thème clair.',
      },
      { type: 'click', target: 'bouton-theme', narrate: 'Revenons au thème sombre.' },

      // ── Ma côte ────────────────────────────────────────────────────────────
      {
        type: 'navigate',
        target: 'onglet-point',
        narrate: 'Passons à la fonction la plus utile au quotidien : l’onglet Ma côte, pour connaître la température de l’eau en un lieu précis.',
        video: { chapter: 'Ma côte : l’eau près de chez vous', transition: 'slide' },
      },
      {
        type: 'highlight',
        target: 'cote-choix-lieu',
        narrate: 'On peut utiliser sa position, choisir une plage dans la liste, ou cliquer n’importe où sur l’océan.',
      },
      { type: 'type', target: 'cote-recherche', text: 'Mars', narrate: 'Recherchons une plage : tapons les premières lettres de Marseille.' },
      { type: 'click', target: 'lieu-Marseille', narrate: 'La liste se filtre. Choisissons Marseille.' },
      {
        type: 'highlight',
        target: 'cote-indicateurs',
        narrate: 'Le 29 décembre, l’eau était à 15 degrés devant Marseille, soit un degré et demi de plus que la normale de saison.',
      },
      {
        type: 'highlight',
        target: 'cote-indicateurs',
        narrate: 'Les deux cartes de droite donnent du recul : à cette date, le maximum relevé depuis 1982 est de 15,5 degrés, en 2022, et la tendance locale atteint 0,46 degré par décennie.',
      },
      {
        type: 'highlight',
        target: 'cote-13-mois',
        narrate: 'Ce graphique montre les treize derniers mois. La courbe bleue est la température mesurée, les pointillés la normale. On voit tout de suite les périodes plus chaudes que d’habitude.',
      },
      {
        type: 'highlight',
        target: 'cote-chaque-annee',
        narrate: 'Plus bas, le même jour de chaque année depuis 1982 : de quoi comparer cet hiver aux précédents.',
      },
      {
        type: 'highlight',
        target: 'cote-bandes',
        narrate: 'Enfin, les bandes du réchauffement local : une bande par année, du bleu pour les années fraîches au rouge pour les plus chaudes.',
      },

      // ── Années ─────────────────────────────────────────────────────────────
      {
        type: 'navigate',
        target: 'onglet-climate',
        narrate: 'Prenons du recul avec l’onglet Années, qui superpose toutes les années de mesures satellites.',
        video: { chapter: 'Années : le réchauffement depuis 1982', transition: 'slide' },
      },
      {
        type: 'highlight',
        target: 'annees-indicateurs',
        narrate: 'Pour l’océan mondial, le réchauffement atteint 0,19 degré par décennie. À date, 2026 se classe première sur trente-neuf années.',
      },
      {
        type: 'highlight',
        target: 'annees-superposees',
        narrate: 'Chaque fine ligne est une année. L’année en cours est tracée en rouge épais, l’année précédente en bleu vif.',
      },
      {
        type: 'highlight',
        target: 'annees-bandes',
        narrate: 'Les bandes du réchauffement résument la tendance d’un seul coup d’œil : le bleu des années quatre-vingt laisse place à l’orange des années récentes.',
      },
      {
        type: 'highlight',
        target: 'annees-top10',
        narrate: 'Le classement des dix années les plus chaudes, réaffiché pour notre profil, ne contient que des années postérieures à 2014.',
      },

      // ── Réglages et fonctions avancées ──────────────────────────────────────
      {
        type: 'navigate',
        target: 'bouton-reglages',
        narrate: 'Allons plus loin. L’engrenage, en haut à droite, ouvre les réglages.',
        video: { chapter: 'Réglages et fonctions avancées', transition: 'fade' },
      },
      {
        type: 'highlight',
        target: 'reglages-profil-actuel',
        narrate: 'Notre profil actuel est Découverte, ajusté selon nos réponses. On peut refaire le questionnaire à tout moment.',
      },
      {
        type: 'highlight',
        target: 'reglages-parties',
        narrate: 'Plus bas, chaque partie de l’application peut être masquée ou affichée une à une.',
      },
      {
        type: 'click',
        target: 'reglages-tout-afficher',
        narrate: 'Ici, nous choisissons Tout afficher : les onglets Explorer et El Niño apparaissent dans la barre.',
      },
      {
        type: 'navigate',
        target: 'onglet-explorer',
        narrate: 'Ouvrons Explorer. Il présente huit grandes régions océaniques, sur trente jours, un an, cinq ans, dix ans, ou depuis 1982.',
      },
      {
        type: 'highlight',
        target: 'explorer-indicateurs',
        narrate: 'Pour l’océan mondial sur un an, l’écart à la normale est de 0,93 degré, plus chaud que 97 % des relevés de la période.',
      },
      {
        type: 'click',
        target: 'explorer-vue-anom',
        narrate: 'Le graphique peut afficher la température ou, comme ici, l’anomalie, c’est-à-dire l’écart à la normale.',
      },
      {
        type: 'highlight',
        target: 'explorer-episodes',
        narrate: 'Le bloc épisodes de chaleur repère les périodes prolongées au-dessus d’un seuil. Attention : c’est un indicateur simplifié, pas la détection officielle des canicules marines.',
      },
      {
        type: 'highlight',
        target: 'explorer-partager',
        narrate: 'Le bouton Partager copie un lien vers cette vue exacte, région et période comprises. Le bouton voisin exporte les données au format CSV.',
      },
      {
        type: 'navigate',
        target: 'onglet-enso',
        narrate: 'L’onglet El Niño suit le Pacifique équatorial avec l’indice officiel ONI.',
      },
      {
        type: 'highlight',
        target: 'enso-indicateurs',
        narrate: 'À la saison septembre, octobre, novembre 2026, l’indice atteint 2,7 degrés : un épisode El Niño très fort, officiellement établi.',
      },
      {
        type: 'highlight',
        target: 'enso-historique',
        narrate: 'L’historique remonte à 1950 : en rouge les phases chaudes, en bleu les phases froides.',
      },
      {
        type: 'navigate',
        target: 'onglet-heat',
        narrate: 'L’onglet Chaleur regarde sous la surface, jusqu’à deux mille mètres de profondeur.',
      },
      {
        type: 'highlight',
        target: 'chaleur-graphique',
        narrate: 'Ce contenu thermique se mesure en zettajoules. Entre 2005 et 2025, la couche des deux mille premiers mètres en a gagné 224. Les équivalences affichées à côté sont pédagogiques, et signalées comme non mesurées.',
      },

      // ── Exemple pratique : la Méditerranée ─────────────────────────────────
      {
        type: 'navigate',
        target: 'onglet-overview',
        narrate: 'Passons à un exemple complet. Notre question : la Méditerranée est-elle plus chaude que d’habitude, et est-ce nouveau ?',
        video: { chapter: 'Exemple pratique : la Méditerranée', transition: 'fade' },
      },
      {
        type: 'highlight',
        target: 'classement-bassins',
        narrate: 'Sur l’écran Aujourd’hui, le classement des bassins est maintenant visible. La Méditerranée y affiche une anomalie de 0,89 degré.',
      },
      {
        type: 'navigate',
        target: 'classement-mediterranean',
        narrate: 'Un clic sur la Méditerranée ouvre directement sa série dans Explorer.',
      },
      {
        type: 'highlight',
        target: 'explorer-indicateurs',
        narrate: 'Sur les douze derniers mois, voici sa température, la normale à cette date et l’écart entre les deux.',
      },
      {
        type: 'click',
        target: 'explorer-periode-5years',
        narrate: 'Élargissons à cinq ans pour voir si cet écart est passager.',
      },
      {
        type: 'highlight',
        target: 'explorer-indicateurs',
        narrate: 'Sur cinq ans, l’écart le plus récent atteint 1,39 degré, et la tendance linéaire est de 1,72 degré par décennie.',
      },
      {
        type: 'highlight',
        target: 'explorer-chiffres',
        narrate: 'L’encadré Ce que disent les chiffres traduit la série en phrases simples, à partir des mêmes données.',
      },
      {
        type: 'navigate',
        target: 'onglet-climate',
        narrate: 'Pour remonter jusqu’en 1982, retournons dans l’onglet Années…',
      },
      {
        type: 'click',
        target: 'annees-zone-mediterranean',
        narrate: '… et choisissons la Méditerranée.',
      },
      {
        type: 'highlight',
        target: 'annees-bandes',
        narrate: 'Ses bandes du réchauffement répondent à notre question : les années récentes sont nettement plus chaudes que celles des années quatre-vingt.',
      },
      {
        type: 'navigate',
        target: 'onglet-learn',
        narrate: 'Un mot vous échappe ? L’onglet Comprendre explique la méthode, les sources et propose un glossaire.',
      },
      { type: 'type', target: 'glossaire-recherche', text: 'anomalie', narrate: 'Cherchons le mot anomalie.' },
      { type: 'click', target: 'terme-anomalie', narrate: 'Un clic sur la fiche déplie l’explication complète.' },
      {
        type: 'highlight',
        target: 'terme-anomalie',
        narrate: 'L’anomalie est l’écart entre la température observée et la moyenne de la période de référence, pour le même jour de l’année. C’est la clé de lecture de toute l’application.',
      },
    ],
  },
})
