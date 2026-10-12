import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, Plugin } from 'vite';
import https from 'https';

// Middleware API de développement pour émuler Cloudflare Functions localement
function oceanorDevApiPlugin(): Plugin {
  const ZONES: Record<string, { lat: [number, number]; lon: [number, number] }> = {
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

  const cache = new Map<string, { data: any; time: number }>();

  const fetchErddap = (url: string): Promise<any> => {
    return new Promise((resolve, reject) => {
      const req = https.get(url, { headers: { 'User-Agent': 'Oceanor-Dev/2.0' } }, (res) => {
        let raw = '';
        res.on('data', (chunk) => { raw += chunk; });
        res.on('end', () => {
          if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
            try {
              resolve(JSON.parse(raw));
            } catch (e) {
              reject(new Error('Invalid JSON from NOAA'));
            }
          } else {
            reject(new Error(`NOAA returned HTTP ${res.statusCode}`));
          }
        });
      });
      req.on('error', reject);
      req.setTimeout(25000, () => {
        req.destroy();
        reject(new Error('NOAA timeout'));
      });
    });
  };

  return {
    name: 'oceanor-dev-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url?.startsWith('/api/zones')) {
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const zoneList = Object.entries(ZONES).map(([id, z]) => ({
            id,
            lat: z.lat,
            lon: z.lon
          }));
          res.end(JSON.stringify({ success: true, zones: zoneList }));
          return;
        }

        if (!req.url?.startsWith('/api/data')) {
          return next();
        }

        try {
          const u = new URL(req.url, 'http://localhost:3000');
          const zoneId = u.searchParams.get('zoneId') || 'nino34';
          const timeRangeId = u.searchParams.get('timeRange') || '5years';
          const cacheKey = `${zoneId}_${timeRangeId}`;

          const cached = cache.get(cacheKey);
          if (cached && Date.now() - cached.time < 3600000) { // 1h cache
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('X-Cache', 'HIT');
            res.end(JSON.stringify(cached.data));
            return;
          }

          const zone = ZONES[zoneId] || ZONES.nino34;
          const range = TIME_RANGES[timeRangeId] || TIME_RANGES['5years'];

          // Le dataset NOAA OISST v2.1 Final a 17-18 jours de latence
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
          const latConstraint = `[(${zone.lat[0]}):${range.spatialStride}:(${zone.lat[1]})]`;
          const lonConstraint = `[(${zone.lon[0]}):${range.spatialStride}:(${zone.lon[1]})]`;

          const baseUrl = 'https://coastwatch.pfeg.noaa.gov/erddap/griddap/ncdcOisst21Agg.json';
          const sstUrl = `${baseUrl}?sst${timeConstraint}[(0.0)]${latConstraint}${lonConstraint}`;
          const anomUrl = `${baseUrl}?anom${timeConstraint}[(0.0)]${latConstraint}${lonConstraint}`;

          const [sstJson, anomJson] = await Promise.all([
            fetchErddap(sstUrl),
            fetchErddap(anomUrl)
          ]);

          const aggregate = (json: any, varName: string) => {
            const map = new Map<string, number>();
            if (!json?.table?.rows || !json?.table?.columnNames) return map;
            const { columnNames, rows } = json.table;
            const timeIdx = columnNames.indexOf('time');
            const valIdx = columnNames.findIndex((c: string) => c.toLowerCase().includes(varName));
            if (timeIdx === -1 || valIdx === -1) return map;

            const buckets = new Map<string, number[]>();
            for (const row of rows) {
              const val = row[valIdx];
              if (val === null || val === undefined || isNaN(val)) continue;
              const d = row[timeIdx].substring(0, 10);
              let b = buckets.get(d);
              if (!b) {
                b = [];
                buckets.set(d, b);
              }
              b.push(val);
            }

            for (const [d, vals] of buckets.entries()) {
              const sum = vals.reduce((a, b) => a + b, 0);
              map.set(d, Number((sum / vals.length).toFixed(2)));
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

          const payload = {
            success: true,
            data: result,
            zone: zoneId,
            timeRange: timeRangeId,
            source: 'noaa-erddap'
          };
          cache.set(cacheKey, { data: payload, time: Date.now() });

          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Cache-Control', 'public, max-age=3600');
          res.end(JSON.stringify(payload));
        } catch (err: any) {
          res.statusCode = 502;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({
            success: false,
            error: err?.message || 'Erreur proxy NOAA'
          }));
        }
      });
    }
  };
}

export default defineConfig(() => {
  return {
    base: '/', // Racine absolue pour Cloudflare Pages
    plugins: [react(), tailwindcss(), oceanorDevApiPlugin()],
    resolve: {
      alias: {
        '@': path.resolve('.'),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
