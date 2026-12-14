import React, { useLayoutEffect, useRef, useState } from 'react';

export interface Bar {
  key: string | number;
  value: number;
  color: string;
  label: string; // libellé tooltip
  tick?: string; // libellé axe (optionnel, sinon masqué)
  sub?: string;
}

export function BarChart({ bars, height = 220, yFormat = (v: number) => v.toFixed(1), unit = '', thresholds = [], zeroBased = true, signed = true }: { bars: Bar[]; height?: number; yFormat?: (v: number) => string; unit?: string; thresholds?: { value: number; label: string }[]; zeroBased?: boolean; signed?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(800);
  const [hover, setHover] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(260, e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const m = { top: 12, right: 8, bottom: 24, left: 40 };
  const iw = width - m.left - m.right;
  const ih = height - m.top - m.bottom;
  const vals = [...bars.map((b) => b.value), ...thresholds.map((t) => t.value)];
  let lo = zeroBased ? Math.min(0, ...vals) : Math.min(...vals);
  let hi = zeroBased ? Math.max(0, ...vals) : Math.max(...vals);
  const pad = (hi - lo) * 0.08 || 0.5;
  lo -= lo < 0 || !zeroBased ? pad : 0;
  hi += pad;
  const base = zeroBased ? 0 : lo;
  const sy = (v: number) => m.top + (1 - (v - lo) / (hi - lo)) * ih;
  const bw = iw / Math.max(1, bars.length);
  const gap = bw > 6 ? Math.min(3, bw * 0.2) : 0;
  const step = (hi - lo) / 4;
  const ticks = [0, 1, 2, 3, 4].map((i) => lo + i * step);

  return (
    <div ref={ref} className="relative w-full" style={{ height }}>
      <svg width={width} height={height} className="block" onPointerLeave={() => setHover(null)}>
        {ticks.map((t, i) => (
          <g key={i}>
            <line x1={m.left} x2={width - m.right} y1={sy(t)} y2={sy(t)} stroke="var(--grid)" />
            <text x={m.left - 8} y={sy(t)} dy="0.32em" textAnchor="end" fontSize={11} fill="var(--text-3)" className="tnum">
              {yFormat(t)}
            </text>
          </g>
        ))}
        {thresholds.map((t) => (
          <g key={t.label}>
            <line x1={m.left} x2={width - m.right} y1={sy(t.value)} y2={sy(t.value)} stroke="var(--text-3)" strokeDasharray="4 4" opacity={0.6} />
            <text x={width - m.right} y={sy(t.value) - 4} textAnchor="end" fontSize={10} fill="var(--text-3)">{t.label}</text>
          </g>
        ))}
        <line x1={m.left} x2={width - m.right} y1={sy(base)} y2={sy(base)} stroke="var(--line-strong)" />
        {bars.map((b, i) => {
          const y = sy(Math.max(base, b.value));
          const h = Math.abs(sy(b.value) - sy(base));
          return (
            <g key={b.key} onPointerEnter={() => setHover(i)}>
              <rect x={m.left + i * bw} y={m.top} width={bw} height={ih} fill="transparent" />
              <rect x={m.left + i * bw + gap / 2} y={y} width={Math.max(1, bw - gap)} height={Math.max(1, h)} rx={bw > 8 ? 3 : 0} fill={b.color} opacity={hover === null || hover === i ? 1 : 0.45} />
              {b.tick && (
                <text x={m.left + i * bw + bw / 2} y={height - 6} textAnchor="middle" fontSize={11} fill="var(--text-3)">
                  {b.tick}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {hover !== null && bars[hover] && (
        <div
          className="pointer-events-none absolute top-0 z-10 rounded-xl border border-line bg-surface/95 px-3 py-2 text-xs shadow-xl backdrop-blur"
          style={{ left: Math.min(m.left + hover * bw + bw, width - 170) }}
        >
          <div className="font-semibold text-ink">{bars[hover].label}</div>
          <div className="tnum text-ink-2">
            {signed && bars[hover].value > 0 ? '+' : ''}
            {yFormat(bars[hover].value)}
            {unit}
          </div>
          {bars[hover].sub && <div className="text-ink-3">{bars[hover].sub}</div>}
        </div>
      )}
    </div>
  );
}

/** Bandes de réchauffement (« warming stripes ») — une bande par année, couleur = anomalie annuelle. */
export function Stripes({ items, height = 90 }: { items: { key: number; color: string; label: string }[]; height?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  return (
    <div className="relative">
      <div className="flex w-full overflow-hidden rounded-2xl" style={{ height }} onPointerLeave={() => setHover(null)}>
        {items.map((it, i) => (
          <div key={it.key} className="h-full flex-1 transition-transform" style={{ background: it.color, transform: hover === i ? 'scaleY(1.06)' : undefined }} onPointerEnter={() => setHover(i)} />
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[11px] text-ink-3 tnum">
        <span>{items[0]?.key}</span>
        <span className="font-medium text-ink-2">{hover !== null ? items[hover].label : 'Survolez une bande'}</span>
        <span>{items[items.length - 1]?.key}</span>
      </div>
    </div>
  );
}
