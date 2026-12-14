import React, { useMemo, useState } from 'react';
import { Waves, History, Gauge } from 'lucide-react';
import type { EnsoResponse } from '../types';
import { useApi } from '../hooks/useApi';
import { ensoEpisodes, oniPhase, oniStrength } from '../lib/analysis';
import { fmt, fmtSigned } from '../lib/format';
import { Card, CardHeader, Stat, Segmented, Skeleton, ErrorState, SourceTag, SectionTitle, Badge } from '../components/ui';
import { BarChart } from '../components/charts/BarChart';

const PHASE_LABEL = { nino: 'El Niño', nina: 'La Niña', neutral: 'Neutre' } as const;

export function EnsoView() {
  const state = useApi<EnsoResponse>('/api/enso');
  const [span, setSpan] = useState<'10' | '30' | 'all'>('30');
  const oni = state.data?.data ?? [];
  const episodes = useMemo(() => ensoEpisodes(oni), [oni]);
  const last = oni[oni.length - 1];
  const prev = oni[oni.length - 4];
  const shown = useMemo(() => {
    if (span === 'all') return oni;
    const minYear = (last?.year ?? 0) - Number(span);
    return oni.filter((p) => p.year > minYear);
  }, [oni, span, last]);
  const strongest = useMemo(
    () => ({
      nino: [...episodes].filter((e) => e.phase === 'nino').sort((a, b) => b.peak - a.peak).slice(0, 5),
      nina: [...episodes].filter((e) => e.phase === 'nina').sort((a, b) => a.peak - b.peak).slice(0, 5)
    }),
    [episodes]
  );
  const current = episodes.length && episodes[episodes.length - 1].ongoing ? episodes[episodes.length - 1] : null;

  // Seasons in a row on same side of threshold (official criterion counter)
  const runLength = useMemo(() => {
    if (!last) return 0;
    const ph = oniPhase(last.anom);
    if (ph === 'neutral') return 0;
    let n = 0;
    for (let i = oni.length - 1; i >= 0 && oniPhase(oni[i].anom) === ph; i--) n++;
    return n;
  }, [oni, last]);

  return (
    <div className="space-y-6">
      <SectionTitle eyebrow="El Niño · La Niña" title="Le pouls du Pacifique équatorial">
        L'indice ONI (Oceanic Niño Index) est la moyenne sur 3 mois glissants de l'anomalie de température dans la boîte Niño 3.4. Un épisode officiel exige au moins 5 saisons
        consécutives au-delà de ±0,5 °C.
      </SectionTitle>

      {state.error ? (
        <Card><ErrorState message={state.error} onRetry={state.reload} /></Card>
      ) : !last ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-[132px]" />)}</div>
      ) : (
        <>
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4 sm:gap-4">
            <Stat label="Phase actuelle" value={PHASE_LABEL[oniPhase(last.anom)]} tone={oniPhase(last.anom) === 'nino' ? 'warm' : oniPhase(last.anom) === 'nina' ? 'cold' : 'default'} icon={<Waves className="h-4 w-4" />} hint={`Saison ${last.season} ${last.year}`} />
            <Stat label="Indice ONI" value={fmtSigned(last.anom, 1)} unit="°C" tone={last.anom >= 0 ? 'warm' : 'cold'} icon={<Gauge className="h-4 w-4" />} hint={`Intensité : ${oniStrength(last.anom)}${prev ? ` · ${fmtSigned(last.anom - prev.anom, 1)} en 3 mois` : ''}`} />
            <Stat
              label="Critère de persistance"
              value={`${Math.min(runLength, 5)}/5`}
              icon={<History className="h-4 w-4" />}
              hint={runLength >= 5 ? 'Épisode officiellement établi' : runLength > 0 ? 'Saisons consécutives au-delà du seuil' : 'Aucune saison au-delà de ±0,5 °C'}
            />
            <Stat label="Épisodes depuis 1950" value={episodes.length} icon={<History className="h-4 w-4" />} hint={`${episodes.filter((e) => e.phase === 'nino').length} El Niño · ${episodes.filter((e) => e.phase === 'nina').length} La Niña`} />
          </section>

          <Card>
            <CardHeader
              title="Historique de l'indice ONI"
              subtitle="Rouge : phase chaude (≥ +0,5 °C) · Bleu : phase froide (≤ −0,5 °C)"
              right={
                <div className="flex items-center gap-3">
                  <SourceTag origin={state.origin} fetchedAt={state.fetchedAt} source={state.data?.source} />
                  <Segmented size="sm" value={span} onChange={setSpan} options={[{ id: '10', label: '10 ans' }, { id: '30', label: '30 ans' }, { id: 'all', label: '1950 →' }]} />
                </div>
              }
            />
            <div className="px-2 pb-4 pt-2 sm:px-4">
              <BarChart
                height={300}
                thresholds={[{ value: 0.5, label: '+0,5' }, { value: -0.5, label: '−0,5' }]}
                bars={shown.map((p) => ({
                  key: `${p.season}${p.year}`,
                  value: p.anom,
                  color: p.anom >= 0.5 ? 'var(--warm)' : p.anom <= -0.5 ? 'var(--cold)' : 'var(--text-3)',
                  label: `${p.season} ${p.year}`,
                  tick: p.season === 'DJF' && p.year % (span === 'all' ? 10 : span === '30' ? 5 : 1) === 0 ? String(p.year) : undefined,
                  sub: `Température Niño 3.4 : ${fmt(p.total, 2)} °C`
                }))}
                yFormat={(v) => fmt(v, 1)}
                unit=" °C"
              />
            </div>
          </Card>

          {current && (
            <Card className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-3">
                <Badge tone={current.phase === 'nino' ? 'warm' : 'cold'}>Épisode en cours</Badge>
                <span className="text-sm text-ink-2">
                  {PHASE_LABEL[current.phase]} depuis {current.start}, {current.seasons} saisons · pic {fmtSigned(current.peak, 1)} °C ({current.peakLabel})
                </span>
              </div>
            </Card>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            {(['nino', 'nina'] as const).map((ph) => (
              <Card key={ph}>
                <CardHeader title={`${PHASE_LABEL[ph]} les plus intenses`} subtitle="Classés selon le pic de l'indice ONI" />
                <ol className="space-y-1 p-3 sm:p-4">
                  {strongest[ph].map((e, i) => (
                    <li key={e.start} className="flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-surface-2">
                      <span className={`grid h-7 w-7 place-items-center rounded-lg text-xs font-bold ${ph === 'nino' ? 'bg-warm-soft text-warm' : 'bg-cold-soft text-cold'}`}>{i + 1}</span>
                      <span className="flex-1">
                        <span className="block text-sm font-medium text-ink">
                          {e.start} → {e.ongoing ? 'en cours' : e.end}
                        </span>
                        <span className="block text-xs text-ink-3">{e.seasons} saisons · intensité {oniStrength(e.peak)}</span>
                      </span>
                      <span className="tnum font-semibold" style={{ color: ph === 'nino' ? 'var(--warm)' : 'var(--cold)' }}>
                        {fmtSigned(e.peak, 1)}
                      </span>
                    </li>
                  ))}
                </ol>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
