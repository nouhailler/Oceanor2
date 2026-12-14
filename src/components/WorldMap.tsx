import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { MapResponse } from '../types';
import { anomRgb, sstRgb } from '../lib/analysis';
import { fmt, fmtCoord, fmtSigned } from '../lib/format';

export interface MapBox {
  id: string;
  label: string;
  lat: [number, number];
  lon360: [number, number];
}

interface Props {
  map: MapResponse;
  mode: 'anom' | 'sst';
  onSelect?: (lat: number, lon: number) => void;
  marker?: { lat: number; lon: number } | null;
  boxes?: MapBox[];
  activeBox?: string | null;
  onBoxClick?: (id: string) => void;
}

const LAT_TOP = 82;
const LAT_BOTTOM = -72;

export function WorldMap({ map, mode, onSelect, marker, boxes = [], activeBox, onBoxClick }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(900);
  const [hover, setHover] = useState<{ x: number; y: number; lat: number; lon: number; sst: number | null; anom: number | null } | null>(null);
  const height = Math.round(width * ((LAT_TOP - LAT_BOTTOM) / 360));

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(300, e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Image source : 1 pixel = 1 maille NOAA
  const source = useMemo(() => {
    const nLat = map.lats.length, nLon = map.lons.length;
    const c = document.createElement('canvas');
    c.width = nLon;
    c.height = nLat;
    const ctx = c.getContext('2d')!;
    const img = ctx.createImageData(nLon, nLat);
    for (let i = 0; i < nLat; i++) {
      const row = nLat - 1 - i;
      for (let j = 0; j < nLon; j++) {
        const k = i * nLon + j;
        const v = mode === 'anom' ? map.anom[k] : map.sst[k];
        const o = (row * nLon + j) * 4;
        if (v === null || v === undefined) continue;
        const [r, g, b] = mode === 'anom' ? anomRgb(v) : sstRgb(v);
        img.data[o] = r; img.data[o + 1] = g; img.data[o + 2] = b; img.data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }, [map, mode]);

  const latStep = map.lats.length > 1 ? map.lats[1] - map.lats[0] : 2;
  const lonStep = map.lons.length > 1 ? map.lons[1] - map.lons[0] : 2;
  const latMax = map.lats[map.lats.length - 1] + latStep / 2;
  const latMin = map.lats[0] - latStep / 2;
  const lonMin = map.lons[0] - lonStep / 2;

  const px = (lon: number) => (((lon > 180 ? lon - 360 : lon) + 180) / 360) * width;
  const py = (lat: number) => ((LAT_TOP - lat) / (LAT_TOP - LAT_BOTTOM)) * height;

  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const dpr = window.devicePixelRatio || 1;
    cv.width = width * dpr;
    cv.height = height * dpr;
    const ctx = cv.getContext('2d')!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const css = getComputedStyle(document.documentElement);
    ctx.fillStyle = css.getPropertyValue('--land').trim() || '#1a2233';
    ctx.fillRect(0, 0, width, height);

    // portion de l'image source à afficher (recadrage en latitude)
    const rowsPerDeg = map.lats.length / (latMax - latMin);
    const sy0 = (latMax - LAT_TOP) * rowsPerDeg;
    const sh = (LAT_TOP - LAT_BOTTOM) * rowsPerDeg;
    const sx0 = ((-180 - lonMin) / 360) * map.lons.length;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, sx0, sy0, map.lons.length, sh, 0, 0, width, height);

    // graticule
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.setLineDash([2, 4]);
    ctx.lineWidth = 1;
    for (const lat of [0, 23.44, -23.44, 66.56]) {
      ctx.beginPath();
      ctx.moveTo(0, py(lat));
      ctx.lineTo(width, py(lat));
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }, [source, width, height, map, latMax, latMin, lonMin]);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const lon = (x / width) * 360 - 180;
    const lat = LAT_TOP - (y / height) * (LAT_TOP - LAT_BOTTOM);
    const i = Math.round((lat - map.lats[0]) / latStep);
    const j = Math.round((lon - map.lons[0]) / lonStep);
    if (i < 0 || j < 0 || i >= map.lats.length || j >= map.lons.length) return setHover(null);
    const k = i * map.lons.length + j;
    setHover({ x, y, lat, lon, sst: map.sst[k], anom: map.anom[k] });
  };

  return (
    <div ref={wrap} className="relative w-full overflow-hidden rounded-2xl" style={{ height }}>
      <canvas ref={canvas} style={{ width, height }} className="block" />
      <div
        className={`absolute inset-0 ${onSelect ? 'cursor-crosshair' : ''}`}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
        onClick={() => hover && hover.sst !== null && onSelect?.(Number(hover.lat.toFixed(2)), Number(hover.lon.toFixed(2)))}
      />

      {boxes.map((b) => {
        const segments: [number, number][] = b.lon360[1] - b.lon360[0] >= 359 ? [[0.0001, 359.999]] : [b.lon360];
        return segments.map(([l0, l1]) => {
          const x0 = px(l0), x1 = px(l1);
          const wrapAround = x1 < x0;
          const active = activeBox === b.id;
          const style = (left: number, w: number): React.CSSProperties => ({ left, top: py(b.lat[1]), width: w, height: py(b.lat[0]) - py(b.lat[1]) });
          const cls = `absolute rounded-[3px] border transition-colors ${active ? 'border-white bg-white/10' : 'border-white/40 hover:border-white/80'} ${onBoxClick ? 'cursor-pointer' : 'pointer-events-none'}`;
          return wrapAround ? (
            <React.Fragment key={b.id}>
              <button className={cls} style={style(x0, width - x0)} onClick={() => onBoxClick?.(b.id)} aria-label={b.label} />
              <button className={cls} style={style(0, x1)} onClick={() => onBoxClick?.(b.id)} aria-label={b.label} />
            </React.Fragment>
          ) : (
            <button key={b.id} className={cls} style={style(x0, Math.max(4, x1 - x0))} onClick={() => onBoxClick?.(b.id)} title={b.label} aria-label={b.label}>
              {active && <span className="absolute -top-5 left-0 whitespace-nowrap rounded bg-white px-1.5 text-[10px] font-semibold text-slate-900">{b.label}</span>}
            </button>
          );
        });
      })}

      {marker && (
        <div className="pointer-events-none absolute" style={{ left: px(marker.lon) - 7, top: py(marker.lat) - 7 }}>
          <span className="absolute inline-flex h-3.5 w-3.5 animate-ping rounded-full bg-white opacity-60" />
          <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-white bg-accent" />
        </div>
      )}

      {hover && (
        <div
          className="pointer-events-none absolute z-10 rounded-xl border border-line bg-surface/95 px-3 py-2 text-xs shadow-xl backdrop-blur"
          style={{ left: Math.min(hover.x + 14, width - 180), top: Math.min(hover.y + 14, height - 80) }}
        >
          <div className="text-ink-3">{fmtCoord(hover.lat, hover.lon)}</div>
          {hover.sst === null ? (
            <div className="font-medium text-ink-2">Terre / banquise</div>
          ) : (
            <>
              <div className="tnum text-ink">
                Eau : <b>{fmt(hover.sst, 1)} °C</b>
              </div>
              <div className="tnum text-ink">
                Anomalie : <b style={{ color: (hover.anom ?? 0) >= 0 ? 'var(--warm)' : 'var(--cold)' }}>{fmtSigned(hover.anom, 1)} °C</b>
              </div>
              {onSelect && <div className="mt-1 text-[10px] text-accent">Cliquer pour analyser ce point</div>}
            </>
          )}
        </div>
      )}
    </div>
  );
}
