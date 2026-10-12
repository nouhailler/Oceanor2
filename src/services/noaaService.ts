import { SSTDataPoint } from '../types';
import { ZONES, TIME_RANGES, getOptimalSpatialStride } from './zones';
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
 * Construit l'URL ERDDAP avec longitudes en degrés Est (0 - 360°) et échantillonnage adapté.
 * Le pas spatial (stride) s'applique aux indices de grille de 0.25° :
 * stride = 2 -> maille 0.5°
 * stride = 4 -> maille 1.0°
 * stride = 6 -> maille 1.5°
 * stride = 8 -> maille 2.0°
 */
export function buildErddapQueryUrl(
  variable: 'sst' | 'anom',
  zoneId: string,
  timeRangeId: string
): string {
  const zone = ZONES[zoneId] || ZONES.nino34;
  const timeRange = TIME_RANGES[timeRangeId] || TIME_RANGES['5years'];
  const stride = getOptimalSpatialStride(zoneId, timeRangeId);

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
  const latConstraint = `[(${zone.lat[0]}):${stride}:(${zone.lat[1]})]`;
  const lonConstraint = `[(${zone.lon[0]}):${stride}:(${zone.lon[1]})]`;

  return `${NOAA_BASE_URL}?${variable}${timeConstraint}[(0.0)]${latConstraint}${lonConstraint}`;
}

/**
 * Effectue l'agrégation spatiale sur une réponse tabulaire ERDDAP
 * avec pondération par le cosinus de la latitude (surface sphérique réelle des cellules).
 * Cela évite la sur-représentation des hautes latitudes par rapport aux zones équatoriales.
 */
function parseAndAggregateErddap(json: any, variableName: string): Map<string, number> {
  const result = new Map<string, number>();
  if (!json?.table?.rows || !json?.table?.columnNames) {
    return result;
  }

  const { columnNames, rows } = json.table;
  const timeIdx = columnNames.indexOf('time');
  const latIdx = columnNames.findIndex((c: string) => c.toLowerCase().includes('lat'));
  const valIdx = columnNames.findIndex((c: string) => c.toLowerCase().includes(variableName));

  if (timeIdx === -1 || valIdx === -1) {
    return result;
  }

  // Buckets journaliers : somme pondérée et somme des poids
  const dayBuckets = new Map<string, { sumWeighted: number; sumWeight: number }>();

  for (const row of rows) {
    const timeStr = row[timeIdx];
    const val = row[valIdx];
    if (val === null || val === undefined || isNaN(val)) continue;

    // Calcul de la pondération cosinus(latitude)
    // À l'équateur (0°), cos = 1.0. À 60°, cos = 0.5.
    let weight = 1.0;
    if (latIdx !== -1) {
      const latVal = Number(row[latIdx]);
      if (!isNaN(latVal)) {
        weight = Math.max(0.0001, Math.cos((latVal * Math.PI) / 180));
      }
    }

    const dayKey = timeStr.substring(0, 10);
    let bucket = dayBuckets.get(dayKey);
    if (!bucket) {
      bucket = { sumWeighted: 0, sumWeight: 0 };
      dayBuckets.set(dayKey, bucket);
    }
    bucket.sumWeighted += val * weight;
    bucket.sumWeight += weight;
  }

  for (const [dayKey, bucket] of dayBuckets.entries()) {
    if (bucket.sumWeight > 0) {
      const avg = Number((bucket.sumWeighted / bucket.sumWeight).toFixed(2));
      result.set(dayKey, avg);
    }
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
        // Validation stricte de la clé de date
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dayKey)) continue;

        // Vérification que les dates de température et d'anomalie correspondent réellement
        // Ne jamais remplacer une anomalie manquante par zéro
        const rawAnom = anomMap.has(dayKey) ? anomMap.get(dayKey) : undefined;
        const anomVal = typeof rawAnom === 'number' && !isNaN(rawAnom) ? rawAnom : null;

        const ts = new Date(`${dayKey}T12:00:00Z`).getTime();
        if (isNaN(ts)) continue;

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

  // 4. Données synthétiques de secours (démonstration uniquement, formules simplifiées lorsque NOAA est inaccessible)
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
    errorMessage: 'Données simulées — démonstration uniquement. La source NOAA est indisponible. Les valeurs affichées ne sont pas des observations mesurées et ne doivent pas être utilisées pour tirer des conclusions climatiques.'
  };
}
