const nf = (d: number) => new Intl.NumberFormat('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });

export const fmt = (v: number | null | undefined, d = 1) => (v === null || v === undefined || !Number.isFinite(v) ? '—' : nf(d).format(v));
export const fmtSigned = (v: number | null | undefined, d = 2) =>
  v === null || v === undefined || !Number.isFinite(v) ? '—' : `${v > 0 ? '+' : v < 0 ? '−' : '±'}${nf(d).format(Math.abs(v))}`;
export const fmtPct = (v: number, d = 0) => `${nf(d).format(v * 100)} %`;

export function fmtDate(iso: string | null | undefined, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }) {
  if (!iso) return '—';
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('fr-FR', { timeZone: 'UTC', ...opts });
}
export const fmtShortDate = (iso: string) => fmtDate(iso, { day: 'numeric', month: 'short', year: 'numeric' });

export function fmtRelative(iso: string | null) {
  if (!iso) return '';
  const diff = (Date.now() - new Date(iso).getTime()) / 60000;
  if (diff < 1) return "à l'instant";
  if (diff < 60) return `il y a ${Math.round(diff)} min`;
  if (diff < 1440) return `il y a ${Math.round(diff / 60)} h`;
  return `il y a ${Math.round(diff / 1440)} j`;
}

export function fmtCoord(lat: number, lon: number) {
  const la = `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'}`;
  const l = lon > 180 ? lon - 360 : lon;
  const lo = `${Math.abs(l).toFixed(2)}°${l >= 0 ? 'E' : 'O'}`;
  return `${la}, ${lo}`;
}

export const daysAgo = (iso: string) => Math.round((Date.now() - Date.parse(`${iso}T12:00:00Z`)) / 86_400_000);
