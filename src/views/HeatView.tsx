import React, { useMemo, useState } from 'react';
import { Flame, Zap, Bomb, Layers } from 'lucide-react';
import type { OhcResponse } from '../types';
import { useApi } from '../hooks/useApi';
import { ohcRate } from '../lib/analysis';
import { fmt, fmtSigned } from '../lib/format';
import { Card, CardHeader, Stat, Skeleton, ErrorState, SourceTag, SectionTitle, Segmented } from '../components/ui';
import { LineChart } from '../components/charts/LineChart';

export function HeatView() {
  const state = useApi<OhcResponse>('/api/ohc');
  const [layer, setLayer] = useState<'2000' | '700'>('2000');
  const d = state.data;
  const series = d ? (layer === '2000' && d.ohc2000.length ? d.ohc2000 : d.ohc700) : [];
  const effLayer = d && layer === '2000' && !d.ohc2000.length ? '700' : layer;
  const rate = useMemo(() => ohcRate(series, 15), [series]);
  const last = series[series.length - 1];
  const first = series[0];

  return (
    <div className="space-y-6">
      <SectionTitle eyebrow="Sous la surface" title="La chaleur accumulée par l'océan">
        Plus de 90 % de l'énergie piégée par les gaz à effet de serre finit dans l'océan. Le contenu thermique, mesuré par les flotteurs Argo et les campagnes
        historiques, est l'indicateur le plus robuste du réchauffement planétaire.
      </SectionTitle>

      {state.error ? (
        <Card><ErrorState message={state.error} onRetry={state.reload} /></Card>
      ) : !d || !last ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-[132px]" />)}</div>
      ) : (
        <>
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4 sm:gap-4" data-demo-id="chaleur-indicateurs">
            <Stat label={`Anomalie ${last.year}`} value={fmtSigned(last.value, 0)} unit="ZJ" tone="warm" icon={<Flame className="h-4 w-4" />} hint={`Couche 0–${effLayer} m, réf. 1955–2006`} />
            <Stat label="Accumulation" value={rate ? fmtSigned(rate.zjPerYear, 1) : '—'} unit="ZJ/an" tone="warm" icon={<Layers className="h-4 w-4" />} hint={rate ? `Tendance ${rate.fromYear}–${rate.toYear}` : undefined} />
            <Stat label="Puissance moyenne" value={rate ? fmt(rate.wattsPerM2Earth, 2) : '—'} unit="W/m²" icon={<Zap className="h-4 w-4" />} hint="Taux d'accumulation (J/s) ÷ surface du globe (5,10×10¹⁴ m²) — valeur dérivée, non mesurée" />
            <Stat label="Équivalent" value={rate ? fmt(rate.hiroshimaPerSecond, 1) : '—'} unit="/ s" icon={<Bomb className="h-4 w-4" />} hint="Équivalence pédagogique : taux (J/s) ÷ 6,3×10¹³ J (≈ 15 kt TNT) — non mesurée" />
          </section>

          <Card data-demo-id="chaleur-graphique">
            <CardHeader
              title="Contenu thermique de l'océan mondial"
              subtitle="Anomalie annuelle en zettajoules (1 ZJ = 10²¹ J), avec l'erreur standard en zone ombrée"
              right={
                <div className="flex items-center gap-3">
                  <SourceTag origin={state.origin} fetchedAt={state.fetchedAt} source={d.source} />
                  <Segmented size="sm" value={layer} onChange={setLayer} options={[{ id: '2000', label: '0–2000 m' }, { id: '700', label: '0–700 m' }]} />
                </div>
              }
            />
            <div className="px-2 pb-4 pt-2 sm:px-4">
              <LineChart
                height={360}
                xFormat={(x) => String(x)}
                xTicks={series.filter((p) => p.year % 10 === 0).map((p) => p.year)}
                yFormat={(y) => fmt(y, 0)}
                yUnit=" ZJ"
                zeroLine
                series={[
                  {
                    id: 'ohc',
                    label: `0–${effLayer} m`,
                    color: 'var(--warm)',
                    width: 2.2,
                    data: series.map((p) => ({ x: p.year, y: p.value })),
                    band: series.filter((p) => p.se !== null).map((p) => ({ x: p.year, lo: p.value - (p.se as number), hi: p.value + (p.se as number) }))
                  }
                ]}
              />
            </div>
          </Card>

          <Card className="p-5 text-sm leading-relaxed text-ink-2 sm:p-6">
            Entre {first.year} et {last.year}, la couche 0–{effLayer} m a gagné <b className="text-ink">{fmt(last.value - first.value, 0)} ZJ</b>. Pour comparaison, l'humanité
            consomme environ 0,6 ZJ d'énergie primaire par an (ordre de grandeur, ≈ 600 EJ selon l'AIE) : l'océan stocke chaque année l'équivalent de{' '}
            <b className="text-ink">{rate ? fmt(rate.zjPerYear / 0.6, 0) : '—'} fois</b> cette consommation. Source : {d.source}.
          </Card>
        </>
      )}
    </div>
  );
}
