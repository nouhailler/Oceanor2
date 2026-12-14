import React, { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';

export interface ChartPoint {
  x: number;
  y: number | null;
}

export interface ChartSeries {
  id: string;
  label: string;
  color: string;
  data: ChartPoint[];
  width?: number;
  dash?: string;
  opacity?: number;
  /** Remplissage divergent autour de zéro (chaud au-dessus, froid en dessous). */
  diverging?: boolean;
  /** Remplissage dégradé sous la courbe. */
  area?: boolean;
  band?: { x: number; lo: number; hi: number }[];
  tooltip?: boolean;
}

export interface Highlight {
  from: number;
  to: number;
  color: string;
}

interface Props {
  series: ChartSeries[];
  height?: number;
  xFormat: (x: number) => string;
  xTickFormat?: (x: number) => string;
  xTicks?: number[];
  yFormat?: (y: number) => string;
  yUnit?: string;
  yDomain?: [number, number];
  zeroLine?: boolean;
  highlights?: Highlight[];
  emptyLabel?: string;
}

function niceTicks(min: number, max: number, count = 5): number[] {
  const span = max - min || 1;
  const raw = span / count;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => span / s <= count + 0.5) ?? pow * 10;
  const out: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) out.push(Math.round(v * 1e6) / 1e6);
  return out;
}

export function timeTicks(min: number, max: number, approx = 6): number[] {
  const spanDays = (max - min) / 86_400_000;
  const out: number[] = [];
  const d = new Date(min);
  if (spanDays > 365 * 3) {
    const years = spanDays / 365;
    const step = [1, 2, 5, 10].find((s) => years / s <= approx) ?? 10;
    let y = Math.ceil(d.getUTCFullYear() / step) * step;
    for (; Date.UTC(y, 0, 1) <= max; y += step) if (Date.UTC(y, 0, 1) >= min) out.push(Date.UTC(y, 0, 1));
  } else {
    const months = spanDays / 30.4;
    const step = [1, 2, 3, 6, 12].find((s) => months / s <= approx) ?? 12;
    let y = d.getUTCFullYear();
    let m = d.getUTCMonth() + 1;
    if (m > 11) { m = 0; y++; }
    while (Date.UTC(y, m, 1) <= max) {
      if (m % step === 0 || step === 1) out.push(Date.UTC(y, m, 1));
      m++;
      if (m > 11) { m = 0; y++; }
    }
    if (spanDays < 45) {
      out.length = 0;
      const stepD = Math.max(1, Math.round(spanDays / approx));
      for (let t = min; t <= max; t += stepD * 86_400_000) out.push(t);
    }
  }
  return [...new Set(out)];
}

export function LineChart({
  series,
  height = 320,
  xFormat,
  xTickFormat,
  xTicks,
  yFormat = (y) => y.toFixed(1),
  yUnit = '',
  yDomain,
  zeroLine = false,
  highlights = [],
  emptyLabel = 'Aucune donnée'
}: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(800);
  const [hover, setHover] = useState<number | null>(null);
  const uid = useId().replace(/:/g, '');

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(280, e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const m = { top: 14, right: 16, bottom: 30, left: 48 };
  const iw = width - m.left - m.right;
  const ih = height - m.top - m.bottom;

  const { x0, x1, y0, y1 } = useMemo(() => {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const s of series) {
      for (const p of s.data) {
        if (p.x < x0) x0 = p.x;
        if (p.x > x1) x1 = p.x;
        if (p.y !== null) { if (p.y < y0) y0 = p.y; if (p.y > y1) y1 = p.y; }
      }
      for (const b of s.band ?? []) { if (b.lo < y0) y0 = b.lo; if (b.hi > y1) y1 = b.hi; }
    }
    if (zeroLine) { y0 = Math.min(y0, 0); y1 = Math.max(y1, 0); }
    const pad = (y1 - y0) * 0.08 || 0.5;
    return { x0, x1, y0: yDomain ? yDomain[0] : y0 - pad, y1: yDomain ? yDomain[1] : y1 + pad };
  }, [series, zeroLine, yDomain]);

  const hasData = Number.isFinite(x0) && Number.isFinite(y0);
  const sx = (x: number) => m.left + ((x - x0) / (x1 - x0 || 1)) * iw;
  const sy = (y: number) => m.top + (1 - (y - y0) / (y1 - y0 || 1)) * ih;

  const path = (data: ChartPoint[]) => {
    let d = '';
    let pen = false;
    for (const p of data) {
      if (p.y === null) { pen = false; continue; }
      d += `${pen ? 'L' : 'M'}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`;
      pen = true;
    }
    return d;
  };
  const areaPath = (data: ChartPoint[], base: number) => {
    const pts = data.filter((p) => p.y !== null);
    if (pts.length < 2) return '';
    return `M${sx(pts[0].x)},${sy(base)}` + pts.map((p) => `L${sx(p.x).toFixed(1)},${sy(p.y as number).toFixed(1)}`).join('') + `L${sx(pts[pts.length - 1].x)},${sy(base)}Z`;
  };

  const yTicks = hasData ? niceTicks(y0, y1, Math.max(3, Math.round(ih / 60))) : [];
  const xt = hasData ? xTicks ?? timeTicks(x0, x1, Math.max(3, Math.round(iw / 110))) : [];

  const tipSeries = series.filter((s) => s.tooltip !== false);
  const ref = tipSeries[0];
  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    if (!ref) return;
    const rect = (e.currentTarget as SVGRectElement).getBoundingClientRect();
    const x = x0 + ((e.clientX - rect.left) / rect.width) * (x1 - x0);
    let best = 0;
    for (let i = 1; i < ref.data.length; i++) if (Math.abs(ref.data[i].x - x) < Math.abs(ref.data[best].x - x)) best = i;
    setHover(ref.data[best]?.x ?? null);
  };
  const valueAt = (s: ChartSeries, x: number) => {
    let best: ChartPoint | null = null;
    for (const p of s.data) if (!best || Math.abs(p.x - x) < Math.abs(best.x - x)) best = p;
    return best && Math.abs(best.x - x) <= (x1 - x0) / 50 ? best.y : null;
  };

  return (
    <div ref={wrap} className="relative w-full select-none" style={{ height }}>
      {!hasData ? (
        <div className="grid h-full place-items-center text-sm text-ink-3">{emptyLabel}</div>
      ) : (
        <svg width={width} height={height} className="block overflow-visible">
          <defs>
            <clipPath id={`above-${uid}`}><rect x={m.left} y={0} width={iw} height={sy(0)} /></clipPath>
            <clipPath id={`below-${uid}`}><rect x={m.left} y={sy(0)} width={iw} height={Math.max(0, height - sy(0))} /></clipPath>
            {series.map((s) => (
              <linearGradient key={s.id} id={`g-${uid}-${s.id}`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={s.color} stopOpacity={0.28} />
                <stop offset="100%" stopColor={s.color} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>

          {highlights.map((h, i) => (
            <rect key={i} x={sx(Math.max(h.from, x0))} y={m.top} width={Math.max(2, sx(Math.min(h.to, x1)) - sx(Math.max(h.from, x0)))} height={ih} fill={h.color} />
          ))}

          {yTicks.map((t) => (
            <g key={t}>
              <line x1={m.left} x2={width - m.right} y1={sy(t)} y2={sy(t)} stroke="var(--grid)" />
              <text x={m.left - 10} y={sy(t)} dy="0.32em" textAnchor="end" fontSize={11} fill="var(--text-3)" className="tnum">
                {yFormat(t)}
              </text>
            </g>
          ))}
          {xt.map((t) => (
            <text key={t} x={sx(t)} y={height - 8} textAnchor="middle" fontSize={11} fill="var(--text-3)">
              {(xTickFormat ?? xFormat)(t)}
            </text>
          ))}
          {zeroLine && <line x1={m.left} x2={width - m.right} y1={sy(0)} y2={sy(0)} stroke="var(--line-strong)" strokeDasharray="3 3" />}

          {series.map((s) =>
            s.band ? (
              <path
                key={`band-${s.id}`}
                d={
                  `M${s.band.map((b) => `${sx(b.x)},${sy(b.hi)}`).join('L')}` +
                  `L${[...s.band].reverse().map((b) => `${sx(b.x)},${sy(b.lo)}`).join('L')}Z`
                }
                fill={s.color}
                opacity={0.14}
              />
            ) : null
          )}

          {series.map((s) =>
            s.diverging ? (
              <g key={`div-${s.id}`}>
                <path d={areaPath(s.data, 0)} fill="var(--warm)" opacity={0.22} clipPath={`url(#above-${uid})`} />
                <path d={areaPath(s.data, 0)} fill="var(--cold)" opacity={0.22} clipPath={`url(#below-${uid})`} />
              </g>
            ) : s.area ? (
              <path key={`area-${s.id}`} d={areaPath(s.data, y0)} fill={`url(#g-${uid}-${s.id})`} />
            ) : null
          )}

          {series.map((s) =>
            s.diverging ? (
              <g key={s.id}>
                <path d={path(s.data)} fill="none" stroke="var(--warm)" strokeWidth={s.width ?? 1.6} clipPath={`url(#above-${uid})`} strokeLinejoin="round" />
                <path d={path(s.data)} fill="none" stroke="var(--cold)" strokeWidth={s.width ?? 1.6} clipPath={`url(#below-${uid})`} strokeLinejoin="round" />
              </g>
            ) : (
              <path
                key={s.id}
                d={path(s.data)}
                fill="none"
                stroke={s.color}
                strokeWidth={s.width ?? 1.8}
                strokeDasharray={s.dash}
                opacity={s.opacity ?? 1}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            )
          )}

          {hover !== null && (
            <g pointerEvents="none">
              <line x1={sx(hover)} x2={sx(hover)} y1={m.top} y2={m.top + ih} stroke="var(--line-strong)" />
              {tipSeries.map((s) => {
                const v = valueAt(s, hover);
                return v === null ? null : <circle key={s.id} cx={sx(hover)} cy={sy(v)} r={4} fill="var(--surface)" stroke={s.diverging ? (v >= 0 ? 'var(--warm)' : 'var(--cold)') : s.color} strokeWidth={2} />;
              })}
            </g>
          )}

          <rect x={m.left} y={m.top} width={iw} height={ih} fill="transparent" onPointerMove={onMove} onPointerLeave={() => setHover(null)} />
        </svg>
      )}

      {hover !== null && hasData && (
        <div
          className="pointer-events-none absolute top-2 z-10 min-w-[170px] rounded-xl border border-line bg-surface/95 px-3 py-2 text-xs shadow-xl backdrop-blur"
          style={{ left: Math.min(Math.max(sx(hover) + 12, 0), width - 190) }}
        >
          <div className="mb-1 font-semibold text-ink">{xFormat(hover)}</div>
          {tipSeries.map((s) => {
            const v = valueAt(s, hover);
            return (
              <div key={s.id} className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-1.5 text-ink-3">
                  <span className="h-2 w-2 rounded-full" style={{ background: s.diverging ? (v !== null && v >= 0 ? 'var(--warm)' : 'var(--cold)') : s.color }} />
                  {s.label}
                </span>
                <span className="tnum font-semibold text-ink">{v === null ? '—' : `${yFormat(v)}${yUnit}`}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
