export interface GeographicZone {
  id: string;
  name: string;
  shortName: string;
  ocean: string;
  description: string;
  lat: [number, number]; // [minLat, maxLat]
  lon: [number, number]; // [minLon, maxLon] in degrees East (0 - 360)
  displayLon: string;    // Human-friendly (e.g. 170°W - 120°W)
  /** Sous-boîtes exclues de la moyenne (même convention lon 0-360). */
  exclude?: { lat: [number, number]; lon: [number, number] }[];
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

export type DataOrigin = 'live' | 'cache';

export interface ZoneSeriesResponse {
  success: true;
  zone: string;
  timeRange: string;
  resolutionDeg: number;
  stepDays: number;
  dataset: string;
  source: string;
  generatedAt: string;
  data: SSTDataPoint[];
}

export interface MapResponse {
  success: true;
  dataset: string;
  resolutionDeg: number;
  source: string;
  generatedAt: string;
  date: string;
  lats: number[];
  lons: number[];
  sst: (number | null)[];
  anom: (number | null)[];
}

export interface PointResponse {
  success: true;
  requested: { lat: number; lon: number };
  cell: { lat: number; lon: number };
  dataset: string;
  historyDataset?: string;
  source: string;
  generatedAt: string;
  recent: SSTDataPoint[];
  /** Toujours vide : l'historique se demande à part (`part=history`, voir PointHistoryResponse). */
  history: SSTDataPoint[];
}

/** `/api/point?…&part=history` : depuis 1982 au pas de 30 jours, jeu définitif. */
export interface PointHistoryResponse {
  success: true;
  requested: { lat: number; lon: number };
  cell: { lat: number; lon: number };
  historyDataset: string;
  source: string;
  generatedAt: string;
  history: SSTDataPoint[];
}

export interface OniPoint {
  season: string;
  year: number;
  total: number;
  anom: number;
}

export interface EnsoResponse {
  success: true;
  source: string;
  url: string;
  generatedAt: string;
  data: OniPoint[];
}

export interface OhcPoint {
  year: number;
  value: number;
  se: number | null;
}

export interface OhcResponse {
  success: true;
  source: string;
  unit: string;
  generatedAt: string;
  ohc700: OhcPoint[];
  ohc2000: OhcPoint[];
}
