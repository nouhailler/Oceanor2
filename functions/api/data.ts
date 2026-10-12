/**
 * Cloudflare Pages Function pour /api/data
 * Proxy Edge haute performance vers NOAA ERDDAP CoastWatch
 */

interface ZoneDef {
  lat: [number, number];
  lon: [number, number]; // degrés Est 0-360
}

const ZONES: Record<string, ZoneDef> = {
  nino34: { lat: [-5, 5], lon: [190, 240] },
  global: { lat: [-60, 60], lon: [0.125, 359.875] },
  northAtlantic: { lat: [0, 60], lon: [280, 360] },
  tropicalPacific: { lat: [-20, 20], lon: [180, 280] },
  northPacific: { lat: [0, 60], lon: [180, 260] },
  mediterranean: { lat: [30, 46], lon: [0, 36] },
  northSea: { lat: [51, 62], lon: [0, 10] },
  southernOcean: { lat: [-70, -50], lon: [0.125, 359.875] }
};

const TIME_RANGES: Record<string, { days: number | null; stepDays: number; spatialStride: number }> = {
  '1year': { days: 365, stepDays: 3, spatialStride: 4 },
  '5years': { days: 365 * 5, stepDays: 7, spatialStride: 6 },
  '10years': { days: 365 * 10, stepDays: 14, spatialStride: 8 },
  all: { days: null, stepDays: 30, spatialStride: 10 }
};

const getOptimalSpatialStride = (latSpan: number, timeRangeId: string): number => {
  if (latSpan <= 15) return timeRangeId === 'all' ? 4 : 2; // 0.5° (2 mailles)
  if (latSpan <= 40) return timeRangeId === 'all' ? 6 : 4; // 1.0° (4 mailles)
  if (timeRangeId === '1year') return 4; // 1.0°
  if (timeRangeId === '5years') return 6; // 1.5°
  return 8; // 2.0°
};

export async function onRequestOptions(): Promise<Response> {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '86400'
    }
  });
}

export async function onRequestGet(context: any): Promise<Response> {
  const url = new URL(context.request.url);
  const zoneId = url.searchParams.get('zoneId') || 'nino34';
  const timeRangeId = url.searchParams.get('timeRange') || '5years';

  const zone = ZONES[zoneId] || ZONES.nino34;
  const range = TIME_RANGES[timeRangeId] || TIME_RANGES['5years'];
  const latSpan = Math.abs(zone.lat[1] - zone.lat[0]);
  const stride = getOptimalSpatialStride(latSpan, timeRangeId);

  const end = new Date();
  end.setDate(end.getDate() - 18);

  const start = new Date(end);
  if (range.days) {
    start.setDate(start.getDate() - range.days);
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

  const timeConstraint = `[(${timeStart}):${range.stepDays}:(${timeEnd})]`;
  const latConstraint = `[(${zone.lat[0]}):${stride}:(${zone.lat[1]})]`;
  const lonConstraint = `[(${zone.lon[0]}):${stride}:(${zone.lon[1]})]`;

  const erddapBase = 'https://coastwatch.pfeg.noaa.gov/erddap/griddap/ncdcOisst21Agg.json';
  const sstUrl = `${erddapBase}?sst${timeConstraint}[(0.0)]${latConstraint}${lonConstraint}`;
  const anomUrl = `${erddapBase}?anom${timeConstraint}[(0.0)]${latConstraint}${lonConstraint}`;

  try {
    const [sstRes, anomRes] = await Promise.all([
      fetch(sstUrl, { headers: { 'User-Agent': 'Oceanor-Cloudflare/2.0' } }),
      fetch(anomUrl, { headers: { 'User-Agent': 'Oceanor-Cloudflare/2.0' } })
    ]);

    if (!sstRes.ok || !anomRes.ok) {
      return new Response(JSON.stringify({
        success: false,
        error: `NOAA ERDDAP status: sst=${sstRes.status}, anom=${anomRes.status}`
      }), {
        status: 502,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
      });
    }

    const [sstJson, anomJson]: [any, any] = await Promise.all([sstRes.json(), anomRes.json()]);

    const aggregate = (json: any, varName: string) => {
      const map = new Map<string, number>();
      if (!json?.table?.rows || !json?.table?.columnNames) return map;
      const { columnNames, rows } = json.table;
      const timeIdx = columnNames.indexOf('time');
      const latIdx = columnNames.findIndex((c: string) => c.toLowerCase().includes('lat'));
      const valIdx = columnNames.findIndex((c: string) => c.toLowerCase().includes(varName));
      if (timeIdx === -1 || valIdx === -1) return map;

      const buckets = new Map<string, { sumWeighted: number; sumWeight: number }>();
      for (const row of rows) {
        const val = row[valIdx];
        if (val === null || val === undefined || isNaN(val)) continue;

        let weight = 1.0;
        if (latIdx !== -1) {
          const latVal = Number(row[latIdx]);
          if (!isNaN(latVal)) {
            weight = Math.max(0.0001, Math.cos((latVal * Math.PI) / 180));
          }
        }

        const d = row[timeIdx].substring(0, 10);
        let b = buckets.get(d);
        if (!b) {
          b = { sumWeighted: 0, sumWeight: 0 };
          buckets.set(d, b);
        }
        b.sumWeighted += val * weight;
        b.sumWeight += weight;
      }

      for (const [d, b] of buckets.entries()) {
        if (b.sumWeight > 0) {
          map.set(d, Number((b.sumWeighted / b.sumWeight).toFixed(2)));
        }
      }
      return map;
    };

    const sstMap = aggregate(sstJson, 'sst');
    const anomMap = aggregate(anomJson, 'anom');

    const result = [];
    for (const [dayKey, sstVal] of sstMap.entries()) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dayKey)) continue;

      // Vérification de la correspondance réelle des dates
      // Ne jamais remplacer une anomalie manquante par 0
      const rawAnom = anomMap.has(dayKey) ? anomMap.get(dayKey) : undefined;
      const anomVal = typeof rawAnom === 'number' && !isNaN(rawAnom) ? rawAnom : null;

      const ts = new Date(`${dayKey}T12:00:00Z`).getTime();
      if (isNaN(ts)) continue;

      result.push({
        date: dayKey,
        timestamp: ts,
        sst: sstVal,
        anom: anomVal
      });
    }

    result.sort((a, b) => a.timestamp - b.timestamp);

    return new Response(JSON.stringify({
      success: true,
      data: result,
      zone: zoneId,
      timeRange: timeRangeId,
      source: 'noaa-erddap',
      generatedAt: new Date().toISOString()
    }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=43200, s-maxage=86400' // Cache Cloudflare 12-24h
      }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({
      success: false,
      error: err?.message || 'Erreur lors du traitement Cloudflare Edge'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
    });
  }
}
