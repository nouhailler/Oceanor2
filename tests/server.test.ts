import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseOni, parseNceiOhc, aggregateZoneTable, tableToGrid, chooseSpatialStride, handleApiRequest, API_ZONES } from '../server/oceanApi.ts';

describe('parseurs des sources NOAA', () => {
  it('lit le fichier ONI du CPC', () => {
    const txt = ' SEAS  YR   TOTAL   ANOM\n  DJF 1950   24.72  -1.53\n  JFM 1950   25.17  -1.34\n';
    const d = parseOni(txt);
    assert.deepEqual(d[0], { season: 'DJF', year: 1950, total: 24.72, anom: -1.53 });
    assert.equal(d.length, 2);
  });
  it('lit un fichier NCEI et convertit en ZJ', () => {
    const txt = ' YEAR     WO     WOse    NH    NHse    SH    SHse\n  1955.500  -1.234   0.500  -0.5 0.2 -0.7 0.3\n  2023.500  25.000   0.300 12 0.1 13 0.2\n';
    const d = parseNceiOhc(txt);
    assert.equal(d.length, 2);
    assert.deepEqual(d[1], { year: 2023, value: 250, se: 3 });
  });
});

describe('agrégation ERDDAP', () => {
  const table = {
    columnNames: ['time', 'zlev', 'latitude', 'longitude', 'sst', 'anom'],
    rows: [
      ['2025-01-01T12:00:00Z', 0, 0, 200, 28, 0.5],
      ['2025-01-01T12:00:00Z', 0, 60, 200, 10, 1.5],
      ['2025-01-01T12:00:00Z', 0, 30, 200, null, null],
      ['2025-01-02T12:00:00Z', 0, 0, 200, 27, null]
    ]
  };
  it('pondère par cos(latitude) et conserve les anomalies manquantes', () => {
    const d = aggregateZoneTable(table);
    assert.equal(d.length, 2);
    // poids 1 et 0.5 -> (28 + 5) / 1.5 = 22
    assert.equal(d[0].sst, 22);
    assert.equal(d[0].anom, 0.83);
    assert.equal(d[1].anom, null);
  });
  it('construit une grille en longitudes -180..180', () => {
    const g = tableToGrid(table);
    assert.deepEqual(g.lons, [-160]);
    assert.deepEqual(g.lats, [0, 30, 60]);
    assert.equal(g.sst[1], null);
    assert.equal(g.date, '2025-01-01');
  });
  it('borne la taille des requêtes', () => {
    const s = chooseSpatialStride(API_ZONES.global, 1000);
    const cells = Math.ceil(480 / s) * Math.ceil(1439 / s);
    assert.ok(cells * 1000 <= 200_000);
    assert.equal(chooseSpatialStride(API_ZONES.nino34, 10), 1);
  });
});

describe('routeur API', () => {
  it('relaie les erreurs NOAA sans inventer de données', async () => {
    const res = await handleApiRequest(new Request('http://x/api/data?zoneId=nino34&timeRange=30days'), async () => new Response('boom', { status: 500 }));
    assert.equal(res.status, 502);
    const body = await res.json();
    assert.equal(body.success, false);
  });
  it('rejette une zone inconnue', async () => {
    const res = await handleApiRequest(new Request('http://x/api/data?zoneId=atlantis&timeRange=1year'));
    assert.equal(res.status, 400);
  });
  it('sert une série régionale construite depuis ERDDAP', async () => {
    let called = '';
    const fake = async (url: string) => {
      called = url;
      return new Response(
        JSON.stringify({ table: { columnNames: ['time', 'zlev', 'latitude', 'longitude', 'sst', 'anom'], rows: [['2025-03-01T12:00:00Z', 0, 0, 200, 26.5, -0.4]] } }),
        { status: 200 }
      );
    };
    const res = await handleApiRequest(new Request('http://x/api/data?zoneId=mediterranean&timeRange=30days'), fake);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.data[0].anom, -0.4);
    assert.match(called, /ncdcOisst21Agg\.json\?sst\[last-30:1:last\]/);
  });
});
