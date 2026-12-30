import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Flame, Snowflake, Thermometer, Waves, MapPin, Activity, Globe2 } from 'lucide-react';
import type { MapResponse, EnsoResponse } from '../types';
import type { ApiState } from '../hooks/useApi';
import { useApi } from '../hooks/useApi';
import { computeGridStats, boxMeanFromGrid, anomColor, oniPhase, ensoStatus } from '../lib/analysis';
import { fmt, fmtSigned, fmtPct, fmtDate, fmtCoord, daysAgo } from '../lib/format';
import { ZONES, ZONE_ORDER } from '../services/zones';
import { Card, CardHeader, Stat, Segmented, Skeleton, ErrorState, SourceTag, AnomalyLegend, Badge } from '../components/ui';
import { WorldMap, MapBox } from '../components/WorldMap';
import type { ViewId } from '../lib/router';
import { useProfile } from '../hooks/useProfile';

export const ZONE_BOXES: MapBox[] = ZONE_ORDER.filter((id) => id !== 'global').map((id) => ({
  id,
  label: ZONES[id].shortName,
  lat: ZONES[id].lat,
  lon360: ZONES[id].lon
}));

export function useZoneRanking(map: MapResponse | null) {
  return useMemo(() => {
    if (!map) return [];
    return ZONE_ORDER.map((id) => ({ id, zone: ZONES[id], ...boxMeanFromGrid(map, ZONES[id].lat, ZONES[id].lon, ZONES[id].exclude) }))
      .filter((z) => z.anom !== null)
      .sort((a, b) => (b.anom as number) - (a.anom as number));
  }, [map]);
}

export function OverviewView({ mapState, navigate }: { mapState: ApiState<MapResponse>; navigate: (v: ViewId, p?: Record<string, string | number>) => void }) {
  const [mode, setMode] = useState<'anom' | 'sst'>('anom');
  const { show } = useProfile();
  const map = mapState.data;
  const stats = useMemo(() => (map ? computeGridStats(map) : null), [map]);
  const ranking = useZoneRanking(map);
  const enso = useApi<EnsoResponse>('/api/enso');
  const lastOni = enso.data?.data[enso.data.data.length - 1];

  return (
    <div className="space-y-6">
      {/* HERO */}
      <section className="pt-2" data-demo-id="aujourdhui-titre">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="accent">
            <span className="live-dot h-1.5 w-1.5 rounded-full bg-current" /> Observation satellite
          </Badge>
          {map && (
            <span className="text-sm text-ink-3">
              Relevé du <b className="text-ink-2">{fmtDate(map.date)}</b> · il y a {daysAgo(map.date)} j
            </span>
          )}
        </div>
        <h1 className="mt-4 max-w-4xl text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-6xl">
          {stats ? (
            <>
              L'océan mondial est{' '}
              <span style={{ color: stats.meanAnom60 >= 0 ? 'var(--warm)' : 'var(--cold)' }}>
                {fmtSigned(stats.meanAnom60, 2)} °C
              </span>{' '}
              {stats.meanAnom60 >= 0 ? 'plus chaud' : 'plus froid'} que la normale.
            </>
          ) : (
            <>Que dit l'océan aujourd'hui&nbsp;?</>
          )}
        </h1>
        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-ink-2">
          Températures de surface mesurées par satellite (NOAA OISST v2.1), comparées à la normale climatique 1991–2020. Toutes les valeurs sont calculées en direct à partir des
          dernières observations publiées.
        </p>
      </section>

      {/* KPIs */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4 sm:gap-4" data-demo-id="aujourdhui-indicateurs">
        {stats ? (
          <>
            <Stat
              label="Anomalie 60°S–60°N"
              value={fmtSigned(stats.meanAnom60, 2)}
              unit="°C"
              tone={stats.meanAnom60 >= 0 ? 'warm' : 'cold'}
              icon={<Activity className="h-4 w-4" />}
              hint="Moyenne pondérée par la surface"
            />
            <Stat label="Température moyenne" value={fmt(stats.meanSst, 1)} unit="°C" icon={<Thermometer className="h-4 w-4" />} hint="Moyenne de toutes les mailles océaniques (glace de mer incluse)" />
            <Stat label="Surface plus chaude" value={fmtPct(stats.warmShare)} tone="warm" icon={<Flame className="h-4 w-4" />} hint="Part de l'océan au-dessus de la normale" />
            <Stat
              label="Anomalie ≥ +1 °C"
              value={fmtPct(stats.strongShare)}
              tone="warm"
              icon={<Waves className="h-4 w-4" />}
              hint={`contre ${fmtPct(stats.coldShare)} à ≤ −1 °C`}
            />
          </>
        ) : mapState.error ? null : (
          [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-[132px]" />)
        )}
      </section>

      {/* MAP */}
      <Card className="overflow-hidden" data-demo-id="carte-du-jour">
        <CardHeader
          icon={<Globe2 className="h-4 w-4" />}
          title="Carte mondiale du jour"
          subtitle="Survolez pour lire les valeurs, cliquez sur l'océan pour analyser un point, ou sur un cadre pour explorer une région."
          right={
            <div className="flex items-center gap-3">
              <SourceTag origin={mapState.origin} fetchedAt={mapState.fetchedAt} source={map?.source} dataset={map?.dataset} />
              <Segmented
                demoIdPrefix="carte-mode"
                size="sm"
                value={mode}
                onChange={setMode}
                options={[
                  { id: 'anom', label: 'Anomalie' },
                  { id: 'sst', label: 'Température' }
                ]}
              />
            </div>
          }
        />
        <div className="p-3 sm:p-4">
          {map ? (
            <WorldMap
              map={map}
              mode={mode}
              boxes={ZONE_BOXES}
              onBoxClick={(id) => navigate('explorer', { zone: id })}
              onSelect={(lat, lon) => navigate('point', { lat, lon })}
            />
          ) : mapState.error ? (
            <ErrorState message={mapState.error} onRetry={mapState.reload} />
          ) : (
            <Skeleton className="aspect-[360/154] w-full" />
          )}
        </div>
        {map && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3 text-xs text-ink-3 sm:px-6">
            {mode === 'anom' ? (
              <AnomalyLegend />
            ) : (
              <div className="flex items-center gap-2">
                <span>Température (°C)</span>
                <span>−2</span>
                <span
                  className="h-2 w-40 rounded-full"
                  style={{ background: 'linear-gradient(90deg,#30123b,#4145ab,#39a2fc,#1be5b5,#a4fc3c,#fbb938,#e4460a,#7a0403)' }}
                />
                <span>31</span>
              </div>
            )}
            <span>
              Grille {map.resolutionDeg}° · {map.dataset.includes('Nrt') ? 'flux quasi temps réel' : 'flux final'} · {map.source}
            </span>
          </div>
        )}
      </Card>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* RANKING */}
        {show('overview.ranking') && (
        <Card className="lg:col-span-3" data-demo-id="classement-bassins">
          <CardHeader title="Classement des bassins" subtitle="Anomalie moyenne du dernier jour de la carte (grille 2°, flux le plus récent). Peut différer légèrement des séries de l'onglet Explorer (flux définitif, autre date et autre maille)." />
          <div className="space-y-1 p-3 sm:p-4">
            {ranking.length
              ? ranking.map((z, i) => {
                  const max = Math.max(...ranking.map((r) => Math.abs(r.anom as number)), 0.5);
                  const a = z.anom as number;
                  return (
                    <button
                      key={z.id}
                      data-demo-id={`classement-${z.id}`}
                      onClick={() => navigate('explorer', { zone: z.id })}
                      className="group grid w-full grid-cols-[22px_1fr_auto] items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-surface-2 sm:grid-cols-[22px_180px_1fr_auto]"
                    >
                      <span className="tnum text-xs text-ink-3">{i + 1}</span>
                      <span className="truncate text-sm font-medium text-ink">{z.zone.shortName}</span>
                      <span className="relative hidden h-2 rounded-full bg-surface-2 sm:block">
                        <span className="absolute inset-y-0 left-1/2 w-px bg-line-strong" />
                        <span
                          className="absolute inset-y-0 rounded-full"
                          style={{
                            background: anomColor(a * 2),
                            left: a >= 0 ? '50%' : `${50 - (Math.abs(a) / max) * 50}%`,
                            width: `${(Math.abs(a) / max) * 50}%`
                          }}
                        />
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="tnum text-sm font-semibold" style={{ color: a >= 0 ? 'var(--warm)' : 'var(--cold)' }}>
                          {fmtSigned(a, 2)} °C
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-ink-3 opacity-0 transition-opacity group-hover:opacity-100" />
                      </span>
                    </button>
                  );
                })
              : !mapState.error && [0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-10" />)}
          </div>
        </Card>
        )}

        <div className={`space-y-6 ${show('overview.ranking') ? 'lg:col-span-2' : 'lg:col-span-5 lg:grid lg:grid-cols-2 lg:gap-6 lg:space-y-0'}`}>
          {/* ENSO */}
          {show('overview.enso') && (
          <Card className="cursor-pointer transition-transform hover:-translate-y-0.5" onClick={() => navigate('enso')}>
            <CardHeader title="Pacifique équatorial — ENSO" subtitle="Indice ONI officiel (NOAA CPC)" right={<ArrowUpRight className="h-4 w-4 text-ink-3" />} />
            <div className="px-5 pb-5 sm:px-6">
              {lastOni ? (
                <div className="mt-3 flex items-end justify-between gap-3">
                  <div>
                    <div className="text-2xl font-semibold tracking-tight text-ink">
                      {ensoStatus(enso.data!.data)?.label}
                    </div>
                    <div className="text-sm text-ink-3">
                      {oniPhase(lastOni.anom) !== 'neutral' ? `${ensoStatus(enso.data!.data)?.detail} · ` : ''}saison {lastOni.season} {lastOni.year}
                    </div>
                  </div>
                  <div className="tnum text-3xl font-semibold" style={{ color: lastOni.anom >= 0 ? 'var(--warm)' : 'var(--cold)' }}>
                    {fmtSigned(lastOni.anom, 1)}
                  </div>
                </div>
              ) : enso.error ? (
                <p className="mt-3 text-sm text-ink-3">Indice indisponible : {enso.error}</p>
              ) : (
                <Skeleton className="mt-3 h-14" />
              )}
            </div>
          </Card>
          )}

          {/* EXTREMES */}
          {show('overview.extremes') && (
          <Card>
            <CardHeader title="Extrêmes du jour" />
            <div className="divide-y divide-line px-5 pb-2 sm:px-6">
              {stats ? (
                <>
                  <Extreme
                    icon={<Flame className="h-4 w-4" />}
                    tone="warm"
                    label="Plus forte anomalie chaude"
                    value={`${fmtSigned(stats.hottest.anom, 1)} °C`}
                    where={fmtCoord(stats.hottest.lat, stats.hottest.lon)}
                    onClick={() => navigate('point', { lat: stats.hottest.lat, lon: stats.hottest.lon })}
                  />
                  <Extreme
                    icon={<Snowflake className="h-4 w-4" />}
                    tone="cold"
                    label="Plus forte anomalie froide"
                    value={`${fmtSigned(stats.coldest.anom, 1)} °C`}
                    where={fmtCoord(stats.coldest.lat, stats.coldest.lon)}
                    onClick={() => navigate('point', { lat: stats.coldest.lat, lon: stats.coldest.lon })}
                  />
                  <Extreme
                    icon={<Thermometer className="h-4 w-4" />}
                    tone="warm"
                    label="Eau la plus chaude"
                    value={`${fmt(stats.warmestWater.sst, 1)} °C`}
                    where={fmtCoord(stats.warmestWater.lat, stats.warmestWater.lon)}
                    onClick={() => navigate('point', { lat: stats.warmestWater.lat, lon: stats.warmestWater.lon })}
                  />
                </>
              ) : (
                <Skeleton className="my-4 h-32" />
              )}
            </div>
          </Card>
          )}

          {show('view.point') && (
          <button data-demo-id="raccourci-ma-cote" onClick={() => navigate('point')} className="card flex w-full items-center gap-4 p-5 text-left transition-transform hover:-translate-y-0.5">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-500 text-white">
              <MapPin className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <div className="font-semibold text-ink">Quelle est la température de l'eau près de chez vous&nbsp;?</div>
              <div className="text-sm text-ink-3">Géolocalisation, plages, historique depuis 1982.</div>
            </div>
            <ArrowUpRight className="h-4 w-4 text-ink-3" />
          </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Extreme({ icon, tone, label, value, where, onClick }: { icon: React.ReactNode; tone: 'warm' | 'cold'; label: string; value: string; where: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-3 py-3 text-left">
      <span className={`grid h-8 w-8 place-items-center rounded-lg ${tone === 'warm' ? 'bg-warm-soft text-warm' : 'bg-cold-soft text-cold'}`}>{icon}</span>
      <span className="flex-1">
        <span className="block text-sm text-ink">{label}</span>
        <span className="block text-xs text-ink-3">{where}</span>
      </span>
      <span className="tnum font-semibold text-ink">{value}</span>
    </button>
  );
}
