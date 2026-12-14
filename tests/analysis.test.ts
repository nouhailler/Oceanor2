import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  linearTrend,
  computeSeriesMetrics,
  detectWarmEpisodes,
  annualSummaries,
  sameDateAcrossYears,
  computeGridStats,
  boxMeanFromGrid,
  ensoEpisodes,
  oniPhase,
  ohcRate,
  dayOfYear
} from '../src/lib/analysis.ts';
import type { SSTDataPoint } from '../src/types/index.ts';

const DAY = 86_400_000;
function series(start: string, n: number, stepDays: number, f: (i: number) => { sst: number; anom: number | null }): SSTDataPoint[] {
  const t0 = Date.parse(`${start}T12:00:00Z`);
  return Array.from({ length: n }, (_, i) => {
    const ts = t0 + i * stepDays * DAY;
    return { date: new Date(ts).toISOString().slice(0, 10), timestamp: ts, ...f(i) };
  });
}

describe('linearTrend', () => {
  it('retrouve une pente exacte', () => {
    const t = linearTrend([0, 1, 2, 3, 4], [1, 3, 5, 7, 9])!;
    assert.ok(Math.abs(t.slope - 2) < 1e-9);
    assert.ok(Math.abs(t.intercept - 1) < 1e-9);
    assert.ok(Math.abs(t.r2 - 1) < 1e-9);
  });
  it('refuse les séries trop courtes', () => {
    assert.equal(linearTrend([1, 2], [1, 2]), null);
  });
});

describe('computeSeriesMetrics', () => {
  it('calcule normale, variation 30 j et tendance décennale', () => {
    // 6 ans, pas de 7 j, anomalie qui croît de 0,2 °C/an
    const data = series('2018-01-01', Math.round((6 * 365) / 7), 7, (i) => ({ sst: 20 + (i * 7 * 0.2) / 365, anom: (i * 7 * 0.2) / 365 }));
    const m = computeSeriesMetrics(data)!;
    assert.ok(m.trendPerDecade !== null && Math.abs(m.trendPerDecade - 2) < 0.05);
    assert.equal(m.normal, 20);
    assert.ok(m.change30d && m.change30d.days >= 28 && m.change30d.days <= 35);
    assert.equal(m.lastAnomPercentile, (data.length - 1) / data.length);
  });
  it('ne calcule pas de tendance sous 3 ans et ignore les anomalies manquantes', () => {
    const data = series('2024-01-01', 100, 2, (i) => ({ sst: 15, anom: i % 2 ? null : 0.5 }));
    const m = computeSeriesMetrics(data)!;
    assert.equal(m.trendPerDecade, null);
    assert.equal(m.meanAnom, 0.5);
  });
});

describe('detectWarmEpisodes', () => {
  it('détecte un épisode persistant et ignore un pic isolé', () => {
    const anoms = [0, 0, 1.2, 0, 0, 1.1, 1.3, 1.6, 1.4, 1.2, 1.1, 0.2, 0];
    const data = series('2025-06-01', anoms.length, 1, (i) => ({ sst: 20, anom: anoms[i] }));
    const ep = detectWarmEpisodes(data, 1, 5);
    assert.equal(ep.length, 1);
    assert.equal(ep[0].days, 6);
    assert.equal(ep[0].peak, 1.6);
    assert.equal(ep[0].start, '2025-06-06');
    assert.equal(ep[0].ongoing, false);
  });
  it('signale un épisode en cours en fin de série', () => {
    const data = series('2025-06-01', 8, 1, () => ({ sst: 20, anom: 2 }));
    const ep = detectWarmEpisodes(data, 1, 5);
    assert.equal(ep[0].ongoing, true);
  });
});

describe('agrégations annuelles', () => {
  it('marque les années incomplètes', () => {
    const data = series('2023-01-01', 365 + 100, 1, (i) => ({ sst: 10, anom: i < 365 ? 0.4 : 1 }));
    const y = annualSummaries(data);
    assert.equal(y.length, 2);
    assert.equal(y[0].complete, true);
    assert.equal(y[0].meanAnom, 0.4);
    assert.equal(y[1].complete, false);
  });
  it('retrouve la même date sur plusieurs années', () => {
    const data = series('2020-01-01', Math.round((365 * 4) / 5), 5, (i) => ({ sst: i, anom: 0 }));
    const s = sameDateAcrossYears(data, '2023-07-14', 3);
    assert.ok(s.length >= 3);
    for (const p of s) assert.ok(Math.abs(dayOfYear(p.date) - dayOfYear('2023-07-14')) <= 3);
  });
});

describe('statistiques de grille', () => {
  const grid = {
    lats: [-1, 1],
    lons: [-10, 10],
    sst: [20, null, 22, 30],
    anom: [-1, null, 1, 2]
  };
  it('ignore la terre et repère les extrêmes', () => {
    const s = computeGridStats(grid)!;
    assert.equal(s.oceanCells, 3);
    assert.equal(s.hottest.anom, 2);
    assert.equal(s.coldest.anom, -1);
    assert.equal(s.warmestWater.sst, 30);
    assert.ok(Math.abs(s.meanAnom - 2 / 3) < 0.01);
  });
  it('moyenne une boîte en longitudes 0-360', () => {
    const b = boxMeanFromGrid(grid, [-5, 5], [340, 360]);
    assert.equal(b.anom, 0); // mailles à lon -10 (=350) : -1 et 1
  });
});

describe('ENSO', () => {
  it('applique le critère de 5 saisons', () => {
    const vals = [0.6, 0.7, 0.9, 1.2, 0.8, 0.2, -0.6, -0.7, -0.5, 0];
    const seasons = ['DJF', 'JFM', 'FMA', 'MAM', 'AMJ', 'MJJ', 'JJA', 'JAS', 'ASO', 'SON'];
    const ep = ensoEpisodes(vals.map((anom, i) => ({ season: seasons[i], year: 2023, total: 27, anom })));
    assert.equal(ep.length, 1);
    assert.equal(ep[0].phase, 'nino');
    assert.equal(ep[0].peak, 1.2);
    assert.equal(oniPhase(-0.5), 'nina');
    assert.equal(oniPhase(0.4), 'neutral');
  });
});

describe('contenu thermique', () => {
  it('convertit un taux en W/m²', () => {
    const r = ohcRate(Array.from({ length: 20 }, (_, i) => ({ year: 2000 + i, value: i * 10, se: 1 })), 15)!;
    assert.equal(r.zjPerYear, 10);
    assert.ok(Math.abs(r.wattsPerM2Earth - 0.62) < 0.01);
  });
});
