import React, { useState, useMemo, useRef, useEffect } from 'react';
import { GeographicZone, SSTDataPoint } from '../types';
import {
  SeasonType,
  COMPARISON_PRESETS,
  compareOceanPeriods,
  getSeasonName,
  PeriodComparisonResult
} from '../services/periodComparisonService';
import {
  Scale,
  Calendar,
  Clock,
  TrendingUp,
  TrendingDown,
  Info,
  CheckCircle2,
  AlertTriangle,
  Sun,
  Flame,
  ArrowRight,
  Sparkles,
  HelpCircle,
  Sliders,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface SeasonalComparisonPanelProps {
  zone: GeographicZone;
  currentData?: SSTDataPoint[];
  theme?: 'dark' | 'light';
  onOpenEncyclopedia?: (termId?: string) => void;
}

export const SeasonalComparisonPanel: React.FC<SeasonalComparisonPanelProps> = ({
  zone,
  currentData,
  theme = 'dark',
  onOpenEncyclopedia
}) => {
  const [selectedSeason, setSelectedSeason] = useState<SeasonType>('summer');
  const [yearsAgo, setYearsAgo] = useState<number>(10);
  const [isMethodologyOpen, setIsMethodologyOpen] = useState(false);
  const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Calcul du résultat comparatif
  const comparisonResult: PeriodComparisonResult = useMemo(() => {
    return compareOceanPeriods(zone.id, selectedSeason, yearsAgo, undefined, currentData);
  }, [zone.id, selectedSeason, yearsAgo, currentData]);

  const { recentPeriod, pastPeriod, comparison, methodology, dailyPoints } = comparisonResult;

  // Rendu Canvas du graphique comparatif superposé
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || dailyPoints.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Marges
    const padding = { top: 30, right: 25, bottom: 45, left: 55 };
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;

    // Fond
    ctx.fillStyle = theme === 'dark' ? '#090f1d' : '#f8fafc';
    ctx.fillRect(0, 0, width, height);

    // Recherche des min/max pour l'échelle Y
    let minTemp = Infinity;
    let maxTemp = -Infinity;

    for (const p of dailyPoints) {
      if (p.recentSST < minTemp) minTemp = p.recentSST;
      if (p.recentSST > maxTemp) maxTemp = p.recentSST;
      if (p.pastSST < minTemp) minTemp = p.pastSST;
      if (p.pastSST > maxTemp) maxTemp = p.pastSST;
    }

    // Ajout d'une marge de confort verticale
    const tempRange = Math.max(1.5, maxTemp - minTemp);
    const yMin = Math.floor(minTemp - tempRange * 0.15);
    const yMax = Math.ceil(maxTemp + tempRange * 0.15);

    const getX = (index: number) => {
      if (dailyPoints.length <= 1) return padding.left;
      return padding.left + (index / (dailyPoints.length - 1)) * chartW;
    };

    const getY = (temp: number) => {
      const norm = (temp - yMin) / (yMax - yMin);
      return padding.top + (1 - norm) * chartH;
    };

    // 1. Grille horizontale et graduations Y
    ctx.strokeStyle = theme === 'dark' ? 'rgba(255, 255, 255, 0.07)' : 'rgba(0, 0, 0, 0.06)';
    ctx.lineWidth = 1;
    ctx.fillStyle = theme === 'dark' ? '#94a3b8' : '#64748b';
    ctx.font = '10px monospace';
    ctx.textAlign = 'right';

    const yStep = tempRange > 6 ? 2 : 1;
    for (let t = yMin; t <= yMax; t += yStep) {
      const y = getY(t);
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();

      ctx.fillText(`${t.toFixed(0)} °C`, padding.left - 8, y + 3);
    }

    // 2. Zone ombrée entre les deux courbes (Différentiel thermique ΔSST)
    ctx.save();
    ctx.beginPath();
    // Aller selon la courbe récente
    for (let i = 0; i < dailyPoints.length; i++) {
      const x = getX(i);
      const y = getY(dailyPoints[i].recentSST);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    // Retour selon la courbe passée
    for (let i = dailyPoints.length - 1; i >= 0; i--) {
      const x = getX(i);
      const y = getY(dailyPoints[i].pastSST);
      ctx.lineTo(x, y);
    }
    ctx.closePath();

    // Couleur du dégradé selon réchauffement ou refroidissement
    const isWarming = comparison.deltaMeanSST >= 0;
    const gradient = ctx.createLinearGradient(0, padding.top, 0, height - padding.bottom);
    if (isWarming) {
      gradient.addColorStop(0, 'rgba(244, 63, 94, 0.35)'); // Rose/Rouge chaud
      gradient.addColorStop(1, 'rgba(251, 146, 60, 0.12)');
    } else {
      gradient.addColorStop(0, 'rgba(2, 132, 199, 0.35)'); // Cyan/Bleu froid
      gradient.addColorStop(1, 'rgba(56, 189, 248, 0.12)');
    }
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.restore();

    // 3. Courbe de la Période Antérieure (P2 - Bleu ciel)
    ctx.save();
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < dailyPoints.length; i++) {
      const x = getX(i);
      const y = getY(dailyPoints[i].pastSST);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    // 4. Courbe de la Période Récente (P1 - Rose vif / Rouge carmin)
    ctx.save();
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    for (let i = 0; i < dailyPoints.length; i++) {
      const x = getX(i);
      const y = getY(dailyPoints[i].recentSST);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    // 5. Graduations X (Dates de la saison)
    ctx.fillStyle = theme === 'dark' ? '#94a3b8' : '#64748b';
    ctx.textAlign = 'center';
    ctx.font = '10px monospace';

    const numTicks = 6;
    for (let k = 0; k < numTicks; k++) {
      const idx = Math.min(
        dailyPoints.length - 1,
        Math.floor((k / (numTicks - 1)) * (dailyPoints.length - 1))
      );
      const pt = dailyPoints[idx];
      const x = getX(idx);

      // Repère vertical subtil
      ctx.beginPath();
      ctx.strokeStyle = theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)';
      ctx.moveTo(x, height - padding.bottom);
      ctx.lineTo(x, height - padding.bottom + 5);
      ctx.stroke();

      ctx.fillText(pt.calendarLabel, x, height - padding.bottom + 18);
    }

    // 6. Point survolé interactif
    if (hoveredPointIndex !== null && hoveredPointIndex >= 0 && hoveredPointIndex < dailyPoints.length) {
      const pt = dailyPoints[hoveredPointIndex];
      const x = getX(hoveredPointIndex);
      const yRecent = getY(pt.recentSST);
      const yPast = getY(pt.pastSST);

      // Ligne de repère verticale
      ctx.save();
      ctx.strokeStyle = theme === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.3)';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(x, padding.top);
      ctx.lineTo(x, height - padding.bottom);
      ctx.stroke();
      ctx.restore();

      // Point P1 (Récent)
      ctx.beginPath();
      ctx.arc(x, yRecent, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#f43f5e';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Point P2 (Passé)
      ctx.beginPath();
      ctx.arc(x, yPast, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#0284c7';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }, [dailyPoints, theme, comparison, hoveredPointIndex]);

  // Gestion du survol de la souris
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || dailyPoints.length === 0) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const paddingLeft = 55;
    const paddingRight = 25;
    const chartW = rect.width - paddingLeft - paddingRight;

    const relX = Math.max(0, Math.min(chartW, x - paddingLeft));
    const index = Math.round((relX / chartW) * (dailyPoints.length - 1));

    if (index >= 0 && index < dailyPoints.length) {
      setHoveredPointIndex(index);
    }
  };

  const handleMouseLeave = () => {
    setHoveredPointIndex(null);
  };

  return (
    <div
      ref={containerRef}
      className="bg-white dark:bg-[#0b1324] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden mb-8"
    >
      {/* 1. En-tête : Titre et objectif pédagogique */}
      <div className="p-5 border-b border-slate-200 dark:border-slate-800/80 bg-slate-50/60 dark:bg-[#070e1c]/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 animate-pulse" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
              ANALYSE CLIMATOLOGIQUE ISO-SAISONNIÈRE · NOAA OISST v2.1
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Scale className="w-5 h-5 text-cyan-500" />
            <span>Comparaison entre Deux Périodes de Même Saison</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-3xl leading-relaxed">
            Neutralisation rigoureuse de l'insolation solaire calendaire pour isoler les changements climatiques persistants de la simple variabilité saisonnière.
          </p>
        </div>

        {/* Bouton pour ouvrir le panneau méthodologique */}
        <button
          onClick={() => setIsMethodologyOpen(!isMethodologyOpen)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors cursor-pointer self-start md:self-auto shrink-0"
        >
          <HelpCircle className="w-4 h-4 text-cyan-500" />
          <span>Méthode & Formules</span>
          {isMethodologyOpen ? <ChevronUp className="w-3.5 h-3.5 ml-1" /> : <ChevronDown className="w-3.5 h-3.5 ml-1" />}
        </button>
      </div>

      {/* 2. Panneau déroulant de méthodologie scientifique et formules */}
      {isMethodologyOpen && (
        <div className="p-5 bg-cyan-500/5 dark:bg-cyan-950/20 border-b border-cyan-500/20 text-xs space-y-4 animate-fade-in">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5" />
            <div className="space-y-2">
              <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                Pourquoi comparer rigoureusement la même saison calendaire ?
              </h4>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {methodology.insolationNeutralization}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-cyan-500/15">
            <div className="bg-white/80 dark:bg-slate-900/60 p-3 rounded-xl border border-cyan-500/20">
              <span className="font-bold text-slate-900 dark:text-slate-100 block mb-1">
                Formule de la Température Moyenne de Saison (SST)
              </span>
              <code className="text-[11px] font-mono text-cyan-700 dark:text-cyan-300 block bg-slate-100 dark:bg-slate-800/80 p-2 rounded-lg">
                SST_moyenne = (1 / N) * ∑ SST_i (sur les N jours calendaires)
              </code>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-1">
                Calculée sans substitution des valeurs manquantes.
              </span>
            </div>

            <div className="bg-white/80 dark:bg-slate-900/60 p-3 rounded-xl border border-cyan-500/20">
              <span className="font-bold text-slate-900 dark:text-slate-100 block mb-1">
                Formule de l'Écart Inter-Périodes (ΔSST)
              </span>
              <code className="text-[11px] font-mono text-rose-700 dark:text-rose-300 block bg-slate-100 dark:bg-slate-800/80 p-2 rounded-lg">
                ΔSST = SST_moyenne(Période Récente) - SST_moyenne(Période Antérieure)
              </code>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-1">
                Un ΔSST &gt; 0 à saison identique atteste d'un réchauffement structurel de fond.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 3. Sélecteurs interactifs de période et de saison */}
      <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1324] space-y-4">
        {/* Ligne 1 : Choix de la saison */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-2">
            Saison comparée :
          </span>
          <button
            onClick={() => setSelectedSeason('summer')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedSeason === 'summer'
                ? 'bg-amber-500 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            <span>Été (Juin – Août)</span>
          </button>
          <button
            onClick={() => setSelectedSeason('autumn')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedSeason === 'autumn'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <span>Automne (Sept. – Nov.)</span>
          </button>
          <button
            onClick={() => setSelectedSeason('winter')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedSeason === 'winter'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <span>Hiver (Déc. – Fév.)</span>
          </button>
          <button
            onClick={() => setSelectedSeason('spring')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedSeason === 'spring'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <span>Printemps (Mars – Mai)</span>
          </button>
          <button
            onClick={() => setSelectedSeason('last90d')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedSeason === 'last90d'
                ? 'bg-cyan-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>90 derniers jours calendaires</span>
          </button>
        </div>

        {/* Ligne 2 : Préréglages d'écart d'années (N vs N-X) */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-2">
            Période de comparaison :
          </span>
          {COMPARISON_PRESETS.map((preset) => {
            const isSelected = yearsAgo === preset.yearsAgo;
            return (
              <button
                key={preset.id}
                onClick={() => setYearsAgo(preset.yearsAgo)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-cyan-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
                title={preset.description}
              >
                <span>{preset.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Cartes des Périodes avec Dates & Métriques Claires */}
      <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50/50 dark:bg-[#070e1c]/40 border-b border-slate-200 dark:border-slate-800">
        {/* Période Récente (P1) */}
        <div className="bg-white dark:bg-[#0b1324] p-4 rounded-xl border border-rose-500/30 shadow-xs relative">
          <div className="flex items-center justify-between mb-2">
            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
              Période 1 · Récente ({recentPeriod.year})
            </span>
            <div className="w-3 h-3 rounded-full bg-rose-500" />
          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-rose-500" />
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              Du {new Date(`${recentPeriod.startDate}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })} au {new Date(`${recentPeriod.endDate}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
          </div>
          <span className="text-[11px] text-slate-400 block mb-3">
            {recentPeriod.daysCount} jours calendaires échantillonnés
          </span>

          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">Température moyenne :</span>
              <span className="font-mono font-bold text-sm text-slate-900 dark:text-white">
                {recentPeriod.meanSST.toFixed(2)} °C
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">Écart moyen à la normale :</span>
              <span className="font-mono font-bold text-xs text-rose-600 dark:text-rose-400">
                {recentPeriod.meanAnom !== null ? `${recentPeriod.meanAnom >= 0 ? '+' : ''}${recentPeriod.meanAnom.toFixed(2)} °C` : '—'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">Pic maximal atteint :</span>
              <span className="font-mono font-semibold text-xs text-slate-800 dark:text-slate-200">
                {recentPeriod.maxSST.toFixed(2)} °C
              </span>
            </div>
          </div>
        </div>

        {/* Période Antérieure (P2) */}
        <div className="bg-white dark:bg-[#0b1324] p-4 rounded-xl border border-sky-500/30 shadow-xs relative">
          <div className="flex items-center justify-between mb-2">
            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
              Période 2 · Antérieure ({pastPeriod.year})
            </span>
            <div className="w-3 h-3 rounded-full bg-sky-500" />
          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-sky-500" />
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              Du {new Date(`${pastPeriod.startDate}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })} au {new Date(`${pastPeriod.endDate}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
          </div>
          <span className="text-[11px] text-slate-400 block mb-3">
            {pastPeriod.daysCount} jours calendaires appariés (même saison)
          </span>

          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">Température moyenne :</span>
              <span className="font-mono font-bold text-sm text-slate-900 dark:text-white">
                {pastPeriod.meanSST.toFixed(2)} °C
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">Écart moyen à la normale :</span>
              <span className="font-mono font-bold text-xs text-sky-600 dark:text-sky-400">
                {pastPeriod.meanAnom !== null ? `${pastPeriod.meanAnom >= 0 ? '+' : ''}${pastPeriod.meanAnom.toFixed(2)} °C` : '—'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">Pic maximal atteint :</span>
              <span className="font-mono font-semibold text-xs text-slate-800 dark:text-slate-200">
                {pastPeriod.maxSST.toFixed(2)} °C
              </span>
            </div>
          </div>
        </div>

        {/* Bilan du signal climatique (ΔSST & Diagnostic) */}
        <div className="bg-white dark:bg-[#0b1324] p-4 rounded-xl border border-cyan-500/30 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20">
                Bilan Comparatif · Écart Net (ΔSST)
              </span>
              <Scale className="w-4 h-4 text-cyan-500" />
            </div>

            <div className="flex items-baseline gap-2 mb-2">
              <span
                className={`text-3xl font-extrabold font-mono tracking-tight ${
                  comparison.deltaMeanSST >= 0 ? 'text-rose-600 dark:text-rose-400' : 'text-sky-600 dark:text-sky-400'
                }`}
              >
                {comparison.deltaMeanSST >= 0 ? '+' : ''}
                {comparison.deltaMeanSST.toFixed(2)}
              </span>
              <span className="text-sm font-bold text-slate-500">°C d'écart net</span>
            </div>

            <div className="space-y-1 text-xs">
              <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                <span>Régularité du réchauffement :</span>
                <span className="font-bold text-rose-500">{comparison.warmingDaysPercent}% des jours</span>
              </div>
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[11px]">
                <span>Écart max observé un jour :</span>
                <span className="font-mono font-medium">+{comparison.maxDailyDelta.delta.toFixed(2)} °C</span>
              </div>
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800">
            <span
              className={`inline-block px-2 py-1 rounded-lg text-[11px] font-bold border leading-tight ${
                comparison.deltaMeanSST >= 0.3
                  ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25'
                  : comparison.deltaMeanSST <= -0.3
                  ? 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25'
                  : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25'
              }`}
            >
              {comparison.signalInterpretation}
            </span>
          </div>
        </div>
      </div>

      {/* 5. Graphique Comparatif Haute Précision */}
      <div className="p-4 sm:p-5 bg-white dark:bg-[#0b1324]">
        <div className="flex items-center justify-between mb-3 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-1 rounded-full bg-[#f43f5e]" />
              <span className="font-bold text-slate-800 dark:text-slate-200">
                Période Récente ({recentPeriod.year})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-1 rounded-full bg-[#0284c7]" />
              <span className="font-bold text-slate-800 dark:text-slate-200">
                Période Antérieure ({pastPeriod.year})
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <span className="w-3 h-3 rounded-sm bg-rose-500/25 border border-rose-500/40" />
              <span>Différentiel thermique ΔSST (Zone de réchauffement)</span>
            </div>
          </div>

          <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
            Survolez le graphique pour explorer chaque date
          </span>
        </div>

        {/* Canvas de tracé */}
        <div className="relative aspect-[16/7] w-full bg-[#090f1d] rounded-xl overflow-hidden cursor-crosshair">
          <canvas
            ref={canvasRef}
            width={1000}
            height={440}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="w-full h-full block"
          />

          {/* Infobulle de survol synchronisée */}
          {hoveredPointIndex !== null && dailyPoints[hoveredPointIndex] && (
            <div className="absolute top-3 right-3 bg-slate-900/95 text-white p-3 rounded-xl border border-cyan-500/30 shadow-xl backdrop-blur-md text-xs space-y-1.5 pointer-events-none animate-fade-in min-w-[210px]">
              <div className="font-bold text-cyan-300 border-b border-slate-700 pb-1 flex items-center justify-between">
                <span>{dailyPoints[hoveredPointIndex].calendarLabel}</span>
                <span className="text-[10px] text-slate-400 font-mono">Jour {hoveredPointIndex + 1} de la saison</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-rose-400 font-medium">SST {recentPeriod.year} :</span>
                <span className="font-mono font-bold text-white">
                  {dailyPoints[hoveredPointIndex].recentSST.toFixed(2)} °C
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sky-400 font-medium">SST {pastPeriod.year} :</span>
                <span className="font-mono font-bold text-white">
                  {dailyPoints[hoveredPointIndex].pastSST.toFixed(2)} °C
                </span>
              </div>
              <div className="pt-1 border-t border-slate-800 flex items-center justify-between">
                <span className="text-slate-400">Écart journalier :</span>
                <span
                  className={`font-mono font-bold ${
                    dailyPoints[hoveredPointIndex].deltaSST >= 0 ? 'text-rose-400' : 'text-sky-400'
                  }`}
                >
                  {dailyPoints[hoveredPointIndex].deltaSST >= 0 ? '+' : ''}
                  {dailyPoints[hoveredPointIndex].deltaSST.toFixed(2)} °C
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 6. Interprétation Scientifique & Conclusion Méthodologique */}
      <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#070e1c]/60 flex items-start gap-3 text-xs leading-relaxed">
        <Sparkles className="w-5 h-5 text-cyan-500 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-slate-900 dark:text-white">
            Interprétation pour la région {zone.name} :
          </p>
          <p className="text-slate-600 dark:text-slate-300">
            {comparison.scientificAssessment}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Source : Analyse quotidienne DOISST v2.1 agrégée · Base de référence climatologique trentenaire OMM 1991–2020.
          </p>
        </div>
      </div>
    </div>
  );
};
