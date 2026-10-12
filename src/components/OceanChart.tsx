import React, { useRef, useState, useEffect, useMemo, useCallback } from 'react';
import { SSTDataPoint, GeographicZone, TimeRangeOption } from '../types';
import { Download, Eye, Layers, Sparkles, Calendar, Maximize2, AlertTriangle } from 'lucide-react';
import { InfoTooltip } from './InfoTooltip';

interface OceanChartProps {
  data: SSTDataPoint[];
  zone: GeographicZone;
  timeRange: TimeRangeOption;
  loading: boolean;
  isOffline: boolean;
  theme?: 'dark' | 'light';
  dataSource?: 'live' | 'cache' | 'fallback';
}

type ChartMode = 'both' | 'sst' | 'anom';

export const OceanChart: React.FC<OceanChartProps> = ({
  data,
  zone,
  timeRange,
  loading,
  isOffline,
  theme = 'dark',
  dataSource = 'live'
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [chartMode, setChartMode] = useState<ChartMode>('both');
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null);

  const isLight = theme === 'light';

  // Min / Max calculés de manière sûre (sans ...spread operator)
  const stats = useMemo(() => {
    if (!data || data.length === 0) {
      return { minSst: 20, maxSst: 30, minAnom: -2, maxAnom: 2 };
    }
    let minSst = Infinity;
    let maxSst = -Infinity;
    let minAnom = Infinity;
    let maxAnom = -Infinity;
    let hasValidAnom = false;

    for (let i = 0; i < data.length; i++) {
      const s = data[i].sst;
      const a = data[i].anom;
      if (typeof s === 'number' && !isNaN(s)) {
        if (s < minSst) minSst = s;
        if (s > maxSst) maxSst = s;
      }
      if (a !== null && typeof a === 'number' && !isNaN(a)) {
        hasValidAnom = true;
        if (a < minAnom) minAnom = a;
        if (a > maxAnom) maxAnom = a;
      }
    }

    if (!hasValidAnom) {
      minAnom = -1;
      maxAnom = 1;
    }

    // Marges visuelles agréables
    const sstPadding = Math.max(0.6, (maxSst - minSst) * 0.1);
    const anomBound = Math.max(2.0, Math.max(Math.abs(minAnom), Math.abs(maxAnom)) * 1.25);

    return {
      minSst: minSst - sstPadding,
      maxSst: maxSst + sstPadding,
      minAnom: -anomBound,
      maxAnom: anomBound
    };
  }, [data]);

  // Rendu Canvas haute fidélité
  const renderChart = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !containerRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = containerRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = Math.max(380, Math.min(rect.height || 480, 520));

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.save();
    ctx.scale(dpr, dpr);

    // Nettoyage fond
    ctx.clearRect(0, 0, width, height);

    // Padding du graphique
    const padding = {
      top: 40,
      right: chartMode === 'sst' ? 24 : 64,
      bottom: 50,
      left: chartMode === 'anom' ? 24 : 64
    };

    const plotW = width - padding.left - padding.right;
    const plotH = height - padding.top - padding.bottom;

    if (data.length === 0) {
      ctx.restore();
      return;
    }

    // Fonctions de projection
    const getX = (index: number) => {
      if (data.length <= 1) return padding.left + plotW / 2;
      return padding.left + (index / (data.length - 1)) * plotW;
    };

    const getSstY = (val: number) => {
      const range = stats.maxSst - stats.minSst || 1;
      return padding.top + plotH - ((val - stats.minSst) / range) * plotH;
    };

    const getAnomY = (val: number) => {
      const range = stats.maxAnom - stats.minAnom || 1;
      return padding.top + plotH - ((val - stats.minAnom) / range) * plotH;
    };

    // 1. Grille et Lignes de référence
    ctx.strokeStyle = isLight ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;

    // Lignes horizontales
    const yGridSteps = 5;
    for (let i = 0; i <= yGridSteps; i++) {
      const y = padding.top + (plotH / yGridSteps) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(padding.left + plotW, y);
      ctx.stroke();
    }

    // Ligne zéro pour l'anomalie
    if (chartMode !== 'sst') {
      const zeroY = getAnomY(0);
      ctx.strokeStyle = isLight ? 'rgba(0, 0, 0, 0.35)' : 'rgba(255, 255, 255, 0.2)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(padding.left, zeroY);
      ctx.lineTo(padding.left + plotW, zeroY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Label Ligne Zéro
      ctx.fillStyle = isLight ? '#64748b' : 'rgba(255, 255, 255, 0.4)';
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('0.0°C (Baseline 1991-2020)', padding.left + 8, zeroY - 4);
    }

    // 2. Zone d'anomalie ombrée (Rouge si > 0, Bleu si < 0) - Rendu par segments continus valides
    if (chartMode !== 'sst' && data.length > 1) {
      const zeroY = getAnomY(0);
      const gradAnom = ctx.createLinearGradient(0, padding.top, 0, padding.top + plotH);
      gradAnom.addColorStop(0, isLight ? 'rgba(225, 29, 72, 0.14)' : 'rgba(244, 63, 94, 0.18)'); // Rose/Rouge chaud
      gradAnom.addColorStop(0.5, isLight ? 'rgba(225, 29, 72, 0.02)' : 'rgba(244, 63, 94, 0.03)');
      gradAnom.addColorStop(0.51, isLight ? 'rgba(2, 132, 199, 0.02)' : 'rgba(56, 189, 248, 0.03)');
      gradAnom.addColorStop(1, isLight ? 'rgba(2, 132, 199, 0.14)' : 'rgba(56, 189, 248, 0.15)'); // Cyan/Bleu froid
      ctx.fillStyle = gradAnom;

      let segStart = -1;
      for (let i = 0; i < data.length; i++) {
        const val = data[i].anom;
        const isValid = val !== null && val !== undefined && !isNaN(val);

        if (isValid && segStart === -1) {
          segStart = i;
        } else if (!isValid && segStart !== -1) {
          if (i - 1 >= segStart) {
            ctx.beginPath();
            ctx.moveTo(getX(segStart), zeroY);
            for (let j = segStart; j < i; j++) {
              ctx.lineTo(getX(j), getAnomY(data[j].anom as number));
            }
            ctx.lineTo(getX(i - 1), zeroY);
            ctx.closePath();
            ctx.fill();
          }
          segStart = -1;
        }
      }
      if (segStart !== -1 && data.length - 1 >= segStart) {
        ctx.beginPath();
        ctx.moveTo(getX(segStart), zeroY);
        for (let j = segStart; j < data.length; j++) {
          ctx.lineTo(getX(j), getAnomY(data[j].anom as number));
        }
        ctx.lineTo(getX(data.length - 1), zeroY);
        ctx.closePath();
        ctx.fill();
      }
    }

    // 3. Tracé de l'anomalie (Ligne Rose/Rouge vif avec interruption propre si donnée manquante)
    if (chartMode !== 'sst' && data.length > 1) {
      ctx.beginPath();
      ctx.lineWidth = 2;
      ctx.strokeStyle = isLight ? '#e11d48' : '#f43f5e'; // Rose / Rose-red
      let inSegment = false;

      for (let i = 0; i < data.length; i++) {
        const val = data[i].anom;
        if (val === null || val === undefined || isNaN(val)) {
          inSegment = false;
          continue;
        }
        const x = getX(i);
        const y = getAnomY(val);
        if (!inSegment) {
          ctx.moveTo(x, y);
          inSegment = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
    }

    // 4. Tracé de la température SST (Ligne Cyan / Océan)
    if (chartMode !== 'anom' && data.length > 1) {
      // Dégradé sous la courbe SST si mode 'sst' seul
      if (chartMode === 'sst') {
        ctx.beginPath();
        ctx.moveTo(getX(0), padding.top + plotH);
        for (let i = 0; i < data.length; i++) {
          ctx.lineTo(getX(i), getSstY(data[i].sst));
        }
        ctx.lineTo(getX(data.length - 1), padding.top + plotH);
        ctx.closePath();
        const sstGrad = ctx.createLinearGradient(0, padding.top, 0, padding.top + plotH);
        sstGrad.addColorStop(0, isLight ? 'rgba(2, 132, 199, 0.15)' : 'rgba(56, 189, 248, 0.2)');
        sstGrad.addColorStop(1, isLight ? 'rgba(2, 132, 199, 0.0)' : 'rgba(56, 189, 248, 0.0)');
        ctx.fillStyle = sstGrad;
        ctx.fill();
      }

      ctx.beginPath();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = isLight ? '#0284c7' : '#38bdf8'; // Sky-400 / Sky-600 cyan
      for (let i = 0; i < data.length; i++) {
        const x = getX(i);
        const y = getSstY(data[i].sst);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // 5. Graduations Axes X & Y
    ctx.font = '11px "JetBrains Mono", monospace';

    // Axe Y Gauche (Température SST)
    if (chartMode !== 'anom') {
      ctx.textAlign = 'right';
      for (let i = 0; i <= yGridSteps; i++) {
        const frac = 1 - i / yGridSteps;
        const val = stats.minSst + frac * (stats.maxSst - stats.minSst);
        const y = padding.top + (plotH / yGridSteps) * i;
        ctx.fillStyle = isLight ? '#0369a1' : '#38bdf8';
        ctx.fillText(`${val.toFixed(1)}°C`, padding.left - 12, y + 4);
      }
    }

    // Axe Y Droit (Anomalie)
    if (chartMode !== 'sst') {
      ctx.textAlign = 'left';
      for (let i = 0; i <= yGridSteps; i++) {
        const frac = 1 - i / yGridSteps;
        const val = stats.minAnom + frac * (stats.maxAnom - stats.minAnom);
        const y = padding.top + (plotH / yGridSteps) * i;
        ctx.fillStyle =
          val > 0
            ? isLight
              ? '#be123c'
              : '#fb7185'
            : val < 0
            ? isLight
              ? '#0284c7'
              : '#38bdf8'
            : isLight
            ? '#475569'
            : 'rgba(255,255,255,0.7)';
        ctx.fillText(`${val > 0 ? '+' : ''}${val.toFixed(1)}°`, padding.left + plotW + 12, y + 4);
      }
    }

    // Axe X (Dates régulières)
    ctx.textAlign = 'center';
    ctx.fillStyle = isLight ? '#64748b' : 'rgba(255, 255, 255, 0.4)';
    const xStepCount = Math.min(6, Math.max(3, Math.floor(plotW / 120)));
    for (let i = 0; i <= xStepCount; i++) {
      const idx = Math.min(data.length - 1, Math.round((i / xStepCount) * (data.length - 1)));
      if (data[idx]) {
        const x = getX(idx);
        const dateStr = new Date(data[idx].date).toLocaleDateString('fr-FR', {
          month: 'short',
          year: timeRange.id === '1year' ? '2-digit' : 'numeric'
        });
        ctx.fillText(dateStr, x, height - padding.bottom + 22);
      }
    }

    // 6. Crosshair et Point Hover
    if (hoverIndex !== null && hoverIndex >= 0 && hoverIndex < data.length) {
      const pt = data[hoverIndex];
      const hx = getX(hoverIndex);

      // Ligne verticale de visée
      ctx.strokeStyle = isLight ? 'rgba(0, 0, 0, 0.35)' : 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(hx, padding.top);
      ctx.lineTo(hx, padding.top + plotH);
      ctx.stroke();
      ctx.setLineDash([]);

      // Cercle SST
      if (chartMode !== 'anom') {
        const sy = getSstY(pt.sst);
        ctx.fillStyle = isLight ? '#0284c7' : '#38bdf8';
        ctx.beginPath();
        ctx.arc(hx, sy, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = isLight ? '#ffffff' : '#070b14';
        ctx.stroke();
      }

      // Cercle Anomalie (uniquement si l'anomalie est présente et valide)
      if (chartMode !== 'sst' && pt.anom !== null && typeof pt.anom === 'number' && !isNaN(pt.anom)) {
        const ay = getAnomY(pt.anom);
        ctx.fillStyle = isLight ? '#e11d48' : '#f43f5e';
        ctx.beginPath();
        ctx.arc(hx, ay, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = isLight ? '#ffffff' : '#070b14';
        ctx.stroke();
      }
    }

    ctx.restore();
  }, [data, chartMode, stats, hoverIndex, timeRange, isLight]);

  // Redimensionnement automatique
  useEffect(() => {
    renderChart();
    const handleResize = () => renderChart();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [renderChart]);

  // Calcul de la position et de l'index survolé à partir des coordonnées
  const updateHoverFromCoords = useCallback((clientX: number, clientY: number) => {
    if (!containerRef.current || data.length === 0) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    setMousePos({ x, y });

    const paddingLeft = chartMode === 'anom' ? 24 : 64;
    const paddingRight = chartMode === 'sst' ? 24 : 64;
    const plotW = rect.width - paddingLeft - paddingRight;

    if (x < paddingLeft || x > rect.width - paddingRight) {
      setHoverIndex(null);
      return;
    }

    const frac = (x - paddingLeft) / plotW;
    const index = Math.round(frac * (data.length - 1));
    const clamped = Math.max(0, Math.min(data.length - 1, index));
    setHoverIndex(clamped);
  }, [data.length, chartMode]);

  // Gestion du survol de souris
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    updateHoverFromCoords(e.clientX, e.clientY);
  };

  const handleMouseLeave = () => {
    setHoverIndex(null);
    setMousePos(null);
  };

  // Gestion tactile (mobile & tablette)
  const handleTouch = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length > 0) {
      const touch = e.touches[0];
      updateHoverFromCoords(touch.clientX, touch.clientY);
    }
  };

  // Gestion de l'accessibilité au clavier (touches fléchées, Home, End, Échap)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (data.length === 0 || !containerRef.current) return;

    let newIndex = hoverIndex;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      newIndex = hoverIndex === null ? data.length - 1 : Math.max(0, hoverIndex - 1);
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      newIndex = hoverIndex === null ? 0 : Math.min(data.length - 1, hoverIndex + 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      newIndex = 0;
    } else if (e.key === 'End') {
      e.preventDefault();
      newIndex = data.length - 1;
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setHoverIndex(null);
      setMousePos(null);
      return;
    } else {
      return;
    }

    setHoverIndex(newIndex);
    const rect = containerRef.current.getBoundingClientRect();
    const paddingLeft = chartMode === 'anom' ? 24 : 64;
    const paddingRight = chartMode === 'sst' ? 24 : 64;
    const plotW = rect.width - paddingLeft - paddingRight;
    const x = paddingLeft + (newIndex / Math.max(1, data.length - 1)) * plotW;
    setMousePos({ x, y: rect.height / 2 });
  };

  // Exportation au format CSV
  const exportCSV = () => {
    if (data.length === 0) return;
    const headers = 'Date,Temperature_SST_Celsius,Anomalie_Celsius,Zone,Baseline\n';
    const rows = data.map(
      (d) => `${d.date},${d.sst},${d.anom},"${zone.name}","1991-2020"`
    ).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `oceanor_${zone.id}_${timeRange.id}_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Exportation au format image PNG
  const exportPNG = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `oceanor_chart_${zone.id}_${timeRange.id}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const hoveredPoint = hoverIndex !== null && data[hoverIndex] ? data[hoverIndex] : null;

  return (
    <div
      id="ocean-chart-container"
      className="bg-white dark:bg-[#0b1220]/90 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-4 sm:p-6 shadow-sm dark:shadow-2xl relative transition-colors"
    >
      {/* Barre d'actions supérieure */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4 pb-4 border-b border-slate-200 dark:border-slate-800/60">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <span>Évolution des Températures & Anomalies</span>
              {isOffline && (
                <span className="text-[11px] font-mono uppercase bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded">
                  Hors-ligne
                </span>
              )}
            </h2>
            <InfoTooltip
              title="Graphique à Double Axe Y & Baseline"
              content="Ce graphique superpose deux grandeurs physiques complémentaires : l'axe de gauche (cyan) indique la température réelle absolue en °C, tandis que l'axe de droite (rose) quantifie l'anomalie par rapport à la normale trentenaire."
              scientificFormula="Axe gauche : SST (°C) | Axe droit : Anomalie (°C) | Ligne pointillée : Normale 0.0°C (1991–2020)"
              impact="Le dégradé sous l'anomalie s'illumine en rose/rouge au-dessus de 0°C (eaux plus chaudes que la normale) et en bleu sous 0°C (eaux plus froides)."
              placement="auto"
            />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Dataset NOAA OISST v2.1 (AVHRR) · Baseline climatologique 1991–2020 · {zone.name}
          </p>
        </div>

        {/* Contrôles du graphique */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Mode de vue */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-900/80 p-0.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs">
            <button
              onClick={() => setChartMode('both')}
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                chartMode === 'both'
                  ? 'bg-white dark:bg-cyan-500/20 text-cyan-800 dark:text-cyan-300 font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Combiné
            </button>
            <button
              onClick={() => setChartMode('sst')}
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                chartMode === 'sst'
                  ? 'bg-white dark:bg-cyan-500/20 text-cyan-800 dark:text-cyan-300 font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              SST (°C)
            </button>
            <button
              onClick={() => setChartMode('anom')}
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                chartMode === 'anom'
                  ? 'bg-white dark:bg-rose-500/20 text-rose-800 dark:text-rose-300 font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Anomalie
            </button>
          </div>

          {/* Boutons d'export */}
          <button
            onClick={exportCSV}
            title="Exporter les données brutes au format CSV"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-900/80 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            <span className="hidden sm:inline">CSV</span>
          </button>

          <button
            onClick={exportPNG}
            title="Télécharger l'image PNG du graphique"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-900/80 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            <span className="hidden sm:inline">PNG</span>
          </button>
        </div>
      </div>

      {/* Légende interactive */}
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-3 px-1">
        <div className="flex items-center gap-5">
          {chartMode !== 'anom' && (
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-cyan-600 dark:bg-cyan-400 rounded-full inline-block" />
              <span className="text-slate-700 dark:text-slate-300 font-medium">Température moyenne estimée (SST)</span>
              <InfoTooltip
                title="Courbe de Température SST (Axe de gauche)"
                content="Moyenne spatiale pondérée des mesures satellitaires infrarouges AVHRR sur l'ensemble de la zone géographique sélectionnée. Les oscillations régulières correspondent aux cycles des saisons."
                scientificFormula="Unité : °C · Axe de gauche (Moyenne de zone)"
                placement="top"
              />
            </div>
          )}
          {chartMode !== 'sst' && (
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-rose-600 dark:bg-rose-500 rounded-full inline-block" />
              <span className="text-slate-700 dark:text-slate-300 font-medium">Écart moyen à la normale</span>
              <InfoTooltip
                title="Courbe d'Anomalie (Axe de droite)"
                content="Écart net moyen calculé sur la zone par rapport à la normale climatologique 1991–2020 pour le même jour. Isole les dérèglements climatiques (El Niño, canicules marines, réchauffement planétaire) des simples variations saisonnières été/hiver."
                scientificFormula="Anomalie = SST_moyenne(t) - Climatologie_moyenne(t)"
                impact="Dans la boîte Niño 3.4, une anomalie ≥ +0.5°C est compatible avec une phase chaude, mais le diagnostic officiel ENSO (indice ONI) exige une persistance moyenne sur 5 trimestres glissants consécutifs."
                placement="top"
              />
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {dataSource === 'fallback' ? (
            <span className="text-[11px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 rounded-full flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>Données simulées (démonstration)</span>
            </span>
          ) : (
            <div className="flex items-center gap-3 text-[11px] font-mono text-slate-500">
              <span className="hidden sm:inline">{data.length} dates échantillonnées (moyennes régionales)</span>
              <span className="text-[10px] text-cyan-600 dark:text-cyan-400 font-sans hidden md:inline">
                💡 Glissez au doigt ou utilisez ← → pour explorer
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Zone du graphique Canvas avec accessibilité clavier & tactile */}
      <div
        ref={containerRef}
        tabIndex={0}
        role="region"
        aria-label="Graphique interactif des températures de surface de la mer. Utilisez les touches fléchées gauche et droite pour naviguer entre les dates."
        onKeyDown={handleKeyDown}
        className="relative w-full h-[380px] sm:h-[430px] rounded-xl overflow-hidden cursor-crosshair bg-slate-50 dark:bg-[#060a12]/70 border border-slate-200 dark:border-slate-900/80 focus:outline-hidden focus:ring-2 focus:ring-cyan-500/70 focus:border-cyan-500 transition-all"
      >
        {/* Badge en filigrane pour les données simulées */}
        {dataSource === 'fallback' && (
          <div className="absolute top-3 left-3 z-10 pointer-events-none px-2.5 py-1 rounded-lg bg-amber-500/15 dark:bg-amber-950/80 border border-amber-400/40 dark:border-amber-700/60 text-amber-900 dark:text-amber-200 text-[11px] font-semibold flex items-center gap-1.5 backdrop-blur-xs">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>Données simulées — Démonstration uniquement (source NOAA indisponible)</span>
          </div>
        )}

        {loading && data.length === 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/90 dark:bg-[#070b14]/90 z-20 transition-colors">
            <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">Synchronisation des relevés NOAA OISST...</p>
          </div>
        ) : null}

        <canvas
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onTouchStart={handleTouch}
          onTouchMove={handleTouch}
          className="w-full h-full block touch-none"
        />

        {/* Tooltip flottant au survol */}
        {hoveredPoint && mousePos && (
          <div
            className="pointer-events-none absolute z-30 bg-white/95 dark:bg-[#0c1424]/95 border border-slate-200 dark:border-slate-700/80 rounded-xl p-3 shadow-2xl backdrop-blur-md text-xs font-mono transition-transform duration-75 text-slate-900 dark:text-slate-100"
            style={{
              left: `${Math.min(Math.max(mousePos.x + 16, 12), (containerRef.current?.clientWidth || 600) - 190)}px`,
              top: `${Math.min(Math.max(mousePos.y - 40, 16), (containerRef.current?.clientHeight || 400) - 130)}px`
            }}
          >
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-sans font-medium mb-1.5 pb-1 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <span>{new Date(hoveredPoint.date).toLocaleDateString('fr-FR', { dateStyle: 'long' })}</span>
              {dataSource === 'fallback' && (
                <span className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">(Simulé)</span>
              )}
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between gap-4 text-cyan-700 dark:text-cyan-300">
                <span className="font-sans text-slate-500 dark:text-slate-400">SST moyenne estimée :</span>
                <span className="font-semibold text-sm">{hoveredPoint.sst.toFixed(2)} °C</span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="font-sans text-slate-500 dark:text-slate-400">Anomalie moyenne :</span>
                {hoveredPoint.anom !== null ? (
                  <span
                    className={`font-semibold text-sm ${
                      hoveredPoint.anom > 0
                        ? 'text-rose-600 dark:text-rose-400'
                        : hoveredPoint.anom < 0
                        ? 'text-cyan-600 dark:text-cyan-400'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {hoveredPoint.anom > 0 ? '+' : ''}
                    {hoveredPoint.anom.toFixed(2)} °C
                  </span>
                ) : (
                  <span className="text-amber-600 dark:text-amber-400 text-xs italic font-medium font-sans">
                    Donnée manquante
                  </span>
                )}
              </div>

              {/* Tag contextuel si Niño 3.4 : distinction Observation ponctuelle vs Diagnostic officiel ONI */}
              {zone.id === 'nino34' && (
                <div className="pt-1.5 text-[10px] space-y-1 text-slate-500 dark:text-slate-400 font-sans border-t border-slate-200 dark:border-slate-800/80">
                  {dataSource === 'fallback' ? (
                    <div>
                      <span className="text-amber-700 dark:text-amber-400 font-semibold">Simulation (démo) :</span>
                      <p className="text-[9px] text-amber-700/80 dark:text-amber-400/80 leading-tight mt-0.5">
                        Diagnostic officiel désactivé : les valeurs affichées sont synthétiques et ne permettent pas de conclusion ENSO.
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-slate-500 dark:text-slate-400">Interprétation :</span>
                        {hoveredPoint.anom !== null ? (
                          hoveredPoint.anom >= 0.5 ? (
                            <span className="text-amber-600 dark:text-amber-400 font-medium">
                              Compatible phase chaude (≥ +0.5°C)
                            </span>
                          ) : hoveredPoint.anom <= -0.5 ? (
                            <span className="text-sky-600 dark:text-sky-400 font-medium">
                              Compatible phase froide (≤ -0.5°C)
                            </span>
                          ) : (
                            <span className="text-slate-600 dark:text-slate-300 font-medium">Plage neutre (±0.5°C)</span>
                          )
                        ) : (
                          <span className="text-slate-400 dark:text-slate-500 italic">
                            Non calculable (anomalie absente)
                          </span>
                        )}
                      </div>
                      <p className="text-[9px] text-slate-400 dark:text-slate-500 leading-tight">
                        {hoveredPoint.anom !== null
                          ? 'Mesure ponctuelle. Le diagnostic officiel (indice ONI) requiert une moyenne sur 3 mois glissants persistante 5 trimestres.'
                          : 'Aucun diagnostic calculé à partir d\'un point sans anomalie.'}
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
