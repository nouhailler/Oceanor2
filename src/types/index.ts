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
  anom: number;       // °C vs baseline 1991-2020
}

export interface OceanMetrics {
  currentSST: number | null;
  currentAnom: number | null;
  minSST: number | null;
  maxSST: number | null;
  avgSST: number | null;
  ensoStatus: 'el-nino' | 'la-nina' | 'neutre';
  thirtyDayTrend: number | null;
  recordDate: string | null;
  totalPoints: number;
}
