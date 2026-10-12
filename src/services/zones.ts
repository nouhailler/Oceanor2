import { GeographicZone, TimeRangeOption } from '../types';

export const ZONES: Record<string, GeographicZone> = {
  nino34: {
    id: 'nino34',
    name: 'Niño 3.4 (Pacifique Équatorial)',
    shortName: 'Niño 3.4',
    ocean: 'Océan Pacifique Central',
    description: 'Région de référence mondiale officielle pour caractériser les épisodes El Niño et La Niña (indice ONI).',
    lat: [-5, 5],
    lon: [190, 240], // 170°W à 120°W
    displayLat: '5°S – 5°N',
    displayLon: '170°W – 120°W',
    scientificSignificance:
      'La boîte Niño 3.4 capture l\'équilibre fragile entre les alizés d\'est et la thermocline océanique équatoriale. Une anomalie de température ici modifie la convection atmosphérique tropicale et la circulation de Walker.',
    climateImpact:
      'Épisodes El Niño (anomalie ≥ +0.5°C) : sécheresses sévères en Australie et Asie du Sud-Est, inondations au Pérou/Chili, adoucissement hivernal en Amérique du Nord. La Niña (≤ -0.5°C) intensifie les ouragans atlantiques.',
    typicalRange: '25.0 °C à 29.8 °C',
    keyPhenomena: 'Oscillation Australe ENSO (El Niño / La Niña), Ondes de Kelvin océaniques, Circulation de Walker'
  },
  global: {
    id: 'global',
    name: 'Océan Global (60°S – 60°N)',
    shortName: 'Global (60°S-60°N)',
    ocean: 'Moyenne Planétaire',
    description: 'Moyenne de l\'ensemble des mers et océans du globe hors glaces polaires (banquise arctique et antarctique).',
    lat: [-60, 60],
    lon: [0.125, 359.875],
    displayLat: '60°S – 60°N',
    displayLon: '0° – 360°',
    scientificSignificance:
      'Les océans absorbent plus de 90 % de l\'excédent d\'énergie thermique généré par les gaz à effet de serre. L\'indicateur mondial 60°S-60°N est le thermomètre le plus stable du réchauffement climatique planétaire.',
    climateImpact:
      'L\'élévation de la SST globale amplifie l\'évaporation, renforce l\'intensité des cyclones tropicaux de catégorie 4-5, accélère le blanchissement corallien et modifie les régimes pluviométriques planétaires.',
    typicalRange: '19.5 °C à 21.3 °C',
    keyPhenomena: 'Contenu thermique océanique (OHC), Dilatation thermique marine, Blanchissement des récifs coralliens'
  },
  northAtlantic: {
    id: 'northAtlantic',
    name: 'Atlantique Nord',
    shortName: 'Atlantique Nord',
    ocean: 'Océan Atlantique',
    description: 'Bassin nord-atlantique de l\'équateur aux mers subpolaires, berceau des tempêtes et cyclones.',
    lat: [0, 60],
    lon: [280, 360], // 80°W à 0°
    displayLat: '0° – 60°N',
    displayLon: '80°W – 0°',
    scientificSignificance:
      'Zone motrice de la circulation méridienne de retournement atlantique (AMOC) et du Gulf Stream. Régie par l\'Oscillation Nord-Atlantique (NAO) et la Variabilité Multidécennale Atlantique (AMV).',
    climateImpact:
      'Des eaux de surface anormalement chaudes dans la zone de développement principale (MDR) fournissent le carburant thermique des ouragans majeurs et accentuent les vagues de chaleur estivales en Europe de l\'Ouest.',
    typicalRange: '18.0 °C à 24.5 °C',
    keyPhenomena: 'AMOC (Courants profonds), Canicules marines, Genèse des ouragans tropicaux, Tempêtes tempérées'
  },
  tropicalPacific: {
    id: 'tropicalPacific',
    name: 'Pacifique Tropical',
    shortName: 'Pacifique Tropical',
    ocean: 'Océan Pacifique',
    description: 'Vaste bande équatoriale s\'étendant de la Polynésie aux côtes sud-américaines.',
    lat: [-20, 20],
    lon: [180, 280], // 180° à 80°W
    displayLat: '20°S – 20°N',
    displayLon: '180° – 80°W',
    scientificSignificance:
      'Plus grand réservoir d\'eau chaude de la planète ("Warm Pool" à l\'ouest et "Cold Tongue" à l\'est). Moteur thermique fondamental des transferts d\'humidité et d\'énergie entre les deux hémisphères.',
    climateImpact:
      'Conditionne les moussons asiatiques, les flux de jet-streams subtropicaux et les précipitations sur l\'Amérique centrale et le bassin amazonien.',
    typicalRange: '26.0 °C à 29.5 °C',
    keyPhenomena: 'Warm Pool Indo-Pacifique, Upwelling du Pérou (remontée d\'eaux froides nutritives), Déplacement des cellules de Hadley'
  },
  northPacific: {
    id: 'northPacific',
    name: 'Pacifique Nord',
    shortName: 'Pacifique Nord',
    ocean: 'Océan Pacifique',
    description: 'Zone septentrionale du Pacifique, des tropiques aux eaux subarctiques de l\'Alaska.',
    lat: [0, 60],
    lon: [180, 260], // 180° à 100°W
    displayLat: '0° – 60°N',
    displayLon: '180° – 100°W',
    scientificSignificance:
      'Théâtre de l\'Oscillation Décennale du Pacifique (PDO). Les variations pluriannuelles de température modulent la trajectoire des dépressions polaires et le courant du Kuroshio.',
    climateImpact:
      'Influe directement sur les hivers en Amérique du Nord, le régime de sécheresse en Californie et les écosystèmes halieutiques du saumon dans le Pacifique nord-est ("The Blob").',
    typicalRange: '13.0 °C à 21.0 °C',
    keyPhenomena: 'Oscillation Décennale du Pacifique (PDO), Événements "The Blob" (canicules marines extrêmes), Dépressions des Aléoutiennes'
  },
  mediterranean: {
    id: 'mediterranean',
    name: 'Mer Méditerranée',
    shortName: 'Méditerranée',
    ocean: 'Bassin Méditerranéen',
    description: 'Mer semi-fermée sentinelle du réchauffement climatique mondial et haut-lieu de biodiversité marine.',
    lat: [30, 46],
    lon: [0, 36], // 0° à 36°E (du bassin occidental au bassin levantin)
    displayLat: '30°N – 46°N',
    displayLon: '0° – 36°E',
    scientificSignificance:
      'Véritable laboratoire climatique planétaire, la Méditerranée se réchauffe environ 20 % plus vite que la moyenne mondiale des océans. Son faible volume et son bassin resserré amplifient les canicules marines.',
    climateImpact:
      'Canicules marines répétées, prolifération d\'espèces tropicales invasives (méridionalisation), mortalité massive des herbiers de posidonie et renforcement des épisodes cévenols et méditerranéens à l\'automne.',
    typicalRange: '13.5 °C à 27.5 °C',
    keyPhenomena: 'Canicules marines extrêmes, Épisodes méditerranéens violents, Méridionalisation de la faune, Circulation thermohaline d\'eau profonde'
  },
  northSea: {
    id: 'northSea',
    name: 'Mer du Nord',
    shortName: 'Mer du Nord',
    ocean: 'Atlantique Nord-Est',
    description: 'Mer bordière tempérée froide du nord-ouest de l\'Europe, de la Manche aux fjords de Norvège.',
    lat: [51, 62],
    lon: [0, 10], // 0° à 10°E
    displayLat: '51°N – 62°N',
    displayLon: '0° – 10°E',
    scientificSignificance:
      'Bassin d\'eaux peu profondes très brassé par les marées et les tempêtes boréales. Zone charnière pour la régulation thermique de l\'Europe du Nord-Ouest et les échanges avec l\'Atlantique.',
    climateImpact:
      'Réchauffement accéléré poussant les populations de morue et de poissons d\'eau froide vers le nord, acidification marine et modification du régime des tempêtes hivernales européennes.',
    typicalRange: '5.5 °C à 18.0 °C',
    keyPhenomena: 'Migration septentrionale des stocks halieutiques, Tempêtes hivernales de mer du Nord, Vagues de chaleur marines estivales'
  },
  southernOcean: {
    id: 'southernOcean',
    name: 'Océan Austral (50°S – 70°S)',
    shortName: 'Océan Austral',
    ocean: 'Océan Austral Circumpolaire',
    description: 'Immense ceinture océanique encerclant l\'Antarctique, moteur du grand tapis roulant mondial.',
    lat: [-70, -50],
    lon: [0.125, 359.875],
    displayLat: '70°S – 50°S',
    displayLon: '0° – 360°',
    scientificSignificance:
      'L\'Océan Austral absorbe à lui seul environ 40 % de l\'excédent de CO2 capté par les océans et plus des deux tiers de la chaleur anthropique mondiale grâce au puissant Courant Circumpolaire Antarctique.',
    climateImpact:
      'L\'élévation de sa température fragilise la banquise côtière antarctique, accélère la fonte basale des plateformes de glace glaciaires et perturbe la formation des eaux profondes très denses.',
    typicalRange: '-1.5 °C à 6.0 °C',
    keyPhenomena: 'Courant Circumpolaire Antarctique (ACC), Puits mondial de carbone et de chaleur, Formation d\'eau de fond antarctique (AABW)'
  }
};

export const TIME_RANGES: Record<string, TimeRangeOption> = {
  '1year': {
    id: '1year',
    label: '1 an',
    days: 365,
    stepDays: 3,
    spatialStride: 4, // Indice de grille NOAA (résolution native 0.25°) : stride 4 = 1.0° de résolution spatiale
    description: 'Évolution sur les 12 derniers mois (résolution 3 jours, maille 1.0°)'
  },
  '5years': {
    id: '5years',
    label: '5 ans',
    days: 365 * 5,
    stepDays: 7,
    spatialStride: 4, // stride 4 = 1.0° de résolution spatiale
    description: 'Cycle quinquennal complet (résolution hebdomadaire, maille 1.0°)'
  },
  '10years': {
    id: '10years',
    label: '10 ans',
    days: 365 * 10,
    stepDays: 14,
    spatialStride: 6, // stride 6 = 1.5° de résolution spatiale
    description: 'Tendance décennale (résolution bi-hebdomadaire, maille 1.5°)'
  },
  all: {
    id: 'all',
    label: 'Historique',
    days: null,
    stepDays: 30,
    spatialStride: 8, // stride 8 = 2.0° de résolution spatiale
    description: 'Série chronologique NOAA OISST v2.1 complète depuis 1982 (résolution mensuelle, maille 2.0°)'
  }
};

/**
 * Calcule le pas d'échantillonnage optimal (en nombre d'indices de grille 0.25°)
 * adapté à l'étendue géographique de la zone et à la durée de la série.
 * Pour les zones resserrées (ex: Niño 3.4 : 10° latitude), un pas de 2 à 4 garantit
 * une densité suffisante de mailles. Pour les zones globales, un pas de 4 à 8
 * préserve la fidélité statistique tout en respectant les limites de taille ERDDAP.
 */
export function getOptimalSpatialStride(zoneId: string, timeRangeId: string): number {
  const zone = ZONES[zoneId] || ZONES.nino34;
  const latSpan = Math.abs(zone.lat[1] - zone.lat[0]);
  const lonSpan = Math.abs(zone.lon[1] - zone.lon[0]);

  // Si petite zone (ex: Niño 3.4, 10° lat x 50° lon) : pas serré (stride 2 = 0.5° ou 4 = 1.0°)
  if (latSpan <= 15) {
    return timeRangeId === 'all' ? 4 : 2; // 0.5° (2 mailles) pour séries courtes/moyennes
  }

  // Zone moyenne (ex: Pacifique Tropical, 40° lat)
  if (latSpan <= 40) {
    return timeRangeId === 'all' ? 6 : 4; // 1.0° (4 mailles)
  }

  // Zone globale ou très large (ex: Océan Global 60°S-60°N)
  if (timeRangeId === '1year') return 4; // 1.0°
  if (timeRangeId === '5years') return 6; // 1.5°
  return 8; // 2.0° pour 10 ans et historique complet
}

