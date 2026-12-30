/**
 * Oceanor — couche API partagée (Cloudflare Pages Functions + serveur de dev Vite).
 *
 * Toutes les valeurs servies proviennent de sources publiques officielles, interrogées à la demande :
 *  - NOAA OISST v2.1 (ERDDAP CoastWatch) : séries régionales, carte mondiale du jour, séries ponctuelles
 *  - NOAA CPC : indice ONI (El Niño / La Niña)
 *  - NOAA NCEI : contenu thermique océanique (0-700 m et 0-2000 m)
 *
 * Aucune donnée n'est simulée : si une source est indisponible, l'API renvoie une erreur explicite.
 */

export const ERDDAP_BASE = 'https://coastwatch.pfeg.noaa.gov/erddap/griddap';
/** Jeu « final » (latence ~2 semaines) : référence pour les séries longues. */
export const DATASET_FINAL = 'ncdcOisst21Agg';
/** Jeu « quasi temps réel » (latence ~1-2 jours) : utilisé pour l'état le plus récent. */
export const DATASET_NRT = 'ncdcOisst21NrtAgg';

export const ONI_URL = 'https://www.cpc.ncep.noaa.gov/data/indices/oni.ascii.txt';
export const OHC_URLS = {
  '700': 'https://www.ncei.noaa.gov/data/oceans/woa/DATA_ANALYSIS/3M_HEAT_CONTENT/DATA/basin/yearly/h22-w0-700m.dat',
  '2000': 'https://www.ncei.noaa.gov/data/oceans/woa/DATA_ANALYSIS/3M_HEAT_CONTENT/DATA/basin/yearly/h22-w0-2000m.dat'
} as const;

export interface ZoneBox {
  lat: [number, number];
  lon: [number, number]; // degrés Est 0-360
  /** Sous-boîtes exclues de la moyenne (ex. mer Noire incluse géométriquement dans la boîte Méditerranée). */
  exclude?: { lat: [number, number]; lon: [number, number] }[];
}

/** Mer Noire + mer de Marmara : contenues dans la boîte 30–46°N / 0–36°E mais hors Méditerranée. */
export const BLACK_SEA_EXCLUSION = { lat: [40.25, 47] as [number, number], lon: [26.5, 42] as [number, number] };

export const API_ZONES: Record<string, ZoneBox> = {
  nino34: { lat: [-5, 5], lon: [190, 240] },
  global: { lat: [-60, 60], lon: [0.125, 359.875] },
  northAtlantic: { lat: [0, 60], lon: [280, 359.875] },
  tropicalPacific: { lat: [-20, 20], lon: [180, 280] },
  northPacific: { lat: [0, 60], lon: [180, 260] },
  mediterranean: { lat: [30, 46], lon: [0.125, 36], exclude: [BLACK_SEA_EXCLUSION] },
  northSea: { lat: [51, 62], lon: [0.125, 10] },
  southernOcean: { lat: [-70, -50], lon: [0.125, 359.875] }
};

export const API_TIME_RANGES: Record<string, { days: number | null; stepDays: number }> = {
  '30days': { days: 30, stepDays: 1 },
  '1year': { days: 365, stepDays: 2 },
  '5years': { days: 365 * 5, stepDays: 7 },
  '10years': { days: 365 * 10, stepDays: 14 },
  all: { days: null, stepDays: 30 }
};

const MAX_ROWS = 200_000;
const STRIDES = [1, 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64];

/** Choisit le pas spatial (indices de grille 0,25°) pour borner le volume de la requête ERDDAP. */
export function chooseSpatialStride(zone: ZoneBox, timeSteps: number): number {
  const latCells = Math.abs(zone.lat[1] - zone.lat[0]) / 0.25;
  const lonCells = Math.abs(zone.lon[1] - zone.lon[0]) / 0.25;
  for (const s of STRIDES) {
    const cells = Math.max(1, Math.ceil(latCells / s)) * Math.max(1, Math.ceil(lonCells / s));
    if (cells * timeSteps <= MAX_ROWS) return s;
  }
  return STRIDES[STRIDES.length - 1];
}

export function isoDay(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export interface ErddapTable {
  columnNames: string[];
  rows: any[][];
}

export function asTable(json: any): ErddapTable {
  if (!json?.table?.rows || !json?.table?.columnNames) {
    throw new Error('Réponse ERDDAP inattendue');
  }
  return json.table as ErddapTable;
}

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const round = (v: number, d = 2) => Math.round(v * 10 ** d) / 10 ** d;

/** Agrège une table ERDDAP (time, zlev, lat, lon, sst, anom) en moyenne journalière pondérée par cos(lat). */
export function aggregateZoneTable(table: ErddapTable, exclude: ZoneBox['exclude'] = []) {
  const { columnNames, rows } = table;
  const ti = columnNames.indexOf('time');
  const li = columnNames.findIndex((c) => c.toLowerCase().startsWith('lat'));
  const si = columnNames.indexOf('sst');
  const ai = columnNames.indexOf('anom');
  const oi = columnNames.findIndex((c) => c.toLowerCase().startsWith('lon'));
  if (ti < 0 || si < 0) throw new Error('Colonnes ERDDAP manquantes');
  const excluded = (r: any[]) =>
    exclude.length > 0 && li >= 0 && oi >= 0 &&
    exclude.some((e) => r[li] >= e.lat[0] && r[li] <= e.lat[1] && r[oi] >= e.lon[0] && r[oi] <= e.lon[1]);

  const buckets = new Map<string, { s: number; sw: number; a: number; aw: number }>();
  for (const row of rows) {
    if (excluded(row)) continue;
    const day = String(row[ti]).slice(0, 10);
    const w = li >= 0 && isNum(row[li]) ? Math.max(1e-4, Math.cos((row[li] * Math.PI) / 180)) : 1;
    let b = buckets.get(day);
    if (!b) buckets.set(day, (b = { s: 0, sw: 0, a: 0, aw: 0 }));
    if (isNum(row[si])) { b.s += row[si] * w; b.sw += w; }
    if (ai >= 0 && isNum(row[ai])) { b.a += row[ai] * w; b.aw += w; }
  }

  const out: { date: string; timestamp: number; sst: number; anom: number | null }[] = [];
  for (const [date, b] of buckets) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || b.sw === 0) continue;
    out.push({
      date,
      timestamp: Date.parse(`${date}T12:00:00Z`),
      sst: round(b.s / b.sw),
      anom: b.aw > 0 ? round(b.a / b.aw) : null
    });
  }
  out.sort((x, y) => x.timestamp - y.timestamp);
  return out;
}

export interface MapGrid {
  date: string;
  lats: number[];
  lons: number[]; // -180..180, croissant
  sst: (number | null)[]; // row-major [latIndex * lons.length + lonIndex]
  anom: (number | null)[];
}

/** Convertit une table ERDDAP de grille en grille compacte, longitudes ramenées en -180..180. */
export function tableToGrid(table: ErddapTable): MapGrid {
  const { columnNames, rows } = table;
  const ti = columnNames.indexOf('time');
  const li = columnNames.findIndex((c) => c.toLowerCase().startsWith('lat'));
  const oi = columnNames.findIndex((c) => c.toLowerCase().startsWith('lon'));
  const si = columnNames.indexOf('sst');
  const ai = columnNames.indexOf('anom');
  if (li < 0 || oi < 0 || si < 0) throw new Error('Colonnes ERDDAP manquantes');

  const toPM = (lon: number) => (lon > 180 ? lon - 360 : lon);
  const latSet = new Set<number>();
  const lonSet = new Set<number>();
  for (const r of rows) {
    latSet.add(round(r[li], 3));
    lonSet.add(round(toPM(r[oi]), 3));
  }
  const lats = [...latSet].sort((a, b) => a - b);
  const lons = [...lonSet].sort((a, b) => a - b);
  const latIdx = new Map(lats.map((v, i) => [v, i]));
  const lonIdx = new Map(lons.map((v, i) => [v, i]));
  const n = lats.length * lons.length;
  const sst: (number | null)[] = new Array(n).fill(null);
  const anom: (number | null)[] = new Array(n).fill(null);
  let date = '';
  for (const r of rows) {
    if (!date && ti >= 0) date = String(r[ti]).slice(0, 10);
    const k = latIdx.get(round(r[li], 3))! * lons.length + lonIdx.get(round(toPM(r[oi]), 3))!;
    if (isNum(r[si])) sst[k] = round(r[si], 1);
    if (ai >= 0 && isNum(r[ai])) anom[k] = round(r[ai], 2);
  }
  return { date, lats, lons, sst, anom };
}

export interface OniPoint {
  season: string;
  year: number;
  total: number;
  anom: number;
}

/** Parse le fichier texte CPC « oni.ascii.txt » (SEAS YR TOTAL ANOM). */
export function parseOni(text: string): OniPoint[] {
  const out: OniPoint[] = [];
  for (const line of text.split(/\r?\n/)) {
    const m = line.trim().match(/^([A-Z]{3})\s+(\d{4})\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)$/);
    if (m) out.push({ season: m[1], year: Number(m[2]), total: Number(m[3]), anom: Number(m[4]) });
  }
  return out;
}

export interface OhcPoint {
  year: number;
  value: number; // zettajoules (10^21 J)
  se: number | null;
}

/** Parse un fichier annuel NCEI (YEAR WO WOse NH NHse SH SHse) en unités 10^22 J -> ZJ. */
export function parseNceiOhc(text: string): OhcPoint[] {
  const out: OhcPoint[] = [];
  for (const line of text.split(/\r?\n/)) {
    const parts = line.trim().split(/\s+/).map(Number);
    if (parts.length < 2 || parts.some((p) => Number.isNaN(p))) continue;
    const [yr, wo, se] = parts;
    if (yr < 1900 || yr > 2200) continue;
    out.push({ year: Math.floor(yr), value: round(wo * 10, 1), se: isNum(se) ? round(se * 10, 1) : null });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Transport
// ---------------------------------------------------------------------------

type FetchLike = (url: string, init?: RequestInit) => Promise<Response>;

const memo = new Map<string, { at: number; value: unknown; ttl: number }>();

/**
 * Durée de conservation d'un résultat obtenu par REPLI sur le jeu définitif (carte, série récente d'un point).
 * Un échec passager du flux NRT ne doit pas figer une carte de plusieurs semaines pendant 3 h (cache mémoire
 * et edge) : le flux provisoire est retenté après 10 min. (Validation de production v3.1, anomalie PROD-02.)
 */
export const FALLBACK_TTL_SECONDS = 600;

/**
 * Nouvel essai unique quand la NOAA répond vite par une erreur passagère (502/503/504 : ERDDAP renvoie
 * « 503 … Wait a minute, then try again »). Pas de nouvel essai après un délai dépassé ou une réponse lente,
 * pour rester sous le délai du client (50 s). (Validation de production v3.1, anomalie PROD-01.)
 */
export const SOURCE_RETRY = { delayMs: 1500, maxFirstAttemptMs: 10_000 };
const TRANSIENT_STATUS = new Set([502, 503, 504]);

/** Vide le cache mémoire (tests). */
export function clearServerCache() {
  memo.clear();
}

async function cached<T>(key: string, ttlMs: number, fn: () => Promise<T>, ttlFor?: (value: T) => number): Promise<T> {
  const hit = memo.get(key);
  if (hit && Date.now() - hit.at < hit.ttl) return hit.value as T;
  const value = await fn();
  memo.set(key, { at: Date.now(), value, ttl: ttlFor ? ttlFor(value) : ttlMs });
  if (memo.size > 200) memo.delete(memo.keys().next().value as string);
  return value;
}

async function fetchSource<T>(fetchFn: FetchLike, url: string, init: RequestInit, timeoutMs: number, read: (res: Response) => Promise<T>): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeoutMs);
    const started = Date.now();
    try {
      const res = await fetchFn(url, { ...init, signal: ctrl.signal });
      if (!res.ok) {
        if (attempt === 1 && TRANSIENT_STATUS.has(res.status) && Date.now() - started < SOURCE_RETRY.maxFirstAttemptMs) {
          await new Promise((r) => setTimeout(r, SOURCE_RETRY.delayMs));
          continue;
        }
        throw new Error(`HTTP ${res.status} (${new URL(url).hostname})`);
      }
      return await read(res);
    } finally {
      clearTimeout(t);
    }
  }
}

async function getJson(fetchFn: FetchLike, url: string, timeoutMs = 25000): Promise<any> {
  return fetchSource(fetchFn, url, { headers: { Accept: 'application/json' } }, timeoutMs, (res) => res.json());
}

async function getText(fetchFn: FetchLike, url: string, timeoutMs = 20000): Promise<string> {
  return fetchSource(fetchFn, url, {}, timeoutMs, (res) => res.text());
}

const fallbackTtl = (value: { dataset?: string }, normalMs: number) =>
  value.dataset === DATASET_FINAL ? FALLBACK_TTL_SECONDS * 1000 : normalMs;

/** Interroge d'abord le jeu quasi temps réel, puis le jeu final en secours. */
async function erddapLatest(fetchFn: FetchLike, query: string) {
  let lastErr: unknown;
  for (const ds of [DATASET_NRT, DATASET_FINAL]) {
    try {
      return { table: asTable(await getJson(fetchFn, `${ERDDAP_BASE}/${ds}.json?${query}`)), dataset: ds };
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr;
}

/**
 * Limite Cloudflare Workers : 6 connexions sortantes simultanées par exécution ; au-delà, les requêtes
 * attendent leur tour alors que leur délai court déjà. Chaque appel /api/point s'y tient : 6 tranches.
 */
export const MAX_PARALLEL_SOURCES = 6;

/** Les 400 derniers jours d'un point, en 6 tranches quotidiennes (même série que `[last-400:1:last]`). */
export const POINT_RECENT_RANGES = [400, 333, 266, 199, 132, 65].map((o) =>
  `[last-${o}:1:${o === 65 ? 'last' : `last-${o - 66}`}]`
);
/** Budget total de la série récente : premier essai sur le flux NRT, repli sur le définitif avec le temps restant. */
export const POINT_RECENT_BUDGET = { totalMs: 44_000, nrtMs: 40_000, minFallbackMs: 5_000 };

/**
 * Variante de `erddapLatest` pour une requête découpée en tranches : toutes les tranches viennent du
 * MÊME jeu (NRT, sinon définitif en entier), jamais d'un mélange des deux.
 */
async function erddapLatestChunks(fetchFn: FetchLike, queries: string[]) {
  const started = Date.now();
  const run = (ds: string, timeoutMs: number) =>
    Promise.all(queries.map((q) => getJson(fetchFn, `${ERDDAP_BASE}/${ds}.json?${q}`, timeoutMs).then(asTable)));
  try {
    return { tables: await run(DATASET_NRT, POINT_RECENT_BUDGET.nrtMs), dataset: DATASET_NRT };
  } catch (e) {
    const left = POINT_RECENT_BUDGET.totalMs - (Date.now() - started);
    if (left < POINT_RECENT_BUDGET.minFallbackMs) throw e;
    return { tables: await run(DATASET_FINAL, left), dataset: DATASET_FINAL };
  }
}

const mergeTables = (tables: ErddapTable[]): ErddapTable => ({
  columnNames: tables[0].columnNames,
  rows: tables.flatMap((t) => t.rows)
} as ErddapTable);

const clampLat = (v: number) => Math.min(89.875, Math.max(-89.875, v));
const clampLon = (v: number) => Math.min(359.875, Math.max(0.125, v));
const box = (lat: [number, number], lon: [number, number], stride: number) =>
  `[(${lat[0]}):${stride}:(${lat[1]})][(${lon[0]}):${stride}:(${lon[1]})]`;

// ---------------------------------------------------------------------------
// Handlers
// ---------------------------------------------------------------------------

export async function getZoneSeries(fetchFn: FetchLike, zoneId: string, rangeId: string) {
  const zone = API_ZONES[zoneId];
  const range = API_TIME_RANGES[rangeId];
  if (!zone || !range) throw new HttpError(400, 'Zone ou période inconnue');

  return cached(`zone:${zoneId}:${rangeId}`, 6 * 3600_000, async () => {
    const steps = range.days ? range.days / range.stepDays : (new Date().getUTCFullYear() - 1981) * (365 / range.stepDays);
    const stride = chooseSpatialStride(zone, steps);
    // Pour les fenêtres relatives on utilise la syntaxe d'indices (last-N), pour l'historique une date.
    const time = range.days
      ? `[last-${range.days}:${range.stepDays}:last]`
      : `[(1982-01-01T12:00:00Z):${range.stepDays}:last]`;
    const sp = `[(0.0)]${box(zone.lat, zone.lon, stride)}`;
    const query = `sst${time}${sp},anom${time}${sp}`;
    const table = asTable(await getJson(fetchFn, `${ERDDAP_BASE}/${DATASET_FINAL}.json?${query}`, 45000));
    const data = aggregateZoneTable(table, zone.exclude);
    if (!data.length) throw new HttpError(502, 'Aucune donnée NOAA pour cette requête');
    return {
      success: true,
      zone: zoneId,
      timeRange: rangeId,
      resolutionDeg: stride * 0.25,
      stepDays: range.stepDays,
      dataset: DATASET_FINAL,
      source: 'NOAA OISST v2.1 — ERDDAP CoastWatch',
      generatedAt: new Date().toISOString(),
      data
    };
  });
}

export async function getGlobalMap(fetchFn: FetchLike) {
  return cached('map', 3 * 3600_000, async () => {
    const stride = 8; // 2°
    const sp = `[(last)][(0.0)]${box([-89.875, 89.875], [0.125, 359.875], stride)}`;
    const { table, dataset } = await erddapLatest(fetchFn, `sst${sp},anom${sp}`);
    const grid = tableToGrid(table);
    if (!grid.lats.length || !grid.lons.length || !grid.sst.some((v) => v !== null)) {
      throw new HttpError(502, 'Grille NOAA vide ou incomplète');
    }
    return {
      success: true,
      dataset,
      resolutionDeg: stride * 0.25,
      source: 'NOAA OISST v2.1 — ERDDAP CoastWatch',
      generatedAt: new Date().toISOString(),
      ...grid
    };
  }, (v) => fallbackTtl(v, 3 * 3600_000));
}

/** Historique d'un point : pas de 30 jours depuis le 1er janvier 1982, en tranches alignées sur ce pas. */
const DAY = 86_400_000;
/**
 * `timeoutMs` : délai par tranche, plus long que les 45 s habituels. L'historique se charge en arrière-plan,
 * la série récente étant déjà affichée, et ERDDAP peut y passer 45 s sous charge (mesuré le 2026-12-21).
 * Cloudflare ne limite pas la durée d'attente réseau tant que le client reste connecté.
 */
export const POINT_HISTORY = { start: '1982-01-01', stepDays: 30, chunks: MAX_PARALLEL_SOURCES, timeoutMs: 90_000 };

/**
 * Sélecteurs temporels ERDDAP des tranches de l'historique d'un point. Chaque tranche commence sur la
 * grille de 30 jours issue du 1982-01-01 et s'arrête la veille de la suivante ; la dernière va jusqu'à `last`.
 * Le pas ERDDAP compte des index, pas des jours : là où le jeu a des jours manquants (années 1990),
 * l'écart réel entre deux relevés dépasse 30 jours. Chaque tranche se recale sur la grille de dates.
 */
export function pointHistoryRanges(nowMs: number): string[] {
  const { start, stepDays, chunks } = POINT_HISTORY;
  const t0 = Date.parse(`${start}T12:00:00Z`);
  const totalSteps = Math.floor((nowMs - t0) / (stepDays * DAY)) + 1;
  const perChunk = Math.ceil(totalSteps / chunks);
  const iso = (k: number) => new Date(t0 + k * stepDays * DAY).toISOString().replace('.000Z', 'Z');
  const isoDayBefore = (k: number) => new Date(t0 + k * stepDays * DAY - DAY).toISOString().replace('.000Z', 'Z');
  const out: string[] = [];
  for (let c = 0; c < chunks; c++) {
    const first = c * perChunk;
    if (first >= totalSteps) break;
    const next = first + perChunk;
    // Fin = veille du début de la tranche suivante : si des jours manquent, le pas par index fait
    // dériver les dates, et une fin calée sur la grille laisserait un trou entre deux tranches.
    const end = c === chunks - 1 || next >= totalSteps ? 'last' : `(${isoDayBefore(next)})`;
    out.push(`[(${iso(first)}):${stepDays}:${end}]`);
  }
  return out;
}

/**
 * Petite requête ERDDAP (quelques kilo-octets) : essais courts et alternés NRT / définitif.
 * Depuis Cloudflare, une connexion vers la NOAA reste parfois bloquée sans réponse (mesuré le
 * 2026-12-21 : échecs à 25 s + 25 s, alors que la requête répond en moins d'une seconde) ;
 * mieux vaut l'abandonner vite et réessayer que d'attendre 25 s par jeu.
 */
export const QUICK_LOOKUP = { attemptMs: 8_000, attempts: [DATASET_NRT, DATASET_FINAL, DATASET_NRT, DATASET_FINAL] };

async function quickErddapLookup(fetchFn: FetchLike, query: string): Promise<ErddapTable> {
  let lastErr: unknown;
  for (const ds of QUICK_LOOKUP.attempts) {
    try {
      return asTable(await getJson(fetchFn, `${ERDDAP_BASE}/${ds}.json?${query}`, QUICK_LOOKUP.attemptMs));
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr;
}

/** Maille océanique la plus proche (les mailles terrestres sont nulles). */
async function getPointCell(fetchFn: FetchLike, latIn: number, lon360: number) {
  return cached<{ lat: number; lon: number }>(`ptcell:${latIn.toFixed(2)}:${lon360.toFixed(2)}`, 24 * 3600_000, async () => {
    let nearest: { lat: number; lon: number; d: number } | null = null;
    for (const [radius, stride] of [[0.5, 1], [2, 2]] as const) {
      const lat: [number, number] = [clampLat(latIn - radius), clampLat(latIn + radius)];
      const lon: [number, number] = [clampLon(lon360 - radius), clampLon(lon360 + radius)];
      const { columnNames, rows } = await quickErddapLookup(fetchFn, `sst[(last)][(0.0)]${box(lat, lon, stride)}`);
      const li = columnNames.findIndex((c) => c.toLowerCase().startsWith('lat'));
      const oi = columnNames.findIndex((c) => c.toLowerCase().startsWith('lon'));
      const si = columnNames.indexOf('sst');
      for (const r of rows) {
        if (!isNum(r[si])) continue;
        const d = (r[li] - latIn) ** 2 + (r[oi] - lon360) ** 2;
        if (!nearest || d < nearest.d) nearest = { lat: r[li], lon: r[oi], d };
      }
      if (nearest) break;
    }
    if (!nearest) throw new HttpError(404, 'Aucune maille océanique à proximité de ce point');
    return { lat: nearest.lat, lon: nearest.lon };
  });
}

/**
 * Série d'un point. Deux appels distincts, chacun dans la limite de 6 connexions de Cloudflare :
 * - `part = 'recent'` (défaut) : 400 derniers jours quotidiens, flux NRT sinon définitif ;
 * - `part = 'history'` : depuis 1982 au pas de 30 jours, jeu définitif.
 * Mesures ERDDAP du 2026-12-21 : en une requête, 40 à 70 s pour les 400 jours et 80 à 100 s pour
 * l'historique, au-delà du délai de 45 s ; en 6 tranches parallèles, 10 à 30 s chacun.
 */
/**
 * Maille transmise par le client pour l'historique (`cellLat`, `cellLon`, celles de la série récente) :
 * acceptée seulement si elle est sur la grille OISST (centres à .125 + k × 0,25°) et à moins de 2,5°
 * du point demandé, la recherche allant jusqu'à ±2°. Sinon : 400.
 * Elle évite de refaire la recherche de maille, souvent bloquée depuis Cloudflare (PROD-04, 2026-12-30).
 */
export function parseGivenCell(cellLat: string | null, cellLon: string | null, latIn: number, lon360: number): { lat: number; lon: number } | null {
  if (cellLat === null && cellLon === null) return null;
  const lat = Number(cellLat);
  const lon = ((Number(cellLon) % 360) + 360) % 360;
  const onGrid = (v: number) => Number.isFinite(v) && Math.abs(((v - 0.125) / 0.25) - Math.round((v - 0.125) / 0.25)) < 1e-6;
  const dLon = Math.min(Math.abs(lon - lon360), 360 - Math.abs(lon - lon360));
  if (cellLat === null || cellLon === null || !onGrid(lat) || !onGrid(lon) || Math.abs(lat) > 90 || Math.abs(lat - latIn) > 2.5 || dLon > 2.5) {
    throw new HttpError(400, 'Maille invalide pour ce point (cellLat, cellLon)');
  }
  return { lat, lon };
}

export async function getPointSeries(fetchFn: FetchLike, latIn: number, lonIn: number, part: string | null = 'recent', givenCell: { lat: string | null; lon: string | null } = { lat: null, lon: null }) {
  if (!Number.isFinite(latIn) || !Number.isFinite(lonIn) || Math.abs(latIn) > 90 || Math.abs(lonIn) > 360) {
    throw new HttpError(400, 'Coordonnées invalides');
  }
  const wanted = part ?? 'recent';
  if (wanted !== 'recent' && wanted !== 'history') throw new HttpError(400, 'Paramètre part inconnu (recent ou history)');
  const lon360 = ((lonIn % 360) + 360) % 360;
  const requested = { lat: latIn, lon: lonIn > 180 ? lonIn - 360 : lonIn };
  const key = `pt:${wanted}:${latIn.toFixed(2)}:${lon360.toFixed(2)}`;

  if (wanted === 'history') {
    const known = parseGivenCell(givenCell.lat, givenCell.lon, latIn, lon360);
    return cached(known ? `${key}:${known.lat}:${known.lon}` : key, 24 * 3600_000, async () => {
      const cell = known ?? (await getPointCell(fetchFn, latIn, lon360));
      const pt = `[(0.0)][(${cell.lat})][(${cell.lon})]`;
      const tables = await Promise.all(
        pointHistoryRanges(Date.now()).map((t) =>
          getJson(fetchFn, `${ERDDAP_BASE}/${DATASET_FINAL}.json?sst${t}${pt},anom${t}${pt}`, POINT_HISTORY.timeoutMs).then(asTable)
        )
      );
      const history = aggregateZoneTable(mergeTables(tables));
      if (!history.length) throw new HttpError(502, 'Historique NOAA vide pour ce point');
      return {
        success: true,
        requested,
        cell: { lat: cell.lat, lon: cell.lon > 180 ? cell.lon - 360 : cell.lon },
        historyDataset: DATASET_FINAL,
        source: 'NOAA OISST v2.1 — ERDDAP CoastWatch',
        generatedAt: new Date().toISOString(),
        history
      };
    });
  }

  return cached(key, 6 * 3600_000, async () => {
    const cell = await getPointCell(fetchFn, latIn, lon360);
    const pt = `[(0.0)][(${cell.lat})][(${cell.lon})]`;
    const recentRes = await erddapLatestChunks(fetchFn, POINT_RECENT_RANGES.map((t) => `sst${t}${pt},anom${t}${pt}`));
    const recentData = aggregateZoneTable(mergeTables(recentRes.tables));
    if (!recentData.length) throw new HttpError(502, 'Série récente NOAA vide pour ce point');
    return {
      success: true,
      requested,
      cell: { lat: cell.lat, lon: cell.lon > 180 ? cell.lon - 360 : cell.lon },
      dataset: recentRes.dataset,
      historyDataset: DATASET_FINAL,
      source: 'NOAA OISST v2.1 — ERDDAP CoastWatch',
      generatedAt: new Date().toISOString(),
      recent: recentData,
      // L'historique se demande avec part=history ; tableau vide gardé pour les clients en cache.
      history: [] as ReturnType<typeof aggregateZoneTable>
    };
  }, (v) => fallbackTtl(v as { dataset?: string }, 6 * 3600_000));
}

export async function getOni(fetchFn: FetchLike) {
  return cached('oni', 12 * 3600_000, async () => {
    const data = parseOni(await getText(fetchFn, ONI_URL));
    if (!data.length) throw new HttpError(502, 'Indice ONI illisible');
    return { success: true, source: 'NOAA Climate Prediction Center — ONI (ERSST v5)', url: ONI_URL, generatedAt: new Date().toISOString(), data };
  });
}

export async function getOhc(fetchFn: FetchLike) {
  return cached('ohc', 24 * 3600_000, async () => {
    const [r700, r2000] = await Promise.allSettled([
      getText(fetchFn, OHC_URLS['700']).then(parseNceiOhc),
      getText(fetchFn, OHC_URLS['2000']).then(parseNceiOhc)
    ]);
    const s700 = r700.status === 'fulfilled' ? r700.value : [];
    const s2000 = r2000.status === 'fulfilled' ? r2000.value : [];
    if (!s700.length && !s2000.length) throw new HttpError(502, 'Séries NCEI indisponibles');
    return {
      success: true,
      source: 'NOAA NCEI — Global Ocean Heat Content (anomalies vs 1955-2006)',
      unit: 'ZJ (10^21 J)',
      generatedAt: new Date().toISOString(),
      ohc700: s700,
      ohc2000: s2000
    };
  });
}

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const CACHE_SECONDS: Record<string, number> = { data: 21600, map: 10800, point: 21600, enso: 43200, ohc: 86400 };

/** Routeur unique : /api/data, /api/map, /api/point, /api/enso, /api/ohc, /api/health */
export async function handleApiRequest(request: Request, fetchFn: FetchLike = fetch): Promise<Response> {
  const url = new URL(request.url);
  const route = url.pathname.replace(/^\/api\/?/, '').replace(/\/$/, '');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*'
  };
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { ...headers, 'Access-Control-Allow-Methods': 'GET, OPTIONS' } });
  }
  try {
    let body: unknown;
    const q = url.searchParams;
    switch (route) {
      case 'data':
        body = await getZoneSeries(fetchFn, q.get('zoneId') || 'global', q.get('timeRange') || '1year');
        break;
      case 'map':
        body = await getGlobalMap(fetchFn);
        break;
      case 'point':
        body = await getPointSeries(fetchFn, Number(q.get('lat')), Number(q.get('lon')), q.get('part'), { lat: q.get('cellLat'), lon: q.get('cellLon') });
        break;
      case 'enso':
        body = await getOni(fetchFn);
        break;
      case 'ohc':
        body = await getOhc(fetchFn);
        break;
      case 'health':
        body = { success: true, time: new Date().toISOString() };
        break;
      default:
        throw new HttpError(404, `Route inconnue : /api/${route}`);
    }
    const isFallback = (route === 'map' || route === 'point') && (body as { dataset?: string }).dataset === DATASET_FINAL;
    const isPointHistory = route === 'point' && q.get('part') === 'history';
    const sMax = isFallback ? FALLBACK_TTL_SECONDS : isPointHistory ? 86400 : CACHE_SECONDS[route] ?? 0;
    headers['Cache-Control'] = `public, max-age=${Math.min(3600, sMax)}, s-maxage=${sMax}`;
    return new Response(JSON.stringify(body), { status: 200, headers });
  } catch (err: any) {
    const status = err instanceof HttpError ? err.status : 502;
    const message = err?.name === 'AbortError' ? 'Délai dépassé en interrogeant la NOAA' : err?.message || 'Erreur source NOAA';
    headers['Cache-Control'] = 'no-store';
    return new Response(JSON.stringify({ success: false, error: message }), { status, headers });
  }
}
