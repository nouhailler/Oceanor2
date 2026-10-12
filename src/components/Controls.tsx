import React from 'react';
import { GeographicZone, TimeRangeOption } from '../types';
import { InfoTooltip } from './InfoTooltip';
import { MapPin, Calendar, RefreshCw, AlertTriangle } from 'lucide-react';

interface ControlsProps {
  zones: Record<string, GeographicZone>;
  selectedZone: string;
  onZoneChange: (zoneId: string) => void;
  timeRanges: Record<string, TimeRangeOption>;
  selectedTimeRange: string;
  onTimeRangeChange: (rangeId: string) => void;
  onRefresh: () => void;
  loading: boolean;
  dataSource: 'live' | 'cache' | 'fallback';
  lastUpdated: string | null;
}

export const Controls: React.FC<ControlsProps> = ({
  zones,
  selectedZone,
  onZoneChange,
  timeRanges,
  selectedTimeRange,
  onTimeRangeChange,
  onRefresh,
  loading,
  dataSource,
  lastUpdated
}) => {
  const currentZone = zones[selectedZone] || zones.nino34;
  const currentTime = timeRanges[selectedTimeRange] || timeRanges['5years'];

  return (
    <div className="bg-white dark:bg-[#0b1220]/80 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-4 sm:p-5 shadow-xs dark:shadow-lg mb-6 transition-colors">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Sélecteurs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
          {/* 1. Sélecteur de zone géographique avec infobulle approfondie */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-400 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                <span>Zone Géographique</span>
              </label>

              {/* Infobulle approfondie sur la zone sélectionnée */}
              <InfoTooltip
                title={currentZone.name}
                content={
                  <div className="space-y-1.5">
                    <p>{currentZone.scientificSignificance}</p>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 pt-1">
                      <strong className="text-slate-900 dark:text-slate-200">Phénomènes surveillés :</strong> {currentZone.keyPhenomena}
                    </div>
                  </div>
                }
                scientificFormula={`Coordonnées : ${currentZone.displayLat} · ${currentZone.displayLon} (${currentZone.ocean})`}
                impact={currentZone.climateImpact}
                placement="auto"
              />
            </div>

            <div className="relative">
              <select
                value={selectedZone}
                onChange={(e) => onZoneChange(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#060a12] border border-slate-300 dark:border-slate-700/80 hover:border-slate-400 dark:hover:border-slate-600 text-slate-900 dark:text-white rounded-xl py-2.5 px-3.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500/50 appearance-none cursor-pointer transition-colors shadow-xs"
              >
                {Object.values(zones).map((z) => (
                  <option key={z.id} value={z.id} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white py-1">
                    {z.name} ({z.displayLat}, {z.displayLon})
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3.5 text-slate-500 dark:text-slate-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
              {currentZone.description}
            </p>
          </div>

          {/* 2. Sélecteur de période temporelle avec infobulle approfondie */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                <span>Fenêtre Temporelle</span>
              </label>

              {/* Infobulle approfondie sur la période temporelle */}
              <InfoTooltip
                title="Résolution Temporelle & Échantillonnage"
                content="Pour traiter les données géantes d'un océan entier sans saturer la bande passante, le serveur applique un échantillonnage spatial et temporel proportionné à la durée observée."
                scientificFormula={`Configuration actuelle : ${currentTime.description}`}
                impact="Sur 1 an : observation fine des cycles saisonniers (3 jours). Sur 5 à 10 ans : suivi des cycles ENSO. Sur l'historique : tendance lourde du réchauffement climatique mondial depuis 1982."
                placement="auto"
              />
            </div>

            <div className="grid grid-cols-4 gap-1.5 bg-slate-100 dark:bg-[#060a12] p-1 border border-slate-200 dark:border-slate-700/80 rounded-xl">
              {Object.values(timeRanges).map((r) => (
                <button
                  key={r.id}
                  onClick={() => onTimeRangeChange(r.id)}
                  className={`py-2 px-2 text-xs font-medium rounded-lg transition-all text-center cursor-pointer ${
                    selectedTimeRange === r.id
                      ? 'bg-white dark:bg-cyan-500/20 text-cyan-800 dark:text-cyan-300 font-bold shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800/40'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
              {currentTime.description}
            </p>
          </div>
        </div>

        {/* Actions et statut de la source */}
        <div className="flex sm:flex-row lg:flex-col items-start lg:items-end justify-between sm:justify-end gap-3 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-200 dark:border-slate-800/60">
          <div className="flex items-center gap-2">
            <button
              onClick={onRefresh}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-xs transition-all cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'Interrogation NOAA...' : 'Actualiser'}</span>
            </button>
          </div>

          {/* Indicateur de source des données avec infobulle */}
          <div className="flex items-center gap-1.5 text-xs">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono ${
                dataSource === 'live'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20'
                  : dataSource === 'cache'
                  ? 'bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20'
                  : 'bg-amber-100 text-amber-900 border border-amber-300 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-700/60 font-semibold'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  dataSource === 'live'
                    ? 'bg-emerald-500 animate-pulse'
                    : dataSource === 'cache'
                    ? 'bg-amber-500'
                    : 'bg-amber-600 dark:bg-amber-400'
                }`}
              />
              {dataSource === 'live'
                ? 'NOAA Direct'
                : dataSource === 'cache'
                ? 'Cache Local'
                : 'Données simulées'}
            </span>

            <InfoTooltip
              title="Origine des Données Affichées"
              content={
                dataSource === 'live'
                  ? "Données récupérées en direct depuis le serveur CoastWatch ERDDAP de la NOAA. Elles intègrent les dernières mesures satellites consolidées (latence de 18 jours pour le contrôle qualité)."
                  : dataSource === 'cache'
                  ? "Données chargées depuis le cache local de votre navigateur. Permet un accès hors-ligne instantané sans nouvelle requête réseau."
                  : "Données simulées — démonstration uniquement. La source NOAA est indisponible. Les valeurs affichées ne sont pas des observations mesurées et ne doivent pas être utilisées pour tirer des conclusions climatiques."
              }
              scientificFormula={
                dataSource === 'fallback'
                  ? "Générateur synthétique simplifié (modèle de secours pour démonstration)"
                  : "Dataset : NOAA NCEI Optimum Interpolation SST v2.1 (AVHRR)"
              }
              placement="left"
            />

            {lastUpdated && (
              <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:inline">
                {new Date(lastUpdated).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Avertissement explicite en cas de données simulées */}
      {dataSource === 'fallback' && (
        <div className="mt-4 p-3.5 rounded-xl bg-amber-500/10 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700/60 flex items-start gap-3 text-xs text-amber-950 dark:text-amber-200">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5 leading-relaxed">
            <p className="font-semibold text-amber-900 dark:text-amber-200">
              Données simulées — démonstration uniquement. La source NOAA est indisponible.
            </p>
            <p className="text-amber-800/90 dark:text-amber-300/80 text-[11px]">
              Les valeurs affichées ne sont pas des observations mesurées et ne doivent pas être utilisées pour tirer des conclusions climatiques. Les conclusions et diagnostics automatiques sont adaptés ou suspendus.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
