import React, { useMemo, useState } from 'react';
import { Download, Link2, Check, Flame, Info, TrendingUp, Thermometer, Activity, CalendarClock } from 'lucide-react';
import type { MapResponse, ZoneSeriesResponse } from '../types';
import { useApi, ApiState } from '../hooks/useApi';
import { computeSeriesMetrics, detectWarmEpisodes, medianStepDays } from '../lib/analysis';
import { fmt, fmtSigned, fmtDate, fmtShortDate } from '../lib/format';
import { ZONES, ZONE_ORDER, TIME_RANGES } from '../services/zones';
import { Card, CardHeader, Stat, Segmented, Skeleton, ErrorState, SourceTag, Badge } from '../components/ui';
import { LineChart, ChartSeries } from '../components/charts/LineChart';
import { useZoneRanking } from './OverviewView';
import type { ViewId } from '../lib/router';
import { useProfile } from '../hooks/useProfile';

const RANGE_IDS = ['30days', '1year', '5years', '10years', 'all'] as const;
type RangeId = (typeof RANGE_IDS)[number];

export function ExplorerView({
  params,
  navigate,
  mapState
}: {
  params: URLSearchParams;
  navigate: (v: ViewId, p?: Record<string, string | number>, o?: { replace?: boolean; scroll?: boolean }) => void;
  mapState: ApiState<MapResponse>;
}) {
  const zoneId = ZONES[params.get('zone') ?? ''] ? (params.get('zone') as string) : 'global';
  const rangeId = (RANGE_IDS as readonly string[]).includes(params.get('range') ?? '') ? (params.get('range') as RangeId) : '1year';
  const zone = ZONES[zoneId];
  const [view, setView] = useState<'sst' | 'anom'>('sst');
  const [threshold, setThreshold] = useState('1');
  const [copied, setCopied] = useState(false);
  const { show } = useProfile();
  const showEpisodes = show('explorer.episodes');

  const set = (z: string, r: string) => navigate('explorer', { zone: z, range: r }, { replace: true, scroll: false });
  const state = useApi<ZoneSeriesResponse>(`/api/data?zoneId=${zoneId}&timeRange=${rangeId}`);
  const data = state.data?.data ?? [];
  const metrics = useMemo(() => computeSeriesMetrics(data), [data]);
  const step = useMemo(() => medianStepDays(data), [data]);
  const episodes = useMemo(() => detectWarmEpisodes(data, Number(threshold), Math.max(5, step * 2)), [data, threshold, step]);
  const ranking = useZoneRanking(mapState.data);
  const todayAnom = (id: string) => ranking.find((r) => r.id === id)?.anom ?? null;

  const series: ChartSeries[] = useMemo(() => {
    if (view === 'anom') {
      return [{ id: 'anom', label: 'Anomalie', color: 'var(--warm)', diverging: true, data: data.map((p) => ({ x: p.timestamp, y: p.anom })) }];
    }
    return [
      { id: 'sst', label: 'Température', color: 'var(--accent)', area: true, width: 2, data: data.map((p) => ({ x: p.timestamp, y: p.sst })) },
      { id: 'normal', label: 'Normale 1991–2020', color: 'var(--text-3)', dash: '4 4', width: 1.4, data: data.map((p) => ({ x: p.timestamp, y: p.anom === null ? null : Math.round((p.sst - p.anom) * 100) / 100 })) }
    ];
  }, [data, view]);

  const highlights = useMemo(
    () => (!showEpisodes ? [] : episodes).map((e) => ({ from: Date.parse(`${e.start}T00:00:00Z`), to: Date.parse(`${e.end}T23:59:59Z`), color: 'var(--warm-soft)' })),
    [episodes, showEpisodes]
  );

  const exportCsv = () => {
    const rows = ['date,sst_c,anomalie_c,normale_c', ...data.map((p) => `${p.date},${p.sst},${p.anom ?? ''},${p.anom === null ? '' : (p.sst - p.anom).toFixed(2)}`)];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `oceanor_${zoneId}_${rangeId}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  };

  const insights = useMemo(() => buildInsights(zone.shortName, metrics, episodes.length, rangeId), [zone, metrics, episodes, rangeId]);
  const timeFmt = (x: number) => fmtShortDate(new Date(x).toISOString().slice(0, 10));
  const tickFmt = (x: number) => {
    const d = new Date(x);
    return rangeId === '30days'
      ? d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', timeZone: 'UTC' })
      : rangeId === '1year'
        ? d.toLocaleDateString('fr-FR', { month: 'short', timeZone: 'UTC' })
        : String(d.getUTCFullYear());
  };

  return (
    <div className="space-y-6">
      <div data-demo-id="explorer-titre">
        <div className="eyebrow mb-2 text-accent">Explorer une région</div>
        <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{zone.name}</h1>
        <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-ink-2">{zone.description}</p>
      </div>

      {/* Zone picker */}
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {ZONE_ORDER.map((id) => {
          const a = todayAnom(id);
          return (
            <button key={id} data-demo-id={`explorer-zone-${id}`} className="chip" data-active={id === zoneId} onClick={() => set(id, rangeId)} title="Valeur affichée : anomalie du jour sur la carte mondiale (flux le plus récent, grille 2°)">
              {ZONES[id].shortName}
              {a !== null && (
                <span className="tnum text-[11px] font-semibold" style={{ color: id === zoneId ? undefined : a >= 0 ? 'var(--warm)' : 'var(--cold)' }}>
                  {fmtSigned(a, 1)}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented demoIdPrefix="explorer-periode" value={rangeId} onChange={(r) => set(zoneId, r)} options={RANGE_IDS.map((id) => ({ id, label: TIME_RANGES[id].label }))} />
        <div className="flex items-center gap-2">
          <SourceTag origin={state.origin} fetchedAt={state.fetchedAt} source={state.data?.source} dataset={state.data?.dataset} />
          <button data-demo-id="explorer-partager" className="btn btn-ghost !px-3 !py-2 text-[13px]" onClick={share} title="Copier le lien">
            {copied ? <Check className="h-4 w-4 text-good" /> : <Link2 className="h-4 w-4" />} Partager
          </button>
          {show('explorer.export') && (
            <button className="btn btn-ghost !px-3 !py-2 text-[13px]" onClick={exportCsv} disabled={!data.length}>
              <Download className="h-4 w-4" /> CSV
            </button>
          )}
        </div>
      </div>

      {state.error ? (
        <Card>
          <ErrorState message={state.error} onRetry={state.reload} />
        </Card>
      ) : (
        <>
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4 sm:gap-4" data-demo-id="explorer-indicateurs">
            {metrics && !state.loading ? (
              <>
                <Stat
                  label="Température"
                  value={fmt(metrics.last.sst, 2)}
                  unit="°C"
                  icon={<Thermometer className="h-4 w-4" />}
                  hint={metrics.normal !== null ? `Normale à cette date : ${fmt(metrics.normal, 2)} °C` : fmtDate(metrics.last.date)}
                />
                <Stat
                  label="Écart à la normale"
                  value={fmtSigned(metrics.last.anom, 2)}
                  unit="°C"
                  tone={(metrics.last.anom ?? 0) >= 0 ? 'warm' : 'cold'}
                  icon={<Activity className="h-4 w-4" />}
                  hint={
                    metrics.lastAnomPercentile !== null
                      ? `Plus chaud que ${Math.round(metrics.lastAnomPercentile * 100)} % des relevés de la période`
                      : undefined
                  }
                />
                <Stat
                  label={`Évolution ${metrics.change30d?.days ?? 30} j`}
                  value={fmtSigned(metrics.change30d?.anom ?? null, 2)}
                  unit="°C"
                  tone={(metrics.change30d?.anom ?? 0) >= 0 ? 'warm' : 'cold'}
                  icon={<CalendarClock className="h-4 w-4" />}
                  hint={metrics.change30d ? `De l'anomalie, depuis le ${fmtShortDate(metrics.change30d.from)}` : 'Série trop courte'}
                />
                {metrics.trendPerDecade !== null ? (
                  <Stat
                    label="Tendance"
                    value={fmtSigned(metrics.trendPerDecade, 2)}
                    unit="°C/déc."
                    tone={metrics.trendPerDecade >= 0 ? 'warm' : 'cold'}
                    icon={<TrendingUp className="h-4 w-4" />}
                    hint={`Régression linéaire sur ${Math.round(metrics.years)} ans`}
                  />
                ) : (
                  <Stat
                    label="Amplitude"
                    value={`${fmt(metrics.minSst.sst, 1)}–${fmt(metrics.maxSst.sst, 1)}`}
                    unit="°C"
                    icon={<TrendingUp className="h-4 w-4" />}
                    hint="Min. et max. sur la période (tendance dès 5 ans)"
                  />
                )}
              </>
            ) : (
              [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-[132px]" />)
            )}
          </section>

          <Card data-demo-id="explorer-graphique">
            <CardHeader
              title={view === 'sst' ? 'Température de surface et normale saisonnière' : 'Anomalie par rapport à 1991–2020'}
              subtitle={
                state.data
                  ? `Moyenne régionale pondérée · ${data.length} relevés · un point tous les ${step} j · maille ${state.data.resolutionDeg}°`
                  : 'Chargement des observations NOAA…'
              }
              right={
                <Segmented
                  demoIdPrefix="explorer-vue"
                  size="sm"
                  value={view}
                  onChange={setView}
                  options={[
                    { id: 'sst', label: 'Température' },
                    { id: 'anom', label: 'Anomalie' }
                  ]}
                />
              }
            />
            <div className="px-2 pb-4 pt-2 sm:px-4">
              {state.loading ? (
                <Skeleton className="h-[340px]" />
              ) : (
                <LineChart series={series} height={340} xFormat={timeFmt} xTickFormat={tickFmt} yFormat={(y) => fmt(y, 1)} yUnit=" °C" zeroLine={view === 'anom'} highlights={highlights} />
              )}
            </div>
          </Card>

          <div className="grid gap-6 lg:grid-cols-5">
            {showEpisodes && (
            <Card className="lg:col-span-3" data-demo-id="explorer-episodes">
              <CardHeader
                icon={<Flame className="h-4 w-4" />}
                title="Épisodes de chaleur persistante"
                subtitle={`Périodes où l'anomalie moyenne régionale reste ≥ seuil fixe pendant au moins ${Math.max(5, step * 2)} jours (surlignées). Indicateur simplifié : ce n'est pas la détection officielle des canicules marines (90e percentile local, Hobday et al. 2016).`}
                right={
                  <Segmented
                    demoIdPrefix="explorer-seuil"
                    size="sm"
                    value={threshold}
                    onChange={setThreshold}
                    options={['0.5', '1', '1.5', '2'].map((t) => ({ id: t, label: `+${t.replace('.', ',')}°` }))}
                  />
                }
              />
              <div className="p-3 sm:p-4">
                {state.loading ? (
                  <Skeleton className="h-32" />
                ) : episodes.length === 0 ? (
                  <p className="px-2 py-6 text-center text-sm text-ink-3">Aucun épisode au-dessus de +{threshold.replace('.', ',')} °C sur cette période.</p>
                ) : (
                  <div className="space-y-1">
                    {[...episodes]
                      .sort((a, b) => b.days - a.days)
                      .slice(0, 6)
                      .map((e) => (
                        <div key={e.start} className="grid grid-cols-[1fr_auto] items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-surface-2 sm:grid-cols-[1fr_90px_90px]">
                          <div>
                            <div className="text-sm font-medium text-ink">
                              {fmtShortDate(e.start)} → {e.ongoing ? "aujourd'hui" : fmtShortDate(e.end)} {e.ongoing && <Badge tone="warm">en cours</Badge>}
                            </div>
                            <div className="text-xs text-ink-3">Pic {fmtSigned(e.peak, 2)} °C le {fmtShortDate(e.peakDate)}</div>
                          </div>
                          <div className="tnum text-right text-sm font-semibold text-ink">{e.days} j</div>
                          <div className="tnum hidden text-right text-sm text-warm sm:block">moy. {fmtSigned(e.meanAnom, 1)}</div>
                        </div>
                      ))}
                    <p className="px-3 pt-2 text-xs text-ink-3">
                      {episodes.length} épisode{episodes.length > 1 ? 's' : ''} détecté{episodes.length > 1 ? 's' : ''} · cumul {episodes.reduce((s, e) => s + e.days, 0)} jours
                    </p>
                  </div>
                )}
              </div>
            </Card>
            )}

            <Card className={showEpisodes ? 'lg:col-span-2' : 'lg:col-span-5'} data-demo-id="explorer-chiffres">
              <CardHeader icon={<Info className="h-4 w-4" />} title="Ce que disent les chiffres" />
              <div className="space-y-3 px-5 pb-5 pt-3 text-sm leading-relaxed text-ink-2 sm:px-6">
                {insights.length ? insights.map((t, i) => <p key={i}>{t}</p>) : <Skeleton className="h-24" />}
                <div className="rounded-xl bg-surface-2 p-3 text-xs text-ink-3">
                  <b className="text-ink-2">{zone.displayLat} · {zone.displayLon}.</b> {zone.climateImpact}
                </div>
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}

function buildInsights(name: string, m: ReturnType<typeof computeSeriesMetrics>, nEpisodes: number, rangeId: string): string[] {
  if (!m || m.last.anom === null) return [];
  const out: string[] = [];
  const a = m.last.anom;
  const level = Math.abs(a) < 0.25 ? 'proche de la normale' : a > 0 ? (a >= 1 ? 'nettement plus chaude que la normale' : 'plus chaude que la normale') : a <= -1 ? 'nettement plus froide que la normale' : 'plus froide que la normale';
  out.push(`Au ${fmtDate(m.last.date)}, la surface de la région ${name} est ${level} (${fmtSigned(a, 2)} °C par rapport à 1991–2020).`);
  if (m.lastAnomPercentile !== null && rangeId !== '30days') {
    const p = Math.round(m.lastAnomPercentile * 100);
    if (p >= 90) out.push(`C'est l'une des valeurs les plus élevées de la période affichée : seuls ${100 - p} % des relevés étaient plus chauds.`);
    else if (p <= 10) out.push(`C'est l'une des valeurs les plus basses de la période affichée.`);
  }
  if (m.change30d?.anom != null && Math.abs(m.change30d.anom) >= 0.15) {
    out.push(`L'anomalie a ${m.change30d.anom > 0 ? 'augmenté' : 'diminué'} de ${fmt(Math.abs(m.change30d.anom), 2)} °C en ${m.change30d.days} jours : une évolution de court terme, qui relève surtout de la météo océanique.`);
  }
  if (m.trendPerDecade !== null) {
    out.push(`Sur ${Math.round(m.years)} ans, la tendance linéaire est de ${fmtSigned(m.trendPerDecade, 2)} °C par décennie${m.trendPerDecade > 0.1 ? ', signe d\'un réchauffement de fond' : ''}.`);
  }
  if (nEpisodes > 0 && m.maxAnom) out.push(`Pic d'anomalie de la période : ${fmtSigned(m.maxAnom.anom, 2)} °C le ${fmtDate(m.maxAnom.date)}.`);
  return out;
}
