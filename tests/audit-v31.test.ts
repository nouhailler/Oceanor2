/**
 * Tests de l'audit v3.1.
 * Toutes les données ci-dessous sont SYNTHÉTIQUES (construites pour le test) ; les valeurs attendues
 * sont calculées à la main / par une formule indépendante, jamais en rappelant la fonction testée.
 */
import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  boxMeanFromGrid,
  computeGridStats,
  ensoStatus,
  ensoEpisodes,
  linearTrend,
  ohcRate,
  detectWarmEpisodes,
  annualSummaries,
  computeSeriesMetrics
} from '../src/lib/analysis.ts';
import { ZONES } from '../src/services/zones.ts';
import {
  handleApiRequest,
  aggregateZoneTable,
  clearServerCache,
  API_ZONES,
  BLACK_SEA_EXCLUSION,
  DATASET_NRT,
  DATASET_FINAL
} from '../server/oceanApi.ts';
import type { SSTDataPoint } from '../src/types/index.ts';

const DAY = 86_400_000;
const COLS = ['time', 'zlev', 'latitude', 'longitude', 'sst', 'anom'];
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

beforeEach(() => clearServerCache());

// ---------------------------------------------------------------------------
describe('Pondération surfacique', () => {
  it('pondère par cos(latitude) : valeur calculée indépendamment', () => {
    // 2 mailles : 0° (anom 1) et 60°N (anom 4). cos(0)=1, cos(60°)=0,5 -> (1*1 + 4*0,5)/1,5 = 2
    const g = { lats: [0, 60], lons: [10], sst: [20, 5], anom: [1, 4] };
    assert.equal(computeGridStats(g)!.meanAnom, 2);
    // la moyenne arithmétique (2,5) serait fausse
    assert.notEqual(computeGridStats(g)!.meanAnom, 2.5);
  });
  it('moyenne 60°S–60°N exclut les hautes latitudes', () => {
    const g = { lats: [0, 70], lons: [10], sst: [20, 2], anom: [1, 5] };
    assert.equal(computeGridStats(g)!.meanAnom60, 1);
  });
  it('les mailles sans anomalie (terre) ne comptent ni au numérateur ni au dénominateur', () => {
    const g = { lats: [0, 10], lons: [0], sst: [null, 25], anom: [null, 0.6] };
    assert.equal(computeGridStats(g)!.meanAnom, 0.6);
    assert.equal(computeGridStats({ lats: [0], lons: [0], sst: [null], anom: [null] }), null);
  });
});

describe('Région Méditerranée : exclusion de la mer Noire', () => {
  it('la configuration client et serveur est identique', () => {
    assert.deepEqual(ZONES.mediterranean.exclude?.[0], { lat: BLACK_SEA_EXCLUSION.lat, lon: BLACK_SEA_EXCLUSION.lon });
    assert.deepEqual(API_ZONES.mediterranean.exclude?.[0], BLACK_SEA_EXCLUSION);
  });
  it('grille : une maille en mer Noire (43°N, 34°E) est ignorée', () => {
    const g = { lats: [38, 43], lons: [20, 34], sst: [20, 20, 20, 10], anom: [0.5, 0.5, 0.5, 3] };
    const z = ZONES.mediterranean;
    assert.equal(boxMeanFromGrid(g, z.lat, z.lon, z.exclude).anom, 0.5);
    assert.ok((boxMeanFromGrid(g, z.lat, z.lon).anom as number) > 0.5);
  });
  it('série serveur : même exclusion appliquée aux lignes ERDDAP', () => {
    const t = { columnNames: COLS, rows: [['2025-07-01T12:00:00Z', 0, 38, 20, 25, 0.5], ['2025-07-01T12:00:00Z', 0, 43, 34, 24, 3]] };
    assert.equal(aggregateZoneTable(t, API_ZONES.mediterranean.exclude)[0].anom, 0.5);
  });
});

// ---------------------------------------------------------------------------
describe('Tendances et records', () => {
  it('régression : pente connue retrouvée malgré un bruit symétrique', () => {
    // y = 0,02 t + bruit alterné ±0,1 (moyenne nulle, non corrélé à t sur un nombre pair de points)
    const xs = Array.from({ length: 40 }, (_, i) => i);
    const ys = xs.map((x) => 0.02 * x + (x % 2 ? 0.1 : -0.1));
    const t = linearTrend(xs, ys)!;
    assert.ok(Math.abs(t.slope - 0.02) < 0.001);
  });
  it("tendance décennale ignorée si l'anomalie est absente, pas remplacée par 0", () => {
    const t0 = Date.UTC(2015, 0, 1, 12);
    const data: SSTDataPoint[] = Array.from({ length: 300 }, (_, i) => ({
      date: new Date(t0 + i * 7 * DAY).toISOString().slice(0, 10),
      timestamp: t0 + i * 7 * DAY,
      sst: 20,
      anom: i % 3 === 0 ? null : 0.3 // constante : pente attendue 0
    }));
    const m = computeSeriesMetrics(data)!;
    assert.equal(m.trendPerDecade, 0);
    assert.equal(m.meanAnom, 0.3);
  });
  it('les années incomplètes ne sont pas marquées complètes (classement)', () => {
    const t0 = Date.UTC(2024, 0, 1, 12);
    const data: SSTDataPoint[] = Array.from({ length: 20 }, (_, i) => ({ date: new Date(t0 + i * 30 * DAY).toISOString().slice(0, 10), timestamp: t0 + i * 30 * DAY, sst: 1, anom: 1 }));
    const y = annualSummaries(data);
    assert.equal(y.find((v) => v.year === 2024)!.complete, true); // 13 relevés
    assert.equal(y.find((v) => v.year === 2025)!.complete, false); // 7 relevés
  });
});

describe('Épisodes de chaleur (méthode simplifiée)', () => {
  it('un relevé manquant interrompt un épisode', () => {
    const t0 = Date.UTC(2025, 5, 1, 12);
    const anoms = [2, 2, 2, null, 2, 2, 2];
    const data = anoms.map((a, i) => ({ date: new Date(t0 + i * DAY).toISOString().slice(0, 10), timestamp: t0 + i * DAY, sst: 20, anom: a }));
    assert.equal(detectWarmEpisodes(data, 1, 5).length, 0);
  });
  it('durée au pas de 7 jours : 2 relevés = 14 jours', () => {
    const t0 = Date.UTC(2025, 5, 1, 12);
    const anoms = [0, 1.5, 1.5, 0, 0];
    const data = anoms.map((a, i) => ({ date: new Date(t0 + i * 7 * DAY).toISOString().slice(0, 10), timestamp: t0 + i * 7 * DAY, sst: 20, anom: a }));
    const ep = detectWarmEpisodes(data, 1, 14);
    assert.equal(ep.length, 1);
    assert.equal(ep[0].days, 14);
  });
});

// ---------------------------------------------------------------------------
describe('ENSO : conditions vs épisode (règles CPC)', () => {
  const S = ['DJF', 'JFM', 'FMA', 'MAM', 'AMJ', 'MJJ', 'JJA', 'JAS', 'ASO', 'SON', 'OND', 'NDJ'];
  const mk = (vals: number[]) => vals.map((anom, i) => ({ season: S[i % 12], year: 2020 + Math.floor(i / 12), total: 27, anom }));
  it('moins de 5 saisons : « conditions », pas « épisode »', () => {
    const s = ensoStatus(mk([0, 0.1, -0.6, -0.7, -0.8]))!;
    assert.equal(s.label, 'Conditions La Niña');
    assert.equal(s.run, 3);
    assert.equal(s.established, false);
  });
  it('5 saisons ou plus : épisode établi', () => {
    const s = ensoStatus(mk([0.5, 0.6, 0.9, 1.1, 0.7]))!;
    assert.equal(s.label, 'Épisode El Niño');
  });
  it('seuil inclusif à ±0,5 °C et phase neutre entre les deux', () => {
    assert.equal(ensoStatus(mk([0.4]))!.label, 'Neutre');
    assert.equal(ensoStatus(mk([-0.5]))!.phase, 'nina');
  });
  it("un changement de signe sépare deux épisodes, même sans passage par le neutre", () => {
    const ep = ensoEpisodes(mk([0.6, 0.7, 0.8, 0.9, 1, -0.6, -0.7, -0.8, -0.9, -1]));
    assert.deepEqual(ep.map((e) => e.phase), ['nino', 'nina']);
    assert.equal(ep[1].ongoing, true);
    assert.equal(ep[0].ongoing, false);
  });
});

describe('Conversions OHC', () => {
  it('ZJ/an -> W/m² et équivalent Hiroshima, calculés indépendamment', () => {
    // 5 ZJ/an exacts
    const r = ohcRate(Array.from({ length: 15 }, (_, i) => ({ year: 2010 + i, value: 100 + 5 * i, se: null })), 15)!;
    const watts = (5e21) / (365.25 * 86400); // 1,584e14 W
    assert.equal(r.zjPerYear, 5);
    assert.equal(r.wattsPerM2Earth, Math.round((watts / 5.101e14) * 100) / 100); // 0,31
    assert.equal(r.hiroshimaPerSecond, Math.round((watts / 6.3e13) * 10) / 10); // 2,5
    assert.equal(r.fromYear, 2010);
  });
  it('fenêtre glissante : seules les N dernières années sont utilisées', () => {
    // 1990-2009 plat, 2010-2024 pente 10 ZJ/an
    const s = Array.from({ length: 35 }, (_, i) => ({ year: 1990 + i, value: i < 20 ? 0 : (i - 19) * 10, se: null }));
    assert.equal(ohcRate(s, 15)!.zjPerYear, 10);
  });
});

// ---------------------------------------------------------------------------
describe('API : robustesse face aux sources', () => {
  const mapTable = (dataset: string) => ({
    table: { columnNames: COLS, rows: [['2026-12-18T12:00:00Z', 0, 0.125, 200.125, 27.1, 0.4], ['2026-12-18T12:00:00Z', 0, 2.125, 200.125, null, null]] },
    _ds: dataset
  });

  it('carte : repli du flux NRT vers le flux final', async () => {
    const calls: string[] = [];
    const res = await handleApiRequest(new Request('http://x/api/map'), async (url: string) => {
      calls.push(url);
      return url.includes(DATASET_NRT) ? json({ error: 'down' }, 500) : json(mapTable('final'));
    });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.dataset, DATASET_FINAL);
    assert.ok(calls[0].includes(DATASET_NRT));
  });
  it('carte : grille vide -> 502, jamais une carte vide présentée comme réelle', async () => {
    const res = await handleApiRequest(new Request('http://x/api/map'), async () => json({ table: { columnNames: COLS, rows: [] } }));
    assert.equal(res.status, 502);
  });
  it('JSON invalide -> 502 avec message', async () => {
    const res = await handleApiRequest(new Request('http://x/api/data?zoneId=global&timeRange=1year'), async () => new Response('<html>oops', { status: 200 }));
    assert.equal(res.status, 502);
    assert.equal((await res.json()).success, false);
  });
  it('délai dépassé -> message explicite', async () => {
    const res = await handleApiRequest(new Request('http://x/api/enso'), async () => {
      throw Object.assign(new Error('aborted'), { name: 'AbortError' });
    });
    assert.equal(res.status, 502);
    assert.match((await res.json()).error, /Délai/);
  });
  it('ONI : fichier sans ligne exploitable -> 502', async () => {
    const res = await handleApiRequest(new Request('http://x/api/enso'), async () => new Response('Service unavailable', { status: 200 }));
    assert.equal(res.status, 502);
  });
  it('OHC : une profondeur indisponible n\'empêche pas l\'autre', async () => {
    const res = await handleApiRequest(new Request('http://x/api/ohc'), async (url: string) =>
      url.includes('2000m') ? new Response('no', { status: 404 }) : new Response('2020.5 30.0 0.2 1 1 1 1\n2021.5 31.0 0.2 1 1 1 1\n')
    );
    const b = await res.json();
    assert.equal(res.status, 200);
    assert.deepEqual(b.ohc700.map((p: any) => p.value), [300, 310]);
    assert.deepEqual(b.ohc2000, []);
  });
  it('OHC : les deux fichiers indisponibles -> 502', async () => {
    const res = await handleApiRequest(new Request('http://x/api/ohc'), async () => new Response('no', { status: 404 }));
    assert.equal(res.status, 502);
  });
  it('point : aucune maille océanique -> 404', async () => {
    const res = await handleApiRequest(new Request('http://x/api/point?lat=46&lon=2'), async () =>
      json({ table: { columnNames: ['time', 'zlev', 'latitude', 'longitude', 'sst'], rows: [['2026-12-18T12:00:00Z', 0, 46.125, 2.125, null]] } })
    );
    assert.equal(res.status, 404);
  });
  it('point : série récente avec repli NRT -> final et coordonnées invalides refusées', async () => {
    const res = await handleApiRequest(new Request('http://x/api/point?lat=43.2&lon=5.25'), async (url: string) => {
      if (url.includes(DATASET_NRT) && url.includes('last-400')) return json({ error: 'index out of range' }, 404);
      return json({ table: { columnNames: COLS, rows: [['2026-12-01T12:00:00Z', 0, 43.125, 5.375, 15.2, 0.8]] } });
    });
    const b = await res.json();
    assert.equal(res.status, 200);
    assert.equal(b.dataset, DATASET_FINAL);
    assert.equal(b.cell.lon, 5.375);
    const bad = await handleApiRequest(new Request('http://x/api/point?lat=abc&lon=5'));
    assert.equal(bad.status, 400);
  });
  it('les erreurs ne sont pas mises en cache, les succès le sont', async () => {
    let n = 0;
    const flaky = async () => (++n === 1 ? json({}, 500) : new Response(' DJF 2025 26.1 -0.6\n'));
    assert.equal((await handleApiRequest(new Request('http://x/api/enso'), flaky)).status, 502);
    assert.equal((await handleApiRequest(new Request('http://x/api/enso'), flaky)).status, 200);
    assert.equal((await handleApiRequest(new Request('http://x/api/enso'), flaky)).status, 200);
    assert.equal(n, 2);
  });
});
