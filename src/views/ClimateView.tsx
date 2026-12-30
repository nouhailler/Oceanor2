import React, { useMemo, useState } from 'react';
import { Trophy, TrendingUp, CalendarRange } from 'lucide-react';
import type { ZoneSeriesResponse } from '../types';
import { useApi } from '../hooks/useApi';
import { annualSummaries, seriesByYear, linearTrend, anomColor, round } from '../lib/analysis';
import { fmt, fmtSigned } from '../lib/format';
import { ZONES, ZONE_ORDER } from '../services/zones';
import { useProfile } from '../hooks/useProfile';
import { Card, CardHeader, Stat, Segmented, Skeleton, ErrorState, SourceTag, SectionTitle } from '../components/ui';
import { LineChart, ChartSeries } from '../components/charts/LineChart';
import { BarChart, Stripes } from '../components/charts/BarChart';
import type { ViewId } from '../lib/router';

const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const MONTH_START_DOY = [1, 32, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335];

export function ClimateView({ params, navigate }: { params: URLSearchParams; navigate: (v: ViewId, p?: Record<string, string | number>, o?: { replace?: boolean; scroll?: boolean }) => void }) {
  const zoneId = ZONES[params.get('zone') ?? ''] ? (params.get('zone') as string) : 'global';
  const zone = ZONES[zoneId];
  const [metric, setMetric] = useState<'anom' | 'sst'>('anom');
  const { show } = useProfile();
  const state = useApi<ZoneSeriesResponse>(`/api/data?zoneId=${zoneId}&timeRange=all`);
  const data = state.data?.data ?? [];

  const years = useMemo(() => annualSummaries(data), [data]);
  const byYear = useMemo(() => seriesByYear(data), [data]);
  const complete = years.filter((y) => y.complete);
  const currentYear = data.length ? Number(data[data.length - 1].date.slice(0, 4)) : null;

  const trend = useMemo(() => {
    if (complete.length < 5) return null;
    const t = linearTrend(complete.map((y) => y.year), complete.map((y) => y.meanAnom));
    return t ? { perDecade: round(t.slope * 10, 2), total: round(t.slope * (complete[complete.length - 1].year - complete[0].year), 2) } : null;
  }, [complete]);

  const ranked = useMemo(() => [...complete].sort((a, b) => b.meanAnom - a.meanAnom), [complete]);

  // Année en cours vs mêmes dates des autres années (jusqu'au même jour de l'année)
  const ytd = useMemo(() => {
    if (!currentYear || !byYear.get(currentYear)) return null;
    const cur = byYear.get(currentYear)!;
    const lastDoy = cur[cur.length - 1].doy;
    const scores: { year: number; mean: number }[] = [];
    for (const [y, pts] of byYear) {
      const sub = pts.filter((p) => p.doy <= lastDoy && p.anom !== null);
      if (sub.length < cur.length * 0.8) continue;
      scores.push({ year: y, mean: sub.reduce((s, p) => s + (p.anom as number), 0) / sub.length });
    }
    scores.sort((a, b) => b.mean - a.mean);
    const rank = scores.findIndex((s) => s.year === currentYear) + 1;
    return { rank, of: scores.length, mean: round(scores.find((s) => s.year === currentYear)?.mean ?? 0), lastDoy };
  }, [byYear, currentYear]);

  const spaghetti: ChartSeries[] = useMemo(() => {
    const ys = [...byYear.keys()].sort((a, b) => a - b);
    if (!ys.length) return [];
    const first = ys[0], last = ys[ys.length - 1];
    return ys.map((y) => {
      const isCur = y === last;
      const isPrev = y === last - 1;
      const t = (y - first) / Math.max(1, last - first);
      const color = isCur ? 'var(--warm)' : isPrev ? 'var(--accent)' : `hsl(${220 - t * 200}, ${40 + t * 30}%, ${55}%)`;
      return {
        id: String(y),
        label: String(y),
        color,
        width: isCur ? 3 : isPrev ? 2 : 1,
        opacity: isCur || isPrev ? 1 : 0.35,
        tooltip: isCur || isPrev,
        data: byYear.get(y)!.map((p) => ({ x: p.doy, y: metric === 'anom' ? p.anom : p.sst }))
      };
    });
  }, [byYear, metric]);

  const doyLabel = (d: number) => {
    const date = new Date(Date.UTC(2023, 0, d));
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  };

  return (
    <div className="space-y-6">
      <SectionTitle eyebrow="Le climat, année après année" title={`${zone.name} depuis 1982`}>
        Chaque année de l'ère satellitaire superposée, ses moyennes et son rang. C'est ici que la tendance de fond se distingue de la variabilité naturelle.
      </SectionTitle>

      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {ZONE_ORDER.map((id) => (
          <button key={id} data-demo-id={`annees-zone-${id}`} className="chip" data-active={id === zoneId} onClick={() => navigate('climate', { zone: id }, { replace: true, scroll: false })}>
            {ZONES[id].shortName}
          </button>
        ))}
      </div>

      {state.error ? (
        <Card>
          <ErrorState message={state.error} onRetry={state.reload} />
        </Card>
      ) : state.loading || !data.length ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-[132px]" />)}</div>
          <Skeleton className="h-[420px]" />
          <p className="text-center text-sm text-ink-3">Téléchargement de 40+ ans d'observations NOAA… (jusqu'à 30 s la première fois)</p>
        </div>
      ) : (
        <>
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4 sm:gap-4" data-demo-id="annees-indicateurs">
            <Stat
              label="Réchauffement / décennie"
              value={trend ? fmtSigned(trend.perDecade, 2) : '—'}
              unit="°C"
              tone="warm"
              icon={<TrendingUp className="h-4 w-4" />}
              hint={trend ? `Soit ${fmtSigned(trend.total, 1)} °C depuis ${complete[0].year}` : undefined}
            />
            <Stat
              label="Année la plus chaude"
              value={ranked[0]?.year ?? '—'}
              icon={<Trophy className="h-4 w-4" />}
              hint={ranked[0] ? `Anomalie moyenne estimée ${fmtSigned(ranked[0].meanAnom, 2)} °C (années complètes)` : undefined}
            />
            <Stat
              label={`${currentYear} à date`}
              value={ytd ? `${ytd.rank}ᵉ` : '—'}
              unit={ytd ? `/ ${ytd.of}` : undefined}
              tone="accent"
              icon={<CalendarRange className="h-4 w-4" />}
              hint={ytd ? `Anomalie ${fmtSigned(ytd.mean, 2)} °C du 1er janv. au ${doyLabel(ytd.lastDoy)}` : undefined}
            />
            <Stat label="Années complètes" value={complete.length} icon={<CalendarRange className="h-4 w-4" />} hint={`${data.length} relevés · maille ${state.data?.resolutionDeg}°`} />
          </section>

          <Card data-demo-id="annees-superposees">
            <CardHeader
              title="Toutes les années superposées"
              subtitle={`Du bleu (années anciennes) au rouge : ${currentYear} en rouge épais, ${currentYear ? currentYear - 1 : ''} en bleu vif.`}
              right={
                <div className="flex items-center gap-3">
                  <SourceTag origin={state.origin} fetchedAt={state.fetchedAt} source={state.data?.source} dataset={state.data?.dataset} />
                  <Segmented
                    size="sm"
                    value={metric}
                    onChange={setMetric}
                    options={[
                      { id: 'anom', label: 'Anomalie' },
                      { id: 'sst', label: 'Température' }
                    ]}
                  />
                </div>
              }
            />
            <div className="px-2 pb-4 pt-2 sm:px-4">
              <LineChart
                series={spaghetti}
                height={400}
                xFormat={doyLabel}
                xTickFormat={(d) => MONTHS[MONTH_START_DOY.indexOf(d)] ?? ''}
                xTicks={MONTH_START_DOY}
                yFormat={(y) => fmt(y, 1)}
                yUnit=" °C"
                zeroLine={metric === 'anom'}
              />
            </div>
          </Card>

          {show('climate.stripes') && (
          <Card data-demo-id="annees-bandes">
            <CardHeader title="Bandes du réchauffement" subtitle="Une bande par année, colorée selon son anomalie moyenne. L'année en cours (incomplète) est incluse à droite." />
            <div className="p-5 sm:p-6">
              <Stripes items={years.map((y) => ({ key: y.year, color: anomColor(y.meanAnom * 2), label: `${y.year} : ${fmtSigned(y.meanAnom, 2)} °C${y.complete ? '' : ' (en cours)'}` }))} />
            </div>
          </Card>
          )}

          {show('climate.annual') && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            <Card className="lg:col-span-3" data-demo-id="annees-anomalie-annuelle">
              <CardHeader title="Anomalie moyenne annuelle" subtitle="Estimée à partir d'un relevé quotidien tous les 30 jours (≈ 12 par an) : moyenne d'échantillons, pas moyenne de tous les jours." />
              <div className="px-2 pb-4 sm:px-4">
                <BarChart
                  bars={years.map((y) => ({
                    key: y.year,
                    value: y.meanAnom,
                    color: y.meanAnom >= 0 ? 'var(--warm)' : 'var(--cold)',
                    label: `${y.year}${y.complete ? '' : ' (partielle)'}`,
                    tick: y.year % 5 === 0 ? String(y.year) : undefined,
                    sub: `Température moyenne ${fmt(y.meanSst, 2)} °C`
                  }))}
                  yFormat={(v) => fmt(v, 1)}
                  unit=" °C"
                  height={260}
                />
              </div>
            </Card>
            <Card className="lg:col-span-2" data-demo-id="annees-top10">
              <CardHeader icon={<Trophy className="h-4 w-4" />} title="Top 10 des années les plus chaudes" />
              <ol className="space-y-1 p-3 sm:p-4">
                {ranked.slice(0, 10).map((y, i) => (
                  <li key={y.year} className="flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-surface-2">
                    <span className={`grid h-7 w-7 place-items-center rounded-lg text-xs font-bold tnum ${i < 3 ? 'bg-warm-soft text-warm' : 'bg-surface-2 text-ink-3'}`}>{i + 1}</span>
                    <span className="flex-1 font-medium text-ink">{y.year}</span>
                    <span className="h-1.5 w-24 overflow-hidden rounded-full bg-surface-2">
                      <span className="block h-full rounded-full" style={{ width: `${Math.max(4, (y.meanAnom / Math.max(0.01, ranked[0].meanAnom)) * 100)}%`, background: anomColor(y.meanAnom * 2) }} />
                    </span>
                    <span className="tnum w-16 text-right text-sm font-semibold text-warm">{fmtSigned(y.meanAnom, 2)}</span>
                  </li>
                ))}
              </ol>
            </Card>
          </div>
          )}
        </>
      )}
    </div>
  );
}
