import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  getOceanHeatContentData,
  OHCDataResult,
  OHCYearPoint,
  OceanLayerProfilePoint
} from '../services/oceanHeatContentService';
import {
  Flame,
  Waves,
  Layers,
  Thermometer,
  Scale,
  Compass,
  ArrowRight,
  Info,
  CheckCircle2,
  HelpCircle,
  ExternalLink,
  ShieldAlert,
  Sparkles,
  Maximize2
} from 'lucide-react';

interface OceanHeatContentPanelProps {
  theme?: 'dark' | 'light';
  onOpenEncyclopedia?: (termId?: string) => void;
}

type TabMode = 'evolution' | 'depth' | 'comparison' | 'regions';

export const OceanHeatContentPanel: React.FC<OceanHeatContentPanelProps> = ({
  theme = 'dark',
  onOpenEncyclopedia
}) => {
  const [activeTab, setActiveTab] = useState<TabMode>('evolution');
  const [hoveredYear, setHoveredYear] = useState<OHCYearPoint | null>(null);
  const [hoveredDepth, setHoveredDepth] = useState<OceanLayerProfilePoint | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const depthCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const ohcData: OHCDataResult = useMemo(() => {
    return getOceanHeatContentData();
  }, []);

  const { summary, timeSeries, verticalProfile, regionalStorageShare, keyDifferences } = ohcData;

  // 1. Rendu du graphique d'évolution temporelle OHC (0-700m et 0-2000m)
  useEffect(() => {
    if (activeTab !== 'evolution') return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const padding = { top: 30, right: 30, bottom: 45, left: 60 };
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;

    // Fond
    ctx.fillStyle = theme === 'dark' ? '#090f1d' : '#f8fafc';
    ctx.fillRect(0, 0, width, height);

    const minYear = timeSeries[0].year;
    const maxYear = timeSeries[timeSeries.length - 1].year;
    const minZJ = -100;
    const maxZJ = 500;

    const getX = (year: number) => {
      return padding.left + ((year - minYear) / (maxYear - minYear)) * chartW;
    };

    const getY = (zj: number) => {
      return padding.top + (1 - (zj - minZJ) / (maxZJ - minZJ)) * chartH;
    };

    // Grille horizontale
    ctx.strokeStyle = theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.07)';
    ctx.lineWidth = 1;
    ctx.fillStyle = theme === 'dark' ? '#94a3b8' : '#64748b';
    ctx.font = '10px monospace';
    ctx.textAlign = 'right';

    const yTicks = [-100, 0, 100, 200, 300, 400, 500];
    for (const val of yTicks) {
      const y = getY(val);
      ctx.beginPath();
      if (val === 0) {
        ctx.strokeStyle = theme === 'dark' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)';
        ctx.setLineDash([4, 4]);
      } else {
        ctx.strokeStyle = theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.07)';
        ctx.setLineDash([]);
      }
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();

      ctx.fillText(`${val > 0 ? '+' : ''}${val} ZJ`, padding.left - 8, y + 3);
    }
    ctx.setLineDash([]);

    // Déploiement du réseau Argo en 2000 (Repère historique)
    const argoX = getX(2000);
    ctx.save();
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.4)';
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(argoX, padding.top);
    ctx.lineTo(argoX, height - padding.bottom);
    ctx.stroke();

    ctx.fillStyle = '#06b6d4';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Déploiement Argo (~4000 bouées)', argoX, padding.top - 10);
    ctx.restore();

    // Courbe 0-2000m (Océan profond - Rouge/Ambre chaud)
    ctx.save();
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < timeSeries.length; i++) {
      const pt = timeSeries[i];
      const x = getX(pt.year);
      const y = getY(pt.ohc0_2000m);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Remplissage sous la courbe 0-2000m
    const grad2000 = ctx.createLinearGradient(0, padding.top, 0, height - padding.bottom);
    grad2000.addColorStop(0, 'rgba(244, 63, 94, 0.25)');
    grad2000.addColorStop(1, 'rgba(244, 63, 94, 0.0)');
    ctx.fillStyle = grad2000;
    ctx.lineTo(getX(maxYear), getY(0));
    ctx.lineTo(getX(minYear), getY(0));
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Courbe 0-700m (Océan supérieur - Orange vif)
    ctx.save();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i < timeSeries.length; i++) {
      const pt = timeSeries[i];
      const x = getX(pt.year);
      const y = getY(pt.ohc0_700m);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    // Graduations X (Années)
    ctx.fillStyle = theme === 'dark' ? '#94a3b8' : '#64748b';
    ctx.textAlign = 'center';
    ctx.font = '10px monospace';
    const years = [1960, 1970, 1980, 1990, 2000, 2010, 2020, 2024];
    for (const yr of years) {
      const x = getX(yr);
      ctx.beginPath();
      ctx.strokeStyle = theme === 'dark' ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.12)';
      ctx.moveTo(x, height - padding.bottom);
      ctx.lineTo(x, height - padding.bottom + 5);
      ctx.stroke();

      ctx.fillText(String(yr), x, height - padding.bottom + 18);
    }

    // Point survolé
    if (hoveredYear) {
      const hX = getX(hoveredYear.year);
      const hY2000 = getY(hoveredYear.ohc0_2000m);
      const hY700 = getY(hoveredYear.ohc0_700m);

      ctx.save();
      ctx.strokeStyle = theme === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.3)';
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.moveTo(hX, padding.top);
      ctx.lineTo(hX, height - padding.bottom);
      ctx.stroke();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(hX, hY2000, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#f43f5e';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(hX, hY700, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#f59e0b';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }, [activeTab, timeSeries, theme, hoveredYear]);

  // 2. Rendu du profil vertical (0 à 2000 m de profondeur)
  useEffect(() => {
    if (activeTab !== 'depth') return;
    const canvas = depthCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const padding = { top: 35, right: 35, bottom: 45, left: 65 };
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;

    ctx.fillStyle = theme === 'dark' ? '#070f1e' : '#f8fafc';
    ctx.fillRect(0, 0, width, height);

    const minDepth = 0;
    const maxDepth = 2000;
    const minT = 0;
    const maxT = 22;

    const getX = (t: number) => padding.left + ((t - minT) / (maxT - minT)) * chartW;
    const getY = (d: number) => padding.top + (d / maxDepth) * chartH;

    // Découpage des couches en arrière-plan
    const yMix = getY(100);
    const yUpper = getY(700);

    // Couche de surface (0-100m)
    ctx.fillStyle = theme === 'dark' ? 'rgba(6, 182, 212, 0.08)' : 'rgba(6, 182, 212, 0.12)';
    ctx.fillRect(padding.left, padding.top, chartW, yMix - padding.top);

    // Thermocline (100-700m)
    ctx.fillStyle = theme === 'dark' ? 'rgba(59, 130, 246, 0.05)' : 'rgba(59, 130, 246, 0.08)';
    ctx.fillRect(padding.left, yMix, chartW, yUpper - yMix);

    // Grille de profondeur
    ctx.strokeStyle = theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)';
    ctx.fillStyle = theme === 'dark' ? '#94a3b8' : '#64748b';
    ctx.font = '10px monospace';
    ctx.textAlign = 'right';

    const depths = [0, 100, 200, 400, 700, 1000, 1500, 2000];
    for (const d of depths) {
      const y = getY(d);
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();

      ctx.fillText(`${d} m`, padding.left - 8, y + 3);
    }

    // Graduations température (Axe supérieur)
    ctx.textAlign = 'center';
    const temps = [0, 5, 10, 15, 20];
    for (const t of temps) {
      const x = getX(t);
      ctx.beginPath();
      ctx.moveTo(x, padding.top);
      ctx.lineTo(x, height - padding.bottom);
      ctx.stroke();

      ctx.fillText(`${t} °C`, x, padding.top - 12);
    }

    // Profil historique (Bleu clair)
    ctx.save();
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < verticalProfile.length; i++) {
      const pt = verticalProfile[i];
      const x = getX(pt.tempHistorical);
      const y = getY(pt.depth);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    // Profil actuel réchauffé (Rouge rose)
    ctx.save();
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    for (let i = 0; i < verticalProfile.length; i++) {
      const pt = verticalProfile[i];
      const x = getX(pt.tempCurrent);
      const y = getY(pt.depth);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    // Annotations des couches
    ctx.save();
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#06b6d4';
    ctx.fillText('Couche de surface (Lieu de la SST)', width - padding.right - 8, padding.top + 18);
    ctx.fillStyle = '#3b82f6';
    ctx.fillText('Thermocline (0 – 700 m)', width - padding.right - 8, yMix + 24);
    ctx.fillStyle = '#8b5cf6';
    ctx.fillText('Eaux profondes (700 – 2000 m)', width - padding.right - 8, yUpper + 28);
    ctx.restore();
  }, [activeTab, verticalProfile, theme]);

  return (
    <div className="bg-white dark:bg-[#0b1324] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xs mb-10 overflow-hidden">
      {/* 1. En-tête : Distinction conceptuelle fondamentale */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              PHYSICO-CHIMIE DU CLIMAT · FLOTTEURS ARGO & NOAA NCEI
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Flame className="w-6 h-6 text-amber-500" />
            <span>Température de Surface (SST) vs Chaleur Stockée (OHC)</span>
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl leading-relaxed">
            La température de surface ne mesure que la "peau" de l'océan. Le <strong>Contenu Thermique Océanique (Ocean Heat Content)</strong> quantifie l'énergie accumulée dans les profondeurs : c'est le véritable intégrateur du réchauffement global de la Terre.
          </p>
        </div>

        {/* Bouton vers l'encyclopédie Argo */}
        <button
          onClick={() => onOpenEncyclopedia && onOpenEncyclopedia('argo')}
          className="self-start lg:self-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30 transition-all cursor-pointer shrink-0"
        >
          <Waves className="w-4 h-4 text-amber-500" />
          <span>Fiche Réseau Argo</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 2. Cartouche des 4 indicateurs fondamentaux du contenu thermique */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 py-6 border-b border-slate-200 dark:border-slate-800">
        <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 relative">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs mb-1">
            <span className="font-mono uppercase text-[10px]">Excédent OHC (0–2000m)</span>
            <Flame className="w-4 h-4 text-rose-500" />
          </div>
          <div className="flex items-baseline gap-1.5 mb-1">
            <span className="text-2xl sm:text-3xl font-extrabold font-mono text-slate-900 dark:text-white">
              +{summary.totalAbsorbedHeatZJ}
            </span>
            <span className="text-sm font-bold text-rose-600 dark:text-rose-400">ZJ</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
            1 Zettajoule = 10²¹ Joules. Excédent cumulé par rapport à la moyenne 1971–2000.
          </p>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 relative">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs mb-1">
            <span className="font-mono uppercase text-[10px]">Tampon Thermique Mondial</span>
            <ShieldAlert className="w-4 h-4 text-amber-500" />
          </div>
          <div className="flex items-baseline gap-1.5 mb-1">
            <span className="text-2xl sm:text-3xl font-extrabold font-mono text-amber-600 dark:text-amber-400">
              {summary.percentPlanetHeatAbsorbed} %
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
            De tout l'excédent d'énergie piégé par l'effet de serre est absorbé par l'océan (l'air n'en prend que ~1.5 %).
          </p>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 relative">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs mb-1">
            <span className="font-mono uppercase text-[10px]">Réseau d'Observation Argo</span>
            <Waves className="w-4 h-4 text-cyan-500" />
          </div>
          <div className="flex items-baseline gap-1.5 mb-1">
            <span className="text-2xl sm:text-3xl font-extrabold font-mono text-cyan-600 dark:text-cyan-400">
              ~{summary.activeArgoFloatsCount}
            </span>
            <span className="text-xs font-semibold text-slate-400">flotteurs</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
            Balises sous-marines autonomes mesurant la température et la salinité jusqu'à 2 000 m tous les 10 jours.
          </p>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 relative">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs mb-1">
            <span className="font-mono uppercase text-[10px]">Dilatation Thermique (Stérique)</span>
            <Layers className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="flex items-baseline gap-1.5 mb-1">
            <span className="text-2xl sm:text-3xl font-extrabold font-mono text-indigo-600 dark:text-indigo-400">
              +{summary.stericSeaLevelRiseMmPerYear}
            </span>
            <span className="text-xs font-semibold text-slate-400">mm / an</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
            L'eau tiède se dilate : la chaleur stockée cause ~40 % de la hausse mondiale du niveau de la mer.
          </p>
        </div>
      </div>

      {/* 3. Onglets de visualisation */}
      <div className="pt-6">
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <button
            onClick={() => setActiveTab('evolution')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'evolution'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Série Historique OHC (1960–Aujourd'hui)</span>
          </button>

          <button
            onClick={() => setActiveTab('depth')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'depth'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Profil Vertical de Température (0 – 2000 m)</span>
          </button>

          <button
            onClick={() => setActiveTab('comparison')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'comparison'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>Tableau Comparatif SST vs OHC</span>
          </button>

          <button
            onClick={() => setActiveTab('regions')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'regions'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Puits Thermiques Régionaux</span>
          </button>
        </div>

        {/* ========================================================
            Onglet 1 : Graphique d'Évolution OHC (Zettajoules)
           ======================================================== */}
        {activeTab === 'evolution' && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-1 rounded-full bg-[#f43f5e]" />
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    Océan Profond (0 – 2 000 m) : +{summary.totalAbsorbedHeatZJ} ZJ
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-1 rounded-full bg-[#f59e0b]" />
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    Océan Supérieur (0 – 700 m) : +{summary.heatInTop700mZJ} ZJ
                  </span>
                </div>
              </div>
              <div className="text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                Source : NOAA NCEI OHC & Programme International Argo
              </div>
            </div>

            <div className="relative aspect-[16/7.5] w-full bg-[#090f1d] rounded-2xl overflow-hidden cursor-crosshair">
              <canvas
                ref={canvasRef}
                width={1000}
                height={470}
                onMouseMove={(e) => {
                  const canvas = canvasRef.current;
                  if (!canvas) return;
                  const rect = canvas.getBoundingClientRect();
                  const x = e.clientX - rect.left;
                  const paddingLeft = 60;
                  const paddingRight = 30;
                  const chartW = rect.width - paddingLeft - paddingRight;
                  const normX = Math.max(0, Math.min(1, (x - paddingLeft) / chartW));
                  const yr = Math.round(1960 + normX * (2024 - 1960));
                  const found = timeSeries.reduce((prev, curr) =>
                    Math.abs(curr.year - yr) < Math.abs(prev.year - yr) ? curr : prev
                  );
                  setHoveredYear(found);
                }}
                onMouseLeave={() => setHoveredYear(null)}
                className="w-full h-full block"
              />

              {hoveredYear && (
                <div className="absolute top-4 right-4 bg-slate-900/95 text-white p-3 rounded-xl border border-amber-500/40 shadow-xl backdrop-blur-md text-xs space-y-1.5 pointer-events-none min-w-[200px]">
                  <div className="font-bold text-amber-300 border-b border-slate-700 pb-1 flex items-center justify-between">
                    <span>Année {hoveredYear.year}</span>
                    <span className="text-[10px] text-slate-400 font-mono">±{hoveredYear.uncertainty} ZJ</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-rose-400 font-medium">0 – 2 000 m :</span>
                    <span className="font-mono font-bold">
                      {hoveredYear.ohc0_2000m > 0 ? '+' : ''}{hoveredYear.ohc0_2000m} ZJ
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-amber-400 font-medium">0 – 700 m :</span>
                    <span className="font-mono font-bold">
                      {hoveredYear.ohc0_700m > 0 ? '+' : ''}{hoveredYear.ohc0_700m} ZJ
                    </span>
                  </div>
                  <div className="pt-1 border-t border-slate-800 text-[10px] text-slate-400">
                    Chaleur profonde (700-2000m) : +{hoveredYear.ohc0_2000m - hoveredYear.ohc0_700m} ZJ
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 rounded-xl bg-amber-500/10 dark:bg-amber-950/20 border border-amber-500/20 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              <strong>Constat scientifique majeur :</strong> Contrairement à la SST qui subit de fortes oscillations d'une année sur l'autre (ex: chutes temporaires lors d'une phase La Niña ou d'un hiver rigoureux), la chaleur stockée dans les profondeurs océaniques (OHC) augmente de façon quasi-linéaire et ininterrompue. L'océan accumule actuellement l'équivalent de <strong>5 à 6 bombes atomiques d'Hiroshima par seconde</strong> sous forme d'énergie thermique.
            </div>
          </div>
        )}

        {/* ========================================================
            Onglet 2 : Profil Vertical de la Colonne d'Eau
           ======================================================== */}
        {activeTab === 'depth' && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-1 rounded-full bg-[#f43f5e]" />
                  <span className="font-bold text-slate-800 dark:text-slate-200">Profil Actuel Réchauffé (2024)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-1 rounded-full bg-[#0284c7]" />
                  <span className="font-bold text-slate-800 dark:text-slate-200">Moyenne Historique Pré-Industrielle</span>
                </div>
              </div>
              <span className="text-slate-400 font-mono text-[11px]">Profondeur bathymétrique (mètres)</span>
            </div>

            <div className="relative aspect-[16/8] w-full bg-[#070f1e] rounded-2xl overflow-hidden">
              <canvas
                ref={depthCanvasRef}
                width={1000}
                height={500}
                className="w-full h-full block"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
                <span className="font-bold text-cyan-700 dark:text-cyan-300 block mb-1">
                  1. Couche de mélange (0 – 100 m)
                </span>
                <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                  Lieu de la SST. En contact direct avec l'air, elle absorbe l'insolation solaire diurne mais dissipe aussi la chaleur par évaporation. Très sensible au vent.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
                <span className="font-bold text-blue-700 dark:text-blue-300 block mb-1">
                  2. La Thermocline (100 – 700 m)
                </span>
                <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                  Zone de transition thermique brutale. Elle isole les eaux profondes et stocke plus de 60 % de l'excédent thermique mondial.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20">
                <span className="font-bold text-purple-700 dark:text-purple-300 block mb-1">
                  3. L'Océan Profond (700 – 2000 m+)
                </span>
                <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                  Eaux froides stables (1 à 4 °C). La chaleur s'y accumule lentement via les courants descendants (AMOC, Antarctique), créant une <strong>inertie millénaire</strong>.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            Onglet 3 : Tableau Comparatif Détaillé SST vs OHC
           ======================================================== */}
        {activeTab === 'comparison' && (
          <div className="space-y-4 animate-fade-in overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
                  <th className="py-3 px-4 font-bold text-slate-900 dark:text-white">Critère Scientifique</th>
                  <th className="py-3 px-4 font-bold text-cyan-600 dark:text-cyan-400">Température de Surface (SST)</th>
                  <th className="py-3 px-4 font-bold text-amber-600 dark:text-amber-400">Contenu Thermique (OHC)</th>
                  <th className="py-3 px-4 font-bold text-slate-500 dark:text-slate-400">Pourquoi cette distinction est clé ?</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {keyDifferences.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-slate-200 whitespace-nowrap">
                      {item.criterion}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.sst}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                      {item.ohc}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 leading-relaxed italic text-[11px]">
                      {item.scientificImportance}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ========================================================
            Onglet 4 : Puits Thermiques Régionaux
           ======================================================== */}
        {activeTab === 'regions' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
            {regionalStorageShare.map((r, i) => (
              <div
                key={i}
                className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                      {r.region}
                    </h4>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                      {r.sharePercent} % du total mondial
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                    {r.roleDescription}
                  </p>
                </div>

                <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-amber-500 h-full rounded-full"
                    style={{ width: `${r.sharePercent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
