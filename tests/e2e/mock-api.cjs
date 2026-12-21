// DONNÉES SIMULÉES — utilisées UNIQUEMENT par tests/e2e/smoke.cjs (jamais par l'application).
// Réponses factices UNIQUEMENT pour la capture d'écran locale (NOAA injoignable depuis le bac à sable).
const DAY = 86400000;
function land(lat, lon) {
  if (lat < -66) return true;
  if (lat > 25 && lat < 70 && lon > -125 && lon < -70) return true;
  if (lat > -55 && lat < 10 && lon > -80 && lon < -38) return true;
  if (lat > -34 && lat < 35 && lon > -15 && lon < 50) return true;
  if (lat > 36 && lat < 70 && lon > -5 && lon < 140 && !(lat < 46 && lon < 36)) return true;
  if (lat > -38 && lat < -12 && lon > 115 && lon < 152) return true;
  if (lat > 60 && lon > -60 && lon < -20) return true;
  return false;
}
function map() {
  const lats = [], lons = [], sst = [], anom = [];
  for (let la = -88.875; la <= 89.9; la += 2) lats.push(+la.toFixed(3));
  for (let lo = -179.875; lo < 180; lo += 2) lons.push(+lo.toFixed(3));
  for (const la of lats) for (const lo of lons) {
    if (land(la, lo)) { sst.push(null); anom.push(null); continue; }
    const base = 28 * Math.cos(la * Math.PI / 180) ** 1.6 - 1.5;
    const a = 0.4 + 0.9 * Math.sin(lo / 25) * Math.cos(la / 20) + (la > 20 && la < 55 && lo > -60 && lo < 0 ? 1.2 : 0);
    sst.push(+(base + a).toFixed(1)); anom.push(+a.toFixed(2));
  }
  return { success: true, dataset: 'ncdcOisst21NrtAgg', resolutionDeg: 2, source: 'NOAA OISST v2.1 — ERDDAP CoastWatch', generatedAt: new Date().toISOString(), date: '2026-12-12', lats, lons, sst, anom };
}
function ser(days, step, amp = 3, base = 20) {
  const end = Date.parse('2026-12-12T12:00:00Z'); const out = [];
  const start = days ? end - days * DAY : Date.parse('1982-01-01T12:00:00Z');
  for (let t = start; t <= end; t += step * DAY) {
    const y = (t - Date.parse('1982-01-01')) / (365.25 * DAY);
    const season = amp * Math.cos(2 * Math.PI * ((new Date(t).getUTCMonth() + 0.5) / 12 - 0.62));
    const anom = -0.3 + y * 0.02 + 0.35 * Math.sin(y * 1.7) + 0.15 * Math.sin(t / 9e8);
    out.push({ date: new Date(t).toISOString().slice(0, 10), timestamp: t, sst: +(base + season + anom).toFixed(2), anom: +anom.toFixed(2) });
  }
  return out;
}
function oni() {
  const S = ['DJF','JFM','FMA','MAM','AMJ','MJJ','JJA','JAS','ASO','SON','OND','NDJ']; const d = [];
  for (let y = 1950; y <= 2026; y++) for (let i = 0; i < 12; i++) { if (y === 2026 && i > 9) break; const a = +(1.3 * Math.sin((y + i / 12) * 1.6) * Math.cos((y + i/12) / 3)).toFixed(1); d.push({ season: S[i], year: y, total: +(26.8 + a).toFixed(2), anom: a }); }
  return { success: true, source: 'NOAA Climate Prediction Center — ONI (ERSST v5)', url: '', generatedAt: new Date().toISOString(), data: d };
}
function ohc() {
  const mk = (k) => Array.from({ length: 70 }, (_, i) => ({ year: 1955 + i, value: +(k * (-60 + i * 1.2 + 0.035 * i * i)).toFixed(1), se: +(20 - i * 0.22).toFixed(1) }));
  return { success: true, source: 'NOAA NCEI — Global Ocean Heat Content (anomalies vs 1955-2006)', unit: 'ZJ', generatedAt: new Date().toISOString(), ohc700: mk(0.6), ohc2000: mk(1) };
}
module.exports = function route(url) {
  const u = new URL(url);
  const p = u.pathname.replace('/api/', '');
  if (p === 'map') return map();
  if (p === 'enso') return oni();
  if (p === 'ohc') return ohc();
  if (p === 'point' && u.searchParams.get('part') === 'history') return { success: true, requested: { lat: 43.2, lon: 5.25 }, cell: { lat: 43.125, lon: 5.375 }, historyDataset: 'ncdcOisst21Agg', source: 'NOAA OISST v2.1', generatedAt: new Date().toISOString(), history: ser(null, 30, 5, 18) };
  if (p === 'point') return { success: true, requested: { lat: 43.2, lon: 5.25 }, cell: { lat: 43.125, lon: 5.375 }, dataset: 'x', source: 'NOAA OISST v2.1', generatedAt: new Date().toISOString(), recent: ser(400, 1, 5, 18), history: [] };
  if (p === 'data') {
    const r = u.searchParams.get('timeRange');
    const cfg = { '30days': [30, 1], '1year': [365, 2], '5years': [1825, 7], '10years': [3650, 14], all: [null, 30] }[r];
    return { success: true, zone: u.searchParams.get('zoneId'), timeRange: r, resolutionDeg: 1, stepDays: cfg[1], dataset: 'ncdcOisst21Agg', source: 'NOAA OISST v2.1', generatedAt: new Date().toISOString(), data: ser(cfg[0], cfg[1]) };
  }
  return { success: false };
};
