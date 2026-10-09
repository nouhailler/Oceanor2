import React from 'react';
import { OceanMetrics, GeographicZone } from '../types';
import { SectionHeader } from './SectionHeader';
import { InfoTooltip } from './InfoTooltip';
import {
  Thermometer,
  Activity,
  TrendingUp,
  TrendingDown,
  Minus,
  MapPin,
  Compass,
  ArrowDown
} from 'lucide-react';

interface ObservationSectionProps {
  metrics: OceanMetrics;
  zone: GeographicZone;
  onJumpToExplorer?: () => void;
}

export const ObservationSection: React.FC<ObservationSectionProps> = ({
  metrics,
  zone,
  onJumpToExplorer
}) => {
  const isEnsoZone = zone.id === 'nino34' || zone.id === 'tropicalPacific';

  // Diagnostic verbal vulgarisé pour l'anomalie
  const anom = metrics.currentAnom;
  let anomStatusLabel = 'Conforme aux normales';
  let anomBadgeClass = 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20';

  if (anom !== null) {
    if (anom >= 1.0) {
      anomStatusLabel = 'Nettement plus chaude (+ de 1°C au-dessus)';
      anomBadgeClass = 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30';
    } else if (anom >= 0.3) {
      anomStatusLabel = 'Plus chaude que la normale habituelle';
      anomBadgeClass = 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30';
    } else if (anom <= -1.0) {
      anomStatusLabel = 'Nettement plus froide (- de 1°C en dessous)';
      anomBadgeClass = 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-400 border-cyan-500/30';
    } else if (anom <= -0.3) {
      anomStatusLabel = 'Plus froide que la normale habituelle';
      anomBadgeClass = 'bg-sky-500/15 text-sky-700 dark:text-sky-400 border-sky-500/30';
    }
  }

  // Diagnostic verbal pour l'évolution
  const trend = metrics.thirtyDayTrend;
  let trendLabel = 'Stabilité relative à court terme';
  if (trend !== null) {
    if (trend >= 0.4) {
      trendLabel = 'Montée thermique rapide (+0.4°C / 30j)';
    } else if (trend > 0.05) {
      trendLabel = 'Légère hausse sur 30 jours';
    } else if (trend <= -0.4) {
      trendLabel = 'Refroidissement net (-0.4°C / 30j)';
    } else if (trend < -0.05) {
      trendLabel = 'Légère baisse sur 30 jours';
    }
  }

  return (
    <section className="mb-14">
      <SectionHeader
        id="section-02"
        number="02 — CE QUE L'ON OBSERVE"
        title="L'état de l'océan en un coup d'œil"
        subtitle="Quatre repères indispensables pour comprendre immédiatement ce que vit la région marine sélectionnée aujourd'hui."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* ========================================================
            1. Température de surface
            Question : Combien de degrés mesure-t-on dans l'eau ?
           ======================================================== */}
        <div className="bg-white dark:bg-[#0b1324] border border-slate-200 dark:border-slate-800/90 rounded-2xl p-5 shadow-xs hover:border-cyan-500/40 dark:hover:border-cyan-500/40 transition-all flex flex-col justify-between">
          <div>
            {/* Titre & Question */}
            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-400">
                  01 · Indicateur Direct
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                  Température de surface
                </h3>
              </div>
              <div className="w-8 h-8 rounded-xl bg-cyan-500/10 dark:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
                <Thermometer className="w-4 h-4" />
              </div>
            </div>

            {/* Question centrale du brief */}
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 italic mb-3">
              Combien de degrés mesure-t-on dans l'eau ?
            </p>

            {/* Mesure principale */}
            <div className="flex items-baseline gap-2 mb-2">
              <span className="text-3xl sm:text-4xl font-extrabold font-mono tracking-tight text-slate-900 dark:text-white">
                {metrics.currentSST !== null ? metrics.currentSST.toFixed(2) : '—'}
              </span>
              <span className="text-base font-bold text-cyan-600 dark:text-cyan-400">°C</span>
            </div>

            {/* Explication non-technique */}
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-3">
              C'est la température mesurée à la surface de l'océan. Elle détermine les transferts de chaleur vers l'atmosphère et conditionne l'évaporation de l'eau.
            </p>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>Dernier relevé :</span>
            <span className="font-mono font-medium text-slate-700 dark:text-slate-300">
              {metrics.recordDate
                ? new Date(metrics.recordDate).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  })
                : 'En attente'}
            </span>
          </div>
        </div>

        {/* ========================================================
            2. Écart à la normale
            Question : L'eau est-elle plus chaude ou plus froide que d'habitude ?
           ======================================================== */}
        <div className="bg-white dark:bg-[#0b1324] border border-slate-200 dark:border-slate-800/90 rounded-2xl p-5 shadow-xs hover:border-rose-500/40 dark:hover:border-rose-500/40 transition-all flex flex-col justify-between">
          <div>
            {/* Titre & Question */}
            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                  02 · Anomalie Relative
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                  Écart à la normale
                </h3>
              </div>
              <div className="w-8 h-8 rounded-xl bg-rose-500/10 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <Activity className="w-4 h-4" />
              </div>
            </div>

            {/* Question centrale du brief */}
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 italic mb-3">
              L'eau est-elle plus chaude ou plus froide que d'habitude ?
            </p>

            {/* Mesure principale */}
            <div className="flex items-baseline gap-2 mb-2">
              <span
                className={`text-3xl sm:text-4xl font-extrabold font-mono tracking-tight ${
                  (anom || 0) > 0
                    ? 'text-rose-600 dark:text-rose-400'
                    : (anom || 0) < 0
                    ? 'text-cyan-600 dark:text-cyan-400'
                    : 'text-slate-900 dark:text-white'
                }`}
              >
                {anom !== null ? `${anom > 0 ? '+' : ''}${anom.toFixed(2)}` : '—'}
              </span>
              <span className="text-base font-bold text-rose-600 dark:text-rose-400">°C</span>
            </div>

            {/* Badge de diagnostic verbal */}
            <div
              className={`inline-block px-2.5 py-1 rounded-lg text-xs font-medium border mb-2.5 ${anomBadgeClass}`}
            >
              {anomStatusLabel}
            </div>

            {/* Explication non-technique */}
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-3">
              Différence par rapport à la moyenne trentenaire (1991–2020) calculée pour ce jour précis. Un signe « + » indique une eau plus chaude que la normale historique.
            </p>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>Réf. climatologique :</span>
            <span className="font-mono font-medium text-slate-700 dark:text-slate-300">Norme 1991–2020</span>
          </div>
        </div>

        {/* ========================================================
            3. Évolution dans le temps
            Question : Observe-t-on une variation durable ou une fluctuation ?
           ======================================================== */}
        <div className="bg-white dark:bg-[#0b1324] border border-slate-200 dark:border-slate-800/90 rounded-2xl p-5 shadow-xs hover:border-amber-500/40 dark:hover:border-amber-500/40 transition-all flex flex-col justify-between">
          <div>
            {/* Titre & Question */}
            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  03 · Dynamique Récente
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                  Évolution dans le temps
                </h3>
              </div>
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                {trend !== null && trend > 0 ? (
                  <TrendingUp className="w-4 h-4 text-rose-500" />
                ) : trend !== null && trend < 0 ? (
                  <TrendingDown className="w-4 h-4 text-cyan-500" />
                ) : (
                  <Minus className="w-4 h-4 text-slate-400" />
                )}
              </div>
            </div>

            {/* Question centrale du brief */}
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 italic mb-3">
              Observe-t-on une variation durable ou une fluctuation ?
            </p>

            {/* Indicateur de variation sur 30 jours */}
            <div className="flex items-baseline gap-2 mb-2">
              <span
                className={`text-3xl sm:text-4xl font-extrabold font-mono tracking-tight ${
                  (trend || 0) > 0
                    ? 'text-rose-600 dark:text-rose-400'
                    : (trend || 0) < 0
                    ? 'text-cyan-600 dark:text-cyan-400'
                    : 'text-slate-800 dark:text-slate-200'
                }`}
              >
                {trend !== null ? `${trend > 0 ? '+' : ''}${trend.toFixed(2)}` : '—'}
              </span>
              <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                °C / 30j
              </span>
            </div>

            {/* Diagnostic verbal */}
            <div className="inline-block px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 mb-2.5">
              {trendLabel}
            </div>

            {/* Mini repères min/max de la période */}
            <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 dark:bg-slate-800/40 p-2 rounded-xl mb-3">
              <div>
                <span className="text-[10px] text-slate-400 block font-mono">Min période</span>
                <span className="font-mono font-bold text-cyan-700 dark:text-cyan-400">
                  {metrics.minSST !== null ? `${metrics.minSST.toFixed(1)} °C` : '—'}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-mono">Max période</span>
                <span className="font-mono font-bold text-rose-600 dark:text-rose-400">
                  {metrics.maxSST !== null ? `${metrics.maxSST.toFixed(1)} °C` : '—'}
                </span>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800/80 leading-tight">
            Les graphiques ci-dessous (04) permettent d'isoler le cycle saisonnier des dérives climatiques durables.
          </p>
        </div>

        {/* ========================================================
            4. Région observée
            Question : Que se passe-t-il dans cette partie du monde ?
           ======================================================== */}
        <div className="bg-white dark:bg-[#0b1324] border border-slate-200 dark:border-slate-800/90 rounded-2xl p-5 shadow-xs hover:border-purple-500/40 dark:hover:border-purple-500/40 transition-all flex flex-col justify-between">
          <div>
            {/* Titre & Question */}
            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-400">
                  04 · Contexte Géographique
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                  Région observée
                </h3>
              </div>
              <div className="w-8 h-8 rounded-xl bg-purple-500/10 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
            </div>

            {/* Question centrale du brief */}
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 italic mb-3">
              Que se passe-t-il dans cette partie du monde ?
            </p>

            {/* Nom de la zone */}
            <div className="mb-2">
              <span className="text-lg font-bold text-slate-900 dark:text-white block truncate" title={zone.name}>
                {zone.name}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {zone.ocean} · {zone.displayLat}
              </span>
            </div>

            {/* Statut ENSO ou Particularité */}
            {isEnsoZone ? (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-cyan-500/10 text-cyan-800 dark:text-cyan-300 border border-cyan-500/20 mb-2.5">
                <Compass className="w-3.5 h-3.5" />
                <span>
                  {metrics.ensoStatus === 'el-nino'
                    ? 'Régime El Niño actif (eaux chaudes)'
                    : metrics.ensoStatus === 'la-nina'
                    ? 'Régime La Niña actif (eaux froides)'
                    : 'Régime ENSO Neutre'}
                </span>
              </div>
            ) : (
              <div className="inline-block px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 mb-2.5">
                Plage habituelle : {zone.typicalRange}
              </div>
            )}

            {/* Explication non-technique */}
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-3 line-clamp-3">
              {zone.scientificSignificance}
            </p>
          </div>

          {onJumpToExplorer && (
            <button
              onClick={onJumpToExplorer}
              className="w-full pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] font-semibold text-cyan-600 dark:text-cyan-400 hover:text-cyan-500 transition-colors cursor-pointer group"
            >
              <span>Changer de région dans l'explorateur</span>
              <ArrowDown className="w-3.5 h-3.5 group-hover:translate-y-0.5 transition-transform" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
