/**
 * Analyses statistiques pures (sans effet de bord) appliquées aux données NOAA réelles.
 * Toutes les fonctions sont testées dans tests/analysis.test.ts.
 */
import type { SSTDataPoint, MapResponse, OniPoint, OhcPoint } from '../types';

export const DAY_MS = 86_400_000;
export const YEAR_MS = 365.25 * DAY_MS;

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
export const round = (v: number, d = 2) => Math.round(v * 10 ** d) / 10 ** d;

// ---------------------------------------------------------------------------
// Statistiques de base
// ---------------------------------------------------------------------------

export interface Trend {
  slope: number; // unité de y par unité de x
  intercept: number;
  r2: number;
}

export function linearTrend(xs: number[], ys: number[]): Trend | null {
  const n = Math.min(xs.length, ys.length);
  if (n < 3) return null;
  let sx = 0, sy = 0, sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) {
    sx += xs[i]; sy += ys[i]; sxy += xs[i] * ys[i]; sxx += xs[i] * xs[i]; syy += ys[i] * ys[i];
  }
  const den = n * sxx - sx * sx;
  if (Math.abs(den) < 1e-12) return null;
  const slope = (n * sxy - sx * sy) / den;
  const intercept = (sy - slope * sx) / n;
  const rDen = Math.sqrt(den * (n * syy - sy * sy));
  const r = rDen > 0 ? (n * sxy - sx * sy) / rDen : 0;
  return { slope, intercept, r2: r * r };
}

export function percentile(values: number[], p: number): number | null {
  const v = values.filter(isNum).sort((a, b) => a - b);
  if (!v.length) return null;
  const idx = (v.length - 1) * p;
  const lo = Math.floor(idx), hi = Math.ceil(idx);
  return v[lo] + (v[hi] - v[lo]) * (idx - lo);
}

/** Pas temporel médian (jours) d'une série. */
export function medianStepDays(data: SSTDataPoint[]): number {
  if (data.length < 2) return 1;
  const steps: number[] = [];
  for (let i = 1; i < data.length; i++) steps.push((data[i].timestamp - data[i - 1].timestamp) / DAY_MS);
  return Math.max(1, Math.round(percentile(steps, 0.5) ?? 1));
}

// ---------------------------------------------------------------------------
// Indicateurs d'une série régionale
// ---------------------------------------------------------------------------

export interface SeriesMetrics {
  last: SSTDataPoint;
  normal: number | null; // température normale (1991-2020) du dernier jour = sst - anom
  minSst: SSTDataPoint;
  maxSst: SSTDataPoint;
  meanSst: number;
  meanAnom: number | null;
  change30d: { anom: number | null; sst: number; days: number; from: string } | null;
  trendPerDecade: number | null; // °C / décennie sur l'anomalie (série ≥ 3 ans)
  years: number;
  /** Proportion des points de la série dont l'anomalie est inférieure à la dernière (0-1). */
  lastAnomPercentile: number | null;
  maxAnom: SSTDataPoint | null;
}

export function computeSeriesMetrics(data: SSTDataPoint[]): SeriesMetrics | null {
  if (!data.length) return null;
  const last = data[data.length - 1];
  let minSst = data[0], maxSst = data[0], maxAnom: SSTDataPoint | null = null, sum = 0, sumA = 0, nA = 0;
  for (const p of data) {
    if (p.sst < minSst.sst) minSst = p;
    if (p.sst > maxSst.sst) maxSst = p;
    sum += p.sst;
    if (isNum(p.anom)) {
      sumA += p.anom; nA++;
      if (!maxAnom || p.anom > (maxAnom.anom as number)) maxAnom = p;
    }
  }

  // Variation sur ~30 jours calendaires réels
  let change30d: SeriesMetrics['change30d'] = null;
  const target = last.timestamp - 30 * DAY_MS;
  let ref: SSTDataPoint | null = null;
  for (const p of data) {
    if (p === last) break;
    if (!ref || Math.abs(p.timestamp - target) < Math.abs(ref.timestamp - target)) ref = p;
  }
  if (ref && Math.abs(ref.timestamp - target) <= 10 * DAY_MS) {
    change30d = {
      sst: round(last.sst - ref.sst),
      anom: isNum(last.anom) && isNum(ref.anom) ? round(last.anom - ref.anom) : null,
      days: Math.round((last.timestamp - ref.timestamp) / DAY_MS),
      from: ref.date
    };
  }

  const years = (last.timestamp - data[0].timestamp) / YEAR_MS;
  let trendPerDecade: number | null = null;
  const valid = data.filter((p) => isNum(p.anom));
  if (years >= 3 && valid.length >= 10) {
    const t = linearTrend(valid.map((p) => (p.timestamp - valid[0].timestamp) / YEAR_MS), valid.map((p) => p.anom as number));
    if (t) trendPerDecade = round(t.slope * 10, 2);
  }

  let lastAnomPercentile: number | null = null;
  if (isNum(last.anom) && valid.length > 5) {
    lastAnomPercentile = valid.filter((p) => (p.anom as number) < (last.anom as number)).length / valid.length;
  }

  return {
    last,
    normal: isNum(last.anom) ? round(last.sst - last.anom) : null,
    minSst,
    maxSst,
    meanSst: round(sum / data.length),
    meanAnom: nA ? round(sumA / nA) : null,
    change30d,
    trendPerDecade,
    years,
    lastAnomPercentile,
    maxAnom
  };
}

// ---------------------------------------------------------------------------
// Épisodes chauds (persistance d'une anomalie au-dessus d'un seuil)
// ---------------------------------------------------------------------------

export interface WarmEpisode {
  start: string;
  end: string;
  days: number;
  peak: number;
  peakDate: string;
  meanAnom: number;
  ongoing: boolean;
}

/**
 * Détecte les épisodes où l'anomalie reste ≥ seuil fixe pendant au moins `minDays` jours.
 *
 * MÉTHODE SIMPLIFIÉE — n'est PAS la détection des canicules marines de Hobday et al. (2016) :
 * - seuil fixe sur l'anomalie (et non 90e percentile climatologique journalier par maille) ;
 * - appliqué à une moyenne régionale échantillonnée tous les `step` jours ;
 * - durée = (dernier relevé − premier relevé) + pas d'échantillonnage (chaque relevé représente `step` jours) ;
 * - un relevé manquant ou un écart > 1,5 pas interrompt l'épisode (pas de fusion des épisodes proches) ;
 * - pas d'intensité cumulée ni de catégorie I–IV.
 */
export function detectWarmEpisodes(data: SSTDataPoint[], threshold: number, minDays = 5): WarmEpisode[] {
  const step = medianStepDays(data);
  const maxGap = step * 1.5 * DAY_MS;
  const out: WarmEpisode[] = [];
  let run: SSTDataPoint[] = [];
  const flush = (ongoing: boolean) => {
    if (!run.length) return;
    const days = Math.round((run[run.length - 1].timestamp - run[0].timestamp) / DAY_MS) + step;
    if (days >= minDays) {
      let peak = run[0];
      let s = 0;
      for (const p of run) {
        if ((p.anom as number) > (peak.anom as number)) peak = p;
        s += p.anom as number;
      }
      out.push({
        start: run[0].date,
        end: run[run.length - 1].date,
        days,
        peak: round(peak.anom as number),
        peakDate: peak.date,
        meanAnom: round(s / run.length),
        ongoing
      });
    }
    run = [];
  };
  for (let i = 0; i < data.length; i++) {
    const p = data[i];
    const prev = run[run.length - 1];
    if (isNum(p.anom) && p.anom >= threshold && (!prev || p.timestamp - prev.timestamp <= maxGap)) {
      run.push(p);
    } else {
      flush(false);
      if (isNum(p.anom) && p.anom >= threshold) run.push(p);
    }
  }
  flush(true);
  return out;
}

// ---------------------------------------------------------------------------
// Agrégation annuelle et saisonnière
// ---------------------------------------------------------------------------

export interface YearSummary {
  year: number;
  meanAnom: number;
  meanSst: number;
  count: number;
  complete: boolean;
}

export function annualSummaries(data: SSTDataPoint[]): YearSummary[] {
  const step = medianStepDays(data);
  const expected = 365 / step;
  const map = new Map<number, { a: number; na: number; s: number; n: number }>();
  for (const p of data) {
    const y = Number(p.date.slice(0, 4));
    let b = map.get(y);
    if (!b) map.set(y, (b = { a: 0, na: 0, s: 0, n: 0 }));
    b.s += p.sst; b.n++;
    if (isNum(p.anom)) { b.a += p.anom; b.na++; }
  }
  return [...map.entries()]
    .filter(([, b]) => b.na > 0)
    .map(([year, b]) => ({
      year,
      meanAnom: round(b.a / b.na),
      meanSst: round(b.s / b.n),
      count: b.n,
      complete: b.n >= expected * 0.9
    }))
    .sort((a, b) => a.year - b.year);
}

export function dayOfYear(date: string): number {
  const d = Date.parse(`${date}T12:00:00Z`);
  const start = Date.parse(`${date.slice(0, 4)}-01-01T12:00:00Z`);
  return Math.round((d - start) / DAY_MS) + 1;
}

/** Regroupe la série par année avec le jour de l'année comme abscisse. */
export function seriesByYear(data: SSTDataPoint[]): Map<number, { doy: number; sst: number; anom: number | null; date: string }[]> {
  const out = new Map<number, { doy: number; sst: number; anom: number | null; date: string }[]>();
  for (const p of data) {
    const y = Number(p.date.slice(0, 4));
    if (!out.has(y)) out.set(y, []);
    out.get(y)!.push({ doy: dayOfYear(p.date), sst: p.sst, anom: p.anom, date: p.date });
  }
  return out;
}

/**
 * Pour chaque année, valeur la plus proche du même jour calendaire que `ref` (± tolérance).
 * Permet la comparaison « même date, années différentes » sans biais saisonnier.
 * L'écart est mesuré en vraies dates : la fenêtre franchit le 1er janvier (pour le 31 décembre 2014,
 * un relevé du 3 janvier 2015 compte pour 2014). Un 29 février de référence devient le 28 février
 * les années non bissextiles.
 */
export function sameDateAcrossYears(data: SSTDataPoint[], refDate: string, toleranceDays = 4) {
  const month = Number(refDate.slice(5, 7)) - 1;
  const day = Number(refDate.slice(8, 10));
  const target = (y: number) => {
    const t = Date.UTC(y, month, day, 12);
    return new Date(t).getUTCMonth() === month ? t : Date.UTC(y, month + 1, 0, 12);
  };
  const best = new Map<number, { p: SSTDataPoint; d: number }>();
  const years = data.map((p) => Number(p.date.slice(0, 4)));
  const [firstYear, lastYear] = [Math.min(...years), Math.max(...years)];
  for (const p of data) {
    const t = Date.parse(`${p.date.slice(0, 10)}T12:00:00Z`);
    const py = Number(p.date.slice(0, 4));
    for (const y of [py - 1, py, py + 1]) {
      if (y < firstYear || y > lastYear) continue; // pas d'année hors de la période couverte
      const d = Math.round(Math.abs(t - target(y)) / DAY_MS);
      if (d > toleranceDays) continue;
      const b = best.get(y);
      if (!b || d < b.d) best.set(y, { p, d });
    }
  }
  return [...best.entries()].sort((a, b) => a[0] - b[0]).map(([year, { p }]) => ({ year, ...p }));
}

// ---------------------------------------------------------------------------
// Carte mondiale
// ---------------------------------------------------------------------------

export interface GridStats {
  meanAnom: number;
  meanAnom60: number;
  meanSst: number;
  warmShare: number; // part de la surface océanique avec anomalie > 0
  strongShare: number; // part avec anomalie ≥ +1 °C
  coldShare: number; // part avec anomalie ≤ -1 °C
  hottest: { lat: number; lon: number; anom: number; sst: number | null };
  coldest: { lat: number; lon: number; anom: number; sst: number | null };
  warmestWater: { lat: number; lon: number; sst: number };
  oceanCells: number;
}

export function computeGridStats(map: Pick<MapResponse, 'lats' | 'lons' | 'sst' | 'anom'>): GridStats | null {
  const { lats, lons, sst, anom } = map;
  let w = 0, wa = 0, w60 = 0, wa60 = 0, ws = 0, wss = 0, warm = 0, strong = 0, cold = 0, cells = 0;
  let hottest: GridStats['hottest'] | null = null;
  let coldest: GridStats['coldest'] | null = null;
  let warmestWater: GridStats['warmestWater'] | null = null;
  for (let i = 0; i < lats.length; i++) {
    const cw = Math.cos((lats[i] * Math.PI) / 180);
    for (let j = 0; j < lons.length; j++) {
      const k = i * lons.length + j;
      const a = anom[k];
      const s = sst[k];
      if (isNum(s)) {
        ws += cw; wss += s * cw;
        if (!warmestWater || s > warmestWater.sst) warmestWater = { lat: lats[i], lon: lons[j], sst: s };
      }
      if (!isNum(a)) continue;
      cells++;
      w += cw; wa += a * cw;
      if (Math.abs(lats[i]) <= 60) { w60 += cw; wa60 += a * cw; }
      if (a > 0) warm += cw;
      if (a >= 1) strong += cw;
      if (a <= -1) cold += cw;
      if (!hottest || a > hottest.anom) hottest = { lat: lats[i], lon: lons[j], anom: a, sst: isNum(s) ? s : null };
      if (!coldest || a < coldest.anom) coldest = { lat: lats[i], lon: lons[j], anom: a, sst: isNum(s) ? s : null };
    }
  }
  if (!cells || !hottest || !coldest || !warmestWater) return null;
  return {
    meanAnom: round(wa / w),
    meanAnom60: w60 ? round(wa60 / w60) : round(wa / w),
    meanSst: round(wss / ws),
    warmShare: warm / w,
    strongShare: strong / w,
    coldShare: cold / w,
    hottest,
    coldest,
    warmestWater,
    oceanCells: cells
  };
}

/** Moyenne pondérée (cos lat) de la grille dans une boîte (longitudes 0-360 E). */
export function boxMeanFromGrid(
  map: Pick<MapResponse, 'lats' | 'lons' | 'sst' | 'anom'>,
  lat: [number, number],
  lon360: [number, number],
  exclude: { lat: [number, number]; lon: [number, number] }[] = []
): { anom: number | null; sst: number | null } {
  let w = 0, wa = 0, ws = 0, wss = 0;
  for (let i = 0; i < map.lats.length; i++) {
    const la = map.lats[i];
    if (la < lat[0] || la > lat[1]) continue;
    const cw = Math.cos((la * Math.PI) / 180);
    for (let j = 0; j < map.lons.length; j++) {
      const lo = (map.lons[j] + 360) % 360;
      if (lo < lon360[0] || lo > lon360[1]) continue;
      if (exclude.some((e) => la >= e.lat[0] && la <= e.lat[1] && lo >= e.lon[0] && lo <= e.lon[1])) continue;
      const k = i * map.lons.length + j;
      const a = map.anom[k], s = map.sst[k];
      if (isNum(a)) { w += cw; wa += a * cw; }
      if (isNum(s)) { ws += cw; wss += s * cw; }
    }
  }
  return { anom: w ? round(wa / w) : null, sst: ws ? round(wss / ws) : null };
}

// ---------------------------------------------------------------------------
// ENSO
// ---------------------------------------------------------------------------

export type EnsoPhase = 'nino' | 'nina' | 'neutral';

export function oniPhase(anom: number): EnsoPhase {
  if (anom >= 0.5) return 'nino';
  if (anom <= -0.5) return 'nina';
  return 'neutral';
}

export function oniStrength(anom: number): string {
  const a = Math.abs(anom);
  if (a < 0.5) return 'neutre';
  if (a < 1) return 'faible';
  if (a < 1.5) return 'modéré';
  if (a < 2) return 'fort';
  return 'très fort';
}

/**
 * État ENSO courant selon les règles de la NOAA CPC :
 * - « conditions » El Niño / La Niña dès que l'ONI dépasse ±0,5 °C ;
 * - « épisode » seulement après 5 saisons glissantes consécutives au-delà du seuil.
 */
export function ensoStatus(oni: OniPoint[]) {
  const last = oni[oni.length - 1];
  if (!last) return null;
  const phase = oniPhase(last.anom);
  let run = 0;
  if (phase !== 'neutral') for (let i = oni.length - 1; i >= 0 && oniPhase(oni[i].anom) === phase; i--) run++;
  const name = phase === 'nino' ? 'El Niño' : phase === 'nina' ? 'La Niña' : '';
  const established = run >= 5;
  return {
    phase,
    run,
    established,
    label: phase === 'neutral' ? 'Neutre' : established ? `Épisode ${name}` : `Conditions ${name}`,
    detail: phase === 'neutral' ? 'ONI entre −0,5 et +0,5 °C' : established ? `${run} saisons consécutives au-delà du seuil` : `${run}/5 saison(s) : épisode non établi`
  };
}

export interface EnsoEpisode {
  phase: Exclude<EnsoPhase, 'neutral'>;
  start: string; // "DJF 1997"
  end: string;
  seasons: number;
  peak: number;
  peakLabel: string;
  ongoing: boolean;
}

/** Épisodes officiels CPC : ≥ 5 saisons glissantes consécutives au-delà de ±0,5 °C. */
export function ensoEpisodes(oni: OniPoint[]): EnsoEpisode[] {
  const out: EnsoEpisode[] = [];
  let run: OniPoint[] = [];
  let phase: EnsoPhase = 'neutral';
  const flush = (ongoing: boolean) => {
    if (run.length >= 5 && phase !== 'neutral') {
      const peak = run.reduce((b, p) => (Math.abs(p.anom) > Math.abs(b.anom) ? p : b), run[0]);
      out.push({
        phase,
        start: `${run[0].season} ${run[0].year}`,
        end: `${run[run.length - 1].season} ${run[run.length - 1].year}`,
        seasons: run.length,
        peak: peak.anom,
        peakLabel: `${peak.season} ${peak.year}`,
        ongoing
      });
    }
    run = [];
  };
  for (const p of oni) {
    const ph = oniPhase(p.anom);
    if (ph !== phase) {
      flush(false);
      phase = ph;
    }
    if (ph !== 'neutral') run.push(p);
  }
  flush(true);
  return out;
}

// ---------------------------------------------------------------------------
// Contenu thermique
// ---------------------------------------------------------------------------

const EARTH_SURFACE_M2 = 5.101e14;
const HIROSHIMA_J = 6.3e13;

export function ohcRate(series: OhcPoint[], years = 15) {
  if (series.length < 3) return null;
  const lastYear = series[series.length - 1].year;
  const sub = series.filter((p) => p.year > lastYear - years);
  const t = linearTrend(sub.map((p) => p.year), sub.map((p) => p.value));
  if (!t) return null;
  const joulesPerSecond = (t.slope * 1e21) / (365.25 * 86400);
  return {
    zjPerYear: round(t.slope, 1),
    wattsPerM2Earth: round(joulesPerSecond / EARTH_SURFACE_M2, 2),
    hiroshimaPerSecond: round(joulesPerSecond / HIROSHIMA_J, 1),
    fromYear: sub[0].year,
    toYear: lastYear
  };
}

// ---------------------------------------------------------------------------
// Couleurs
// ---------------------------------------------------------------------------

type RGB = [number, number, number];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function ramp(stops: [number, RGB][], v: number): RGB {
  if (v <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) {
    if (v <= stops[i][0]) {
      const [v0, c0] = stops[i - 1];
      const [v1, c1] = stops[i];
      const t = (v - v0) / (v1 - v0);
      return [lerp(c0[0], c1[0], t), lerp(c0[1], c1[1], t), lerp(c0[2], c1[2], t)];
    }
  }
  return stops[stops.length - 1][1];
}

export const ANOM_STOPS: [number, RGB][] = [
  [-3, [37, 52, 148]],
  [-2, [44, 127, 184]],
  [-1, [65, 182, 196]],
  [-0.25, [199, 233, 238]],
  [0, [245, 245, 240]],
  [0.25, [254, 232, 200]],
  [1, [253, 174, 97]],
  [2, [230, 85, 50]],
  [3, [178, 24, 43]],
  [4.5, [110, 0, 60]]
];

export const SST_STOPS: [number, RGB][] = [
  [-2, [48, 18, 59]],
  [4, [65, 69, 171]],
  [10, [57, 162, 252]],
  [15, [27, 229, 181]],
  [20, [164, 252, 60]],
  [25, [251, 185, 56]],
  [28, [228, 70, 10]],
  [31, [122, 4, 3]]
];

export function anomRgb(v: number): RGB { return ramp(ANOM_STOPS, v); }
export function sstRgb(v: number): RGB { return ramp(SST_STOPS, v); }
export const rgbCss = (c: RGB, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
export const anomColor = (v: number) => rgbCss(anomRgb(v));
export const sstColor = (v: number) => rgbCss(sstRgb(v));
