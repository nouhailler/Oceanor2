/**
 * Non-régression des anomalies constatées lors de la validation en PRODUCTION (v3.1, décembre 2026).
 * Données SYNTHÉTIQUES : les réponses NOAA sont simulées pour reproduire les comportements observés
 * en production (ERDDAP « 503 … Wait a minute, then try again », repli du flux NRT vers le flux final).
 */
import { describe, it, beforeEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { handleApiRequest, clearServerCache, DATASET_NRT, DATASET_FINAL, FALLBACK_TTL_SECONDS, SOURCE_RETRY, pointHistoryRanges, POINT_HISTORY, POINT_RECENT_RANGES, MAX_PARALLEL_SOURCES, QUICK_LOOKUP, parseGivenCell } from '../server/oceanApi.ts';
import { sameDateAcrossYears } from '../src/lib/analysis.ts';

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

describe('PROD-04 : Ma côte — historique au pas de 30 jours, requêtes en tranches', () => {
  const DAY = 86_400_000;
  const NOW = Date.parse('2026-12-21T15:00:00Z');
  const parse = (r: string) => r.match(/^\[\((.+?)\):(\d+):(?:\((.+?)\)|last)\]$/)!;

  it('tranches d’historique : début 1982-01-01, pas de 30 j, chacune jusqu’à la veille de la suivante, la dernière jusqu’à « last »', () => {
    const ranges = pointHistoryRanges(NOW);
    assert.equal(ranges.length, POINT_HISTORY.chunks);
    assert.equal(parse(ranges[0])[1], '1982-01-01T12:00:00Z');
    assert.match(ranges[ranges.length - 1], /:30:last\]$/);
    for (let i = 0; i < ranges.length; i++) {
      const [, start, step, end] = parse(ranges[i]);
      assert.equal(step, '30');
      assert.equal((Date.parse(start) - Date.parse('1982-01-01T12:00:00Z')) % (30 * DAY), 0, `tranche ${i} hors grille`);
      if (i < ranges.length - 1) {
        assert.ok(end, `tranche ${i} sans fin explicite`);
        assert.equal(Date.parse(parse(ranges[i + 1])[1]) - Date.parse(end), DAY, `trou ou chevauchement après la tranche ${i}`);
        assert.ok(Date.parse(end) < NOW);
      }
    }
  });

  it('tranches récentes : last-400 … last, sans trou ni chevauchement', () => {
    const idx = POINT_RECENT_RANGES.map((r) => r.match(/^\[last-(\d+):1:(?:last-(\d+)|last)\]$/)!).map((m) => [Number(m[1]), m[2] ? Number(m[2]) : 0]);
    assert.equal(idx[0][0], 400);
    assert.equal(idx.at(-1)![1], 0);
    for (let i = 1; i < idx.length; i++) assert.equal(idx[i][0], idx[i - 1][1] - 1);
  });

  // NOAA simulée, avec compteur de requêtes simultanées (Cloudflare : 6 connexions au plus par exécution)
  const noaa = (log: { calls: string[]; maxInFlight: number }, opts: { failHistoryChunk?: number; failNrtRecent?: boolean } = {}) => {
    let inFlight = 0;
    return async (input: RequestInfo | URL) => {
      const url = decodeURIComponent(String(input));
      log.calls.push(url);
      const histIdx = url.includes(':30:') ? log.calls.filter((c) => c.includes(':30:')).length - 1 : -1;
      inFlight++;
      log.maxInFlight = Math.max(log.maxInFlight, inFlight);
      await new Promise((r) => setTimeout(r, 5));
      inFlight--;
      if (url.includes('[(last)]')) return json({ table: { columnNames: COLS, rows: [['2026-12-19T12:00:00Z', 0, 43.125, 5.375, 15.2, 0.8]] } });
      const r = url.match(/sst\[last-(\d+):1:/);
      if (r) {
        if (opts.failNrtRecent && url.includes(DATASET_NRT) && r[1] === '199') return new Response('x', { status: 500 });
        const day = new Date(Date.parse('2026-12-19T12:00:00Z') - Number(r[1]) * DAY).toISOString();
        return json({ table: { columnNames: COLS, rows: [[day, 0, 43.125, 5.375, 15.2, 0.8]] } });
      }
      const m = url.match(/sst\[\((.+?)\):30:/);
      if (!m) return new Response('requête inattendue', { status: 404 });
      if (histIdx === opts.failHistoryChunk) return new Response('x', { status: 500 });
      return json({ table: { columnNames: COLS, rows: [[m[1], 0, 43.125, 5.375, 14, 0.1]] } });
    };
  };
  const newLog = () => ({ calls: [] as string[], maxInFlight: 0 });

  it('appel par défaut : série récente seule, 6 tranches du même jeu, jamais plus de 6 requêtes simultanées', async () => {
    const log = newLog();
    const res = await handleApiRequest(new Request('http://x/api/point?lat=43.2&lon=5.25'), noaa(log));
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.dataset, DATASET_NRT);
    assert.equal(body.recent.length, POINT_RECENT_RANGES.length);
    assert.deepEqual(body.history, []);
    assert.ok(!log.calls.some((c) => c.includes(':30:') || /:5:/.test(c)), 'pas d’historique dans cet appel');
    assert.ok(log.maxInFlight <= MAX_PARALLEL_SOURCES, `${log.maxInFlight} requêtes simultanées`);
  });

  it('part=history : historique trié au pas de 30 j sur le jeu définitif, cache 24 h, au plus 6 requêtes simultanées', async () => {
    const log = newLog();
    const res = await handleApiRequest(new Request('http://x/api/point?lat=43.2&lon=5.25&part=history'), noaa(log));
    assert.equal(res.status, 200);
    assert.match(res.headers.get('Cache-Control')!, /s-maxage=86400/);
    const body = await res.json();
    const hist = log.calls.filter((c) => c.includes(':30:'));
    assert.equal(hist.length, POINT_HISTORY.chunks);
    assert.ok(hist.every((c) => c.includes(`/${DATASET_FINAL}.json`)));
    assert.ok(!log.calls.some((c) => /sst\[last-/.test(c)), 'pas de série récente dans cet appel');
    const dates = body.history.map((p: { date: string }) => p.date);
    assert.equal(dates.length, POINT_HISTORY.chunks);
    assert.deepEqual(dates, [...dates].sort());
    assert.equal(dates[0], '1982-01-01');
    assert.ok(log.maxInFlight <= MAX_PARALLEL_SOURCES, `${log.maxInFlight} requêtes simultanées`);
  });

  it('part inconnu : 400', async () => {
    const res = await handleApiRequest(new Request('http://x/api/point?lat=43.2&lon=5.25&part=tout'), noaa(newLog()));
    assert.equal(res.status, 400);
  });

  it('une tranche récente NRT en échec : toute la série récente vient du jeu définitif (pas de mélange), cache court', async () => {
    const log = newLog();
    const res = await handleApiRequest(new Request('http://x/api/point?lat=43.2&lon=5.25'), noaa(log, { failNrtRecent: true }));
    assert.equal(res.status, 200);
    assert.equal((await res.json()).dataset, DATASET_FINAL);
    const finalRecent = log.calls.filter((c) => /sst\[last-\d+:1:/.test(c) && c.includes(`/${DATASET_FINAL}.json`));
    assert.equal(finalRecent.length, POINT_RECENT_RANGES.length);
    assert.match(res.headers.get('Cache-Control')!, /s-maxage=600/);
  });

  it('une tranche d’historique en échec : erreur explicite, aucun historique partiel servi ni mis en cache', async () => {
    const res = await handleApiRequest(new Request('http://x/api/point?lat=43.2&lon=5.25&part=history'), noaa(newLog(), { failHistoryChunk: 3 }));
    assert.equal(res.status, 502);
    assert.equal(res.headers.get('Cache-Control'), 'no-store');
  });

  it('« Maximum à cette date » : avec un relevé tous les 30 j, ±15 j donne un relevé par année (±3 j en manquait)', () => {
    const t0 = Date.parse('1982-01-01T12:00:00Z');
    const series = Array.from({ length: 540 }, (_, k) => ({ date: new Date(t0 + k * 30 * DAY).toISOString().slice(0, 10), timestamp: 0, sst: 15, anom: 0 }));
    const years = 2025 - 1982 + 1;
    const wide = sameDateAcrossYears(series, '2026-07-14', 15).filter((p) => p.year <= 2025);
    const narrow = sameDateAcrossYears(series, '2026-07-14', 3).filter((p) => p.year <= 2025);
    assert.equal(wide.length, years);
    assert.ok(narrow.length < years / 2, `±3 j : ${narrow.length} années sur ${years}`);
  });

  it('« Maximum à cette date » en fin d’année : la fenêtre franchit le 1er janvier, sans année hors période', () => {
    const pts = ['1982-01-03', '1982-12-28', '1984-01-05', '1985-07-01'].map((date) => ({ date, timestamp: 0, sst: 15, anom: 0 }));
    const s = sameDateAcrossYears(pts, '2026-12-31', 15);
    assert.deepEqual(s.map((p) => [p.year, p.date]), [[1982, '1982-12-28'], [1983, '1984-01-05']]);
  });

  it('recherche de la maille : une connexion bloquée est abandonnée vite et retentée', async () => {
    const saved = QUICK_LOOKUP.attemptMs;
    QUICK_LOOKUP.attemptMs = 30;
    try {
      let lookups = 0;
      const base = noaa(newLog());
      const hangOnce = async (input: RequestInfo | URL, init?: RequestInit) => {
        if (decodeURIComponent(String(input)).includes('[(last)]') && ++lookups === 1) {
          // connexion bloquée : aucune réponse jusqu'à l'abandon
          return new Promise<Response>((_, reject) => init?.signal?.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' }))));
        }
        return base(input);
      };
      const t = Date.now();
      const res = await handleApiRequest(new Request('http://x/api/point?lat=43.2&lon=5.25'), hangOnce);
      assert.equal(res.status, 200);
      assert.equal(lookups, 2);
      assert.ok(Date.now() - t < 2000);
    } finally {
      QUICK_LOOKUP.attemptMs = saved;
    }
  });

  // Diagnostic du 2026-12-30 : en production, l'historique échouait à 32 s (4 × 8 s) dans la recherche de
  // maille, refaite par l'appel d'historique alors que la série récente l'avait déjà trouvée.
  it('historique avec la maille de la série récente : aucune recherche de maille, toutes les tranches sur cette maille', async () => {
    const log = newLog();
    const res = await handleApiRequest(new Request('http://x/api/point?lat=43.2&lon=5.25&part=history&cellLat=43.125&cellLon=5.375'), noaa(log));
    assert.equal(res.status, 200);
    assert.ok(!log.calls.some((c) => c.includes('[(last)]')), 'aucune recherche de maille');
    const hist = log.calls.filter((c) => c.includes(':30:'));
    assert.equal(hist.length, POINT_HISTORY.chunks);
    assert.ok(hist.every((c) => c.includes('[(43.125)][(5.375)]')));
    assert.deepEqual((await res.json()).cell, { lat: 43.125, lon: 5.375 });
  });

  it('historique avec la maille : une recherche de maille bloquée ne fait plus échouer l’historique', async () => {
    const saved = QUICK_LOOKUP.attemptMs;
    QUICK_LOOKUP.attemptMs = 30;
    try {
      const base = noaa(newLog());
      const lookupHangs = async (input: RequestInfo | URL, init?: RequestInit) =>
        decodeURIComponent(String(input)).includes('[(last)]')
          ? new Promise<Response>((_, reject) => init?.signal?.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' }))))
          : base(input);
      const without = await handleApiRequest(new Request('http://x/api/point?lat=43.2&lon=5.25&part=history'), lookupHangs);
      assert.equal(without.status, 502, 'sans maille : échec comme en production');
      assert.equal((await without.json()).error, 'Délai dépassé en interrogeant la NOAA');
      const withCell = await handleApiRequest(new Request('http://x/api/point?lat=43.2&lon=5.25&part=history&cellLat=43.125&cellLon=5.375'), lookupHangs);
      assert.equal(withCell.status, 200);
    } finally {
      QUICK_LOOKUP.attemptMs = saved;
    }
  });

  it('maille transmise invalide (hors grille, trop loin, incomplète) : 400, aucune requête NOAA, rien en cache', async () => {
    for (const q of ['cellLat=43.2&cellLon=5.375', 'cellLat=43.125&cellLon=5.3', 'cellLat=48.125&cellLon=5.375', 'cellLat=43.125&cellLon=12.375', 'cellLat=43.125', 'cellLat=abc&cellLon=5.375']) {
      const log = newLog();
      const res = await handleApiRequest(new Request(`http://x/api/point?lat=43.2&lon=5.25&part=history&${q}`), noaa(log));
      assert.equal(res.status, 400, q);
      assert.equal(res.headers.get('Cache-Control'), 'no-store', q);
      assert.equal(log.calls.length, 0, q);
    }
  });

  it('maille transmise de part et d’autre du méridien 0 : acceptée (longitudes −180/180 ou 0/360)', () => {
    assert.deepEqual(parseGivenCell('48.375', '-0.125', 48.4, 0.1), { lat: 48.375, lon: 359.875 });
    assert.deepEqual(parseGivenCell('48.375', '359.875', 48.4, 0.1), { lat: 48.375, lon: 359.875 });
    assert.equal(parseGivenCell(null, null, 48.4, 0.1), null);
  });
});
