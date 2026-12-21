/**
 * Non-régression des anomalies constatées lors de la validation en PRODUCTION (v3.1, décembre 2026).
 * Données SYNTHÉTIQUES : les réponses NOAA sont simulées pour reproduire les comportements observés
 * en production (ERDDAP « 503 … Wait a minute, then try again », repli du flux NRT vers le flux final).
 */
import { describe, it, beforeEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { handleApiRequest, clearServerCache, DATASET_NRT, DATASET_FINAL, FALLBACK_TTL_SECONDS, SOURCE_RETRY } from '../server/oceanApi.ts';

const COLS = ['time', 'zlev', 'latitude', 'longitude', 'sst', 'anom'];
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const mapRows = (date: string) => ({ table: { columnNames: COLS, rows: [[`${date}T12:00:00Z`, 0, 0.125, 200.125, 27.1, 0.4]] } });
const ONI = ' DJF 2025 26.1 -0.6\n';

beforeEach(() => {
  clearServerCache();
  SOURCE_RETRY.delayMs = 0;
});

describe('PROD-01 : erreur passagère de la NOAA (503) — un seul nouvel essai', () => {
  it('503 rapide puis succès : la donnée est servie, 2 appels', async () => {
    let n = 0;
    const res = await handleApiRequest(new Request('http://x/api/enso'), async () => (++n === 1 ? new Response('Service Unavailable', { status: 503 }) : new Response(ONI)));
    assert.equal(res.status, 200);
    assert.equal(n, 2);
  });
  it('503 persistant : erreur 502 explicite après exactement 2 appels (pas de boucle)', async () => {
    let n = 0;
    const res = await handleApiRequest(new Request('http://x/api/enso'), async () => (n++, new Response('Service Unavailable', { status: 503 })));
    assert.equal(res.status, 502);
    assert.match((await res.json()).error, /HTTP 503/);
    assert.equal(n, 2);
  });
  it('erreur non passagère (404, 500) : pas de nouvel essai', async () => {
    for (const status of [404, 500]) {
      clearServerCache();
      let n = 0;
      const res = await handleApiRequest(new Request('http://x/api/enso'), async () => (n++, new Response('x', { status })));
      assert.equal(res.status, 502);
      assert.equal(n, 1, `statut ${status}`);
    }
  });
  it('503 obtenu après une attente longue : pas de nouvel essai (rester sous le délai du client)', async () => {
    const saved = SOURCE_RETRY.maxFirstAttemptMs;
    SOURCE_RETRY.maxFirstAttemptMs = -1; // toute réponse est « trop lente »
    try {
      let n = 0;
      const res = await handleApiRequest(new Request('http://x/api/enso'), async () => (n++, new Response('x', { status: 503 })));
      assert.equal(res.status, 502);
      assert.equal(n, 1);
    } finally {
      SOURCE_RETRY.maxFirstAttemptMs = saved;
    }
  });
});

describe('PROD-02 : une carte obtenue par repli ne doit pas être figée 3 h', () => {
  it('flux NRT disponible : cache normal (s-maxage 3 h)', async () => {
    const res = await handleApiRequest(new Request('http://x/api/map'), async () => json(mapRows('2026-12-19')));
    assert.equal((await res.json()).dataset, DATASET_NRT);
    assert.match(res.headers.get('Cache-Control')!, /s-maxage=10800/);
  });
  it('repli sur le jeu définitif : cache court (s-maxage 600)', async () => {
    const res = await handleApiRequest(new Request('http://x/api/map'), async (url: string) =>
      url.includes(DATASET_NRT) ? json({}, 404) : json(mapRows('2026-11-28'))
    );
    assert.equal((await res.json()).dataset, DATASET_FINAL);
    assert.equal(res.headers.get('Cache-Control'), `public, max-age=${FALLBACK_TTL_SECONDS}, s-maxage=${FALLBACK_TTL_SECONDS}`);
  });
  it('repli : le cache mémoire retente le flux NRT après 10 min (et pas avant)', async () => {
    mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-12-21T08:00:00Z') });
    try {
      let nrtUp = false;
      const fetchFn = async (url: string) => (url.includes(DATASET_NRT) ? (nrtUp ? json(mapRows('2026-12-19')) : json({}, 404)) : json(mapRows('2026-11-28')));
      const first = await (await handleApiRequest(new Request('http://x/api/map'), fetchFn)).json();
      assert.equal(first.date, '2026-11-28');
      nrtUp = true;
      mock.timers.tick((FALLBACK_TTL_SECONDS - 1) * 1000);
      assert.equal((await (await handleApiRequest(new Request('http://x/api/map'), fetchFn)).json()).date, '2026-11-28', 'encore en cache');
      mock.timers.tick(2000);
      const later = await (await handleApiRequest(new Request('http://x/api/map'), fetchFn)).json();
      assert.equal(later.date, '2026-12-19');
      assert.equal(later.dataset, DATASET_NRT);
    } finally {
      mock.timers.reset();
    }
  });
  it('flux NRT : le résultat reste en cache mémoire au-delà de 10 min', async () => {
    mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-12-21T08:00:00Z') });
    try {
      let n = 0;
      const fetchFn = async () => (n++, json(mapRows('2026-12-19')));
      await handleApiRequest(new Request('http://x/api/map'), fetchFn);
      mock.timers.tick(30 * 60_000);
      await handleApiRequest(new Request('http://x/api/map'), fetchFn);
      assert.equal(n, 1);
    } finally {
      mock.timers.reset();
    }
  });
});
