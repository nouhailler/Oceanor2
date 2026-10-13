import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { GeographicZone } from '../types';
import {
  generateGlobalOceanMapData,
  getAnomalyColor,
  getMhwCategoryColor,
  getAbsoluteSSTColor,
  OceanGridCell,
  GlobalMapData
} from '../services/mapService';
import {
  Globe,
  Layers,
  Thermometer,
  Flame,
  Info,
  Maximize2,
  Minimize2,
  MapPin,
  TrendingUp,
  AlertCircle,
  HelpCircle,
  Sparkles,
  ChevronRight
} from 'lucide-react';

interface WorldOceanAnomalyMapProps {
  zones: Record<string, GeographicZone>;
  selectedZone: string;
  onSelectZone: (zoneId: string) => void;
  theme?: 'dark' | 'light';
  onOpenEncyclopedia?: (termId?: string) => void;
}

type ViewMode = 'anomalies' | 'mhw' | 'absolute';

export const WorldOceanAnomalyMap: React.FC<WorldOceanAnomalyMapProps> = ({
  zones,
  selectedZone,
  onSelectZone,
  theme = 'dark',
  onOpenEncyclopedia
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('anomalies');
  const [showZonesOverlay, setShowZonesOverlay] = useState(true);
  const [showGraticule, setShowGraticule] = useState(true);
  const [showBasinLabels, setShowBasinLabels] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);

  // Hover state
  const [hoveredCell, setHoveredCell] = useState<OceanGridCell | null>(null);
  const [hoveredZoneId, setHoveredZoneId] = useState<string | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Génération des données de la carte
  const mapData: GlobalMapData = useMemo(() => {
    return generateGlobalOceanMapData();
  }, []);

  // Définition des continents simplifiés en coordonnées lat/lon pour le dessin vectoriel
  const continents = useMemo(() => {
    return [
      // Eurasie
      [
        { lon: -9, lat: 36 }, { lon: -9, lat: 43 }, { lon: -1, lat: 44 }, { lon: 5, lat: 53 },
        { lon: 8, lat: 57 }, { lon: 12, lat: 56 }, { lon: 20, lat: 60 }, { lon: 28, lat: 70 },
        { lon: 60, lat: 70 }, { lon: 100, lat: 76 }, { lon: 170, lat: 66 }, { lon: 140, lat: 50 },
        { lon: 120, lat: 38 }, { lon: 122, lat: 30 }, { lon: 108, lat: 20 }, { lon: 104, lat: 10 },
        { lon: 98, lat: 10 }, { lon: 80, lat: 16 }, { lon: 70, lat: 24 }, { lon: 55, lat: 25 },
        { lon: 44, lat: 12 }, { lon: 35, lat: 28 }, { lon: 28, lat: 41 }, { lon: 14, lat: 45 },
        { lon: 3, lat: 43 }, { lon: -5, lat: 36 }
      ],
      // Afrique
      [
        { lon: -17, lat: 15 }, { lon: -6, lat: 35 }, { lon: 11, lat: 37 }, { lon: 32, lat: 31 },
        { lon: 43, lat: 12 }, { lon: 51, lat: 10 }, { lon: 40, lat: -10 }, { lon: 32, lat: -28 },
        { lon: 20, lat: -34 }, { lon: 18, lat: -34 }, { lon: 12, lat: -18 }, { lon: 8, lat: 4 },
        { lon: -15, lat: 10 }
      ],
      // Amérique du Nord
      [
        { lon: -168, lat: 66 }, { lon: -140, lat: 70 }, { lon: -95, lat: 70 }, { lon: -60, lat: 60 },
        { lon: -64, lat: 45 }, { lon: -75, lat: 35 }, { lon: -80, lat: 25 }, { lon: -97, lat: 26 },
        { lon: -96, lat: 16 }, { lon: -105, lat: 22 }, { lon: -117, lat: 32 }, { lon: -124, lat: 48 },
        { lon: -140, lat: 60 }, { lon: -165, lat: 60 }
      ],
      // Amérique du Sud
      [
        { lon: -75, lat: 10 }, { lon: -50, lat: -2 }, { lon: -35, lat: -6 }, { lon: -40, lat: -22 },
        { lon: -55, lat: -35 }, { lon: -65, lat: -54 }, { lon: -75, lat: -45 }, { lon: -72, lat: -20 },
        { lon: -80, lat: -5 }, { lon: -77, lat: 8 }
      ],
      // Australie
      [
        { lon: 114, lat: -22 }, { lon: 130, lat: -12 }, { lon: 142, lat: -11 }, { lon: 153, lat: -28 },
        { lon: 148, lat: -38 }, { lon: 138, lat: -35 }, { lon: 116, lat: -34 }, { lon: 113, lat: -26 }
      ],
      // Groenland
      [
        { lon: -50, lat: 60 }, { lon: -20, lat: 70 }, { lon: -20, lat: 80 }, { lon: -55, lat: 82 },
        { lon: -58, lat: 70 }
      ]
    ];
  }, []);

  // Conversion latitude/longitude (-75 à 75, -180 à 180) vers coordonnées Canvas
  const projectCoords = useCallback((lat: number, lon: number, width: number, height: number) => {
    // Équirectangulaire bornée entre 72°N et 72°S pour un bon cadrage des océans
    const maxLat = 72;
    const minLat = -72;
    const clampedLat = Math.max(minLat, Math.min(maxLat, lat));
    
    // Normalisation en [0, 1]
    const xNorm = (lon + 180) / 360;
    const yNorm = (maxLat - clampedLat) / (maxLat - minLat);

    return {
      x: xNorm * width,
      y: yNorm * height
    };
  }, []);

  // Rendu Canvas Haute Résolution 60 FPS
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Fond océanique de base
    ctx.fillStyle = theme === 'dark' ? '#070f1e' : '#e0f2fe';
    ctx.fillRect(0, 0, width, height);

    // 1. Dessin des cellules océaniques thermiques
    const cellWidth = (6 / 360) * width * 1.05;
    const cellHeight = (6 / 144) * height * 1.05;

    for (const cell of mapData.cells) {
      let color = '#475569';
      if (viewMode === 'anomalies') {
        color = getAnomalyColor(cell.anom);
      } else if (viewMode === 'mhw') {
        color = getMhwCategoryColor(cell.mhwCategory);
      } else {
        color = getAbsoluteSSTColor(cell.sst);
      }

      const { x, y } = projectCoords(cell.lat, cell.lon, width, height);

      ctx.fillStyle = color;
      ctx.beginPath();
      // Cellules légèrement arrondies pour un aspect fluide continu
      ctx.fillRect(x - cellWidth / 2, y - cellHeight / 2, cellWidth + 0.8, cellHeight + 0.8);
    }

    // 2. Graticule (Parallèles et Méridiens)
    if (showGraticule) {
      ctx.strokeStyle = theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)';
      ctx.lineWidth = 1;

      // Parallèles : Équateur (0°), Tropiques (±23.5°), Parallèles 50°
      const parallels = [0, 23.5, -23.5, 50, -50];
      for (const p of parallels) {
        const { y } = projectCoords(p, 0, width, height);
        ctx.beginPath();
        if (p === 0) {
          ctx.strokeStyle = theme === 'dark' ? 'rgba(56, 189, 248, 0.35)' : 'rgba(2, 132, 199, 0.4)';
          ctx.setLineDash([4, 4]);
        } else {
          ctx.strokeStyle = theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)';
          ctx.setLineDash([2, 4]);
        }
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Méridiens principaux : -120°, -60°, 0° (Greenwich), 60°, 120°
      const meridians = [-120, -60, 0, 60, 120];
      for (const m of meridians) {
        const { x } = projectCoords(0, m, width, height);
        ctx.beginPath();
        if (m === 0) {
          ctx.strokeStyle = theme === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)';
        } else {
          ctx.strokeStyle = theme === 'dark' ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.06)';
        }
        ctx.setLineDash([2, 4]);
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      ctx.setLineDash([]); // Reset
    }

    // 3. Dessin des continents (masquage réaliste des terres)
    ctx.fillStyle = theme === 'dark' ? '#0f172a' : '#cbd5e1';
    ctx.strokeStyle = theme === 'dark' ? '#334155' : '#94a3b8';
    ctx.lineWidth = 1.2;

    for (const continent of continents) {
      if (continent.length < 3) continue;
      ctx.beginPath();
      const first = projectCoords(continent[0].lat, continent[0].lon, width, height);
      ctx.moveTo(first.x, first.y);

      for (let i = 1; i < continent.length; i++) {
        const pt = projectCoords(continent[i].lat, continent[i].lon, width, height);
        ctx.lineTo(pt.x, pt.y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // 4. Cadres et délimitations des 8 zones surveillées
    if (showZonesOverlay) {
      for (const [zoneKey, zone] of Object.entries(zones)) {
        if (zoneKey === 'global') continue; // Global couvre tout l'écran

        // Convertir lon [0, 360] en [-180, 180]
        const normLonMin = zone.lon[0] > 180 ? zone.lon[0] - 360 : zone.lon[0];
        const normLonMax = zone.lon[1] > 180 ? zone.lon[1] - 360 : zone.lon[1];

        const isCurrentSelected = selectedZone === zoneKey;
        const isHovered = hoveredZoneId === zoneKey;

        // Calcul des coordonnées du rectangle
        const pt1 = projectCoords(zone.lat[1], normLonMin, width, height); // Haut Gauche
        const pt2 = projectCoords(zone.lat[0], normLonMax, width, height); // Bas Droite

        const boxX = Math.min(pt1.x, pt2.x);
        const boxY = Math.min(pt1.y, pt2.y);
        const boxW = Math.abs(pt2.x - pt1.x);
        const boxH = Math.abs(pt2.y - pt1.y);

        ctx.save();
        if (isCurrentSelected) {
          ctx.strokeStyle = '#06b6d4'; // Cyan vibrant
          ctx.lineWidth = 2.5;
          ctx.fillStyle = 'rgba(6, 182, 212, 0.18)';
          ctx.setLineDash([]);
        } else if (isHovered) {
          ctx.strokeStyle = '#f59e0b'; // Ambre
          ctx.lineWidth = 2;
          ctx.fillStyle = 'rgba(245, 158, 11, 0.15)';
          ctx.setLineDash([]);
        } else {
          ctx.strokeStyle = theme === 'dark' ? 'rgba(56, 189, 248, 0.5)' : 'rgba(2, 132, 199, 0.6)';
          ctx.lineWidth = 1.2;
          ctx.fillStyle = 'rgba(56, 189, 248, 0.04)';
          ctx.setLineDash([4, 3]);
        }

        ctx.fillRect(boxX, boxY, boxW, boxH);
        ctx.strokeRect(boxX, boxY, boxW, boxH);

        // Étiquette textuelle de la zone
        const labelText = zone.shortName;
        ctx.font = 'bold 10px monospace';
        const textMetrics = ctx.measureText(labelText);
        const labelW = textMetrics.width + 10;
        const labelH = 16;
        const labelX = boxX + 4;
        const labelY = Math.max(14, boxY - 4);

        ctx.fillStyle = isCurrentSelected
          ? '#0891b2'
          : isHovered
          ? '#d97706'
          : theme === 'dark'
          ? 'rgba(15, 23, 42, 0.85)'
          : 'rgba(255, 255, 255, 0.9)';
        ctx.fillRect(labelX, labelY - 12, labelW, labelH);

        ctx.fillStyle = isCurrentSelected || isHovered ? '#ffffff' : theme === 'dark' ? '#38bdf8' : '#0369a1';
        ctx.fillText(labelText, labelX + 5, labelY);
        ctx.restore();
      }
    }

    // 5. Noms des grands bassins océaniques
    if (showBasinLabels) {
      const basins = [
        { name: 'PACIFIQUE NORD', lat: 35, lon: -160 },
        { name: 'PACIFIQUE SUD', lat: -28, lon: -120 },
        { name: 'ATLANTIQUE NORD', lat: 30, lon: -40 },
        { name: 'ATLANTIQUE SUD', lat: -25, lon: -20 },
        { name: 'OCÉAN INDIEN', lat: -15, lon: 75 },
        { name: 'OCÉAN AUSTRAL', lat: -58, lon: 0 }
      ];

      ctx.save();
      ctx.font = '600 11px system-ui, sans-serif';
      ctx.letterSpacing = '1px';
      ctx.textAlign = 'center';
      ctx.fillStyle = theme === 'dark' ? 'rgba(203, 213, 225, 0.45)' : 'rgba(71, 85, 105, 0.55)';

      for (const b of basins) {
        const { x, y } = projectCoords(b.lat, b.lon, width, height);
        ctx.fillText(b.name, x, y);
      }
      ctx.restore();
    }
  }, [
    mapData,
    viewMode,
    showZonesOverlay,
    showGraticule,
    showBasinLabels,
    selectedZone,
    hoveredZoneId,
    theme,
    continents,
    projectCoords,
    zones
  ]);

  // Gestion des interactions de survol et de clic
  const handleInteraction = (clientX: number, clientY: number, isClick: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    if (x < 0 || x > rect.width || y < 0 || y > rect.height) {
      setHoveredCell(null);
      setTooltipPos(null);
      return;
    }

    // Calcul de la latitude/longitude correspondante
    const maxLat = 72;
    const minLat = -72;
    const lon = (x / rect.width) * 360 - 180;
    const lat = maxLat - (y / rect.height) * (maxLat - minLat);

    // Vérifier si le clic ou le survol est à l'intérieur d'une zone surveillée
    let matchedZoneId: string | null = null;
    for (const [zId, z] of Object.entries(zones)) {
      if (zId === 'global') continue;
      const minLon = z.lon[0] > 180 ? z.lon[0] - 360 : z.lon[0];
      const maxLon = z.lon[1] > 180 ? z.lon[1] - 360 : z.lon[1];

      if (lat >= z.lat[0] && lat <= z.lat[1] && lon >= minLon && lon <= maxLon) {
        matchedZoneId = zId;
        break;
      }
    }

    setHoveredZoneId(matchedZoneId);

    if (isClick && matchedZoneId) {
      onSelectZone(matchedZoneId);
      return;
    }

    // Trouver la cellule océanique la plus proche (à moins de 4° de distance)
    let closest: OceanGridCell | null = null;
    let minDistance = 999;

    for (const cell of mapData.cells) {
      const dLat = cell.lat - lat;
      const dLon = cell.lon - lon;
      const dist = Math.sqrt(dLat * dLat + dLon * dLon);
      if (dist < minDistance && dist < 4.5) {
        minDistance = dist;
        closest = cell;
      }
    }

    if (closest) {
      setHoveredCell(closest);
      setTooltipPos({ x: clientX, y: clientY });
    } else {
      setHoveredCell(null);
      setTooltipPos(null);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    handleInteraction(e.clientX, e.clientY, false);
  };

  const handleMouseLeave = () => {
    setHoveredCell(null);
    setHoveredZoneId(null);
    setTooltipPos(null);
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    handleInteraction(e.clientX, e.clientY, true);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length > 0) {
      handleInteraction(e.touches[0].clientX, e.touches[0].clientY, false);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`bg-white dark:bg-[#0b1324] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden transition-all duration-300 ${
        isExpanded ? 'fixed inset-4 z-50 overflow-y-auto' : 'relative'
      }`}
    >
      {/* 1. Barre supérieure : Titre et modes d'affichage */}
      <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800/80 bg-slate-50/50 dark:bg-[#070e1c]/70 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 animate-pulse" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
              SYNTHÈSE SPATIALE PLANÉTAIRE · NOAA OISST v2.1
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Globe className="w-5 h-5 text-cyan-500" />
            <span>Carte Mondiale des Anomalies Océaniques</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Écart moyen à la normale trentenaire 1991–2020. Cliquez sur une zone encadrée pour synchroniser l'explorateur régional.
          </p>
        </div>

        {/* Sélecteur de mode d'affichage */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="bg-slate-200/80 dark:bg-slate-800/90 p-1 rounded-xl flex items-center text-xs font-semibold">
            <button
              onClick={() => setViewMode('anomalies')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'anomalies'
                  ? 'bg-cyan-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-cyan-500'
              }`}
            >
              <Thermometer className="w-3.5 h-3.5" />
              <span>Anomalies (°C)</span>
            </button>
            <button
              onClick={() => setViewMode('mhw')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'mhw'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-rose-500'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Canicules (MHW)</span>
            </button>
            <button
              onClick={() => setViewMode('absolute')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'absolute'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-indigo-400'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Température SST</span>
            </button>
          </div>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            title={isExpanded ? 'Réduire' : 'Agrandir en plein écran'}
            aria-label={isExpanded ? 'Réduire' : 'Agrandir en plein écran'}
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* 2. Options de calques et filtres rapides */}
      <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800/60 bg-white dark:bg-[#0b1324] flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300 select-none">
            <input
              type="checkbox"
              checked={showZonesOverlay}
              onChange={(e) => setShowZonesOverlay(e.target.checked)}
              className="rounded text-cyan-600 focus:ring-cyan-500 dark:bg-slate-800"
            />
            <span className="font-medium">Cadres des 8 zones d'étude</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300 select-none">
            <input
              type="checkbox"
              checked={showGraticule}
              onChange={(e) => setShowGraticule(e.target.checked)}
              className="rounded text-cyan-600 focus:ring-cyan-500 dark:bg-slate-800"
            />
            <span className="font-medium">Graticule (Équateur, tropiques, méridiens)</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300 select-none">
            <input
              type="checkbox"
              checked={showBasinLabels}
              onChange={(e) => setShowBasinLabels(e.target.checked)}
              className="rounded text-cyan-600 focus:ring-cyan-500 dark:bg-slate-800"
            />
            <span className="font-medium">Noms des bassins</span>
          </label>
        </div>

        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
          Échantillonnage : {mapData.summary.totalSampledOceanPoints} cellules interpolées
        </div>
      </div>

      {/* 3. Surface de la Carte interactive Canvas */}
      <div className="relative aspect-[16/8.2] w-full bg-[#070f1e] overflow-hidden select-none cursor-crosshair">
        <canvas
          ref={canvasRef}
          width={1200}
          height={615}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onClick={handleClick}
          onTouchMove={handleTouchMove}
          onTouchStart={handleTouchMove}
          className="w-full h-full block"
          style={{ touchAction: 'none' }}
        />

        {/* Repère de la zone actuellement active dans le tableau de bord */}
        <div className="absolute top-3 left-3 px-3 py-1.5 rounded-xl bg-slate-900/80 backdrop-blur-md border border-cyan-500/40 text-xs text-white shadow-lg pointer-events-none flex items-center gap-2">
          <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span>Région active :</span>
          <span className="font-bold text-cyan-300">{zones[selectedZone]?.name || selectedZone}</span>
        </div>

        {/* Bulle d'information flottante (HUD Tooltip) */}
        {hoveredCell && tooltipPos && (
          <div
            className="fixed z-50 pointer-events-none bg-slate-900/95 text-white p-3 rounded-xl border border-cyan-500/30 shadow-2xl backdrop-blur-md text-xs space-y-1.5 max-w-[260px] animate-fade-in"
            style={{
              left: Math.min(window.innerWidth - 280, Math.max(16, tooltipPos.x + 14)),
              top: Math.min(window.innerHeight - 180, Math.max(16, tooltipPos.y - 120))
            }}
          >
            <div className="flex items-center justify-between border-b border-slate-700 pb-1">
              <span className="font-bold text-cyan-300">{hoveredCell.basin}</span>
              <span className="font-mono text-[10px] text-slate-400">
                {Math.abs(hoveredCell.lat)}°{hoveredCell.lat >= 0 ? 'N' : 'S'}, {Math.abs(hoveredCell.lon)}°
                {hoveredCell.lon >= 0 ? 'E' : 'W'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-0.5">
              <div>
                <span className="text-[10px] text-slate-400 block">Écart à la normale</span>
                <span
                  className={`font-mono font-bold text-sm ${
                    hoveredCell.anom > 0
                      ? 'text-rose-400'
                      : hoveredCell.anom < 0
                      ? 'text-cyan-400'
                      : 'text-slate-300'
                  }`}
                >
                  {hoveredCell.anom > 0 ? '+' : ''}
                  {hoveredCell.anom.toFixed(2)} °C
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">Température estimée</span>
                <span className="font-mono font-bold text-sm text-white">
                  {hoveredCell.sst.toFixed(1)} °C
                </span>
              </div>
            </div>

            <div className="pt-1 border-t border-slate-800 text-[10px] flex items-center justify-between">
              <span className="text-slate-400">Statut :</span>
              <span
                className={`font-semibold ${
                  hoveredCell.mhwCategory === 'cat4' || hoveredCell.mhwCategory === 'cat3'
                    ? 'text-magenta-400 text-rose-300'
                    : hoveredCell.mhwCategory === 'cat2' || hoveredCell.mhwCategory === 'cat1'
                    ? 'text-amber-300'
                    : hoveredCell.mhwCategory === 'cold'
                    ? 'text-sky-300'
                    : 'text-emerald-300'
                }`}
              >
                {hoveredCell.mhwLabel}
              </span>
            </div>

            {hoveredCell.associatedZoneId && (
              <div className="pt-1 text-[10px] text-cyan-300 font-semibold flex items-center gap-1">
                <span>✦ Cliquez pour explorer {zones[hoveredCell.associatedZoneId]?.shortName}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 4. Légende thermique océanographique */}
      <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070e1c] flex flex-col md:flex-row items-center justify-between gap-4">
        {viewMode === 'anomalies' && (
          <div className="w-full md:max-w-xl">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              <span>-3 °C (Anomalie très froide)</span>
              <span className="text-slate-400">Normale 1991–2020 (0 °C)</span>
              <span className="text-rose-500 font-bold">+3.5 °C (Canicule marine extrême)</span>
            </div>
            {/* Barre de gradient couleur */}
            <div
              className="h-3 w-full rounded-full shadow-inner relative"
              style={{
                background:
                  'linear-gradient(to right, #1e3a8a 0%, #0284c7 20%, #38bdf8 35%, #94a3b8 48%, #cbd5e1 52%, #fbbf24 65%, #f97316 78%, #ef4444 88%, #c026d3 100%)'
              }}
            >
              {/* Repère de l'anomalie moyenne globale */}
              <div
                className="absolute top-0 bottom-0 w-1 bg-white border-x border-slate-900 rounded-full"
                style={{
                  left: `${((mapData.summary.globalMeanAnom + 3.0) / 6.5) * 100}%`
                }}
                title={`Moyenne globale des océans : +${mapData.summary.globalMeanAnom} °C`}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono mt-1">
              <span>-3.0°</span>
              <span>-1.5°</span>
              <span className="font-bold text-slate-600 dark:text-slate-300">0.0°</span>
              <span className="text-cyan-500 font-bold">
                Moyenne globale: +{mapData.summary.globalMeanAnom}°C
              </span>
              <span>+1.5°</span>
              <span>+3.0°+</span>
            </div>
          </div>
        )}

        {viewMode === 'mhw' && (
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#0284c7]" />
              <span className="text-slate-600 dark:text-slate-300">Anomalie froide</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#475569]" />
              <span className="text-slate-600 dark:text-slate-300">Normale (Neutre)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#f59e0b]" />
              <span className="text-slate-600 dark:text-slate-300">MHW I (Modérée)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#ea580c]" />
              <span className="text-slate-600 dark:text-slate-300">MHW II (Forte)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#dc2626]" />
              <span className="text-slate-600 dark:text-slate-300">MHW III (Sévère)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#c026d3]" />
              <span className="text-slate-600 dark:text-slate-300">MHW IV (Extrême)</span>
            </div>
          </div>
        )}

        {viewMode === 'absolute' && (
          <div className="w-full md:max-w-md">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
              <span>0 °C (Eaux polaires)</span>
              <span>15 °C (Eaux tempérées)</span>
              <span>30 °C (Eaux tropicales chaudes)</span>
            </div>
            <div
              className="h-3 w-full rounded-full"
              style={{
                background:
                  'linear-gradient(to right, #312e81 0%, #1e40af 15%, #0284c7 35%, #0d9488 50%, #84cc16 70%, #eab308 85%, #ef4444 100%)'
              }}
            />
          </div>
        )}

        {/* Boutons d'accès direct aux zones */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          {Object.entries(zones).map(([zKey, z]) => {
            const isCur = selectedZone === zKey;
            return (
              <button
                key={zKey}
                onClick={() => onSelectZone(zKey)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isCur
                    ? 'bg-cyan-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-cyan-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {z.shortName}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Cartouche de statistiques planétaires en temps réel */}
      <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1324] grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
        <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800">
          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono uppercase block">
            Anomalie Moyenne Océanique
          </span>
          <span className="text-lg font-bold font-mono text-cyan-600 dark:text-cyan-400">
            +{mapData.summary.globalMeanAnom.toFixed(2)} °C
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">
            Pondération spatiale cos(lat)
          </span>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800">
          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono uppercase block">
            Océans en Anomalie Chaude
          </span>
          <span className="text-lg font-bold font-mono text-rose-600 dark:text-rose-400">
            {mapData.summary.positivePercentage.toFixed(1)} %
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">
            Surface au-dessus des normales
          </span>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800">
          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono uppercase block">
            En Canicule Marine (MHW)
          </span>
          <span className="text-lg font-bold font-mono text-amber-600 dark:text-amber-400">
            {mapData.summary.mhwPercentage.toFixed(1)} %
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">
            Écart ≥ +0.7°C (Hobday et al.)
          </span>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800">
          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono uppercase block">
            Dernière Observation NOAA
          </span>
          <span className="text-sm font-bold text-slate-900 dark:text-white truncate block">
            {mapData.summary.observationDate}
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">
            Normales OMM 1991–2020
          </span>
        </div>
      </div>
    </div>
  );
};
