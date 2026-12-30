import React, { useEffect, useMemo, useState } from 'react';
import { LocateFixed, MapPin, Thermometer, Activity, Trophy, TrendingUp, Search, X, Clock } from 'lucide-react';
import type { MapResponse, PointResponse, PointHistoryResponse } from '../types';
import { useApi, ApiState } from '../hooks/useApi';
import { annualSummaries, linearTrend, sameDateAcrossYears, anomColor, round, computeSeriesMetrics } from '../lib/analysis';
import { fmt, fmtSigned, fmtDate, fmtShortDate, fmtCoord } from '../lib/format';
import { PLACES, Place } from '../data/places';
import { useProfile } from '../hooks/useProfile';
import { Card, CardHeader, Stat, Skeleton, ErrorState, SourceTag, SectionTitle } from '../components/ui';
import { LineChart } from '../components/charts/LineChart';
import { BarChart, Stripes } from '../components/charts/BarChart';
import { WorldMap } from '../components/WorldMap';
import type { ViewId } from '../lib/router';

const RECENT_KEY = 'oceanor-recent-points';

function placeName(lat: number, lon: number): string | null {
  const p = PLACES.find((x) => Math.abs(x.lat - lat) < 0.05 && Math.abs(x.lon - lon) < 0.05);
  return p ? p.name : null;
}

export function PointView({ params, navigate, mapState }: { params: URLSearchParams; navigate: (v: ViewId, p?: Record<string, string | number>) => void; mapState: ApiState<MapResponse> }) {
  const lat = params.has('lat') ? Number(params.get('lat')) : null;
  const lon = params.has('lon') ? Number(params.get('lon')) : null;
  const valid = lat !== null && lon !== null && Number.isFinite(lat) && Number.isFinite(lon);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState<{ lat: number; lon: number; name: string }[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const pointQuery = valid ? `/api/point?lat=${lat!.toFixed(2)}&lon=${lon!.toFixed(2)}` : null;
  const state = useApi<PointResponse>(pointQuery);
  // Historique depuis 1982 : appel séparé (limite de connexions simultanées de Cloudflare), délai de 100 s
  // car il se charge en arrière-plan une fois la série récente affichée (serveur : 90 s par tranche)
  // Masqué par le profil : l'historique n'est pas demandé du tout.
  const { show } = useProfile();
  const withHistory = show('point.history');
  // L'historique est demandé avec la maille trouvée par la série récente : le serveur n'a pas à la rechercher
  // de nouveau, étape souvent bloquée depuis Cloudflare (PROD-04, diagnostic du 2026-12-30).
  const cell = state.data?.cell;
  const histPath = pointQuery && withHistory && cell ? `${pointQuery}&part=history&cellLat=${cell.lat}&cellLon=${cell.lon}` : null;
  const histState = useApi<PointHistoryResponse>(histPath, 100_000);
  // Un nouvel essai automatique, un seul, si le premier échoue (connexion vers la NOAA bloquée par intermittence).
  const [histRetried, setHistRetried] = useState<string | null>(null);
  useEffect(() => {
    if (histPath && histState.error && !histState.loading && histRetried !== histPath && navigator.onLine) {
      setHistRetried(histPath);
      histState.reload();
    }
  }, [histPath, histState.error, histState.loading]); // eslint-disable-line react-hooks/exhaustive-deps
  const histRetrying = !!histPath && histRetried === histPath && histState.loading;
  const name = valid ? placeName(lat!, lon!) : null;

  useEffect(() => {
    if (!valid || !state.data) return;
    const entry = { lat: lat!, lon: lon!, name: name ?? fmtCoord(lat!, lon!) };
    setRecent((r) => {
      const next = [entry, ...r.filter((x) => Math.abs(x.lat - entry.lat) > 0.01 || Math.abs(x.lon - entry.lon) > 0.01)].slice(0, 6);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, [state.data]); // eslint-disable-line react-hooks/exhaustive-deps

  const locate = () => {
    setGeoError(null);
    if (!navigator.geolocation) return setGeoError('Géolocalisation non disponible sur cet appareil');
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        navigate('point', { lat: pos.coords.latitude.toFixed(2), lon: pos.coords.longitude.toFixed(2) });
      },
      (err) => {
        setLocating(false);
        setGeoError(err.code === 1 ? 'Autorisation de localisation refusée' : 'Position introuvable');
      },
      { timeout: 10000, maximumAge: 600000 }
    );
  };

  const filtered = PLACES.filter((p) => `${p.name} ${p.region}`.toLowerCase().includes(query.toLowerCase()));
  const go = (p: { lat: number; lon: number }) => navigate('point', { lat: p.lat, lon: p.lon });

  return (
    <div className="space-y-6">
      <SectionTitle eyebrow="Ma côte" title={valid ? name ?? 'Point sélectionné' : "La température de l'eau, où vous voulez"}>
        {valid
          ? `Maille satellite la plus proche de ${fmtCoord(lat!, lon!)} — mesures quotidiennes NOAA depuis 1982.`
          : 'Localisez-vous, choisissez une plage ou cliquez n\'importe où sur l\'océan. Oceanor récupère la série complète de la maille satellite la plus proche.'}
      </SectionTitle>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-4 lg:col-span-1" data-demo-id="cote-choix-lieu">
          <button onClick={locate} disabled={locating} className="btn btn-primary w-full justify-center">
            <LocateFixed className={`h-4 w-4 ${locating ? 'animate-spin' : ''}`} /> {locating ? 'Localisation…' : 'Utiliser ma position'}
          </button>
          {geoError && <p className="mt-2 text-xs text-warm">{geoError}</p>}
          <div className="relative mt-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" />
            <input data-demo-id="cote-recherche" className="input w-full !pl-9" placeholder="Rechercher une plage…" value={query} onChange={(e) => setQuery(e.target.value)} />
            {query && (
              <button className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-ink-3" onClick={() => setQuery('')} aria-label="Effacer">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="no-scrollbar mt-3 max-h-[300px] space-y-0.5 overflow-y-auto">
            {recent.length > 0 && !query && (
              <>
                <div className="eyebrow flex items-center gap-1 px-2 pb-1 pt-1">
                  <Clock className="h-3 w-3" /> Récents
                </div>
                {recent.map((r) => (
                  <PlaceRow key={`r${r.lat}${r.lon}`} name={r.name} region={fmtCoord(r.lat, r.lon)} active={valid && r.lat === lat && r.lon === lon} onClick={() => go(r)} />
                ))}
                <div className="eyebrow px-2 pb-1 pt-3">Suggestions</div>
              </>
            )}
            {filtered.map((p: Place) => (
              <PlaceRow key={p.name} data-demo-id={`lieu-${p.name}`} name={p.name} region={p.region} active={valid && p.lat === lat && p.lon === lon} onClick={() => go(p)} />
            ))}
          </div>
        </Card>
        <Card className="overflow-hidden p-3 lg:col-span-2" data-demo-id="cote-carte">
          {mapState.data ? (
            <WorldMap map={mapState.data} mode="sst" onSelect={(la, lo) => navigate('point', { lat: la, lon: lo })} marker={valid ? { lat: lat!, lon: lon! } : null} />
          ) : (
            <Skeleton className="aspect-[360/154] w-full" />
          )}
          <p className="px-2 pt-2 text-xs text-ink-3">Cliquez sur l'océan pour choisir un point.</p>
        </Card>
      </div>

      {valid && <PointDetails state={state} histState={histState} withHistory={withHistory} histRetrying={histRetrying} />}
    </div>
  );
}

function PlaceRow({ name, region, active, onClick, 'data-demo-id': demoId }: { name: string; region: string; active: boolean; onClick: () => void; 'data-demo-id'?: string }) {
  return (
    <button data-demo-id={demoId} onClick={onClick} className={`flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors ${active ? 'bg-accent-soft' : 'hover:bg-surface-2'}`}>
      <MapPin className={`h-4 w-4 ${active ? 'text-accent' : 'text-ink-3'}`} />
      <span className="flex-1 text-sm font-medium text-ink">{name}</span>
      <span className="text-xs text-ink-3">{region}</span>
    </button>
  );
}

function PointDetails({ state, histState, withHistory, histRetrying }: { state: ApiState<PointResponse>; histState: ApiState<PointHistoryResponse>; withHistory: boolean; histRetrying: boolean }) {
  const d = state.data;
  const h = histState.data;
  const recentM = useMemo(() => (d ? computeSeriesMetrics(d.recent) : null), [d]);
  const sameDate = useMemo(() => (d && h && d.recent.length ? sameDateAcrossYears([...h.history, ...d.recent], d.recent[d.recent.length - 1].date, 15) : []), [d, h]);
  const years = useMemo(() => (h ? annualSummaries(h.history) : []), [h]);
  // Historique : en cours, indisponible (erreur affichée, aucune valeur de substitution) ou prêt
  // Sans réponse ni erreur, l'historique est en attente (il part une fois la maille connue).
  const histPending = !h && (histState.loading || !histState.error);
  const histError = !h && !histState.loading ? histState.error || 'Historique indisponible' : null;
  const histHint = histPending ? 'Chargement de l’historique depuis 1982…' : histError ? `Historique indisponible : ${histError}` : undefined;
  const trend = useMemo(() => {
    const c = years.filter((y) => y.complete);
    if (c.length < 5) return null;
    const t = linearTrend(c.map((y) => y.year), c.map((y) => y.meanSst));
    return t ? round(t.slope * 10, 2) : null;
  }, [years]);

  if (state.error) return <Card><ErrorState message={state.error} onRetry={state.reload} /></Card>;
  if (state.loading || !d || !recentM) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-[132px]" />)}</div>
        <Skeleton className="h-[320px]" />
      </div>
    );
  }

  const last = recentM.last;
  const record = sameDate.reduce((b, p) => (!b || p.sst > b.sst ? p : b), null as (typeof sameDate)[number] | null);
  const first = sameDate[0];
  const tFmt = (x: number) => fmtShortDate(new Date(x).toISOString().slice(0, 10));

  return (
    <div className="space-y-6">
      <section className={`grid grid-cols-2 gap-3 sm:gap-4 ${withHistory ? 'lg:grid-cols-4' : ''}`} data-demo-id="cote-indicateurs">
        <Stat big label="Eau aujourd'hui" value={fmt(last.sst, 1)} unit="°C" tone="accent" icon={<Thermometer className="h-4 w-4" />} hint={`Relevé du ${fmtDate(last.date)}`} />
        <Stat
          label="Écart à la normale"
          value={fmtSigned(last.anom, 1)}
          unit="°C"
          tone={(last.anom ?? 0) >= 0 ? 'warm' : 'cold'}
          icon={<Activity className="h-4 w-4" />}
          hint={recentM.normal !== null ? `Normale de saison : ${fmt(recentM.normal, 1)} °C` : undefined}
        />
        {withHistory && (
        <>
        <Stat
          label="Maximum à cette date"
          value={record ? fmt(record.sst, 1) : '—'}
          unit="°C"
          icon={<Trophy className="h-4 w-4" />}
          hint={record ? `En ${record.year} (±15 j, relevé tous les 30 j depuis 1982)${first ? ` · ${fmt(first.sst, 1)} °C en ${first.year}` : ''}` : histHint}
        />
        <Stat
          label="Tendance locale"
          value={trend !== null ? fmtSigned(trend, 2) : '—'}
          unit="°C/déc."
          tone={(trend ?? 0) >= 0 ? 'warm' : 'cold'}
          icon={<TrendingUp className="h-4 w-4" />}
          hint={histHint ?? `Maille ${fmtCoord(d.cell.lat, d.cell.lon)}`}
        />
        </>
        )}
      </section>

      <Card data-demo-id="cote-13-mois">
        <CardHeader title="Les 13 derniers mois" subtitle="Température quotidienne de l'eau et normale saisonnière 1991–2020" right={<SourceTag origin={state.origin} fetchedAt={state.fetchedAt} source={d.source} dataset={d.dataset} />} />
        <div className="px-2 pb-4 pt-2 sm:px-4">
          <LineChart
            height={320}
            xFormat={tFmt}
            xTickFormat={(x) => new Date(x).toLocaleDateString('fr-FR', { month: 'short', timeZone: 'UTC' })}
            yFormat={(y) => fmt(y, 1)}
            yUnit=" °C"
            series={[
              { id: 'sst', label: 'Eau', color: 'var(--accent)', area: true, width: 2, data: d.recent.map((p) => ({ x: p.timestamp, y: p.sst })) },
              { id: 'n', label: 'Normale', color: 'var(--text-3)', dash: '4 4', width: 1.4, data: d.recent.map((p) => ({ x: p.timestamp, y: p.anom === null ? null : round(p.sst - p.anom) })) }
            ]}
          />
        </div>
      </Card>

      {withHistory && (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card data-demo-id="cote-chaque-annee">
          <CardHeader title={`Le ${fmtDate(last.date, { day: 'numeric', month: 'long' })}, chaque année`} subtitle="Relevé le plus proche de cette date (±15 j) chaque année depuis 1982" />
          <div className="px-2 pb-4 sm:px-4">
            {!h ? (
              <HistoryPlaceholder pending={histPending} retrying={histRetrying} error={histError} onRetry={histState.reload} height={240} />
            ) : (
            <BarChart
              height={240}
              bars={sameDate.map((p) => ({
                key: p.year,
                value: p.sst,
                color: anomColor((p.anom ?? 0) * 1.5),
                label: `${fmtShortDate(p.date)}`,
                tick: p.year % 5 === 0 ? String(p.year) : undefined,
                sub: `Anomalie ${fmtSigned(p.anom, 1)} °C`
              }))}
              yFormat={(v) => fmt(v, 1)}
              unit=" °C"
              zeroBased={false}
              signed={false}
            />
            )}
          </div>
        </Card>
        <Card data-demo-id="cote-bandes">
          <CardHeader title="Bandes du réchauffement local" subtitle="Anomalie moyenne de chaque année à ce point" />
          <div className="p-5 sm:p-6">
            {!h ? (
              <HistoryPlaceholder pending={histPending} retrying={histRetrying} error={histError} onRetry={histState.reload} height={150} />
            ) : (
              <Stripes height={150} items={years.map((y) => ({ key: y.year, color: anomColor(y.meanAnom * 1.5), label: `${y.year} : ${fmtSigned(y.meanAnom, 2)} °C` }))} />
            )}
          </div>
        </Card>
      </div>
      )}
    </div>
  );
}

function HistoryPlaceholder({ pending, retrying, error, onRetry, height }: { pending: boolean; retrying: boolean; error: string | null; onRetry: () => void; height: number }) {
  if (pending)
    return (
      <div className="relative" style={{ height }}>
        <Skeleton className="h-full w-full" />
        {retrying && (
          <p role="status" className="absolute inset-0 flex items-center justify-center px-4 text-center text-[13px] text-ink-3">
            La NOAA n'a pas répondu au premier essai : nouvel essai en cours…
          </p>
        )}
      </div>
    );
  return <ErrorState compact message={error || 'Historique indisponible'} onRetry={onRetry} />;
}
