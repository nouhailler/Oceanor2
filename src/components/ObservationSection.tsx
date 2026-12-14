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
  ArrowDown,
  Calendar,
  Clock,
  HelpCircle,
  AlertTriangle
} from 'lucide-react';

interface ObservationSectionProps {
  metrics: OceanMetrics;
  zone: GeographicZone;
  dataSource?: 'live' | 'cache' | 'fallback';
  onJumpToExplorer?: () => void;
}

export const ObservationSection: React.FC<ObservationSectionProps> = ({
  metrics,
  zone,
  dataSource = 'live',
  onJumpToExplorer
}) => {
  const isEnsoZone = zone.id === 'nino34' || zone.id === 'tropicalPacific';
  const ensoObs = metrics.ensoObservation;

  // Diagnostic verbal vulgarisé pour l'anomalie
  const anom = metrics.currentAnom;
  let anomStatusLabel = 'Conforme aux normales';
  let anomBadgeClass = 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20';

  if (dataSource === 'fallback') {
    anomStatusLabel = 'Données simulées (valeur non mesurée)';
    anomBadgeClass = 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30';
  } else if (anom !== null) {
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
  } else {
    anomStatusLabel = 'Donnée d\'anomalie absente (aucun diagnostic calculé)';
    anomBadgeClass = 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30';
  }

  // Diagnostic rigoureux pour l'évolution à court terme (fenêtre calendaire réelle)
  const daysSpan = metrics.comparisonDaysSpan ?? 30;
  const anomDiff = metrics.anomChange;
  const rawDiff = metrics.rawSstChange;
  const refDateStr = metrics.comparisonReferenceDate;
  const endDateStr = metrics.comparisonEndDate;

  const formatShortDate = (dStr: string | null) => {
    if (!dStr) return '';
    try {
      const d = new Date(dStr);
      return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    } catch {
      return dStr;
    }
  };

  const periodLabel = refDateStr && endDateStr
    ? `du ${formatShortDate(refDateStr)} au ${formatShortDate(endDateStr)} (${daysSpan}j)`
    : `sur ${daysSpan} jours réels`;

  // Diagnostic verbal pour l'évolution de l'anomalie (cycle saisonnier soustrait)
  let trendLabel = `Stabilité thermique vs normale (${daysSpan}j)`;
  let trendBadgeClass = 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700';

  if (dataSource === 'fallback') {
    trendLabel = 'Conclusions automatiques désactivées (données simulées)';
    trendBadgeClass = 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30';
  } else if (anomDiff !== null) {
    if (anomDiff >= 0.2) {
      trendLabel = `Dérive chaude marquée vs normale saisonnière (+${anomDiff.toFixed(2)}°C sur ${daysSpan}j)`;
      trendBadgeClass = 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30';
    } else if (anomDiff > 0.05) {
      trendLabel = `Légère dérive chaude vs normale saisonnière (+${anomDiff.toFixed(2)}°C sur ${daysSpan}j)`;
      trendBadgeClass = 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30';
    } else if (anomDiff <= -0.2) {
      trendLabel = `Dérive froide marquée vs normale saisonnière (${anomDiff.toFixed(2)}°C sur ${daysSpan}j)`;
      trendBadgeClass = 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-400 border-cyan-500/30';
    } else if (anomDiff < -0.05) {
      trendLabel = `Légère dérive froide vs normale saisonnière (${anomDiff.toFixed(2)}°C sur ${daysSpan}j)`;
      trendBadgeClass = 'bg-sky-500/15 text-sky-700 dark:text-sky-400 border-sky-500/30';
    } else {
      trendLabel = `Évolution conforme au rythme saisonnier normal (±0.05°C sur ${daysSpan}j)`;
      trendBadgeClass = 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30';
    }
  } else {
    trendLabel = 'Donnée d\'anomalie non disponible sur cette fenêtre';
    trendBadgeClass = 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30';
  }

  return (
    <section className="mb-14">
      <SectionHeader
        id="section-02"
        number="02 — CE QUE L'ON OBSERVE"
        title="L'état de l'océan en un coup d'œil"
        subtitle="Quatre repères indispensables pour comprendre immédiatement ce que vit la région marine sélectionnée aujourd'hui."
      />

      {/* Avertissement explicite si données simulées */}
      {dataSource === 'fallback' && (
        <div className="mb-4 p-3.5 rounded-xl bg-amber-500/10 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700/60 flex items-start gap-3 text-xs text-amber-950 dark:text-amber-200">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5 leading-relaxed">
            <p className="font-semibold text-amber-900 dark:text-amber-100">
              Données simulées — démonstration uniquement. La source NOAA est indisponible.
            </p>
            <p className="text-amber-800/90 dark:text-amber-300/80 text-[11px]">
              Les valeurs affichées ne sont pas des observations mesurées et ne doivent pas être utilisées pour tirer des conclusions climatiques. Les diagnostics automatiques sont adaptés ou suspendus.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* ========================================================
            1. Température moyenne estimée de la zone
            Question : Quelle est la température moyenne estimée sur l'ensemble de la zone ?
           ======================================================== */}
        <div className="bg-white dark:bg-[#0b1324] border border-slate-200 dark:border-slate-800/90 rounded-2xl p-5 shadow-xs hover:border-cyan-500/40 dark:hover:border-cyan-500/40 transition-all flex flex-col justify-between">
          <div>
            {/* Titre & Question */}
            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-400">
                  01 · Synthèse Régionale
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                  Température moyenne estimée de la zone
                </h3>
              </div>
              <div className="w-8 h-8 rounded-xl bg-cyan-500/10 dark:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
                <Thermometer className="w-4 h-4" />
              </div>
            </div>

            {/* Question centrale du brief */}
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 italic mb-3">
              Quelle est la température moyenne estimée sur l'ensemble de la zone ?
            </p>

            {/* Mesure principale */}
            <div className="flex items-baseline gap-2 mb-2">
              <span className="text-3xl sm:text-4xl font-extrabold font-mono tracking-tight text-slate-900 dark:text-white">
                {metrics.currentSST !== null ? metrics.currentSST.toFixed(2) : '—'}
              </span>
              <span className="text-base font-bold text-cyan-600 dark:text-cyan-400">°C</span>
            </div>

            {/* Explication non-technique : clarification moyenne spatiale vs point unique */}
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-3">
              Moyenne spatiale pondérée calculée sur l'ensemble des cellules de grille échantillonnées dans la région. Il s'agit d'une estimation régionale globale et non d'une mesure unique prise à un endroit précis.
            </p>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 gap-2">
            <span className="text-[10px] sm:text-[11px]">Dernière date de données disponibles :</span>
            <span className="font-mono font-medium text-slate-700 dark:text-slate-300 shrink-0">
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
                  Écart moyen à la normale
                </h3>
              </div>
              <div className="w-8 h-8 rounded-xl bg-rose-500/10 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <Activity className="w-4 h-4" />
              </div>
            </div>

            {/* Question centrale du brief */}
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 italic mb-3">
              L'eau de la zone est-elle en moyenne plus chaude ou plus froide que d'habitude ?
            </p>

            {/* Mesure principale */}
            <div className="flex items-baseline gap-2 mb-2">
              <span
                className={`font-mono tracking-tight ${
                  anom === null
                    ? 'text-xl sm:text-2xl font-bold text-amber-600 dark:text-amber-400 font-sans'
                    : anom > 0
                    ? 'text-3xl sm:text-4xl font-extrabold text-rose-600 dark:text-rose-400'
                    : anom < 0
                    ? 'text-3xl sm:text-4xl font-extrabold text-cyan-600 dark:text-cyan-400'
                    : 'text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white'
                }`}
              >
                {anom !== null ? `${anom > 0 ? '+' : ''}${anom.toFixed(2)}` : 'Non disponible'}
              </span>
              {anom !== null && (
                <span className="text-base font-bold text-rose-600 dark:text-rose-400">°C</span>
              )}
            </div>

            {/* Badge de diagnostic verbal */}
            <div
              className={`inline-block px-2.5 py-1 rounded-lg text-xs font-medium border mb-2.5 ${anomBadgeClass}`}
            >
              {anomStatusLabel}
            </div>

            {/* Explication non-technique */}
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-3">
              Moyenne spatiale des anomalies calculées sur toutes les mailles de la région par rapport à la normale trentenaire (1991–2020) pour ce jour. Un signe « + » indique une zone en moyenne plus chaude que la référence historique.
            </p>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>Réf. climatologique :</span>
            <span className="font-mono font-medium text-slate-700 dark:text-slate-300">Norme 1991–2020 (moyenne de zone)</span>
          </div>
        </div>

        {/* ========================================================
            3. Évolution dans le temps & Fluctuations récentes
            Question : S'agit-il d'un cycle saisonnier habituel ou d'une dérive anormale ?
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
                  Fluctuations à court terme
                </h3>
              </div>
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                {anomDiff !== null && anomDiff > 0.05 ? (
                  <TrendingUp className="w-4 h-4 text-rose-500" />
                ) : anomDiff !== null && anomDiff < -0.05 ? (
                  <TrendingDown className="w-4 h-4 text-cyan-500" />
                ) : (
                  <Minus className="w-4 h-4 text-slate-400" />
                )}
              </div>
            </div>

            {/* Question centrale du brief */}
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 italic mb-2.5">
              S'agit-il du cycle de saison ou d'une dérive anormale ?
            </p>

            {/* 1. Écart d'anomalie : Dérive par rapport à la normale saisonnière */}
            <div className="bg-slate-50 dark:bg-slate-900/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800/70 mb-2">
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <span className="text-[10px] uppercase font-mono font-bold text-slate-500 dark:text-slate-400 block">
                    Δ Anomalie (vs normale)
                  </span>
                  <span className="text-[11px] text-slate-400 dark:text-slate-500 block leading-tight">
                    Cycle saisonnier soustrait
                  </span>
                </div>
                <div className="text-right">
                  {anomDiff !== null ? (
                    <>
                      <span
                        className={`text-xl sm:text-2xl font-extrabold font-mono tracking-tight ${
                          anomDiff > 0.05
                            ? 'text-rose-600 dark:text-rose-400'
                            : anomDiff < -0.05
                            ? 'text-cyan-600 dark:text-cyan-400'
                            : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {anomDiff > 0 ? '+' : ''}{anomDiff.toFixed(2)}
                      </span>
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 ml-1">
                        °C
                      </span>
                    </>
                  ) : (
                    <span className="text-xs font-medium text-amber-600 dark:text-amber-400 font-sans">
                      Non disponible
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* 2. Variation brute de la température mesurée dans l'eau */}
            <div className="bg-slate-50 dark:bg-slate-900/40 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800/50 mb-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <span className="text-[10px] uppercase font-mono font-bold text-slate-500 dark:text-slate-400 block">
                    Δ Température Brute Moyenne (SST)
                  </span>
                  <span className="text-[11px] text-slate-400 dark:text-slate-500 block leading-tight">
                    Dont saisonnalité naturelle de zone
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold font-mono text-slate-700 dark:text-slate-300">
                    {rawDiff !== null ? `${rawDiff > 0 ? '+' : ''}${rawDiff.toFixed(2)} °C` : '—'}
                  </span>
                </div>
              </div>
            </div>

            {/* Fenêtre calendaire exacte comparée */}
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 font-mono mb-2">
              <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>Fenêtre : {periodLabel}</span>
            </div>

            {/* Diagnostic verbal */}
            <div className={`inline-block px-2.5 py-1 rounded-lg text-xs font-medium border mb-2.5 ${trendBadgeClass}`}>
              {trendLabel}
            </div>

            {/* Repère scientifique : Tendance pluriannuelle vs fluctuation court terme */}
            {dataSource === 'fallback' ? (
              <div className="bg-amber-500/10 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-700/50 rounded-xl p-2 text-xs mb-2">
                <span className="text-[10px] uppercase font-mono font-bold text-amber-800 dark:text-amber-300 block">
                  Tendance Climatique
                </span>
                <span className="text-xs font-semibold text-amber-950 dark:text-amber-200">
                  Désactivée (données simulées)
                </span>
                <span className="text-[10px] text-amber-800/80 dark:text-amber-400/80 block mt-0.5">
                  Aucune régression calculée sur simulation
                </span>
              </div>
            ) : metrics.longTermTrendSlopePerDecade !== null ? (
              <div className="bg-cyan-50/50 dark:bg-cyan-950/20 border border-cyan-200/60 dark:border-cyan-900/40 rounded-xl p-2 text-xs mb-2">
                <span className="text-[10px] uppercase font-mono font-bold text-cyan-800 dark:text-cyan-400 block">
                  Tendance Climatique Séculaire
                </span>
                <span className="font-mono font-bold text-cyan-900 dark:text-cyan-200">
                  {metrics.longTermTrendSlopePerDecade > 0 ? '+' : ''}{metrics.longTermTrendSlopePerDecade.toFixed(2)} °C / décennie
                </span>
                <span className="text-[10px] text-cyan-700 dark:text-cyan-400 block mt-0.5">
                  Régression pluriannuelle sur l'anomalie
                </span>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 dark:bg-slate-800/40 p-2 rounded-xl mb-2">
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
            )}
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5">
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
              {dataSource === 'fallback' ? (
                <><strong>Rigueur scientifique :</strong> les données affichées étant artificielles suite à l'indisponibilité des serveurs NOAA, aucun calcul d'évolution ou de tendance climatique n'est calculé.</>
              ) : (
                <><strong>Rigueur scientifique :</strong> une variation sur {daysSpan} jours est une fluctuation à court terme (météorologique ou saisonnière). Pour distinguer la variabilité saisonnière des changements persistants, comparez deux périodes de même saison.</>
              )}
            </p>
            {onJumpToExplorer && (
              <button
                onClick={onJumpToExplorer}
                className="text-[11px] font-semibold text-cyan-600 dark:text-cyan-400 hover:text-cyan-500 transition-colors cursor-pointer flex items-center gap-1 group pt-1"
              >
                <span>Comparer deux périodes de même saison</span>
                <ArrowDown className="w-3.5 h-3.5 group-hover:translate-y-0.5 transition-transform" />
              </button>
            )}
          </div>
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

            {/* Statut ENSO ou Particularité : Distinction rigoureuse Observation vs Interprétation vs Diagnostic ONI */}
            {dataSource === 'fallback' ? (
              <div className="space-y-1.5 mb-3 bg-amber-500/10 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700/60 rounded-xl p-2.5 text-xs text-amber-950 dark:text-amber-200">
                <div className="flex items-center gap-1.5 font-semibold text-amber-900 dark:text-amber-100 text-[11px]">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>Diagnostic automatique désactivé</span>
                </div>
                <p className="text-[10px] text-amber-800/90 dark:text-amber-300/80 leading-tight">
                  Les valeurs affichées étant synthétiques et non mesurées, aucun diagnostic ENSO officiel (indice ONI) ni anomalie opérationnelle ne peut être déduit de cette simulation.
                </p>
              </div>
            ) : zone.id === 'nino34' ? (
              <div className="space-y-2 mb-3 bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 rounded-xl p-2.5 text-xs">
                {/* 1. Anomalie moyenne de la zone */}
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Anomalie moyenne estimée (dernière date) :</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {metrics.currentAnom !== null
                      ? `${metrics.currentAnom >= 0 ? '+' : ''}${metrics.currentAnom.toFixed(2)} °C`
                      : '—'}
                  </span>
                </div>

                {/* 2. Interprétation */}
                <div className="flex items-start gap-1.5">
                  <span className="text-slate-500 dark:text-slate-400 text-[11px] shrink-0">Interprétation :</span>
                  <span
                    className={`font-semibold text-[11px] ${
                      ensoObs?.interpretation === 'compatible-chaud'
                        ? 'text-amber-700 dark:text-amber-400'
                        : ensoObs?.interpretation === 'compatible-froid'
                        ? 'text-sky-700 dark:text-sky-400'
                        : 'text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    {ensoObs?.interpretation === 'compatible-chaud'
                      ? 'Compatible phase chaude'
                      : ensoObs?.interpretation === 'compatible-froid'
                      ? 'Compatible phase froide'
                      : 'Plage neutre (±0.5 °C)'}
                  </span>
                </div>

                {/* 3. Suivi opérationnel (Indice ONI - 3 mois glissants) */}
                {ensoObs && typeof ensoObs.threeMonthMeanAnom === 'number' && (
                  <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-amber-500/20">
                    <span className="text-slate-500 dark:text-slate-400">Moyenne glissante ~90j (ONI) :</span>
                    <span className="font-mono font-bold text-amber-700 dark:text-amber-400">
                      {ensoObs.threeMonthMeanAnom > 0 ? '+' : ''}
                      {ensoObs.threeMonthMeanAnom.toFixed(2)} °C
                    </span>
                  </div>
                )}

                {/* Diagnostic ENSO officiel (rappel méthodologique) */}
                <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight pt-1 border-t border-amber-500/15">
                  <strong>Diagnostic ENSO officiel :</strong> requiert un indice ONI (moyenne sur 3 mois glissants) ≥ ±0,5 °C pendant 5 saisons consécutives (critère de persistance). Une anomalie moyenne estimée à une date unique ne constitue pas un diagnostic officiel.
                </div>
              </div>
            ) : zone.id === 'tropicalPacific' ? (
              <div className="space-y-1.5 mb-2.5 bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-600 dark:text-slate-300 font-medium">Grand Bassin Pacifique Tropical</span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">{zone.typicalRange}</span>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                  <strong>Note méthodologique :</strong> Les seuils d'alerte de la boîte Niño 3.4 (±0,5 °C) ne s'appliquent pas directement à la moyenne globale du Pacifique tropical (20°S–20°N).
                </p>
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
