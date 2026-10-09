import React from 'react';
import { OceanMetrics, GeographicZone } from '../types';
import { InfoTooltip } from './InfoTooltip';
import { Thermometer, Activity, TrendingUp, TrendingDown, Minus, Compass } from 'lucide-react';

interface MetricsCardsProps {
  metrics: OceanMetrics;
  zone: GeographicZone;
}

export const MetricsCards: React.FC<MetricsCardsProps> = ({ metrics, zone }) => {
  const isEnsoRelevant = zone.id === 'nino34' || zone.id === 'tropicalPacific';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
      {/* 1. Température courante SST */}
      <div className="bg-white dark:bg-[#0b1220]/80 border border-slate-200 dark:border-slate-800/80 rounded-xl p-4.5 shadow-xs dark:shadow-none relative group hover:border-slate-300 dark:hover:border-slate-700/80 transition-all">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Température de Surface (SST)</span>
            <InfoTooltip
              title="Température de Surface de la Mer (SST)"
              content="Mesure physique de la température dans la couche superficielle océanique (pellicule d'eau superficielle). Données produites quotidiennement par la NOAA en combinant les satellites infrarouges AVHRR et les bouées dérivantes Argo."
              scientificFormula="Unité : Degré Celsius (°C) · Précision : ±0.2°C"
              impact="La SST gouverne les échanges d'énergie thermique avec l'atmosphère : chaque degré supplémentaire démultiplie l'évaporation et le potentiel des cyclones."
              placement="auto"
            />
          </div>
          <Thermometer className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-slate-900 dark:text-white">
            {metrics.currentSST !== null ? `${metrics.currentSST.toFixed(2)}` : '—'}
          </span>
          <span className="text-sm font-semibold text-cyan-600 dark:text-cyan-400">°C</span>
        </div>
        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 flex items-center justify-between">
          <span>Dernière observation :</span>
          <span className="font-mono text-slate-700 dark:text-slate-300 font-medium">
            {metrics.recordDate
              ? new Date(metrics.recordDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
              : 'En attente'}
          </span>
        </div>
      </div>

      {/* 2. Anomalie thermique vs 1991-2020 */}
      <div className="bg-white dark:bg-[#0b1220]/80 border border-slate-200 dark:border-slate-800/80 rounded-xl p-4.5 shadow-xs dark:shadow-none relative group hover:border-slate-300 dark:hover:border-slate-700/80 transition-all">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Anomalie Climatique</span>
            <InfoTooltip
              title="Anomalie Thermique Relative"
              content="Différence entre la température mesurée à ce jour et la moyenne historique observée pour ce même jour calendaire sur la période trentenaire de référence (1991–2020)."
              scientificFormula="Anomalie(t) = SST(t) - Moyenne_Climatique_1991_2020(jour)"
              impact="Une anomalie positive (> 0°C) indique des eaux anormalement chaudes (réchauffement / canicule marine). Une anomalie négative (< 0°C) indique un refroidissement anormal."
              placement="auto"
            />
          </div>
          <Activity className="w-4 h-4 text-rose-600 dark:text-rose-400" />
        </div>
        <div className="flex items-baseline gap-2">
          <span
            className={`text-2xl sm:text-3xl font-bold font-mono tracking-tight ${
              (metrics.currentAnom || 0) > 0
                ? 'text-rose-600 dark:text-rose-400'
                : (metrics.currentAnom || 0) < 0
                ? 'text-cyan-600 dark:text-cyan-400'
                : 'text-slate-900 dark:text-white'
            }`}
          >
            {metrics.currentAnom !== null
              ? `${metrics.currentAnom > 0 ? '+' : ''}${metrics.currentAnom.toFixed(2)}`
              : '—'}
          </span>
          <span className="text-sm font-semibold text-rose-600 dark:text-rose-400">°C</span>
        </div>
        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 flex items-center justify-between">
          <span>Réf. climatologique :</span>
          <span className="font-mono text-slate-700 dark:text-slate-300 font-medium">Norme OMM 1991–2020</span>
        </div>
      </div>

      {/* 3. Statut ENSO ou Diagnostic Régional */}
      <div className="bg-white dark:bg-[#0b1220]/80 border border-slate-200 dark:border-slate-800/80 rounded-xl p-4.5 shadow-xs dark:shadow-none relative group hover:border-slate-300 dark:hover:border-slate-700/80 transition-all">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              {isEnsoRelevant ? 'Indice ENSO (El Niño)' : 'Moyenne Période'}
            </span>
            <InfoTooltip
              title={isEnsoRelevant ? "Classification ENSO (El Niño / La Niña)" : "Moyenne Thermique Régionale"}
              content={
                isEnsoRelevant
                  ? "L'indice océanique ONI (Oceanic Niño Index) classe l'état de l'océan Pacifique. Si l'anomalie Niño 3.4 dépasse +0.5°C pendant 3 mois consécutifs, un événement El Niño est déclaré. En dessous de -0.5°C, c'est La Niña."
                  : "Moyenne spatio-temporelle de l'ensemble des relevés sur la zone géographique pour la fenêtre temporelle sélectionnée."
              }
              scientificFormula={
                isEnsoRelevant
                  ? "El Niño: Anom ≥ +0.5°C | La Niña: Anom ≤ -0.5°C"
                  : `Plage normale zone : ${zone.typicalRange}`
              }
              impact={
                isEnsoRelevant
                  ? "El Niño entraîne sécheresses en Indonésie et tempêtes au Pérou. La Niña amplifie les ouragans atlantiques et les moussons asiatiques."
                  : zone.climateImpact
              }
              placement="auto"
            />
          </div>
          <Compass className="w-4 h-4 text-amber-500 dark:text-amber-400" />
        </div>
        <div className="flex items-baseline gap-2">
          {isEnsoRelevant ? (
            <span
              className={`text-xl sm:text-2xl font-bold tracking-tight ${
                metrics.ensoStatus === 'el-nino'
                  ? 'text-amber-600 dark:text-amber-400'
                  : metrics.ensoStatus === 'la-nina'
                  ? 'text-sky-600 dark:text-sky-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {metrics.ensoStatus === 'el-nino'
                ? 'El Niño Actif'
                : metrics.ensoStatus === 'la-nina'
                ? 'La Niña Active'
                : 'Régime Neutre'}
            </span>
          ) : (
            <span className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-slate-900 dark:text-white">
              {metrics.avgSST !== null ? `${metrics.avgSST.toFixed(2)} °C` : '—'}
            </span>
          )}
        </div>
        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 flex items-center justify-between">
          <span>{isEnsoRelevant ? 'Critère NOAA :' : 'Échantillon :'}</span>
          <span className="font-mono text-slate-700 dark:text-slate-300 font-medium">
            {isEnsoRelevant ? 'Seuil ±0.5°C' : `${metrics.totalPoints} dates`}
          </span>
        </div>
      </div>

      {/* 4. Extrêmes et Tendance 30 jours */}
      <div className="bg-white dark:bg-[#0b1220]/80 border border-slate-200 dark:border-slate-800/80 rounded-xl p-4.5 shadow-xs dark:shadow-none relative group hover:border-slate-300 dark:hover:border-slate-700/80 transition-all">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Extrêmes & Tendance</span>
            <InfoTooltip
              title="Extrêmes Observés et Tendance 30 jours"
              content="Indique les températures minimale et maximale absolues enregistrées sur la période affichée, ainsi que la variation nette de température observée sur les 30 derniers jours (Δ 30j)."
              scientificFormula="Δ 30j = SST(récente) - SST(il y a 30 jours)"
              impact="Un Δ 30j fortement positif (+0.5°C à +1.5°C) signale une montée thermique rapide ou un début de canicule marine saisonnière."
              placement="auto"
            />
          </div>
          {metrics.thirtyDayTrend !== null && metrics.thirtyDayTrend > 0 ? (
            <TrendingUp className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          ) : metrics.thirtyDayTrend !== null && metrics.thirtyDayTrend < 0 ? (
            <TrendingDown className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
          ) : (
            <Minus className="w-4 h-4 text-slate-400" />
          )}
        </div>
        <div className="flex items-center justify-between pt-0.5">
          <div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-mono">Min</div>
            <div className="text-lg font-bold font-mono text-cyan-700 dark:text-cyan-300">
              {metrics.minSST !== null ? `${metrics.minSST.toFixed(1)}°` : '—'}
            </div>
          </div>
          <div className="h-7 w-px bg-slate-200 dark:bg-slate-800" />
          <div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-mono">Max</div>
            <div className="text-lg font-bold font-mono text-rose-600 dark:text-rose-400">
              {metrics.maxSST !== null ? `${metrics.maxSST.toFixed(1)}°` : '—'}
            </div>
          </div>
          <div className="h-7 w-px bg-slate-200 dark:bg-slate-800" />
          <div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-mono">Δ 30j</div>
            <div
              className={`text-lg font-bold font-mono ${
                (metrics.thirtyDayTrend || 0) > 0
                  ? 'text-rose-600 dark:text-rose-400'
                  : (metrics.thirtyDayTrend || 0) < 0
                  ? 'text-cyan-600 dark:text-cyan-400'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {metrics.thirtyDayTrend !== null
                ? `${metrics.thirtyDayTrend > 0 ? '+' : ''}${metrics.thirtyDayTrend.toFixed(2)}°`
                : '—'}
            </div>
          </div>
        </div>
        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 flex items-center justify-between">
          <span>Amplitude thermique :</span>
          <span className="font-mono text-slate-700 dark:text-slate-300 font-medium">
            {metrics.maxSST !== null && metrics.minSST !== null
              ? `${(metrics.maxSST - metrics.minSST).toFixed(1)} °C`
              : '—'}
          </span>
        </div>
      </div>
    </div>
  );
};
