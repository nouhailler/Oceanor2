export interface GeographicZone {
  id: string;
  name: string;
  shortName: string;
  ocean: string;
  description: string;
  lat: [number, number]; // [minLat, maxLat]
  lon: [number, number]; // [minLon, maxLon] in degrees East (0 - 360)
  displayLon: string;    // Human-friendly (e.g. 170°W - 120°W)
  displayLat: string;    // Human-friendly (e.g. 5°S - 5°N)
  scientificSignificance: string; // Explication scientifique approfondie
  climateImpact: string;          // Conséquences météorologiques globales
  typicalRange: string;           // Plage habituelle de température (°C)
  keyPhenomena: string;           // Phénomènes clés (ex: El Niño, AMOC, PDO)
}

export interface TimeRangeOption {
  id: string;
  label: string;
  days: number | null; // null = all
  stepDays: number;
  spatialStride: number;
  description: string;
}

export interface SSTDataPoint {
  date: string;       // ISO string YYYY-MM-DD
  timestamp: number;  // epoch ms
  sst: number;        // °C
  anom: number | null; // °C vs baseline 1991-2020 (null si donnée manquante/non calculée)
}

export interface EnsoObservation {
  isNino34Zone: boolean;
  pointAnomaly: number | null;
  interpretation: 'compatible-chaud' | 'compatible-froid' | 'neutre' | 'non-applicable';
  interpretationLabel: string;
  threeMonthMeanAnom: number | null;
  threeMonthDaysCount: number;
  oniThresholdMet: 'chaud' | 'froid' | 'neutre' | null;
  officialDiagnosisNote: string;
}

export interface OceanMetrics {
  currentSST: number | null;  // Température moyenne estimée de la zone à la dernière date disponible (°C)
  currentAnom: number | null; // Écart moyen estimé à la normale trentenaire pour la zone (°C)
  minSST: number | null;
  maxSST: number | null;
  avgSST: number | null;
  ensoStatus: 'el-nino' | 'la-nina' | 'neutre'; // Conservé pour rétro-compatibilité
  ensoObservation?: EnsoObservation;
  
  // Évolution temporelle récente rigoureuse (fenêtre temporelle réelle en jours)
  thirtyDayTrend: number | null;        // Conservé pour rétro-compatibilité (= anomChange)
  rawSstChange: number | null;          // Variation brute de température moyenne (°C, cycle saisonnier inclus)
  anomChange: number | null;            // Variation de l'anomalie moyenne (°C, cycle saisonnier soustrait)
  comparisonDaysSpan: number | null;    // Nombre exact de jours entre les deux points comparés (ex: 30, 28, 31)
  comparisonReferenceDate: string | null; // Date de début de la comparaison (YYYY-MM-DD)
  comparisonEndDate: string | null;       // Date de fin de la comparaison (YYYY-MM-DD)
  
  // Tendance climatique statistique de fond (pluriannuelle)
  longTermTrendSlopePerDecade: number | null; // Pente décennale en °C/décennie (si série >= 3 ans)
  isLongTermSignificant: boolean;             // Vrai si la durée d'observation >= 3 ans
  
  recordDate: string | null;            // Dernière date de données disponibles (YYYY-MM-DD)
  totalPoints: number;
}
