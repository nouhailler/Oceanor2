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
  }
};

export const TIME_RANGES: Record<string, TimeRangeOption> = {
  '1year': {
    id: '1year',
    label: '1 an',
    days: 365,
    stepDays: 3,
    spatialStride: 4,
    description: 'Évolution sur les 12 derniers mois (résolution 3 jours)'
  },
  '5years': {
    id: '5years',
    label: '5 ans',
    days: 365 * 5,
    stepDays: 7,
    spatialStride: 6,
    description: 'Cycle quinquennal complet (résolution hebdomadaire)'
  },
  '10years': {
    id: '10years',
    label: '10 ans',
    days: 365 * 10,
    stepDays: 14,
    spatialStride: 8,
    description: 'Tendance décennale (résolution bi-hebdomadaire)'
  },
  all: {
    id: 'all',
    label: 'Historique',
    days: null,
    stepDays: 30,
    spatialStride: 10,
    description: 'Série chronologique NOAA OISST v2.1 complète depuis 1982 (résolution mensuelle)'
  }
};
