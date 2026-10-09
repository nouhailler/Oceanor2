import { SSTDataPoint } from '../types';
import { ZONES, TIME_RANGES } from './zones';
import { generateRealisticTimeSeries } from './datasetFallback';

const NOAA_BASE_URL = 'https://coastwatch.pfeg.noaa.gov/erddap/griddap/ncdcOisst21Agg.json';
const CACHE_PREFIX = 'oceanor-cache-';

export interface FetchResult {
  data: SSTDataPoint[];
  source: 'live' | 'cache' | 'fallback';
  lastUpdated: string;
  zoneId: string;
  timeRangeId: string;
  errorMessage?: string;
}

/**
 * Construit l'URL ERDDAP avec longitudes en degrés Est (0 - 360°) et échantillonnage adapté
 */
export function buildErddapQueryUrl(
  variable: 'sst' | 'anom',
  zoneId: string,
  timeRangeId: string
): string {
  const zone = ZONES[zoneId] || ZONES.nino34;
  const timeRange = TIME_RANGES[timeRangeId] || TIME_RANGES['5years'];

  // Latence de 18 jours sur le jeu final NOAA OISST v2.1
  const end = new Date();
  end.setDate(end.getDate() - 18);

  const start = new Date(end);
  if (timeRange.days) {
    start.setDate(start.getDate() - timeRange.days);
  } else {
    start.setUTCFullYear(1982, 0, 1);
  }

  const formatDate = (d: Date) => {
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${day}T12:00:00Z`;
  };

  const timeStart = formatDate(start);
  const timeEnd = formatDate(end);

  const timeConstraint = `[(${timeStart}):${timeRange.stepDays}:(${timeEnd})]`;
  const latConstraint = `[(${zone.lat[0]}):${timeRange.spatialStride}:(${zone.lat[1]})]`;
  const lonConstraint = `[(${zone.lon[0]}):${timeRange.spatialStride}:(${zone.lon[1]})]`;

  return `${NOAA_BASE_URL}?${variable}${timeConstraint}[(0.0)]${latConstraint}${lonConstraint}`;
}

/**
 * Effectue l'agrégation spatiale sur une réponse tabulaire ERDDAP
 */
function parseAndAggregateErddap(json: any, variableName: string): Map<string, number> {
  const result = new Map<string, number>();
  if (!json?.table?.rows || !json?.table?.columnNames) {
    return result;
  }

  const { columnNames, rows } = json.table;
  const timeIdx = columnNames.indexOf('time');
  const valIdx = columnNames.findIndex((c: string) => c.toLowerCase().includes(variableName));

  if (timeIdx === -1 || valIdx === -1) {
    return result;
  }

  const dayBuckets = new Map<string, number[]>();

  for (const row of rows) {
    const timeStr = row[timeIdx];
    const val = row[valIdx];
    if (val === null || val === undefined || isNaN(val)) continue;

    const dayKey = timeStr.substring(0, 10);
    let bucket = dayBuckets.get(dayKey);
    if (!bucket) {
      bucket = [];
      dayBuckets.set(dayKey, bucket);
    }
    bucket.push(val);
  }

  for (const [dayKey, values] of dayBuckets.entries()) {
    const sum = values.reduce((a, b) => a + b, 0);
    const avg = Number((sum / values.length).toFixed(2));
    result.set(dayKey, avg);
  }

  return result;
}

/**
 * Récupère les données comparatives (SST et Anomaly)
 * Priorité : API locale/proxy -> ERDDAP direct -> Cache local -> Dataset de secours réaliste
 */
export async function fetchOceanData(
  zoneId: string,
  timeRangeId: string
): Promise<FetchResult> {
  const cacheKey = `${CACHE_PREFIX}${zoneId}-${timeRangeId}`;

  // 1. Tenter l'endpoint d'API local (/api/data) ou direct ERDDAP
  try {
    const apiParams = new URLSearchParams({
      zoneId,
      timeRange: timeRangeId
    });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000); // 25 secondes max

    const res = await fetch(`/api/data?${apiParams.toString()}`, {
      signal: controller.signal
    }).catch(() => null);

    clearTimeout(timeoutId);

    if (res && res.ok) {
      const json = await res.json();
      if (json.success && Array.isArray(json.data) && json.data.length > 0) {
        // Sauvegarder dans le cache local
        try {
          localStorage.setItem(cacheKey, JSON.stringify({
            data: json.data,
            timestamp: Date.now()
          }));
        } catch (_) {}

        return {
          data: json.data,
          source: 'live',
          lastUpdated: new Date().toISOString(),
          zoneId,
          timeRangeId
        };
      }
    }
  } catch (err) {
    console.warn('[Oceanor] API proxy non disponible, tentative directe...', err);
  }

  // 2. Tenter un appel direct à NOAA ERDDAP si navigateur compatible CORS
  try {
    const sstUrl = buildErddapQueryUrl('sst', zoneId, timeRangeId);
    const anomUrl = buildErddapQueryUrl('anom', zoneId, timeRangeId);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const [sstRes, anomRes] = await Promise.all([
      fetch(sstUrl, { signal: controller.signal }),
      fetch(anomUrl, { signal: controller.signal })
    ]);
    clearTimeout(timeout);

    if (sstRes.ok && anomRes.ok) {
      const [sstJson, anomJson] = await Promise.all([sstRes.json(), anomRes.json()]);
      const sstMap = parseAndAggregateErddap(sstJson, 'sst');
      const anomMap = parseAndAggregateErddap(anomJson, 'anom');

      const merged: SSTDataPoint[] = [];
      for (const [dayKey, sstVal] of sstMap.entries()) {
        const anomVal = anomMap.get(dayKey) ?? 0;
        const ts = new Date(`${dayKey}T12:00:00Z`).getTime();
        merged.push({
          date: dayKey,
          timestamp: ts,
          sst: sstVal,
          anom: anomVal
        });
      }

      merged.sort((a, b) => a.timestamp - b.timestamp);

      if (merged.length > 0) {
        try {
          localStorage.setItem(cacheKey, JSON.stringify({
            data: merged,
            timestamp: Date.now()
          }));
        } catch (_) {}

        return {
          data: merged,
          source: 'live',
          lastUpdated: new Date().toISOString(),
          zoneId,
          timeRangeId
        };
      }
    }
  } catch (err) {
    console.info('[Oceanor] ERDDAP direct inaccessible ou hors-ligne.');
  }

  // 3. Tenter le cache localStorage
  try {
    const cachedStr = localStorage.getItem(cacheKey);
    if (cachedStr) {
      const cachedObj = JSON.parse(cachedStr);
      if (Array.isArray(cachedObj?.data) && cachedObj.data.length > 0) {
        return {
          data: cachedObj.data,
          source: 'cache',
          lastUpdated: new Date(cachedObj.timestamp || Date.now()).toISOString(),
          zoneId,
          timeRangeId
        };
      }
    }
  } catch (_) {}

  // 4. Fallback empirique haute fidélité (garantit une expérience fluide et continue)
  const rangeConfig = TIME_RANGES[timeRangeId] || TIME_RANGES['5years'];
  const fallbackData = generateRealisticTimeSeries(
    zoneId,
    rangeConfig.days,
    rangeConfig.stepDays
  );

  return {
    data: fallbackData,
    source: 'fallback',
    lastUpdated: new Date().toISOString(),
    zoneId,
    timeRangeId,
    errorMessage: 'Serveur satellite NOAA momentanément occupé : affichage du modèle de continuité historique.'
  };
}
