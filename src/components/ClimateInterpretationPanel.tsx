import React, { useMemo } from 'react';
import { GeographicZone, TimeRangeOption, SSTDataPoint, OceanMetrics } from '../types';
import {
  HelpCircle,
  TrendingUp,
  TrendingDown,
  Minus,
  AlertTriangle,
  CheckCircle2,
  Database,
  ExternalLink,
  BookOpen,
  Info,
  Flame,
  Snowflake,
  ShieldAlert,
  Compass,
  ArrowRight
} from 'lucide-react';

interface ClimateInterpretationPanelProps {
  data: SSTDataPoint[];
  metrics: OceanMetrics;
  zone: GeographicZone;
  timeRange: TimeRangeOption;
  dataSource: 'live' | 'cache' | 'fallback';
  lastUpdated: string | null;
  loading: boolean;
  onOpenEncyclopedia?: (termId?: string) => void;
}

export const ClimateInterpretationPanel: React.FC<ClimateInterpretationPanelProps> = ({
  data,
  metrics,
  zone,
  timeRange,
  dataSource,
  lastUpdated,
  loading,
  onOpenEncyclopedia
}) => {
  // 1. Détermination du point d'observation actuel
  const latestPoint = useMemo(() => {
    if (data.length === 0) return null;
    return data[data.length - 1];
  }, [data]);

  const currentAnom = latestPoint?.anom ?? metrics.currentAnom;
  const currentSST = latestPoint?.sst ?? metrics.currentSST;
  const recordDate = latestPoint?.date ?? metrics.recordDate;

  // Formatage de la date en français
  const formattedDate = useMemo(() => {
    if (!recordDate) return 'Date non spécifiée';
    try {
      const d = new Date(recordDate);
      return d.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch {
      return recordDate;
    }
  }, [recordDate]);

  // 2. Analyse statistique de tendance sur la série temporelle affichée
  const trendAnalysis = useMemo(() => {
    // Filtrer uniquement les points disposant d'une anomalie valide
    const validPoints = data.filter(
      (p): p is SSTDataPoint & { anom: number } => p.anom !== null && typeof p.anom === 'number' && !isNaN(p.anom)
    );
    if (validPoints.length < 5) return null;

    const t0 = validPoints[0].timestamp;
    const tn = validPoints[validPoints.length - 1].timestamp;
    const durationDays = (tn - t0) / (1000 * 60 * 60 * 24);
    const durationYears = durationDays / 365.25;

    // Calcul de régression linéaire sur l'anomalie
    let sumT = 0;
    let sumY = 0;
    let sumTY = 0;
    let sumT2 = 0;
    let sumY2 = 0;
    const n = validPoints.length;

    for (let i = 0; i < n; i++) {
      const t = (validPoints[i].timestamp - t0) / (1000 * 60 * 60 * 24 * 365.25); // t en années
      const y = validPoints[i].anom;
      sumT += t;
      sumY += y;
      sumTY += t * y;
      sumT2 += t * t;
      sumY2 += y * y;
    }

    const meanT = sumT / n;
    const meanY = sumY / n;
    const denom = sumT2 - n * meanT * meanT;

    if (Math.abs(denom) < 1e-7) return null;

    const slopePerYear = (sumTY - n * meanT * meanY) / denom;
    const slopePerDecade = slopePerYear * 10;

    const ssTotal = sumY2 - n * meanY * meanY;
    const ssRes = sumY2 - (sumY * sumY) / n - Math.pow(sumTY - n * meanT * meanY, 2) / denom;
    const r2 = ssTotal > 0.0001 ? Math.max(0, Math.min(1, 1 - ssRes / ssTotal)) : 0;

    // Détermination de la significativité
    const isShortTerm = durationDays <= 120 || (timeRange.days !== null && timeRange.days <= 90);
    const isMultiYear = durationYears >= 1.5;

    return {
      durationDays,
      durationYears,
      slopePerDecade,
      r2,
      isShortTerm,
      isMultiYear,
      pointsCount: n
    };
  }, [data, timeRange]);

  // 3. Typologie de l'anomalie thermique
  const anomalyStatus = useMemo(() => {
    if (currentAnom === null || currentAnom === undefined) {
      return {
        label: 'Donnée d\'anomalie absente',
        description: 'L\'anomalie est indisponible pour ce point d\'observation. Aucun diagnostic n\'est calculé.',
        tone: 'neutral',
        badgeBg: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
        borderColor: 'border-amber-500/40'
      };
    }

    if (currentAnom >= 1.5) {
      return {
        label: 'Forte anomalie chaude',
        description: 'L\'eau de surface est nettement plus chaude que la normale trentenaire.',
        tone: 'hot-extreme',
        badgeBg: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60',
        borderColor: 'border-rose-500/40'
      };
    }
    if (currentAnom >= 0.4) {
      return {
        label: 'Une eau plus chaude que la normale',
        description: 'Température supérieure à la référence climatologique pour cette période.',
        tone: 'hot',
        badgeBg: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
        borderColor: 'border-amber-500/40'
      };
    }
    if (currentAnom > -0.4) {
      return {
        label: 'Une température proche de la normale',
        description: 'La température observée est conforme à la climatologie de référence.',
        tone: 'normal',
        badgeBg: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60',
        borderColor: 'border-emerald-500/40'
      };
    }
    if (currentAnom > -1.5) {
      return {
        label: 'Une eau plus froide que la normale',
        description: 'Température inférieure à la référence climatologique pour cette période.',
        tone: 'cold',
        badgeBg: 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800/60',
        borderColor: 'border-sky-500/40'
      };
    }
    return {
      label: 'Forte anomalie froide',
      description: 'L\'eau de surface est nettement plus froide que la normale trentenaire.',
      tone: 'cold-extreme',
      badgeBg: 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800/60',
      borderColor: 'border-indigo-500/40'
    };
  }, [currentAnom]);

  return (
    <div
      id="climate-interpretation-panel"
      className="mb-8 rounded-2xl bg-white/90 dark:bg-[#0b1324]/90 backdrop-blur-md border border-slate-200/90 dark:border-cyan-500/25 shadow-xl dark:shadow-[0_15px_35px_rgba(0,0,0,0.6)] overflow-hidden transition-all"
    >
      {/* 1. Bandeau supérieur : Titre de la fonctionnalité + Statut de la source */}
      <div className="px-5 py-4 sm:px-6 bg-slate-50/80 dark:bg-[#0e172a]/90 border-b border-slate-200 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-cyan-500/10 dark:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center font-bold">
            <HelpCircle className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              Comprendre ce que l'on observe
              <span className="text-[11px] font-normal px-2 py-0.5 rounded-full bg-cyan-100 dark:bg-cyan-950/60 text-cyan-800 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800/50">
                Interprétation contextualisée
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Analyse pédagogique en temps réel calculée sur les données sélectionnées
            </p>
          </div>
        </div>

        {/* Statut de fiabilité des données (Live vs Cache vs Données simulées) */}
        <div className="flex items-center gap-2">
          {dataSource === 'fallback' ? (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-semibold">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>Données simulées (démo)</span>
            </div>
          ) : dataSource === 'cache' ? (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-sky-500/15 border border-sky-500/30 text-sky-700 dark:text-sky-400 text-xs font-medium">
              <Database className="w-3.5 h-3.5 shrink-0" />
              <span>Cache local navigateur</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>Télémesure NOAA OISST v2.1</span>
            </div>
          )}
        </div>
      </div>

      {/* 2. Message d'avertissement explicite si données simulées */}
      {dataSource === 'fallback' && (
        <div className="bg-amber-500/10 dark:bg-amber-950/40 border-b border-amber-300 dark:border-amber-800/60 px-5 py-3 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5 leading-relaxed">
            <p className="font-semibold text-amber-900 dark:text-amber-100">
              Données simulées — démonstration uniquement. La source NOAA est indisponible.
            </p>
            <p className="text-amber-800/90 dark:text-amber-300/80 text-[11px]">
              Les valeurs affichées ne sont pas des observations mesurées et ne doivent pas être utilisées pour tirer des conclusions climatiques. Les conclusions et diagnostics automatiques sont adaptés ou suspendus.
            </p>
          </div>
        </div>
      )}

      {/* 3. Bloc héro : État thermique & Valeur clé observée */}
      <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800/80 bg-gradient-to-br from-white via-slate-50/50 to-cyan-50/30 dark:from-[#0b1324] dark:via-[#0e1930] dark:to-[#071328]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              {dataSource === 'fallback' ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-700/60">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Données simulées (démonstration)
                </span>
              ) : (
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${anomalyStatus.badgeBg}`}>
                  {anomalyStatus.tone.startsWith('hot') ? (
                    <Flame className="w-3.5 h-3.5" />
                  ) : anomalyStatus.tone.startsWith('cold') ? (
                    <Snowflake className="w-3.5 h-3.5" />
                  ) : (
                    <Minus className="w-3.5 h-3.5" />
                  )}
                  {anomalyStatus.label}
                </span>
              )}
              <span className="text-xs text-slate-500 dark:text-slate-400">
                · Région : <strong className="text-slate-800 dark:text-slate-200">{zone.name}</strong>
              </span>
            </div>

            <div className="flex items-baseline gap-3">
              <span
                className={`tracking-tight ${
                  currentAnom !== null && currentAnom !== undefined
                    ? 'text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white'
                    : 'text-xl sm:text-2xl font-bold text-amber-600 dark:text-amber-400'
                }`}
              >
                {currentAnom !== null && currentAnom !== undefined
                  ? `${currentAnom >= 0 ? '+' : ''}${currentAnom.toFixed(2)} °C`
                  : 'Donnée absente'}
              </span>
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                ({dataSource === 'fallback' ? 'Température simulée : ' : 'Température moyenne estimée de la zone : '}
                <strong className="text-slate-700 dark:text-slate-200">
                  {currentSST !== null ? `${currentSST.toFixed(2)} °C` : '—'}
                </strong>
                )
              </span>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {dataSource === 'fallback'
                ? `Valeurs artificielles générées pour le ${formattedDate} à titre de démonstration technique.`
                : <>Écart thermique moyen estimé à la dernière date de données disponibles (<strong>{formattedDate}</strong>) par rapport à la climatologie trentenaire de référence <strong>1991–2020</strong> (moyenne régionale).</>}
            </p>
          </div>

          {/* Résumé rapide de la dynamique temporelle : désactivé si données simulées */}
          {dataSource === 'fallback' ? (
            <div className="bg-amber-500/10 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-700/50 rounded-xl p-3.5 min-w-[240px]">
              <div className="text-[11px] font-semibold text-amber-800 dark:text-amber-300 uppercase tracking-wider mb-1">
                Tendance de la série
              </div>
              <div className="text-xs font-bold text-amber-950 dark:text-amber-200">
                Désactivée (données simulées)
              </div>
              <p className="text-[11px] text-amber-800/80 dark:text-amber-400/80 mt-1">
                Aucune extrapolation climatique n'est calculée sur des données artificielles.
              </p>
            </div>
          ) : trendAnalysis && (
            <div className="bg-slate-100/80 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 rounded-xl p-3.5 min-w-[240px]">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                Tendance de la série ({timeRange.label})
              </div>
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                {trendAnalysis.isShortTerm ? (
                  <span className="text-slate-600 dark:text-slate-300">Fluctuation court terme</span>
                ) : trendAnalysis.slopePerDecade > 0.05 ? (
                  <>
                    <TrendingUp className="w-4 h-4 text-rose-500" />
                    <span className="text-rose-600 dark:text-rose-400">
                      +{trendAnalysis.slopePerDecade.toFixed(2)} °C / décennie
                    </span>
                  </>
                ) : trendAnalysis.slopePerDecade < -0.05 ? (
                  <>
                    <TrendingDown className="w-4 h-4 text-sky-500" />
                    <span className="text-sky-600 dark:text-sky-400">
                      {trendAnalysis.slopePerDecade.toFixed(2)} °C / décennie
                    </span>
                  </>
                ) : (
                  <>
                    <Minus className="w-4 h-4 text-emerald-500" />
                    <span className="text-emerald-600 dark:text-emerald-400">Stable (pente nulle)</span>
                  </>
                )}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {trendAnalysis.isShortTerm
                  ? 'Pas d\'extrapolation climatique sur < 90 jours'
                  : `Régression linéaire : R² = ${trendAnalysis.r2.toFixed(2)} (${trendAnalysis.pointsCount} points)`}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 4. Les 3 Volets Didactiques Clés : Que signifie cette valeur ? | Quel est le lien avec le climat ? | Contexte scientifique */}
      <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
        {/* Colonne 1 : Que signifie cette valeur ? */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold">
            <span className="w-6 h-6 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center text-xs">
              1
            </span>
            <h4>Que signifie cette valeur ?</h4>
          </div>

          <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/80 rounded-xl p-3.5">
            {dataSource === 'fallback' ? (
              <p className="text-amber-900 dark:text-amber-200">
                <strong>Données synthétiques pour la démonstration :</strong> Cette valeur ({currentSST !== null ? `${currentSST.toFixed(1)} °C` : '—'}, anomalie {currentAnom !== null ? `${currentAnom >= 0 ? '+' : ''}${currentAnom.toFixed(2)} °C` : '—'}) est générée artificiellement par des formules mathématiques simplifiées en raison de l'indisponibilité de la source NOAA. Elle ne correspond à aucune mesure satellitaire réelle.
              </p>
            ) : currentAnom === null || currentAnom === undefined ? (
              <p className="text-amber-800 dark:text-amber-300">
                L'anomalie de température est absente pour ce point de mesure. Conformément à la rigueur scientifique, aucune valeur nulle arbitraire n'est substituée et aucun diagnostic n'est calculé à partir de ce point.
              </p>
            ) : currentAnom >= 0.2 ? (
              <p>
                La température moyenne estimée de la zone ({currentSST?.toFixed(1)} °C) est supérieure de{' '}
                <strong className="text-amber-700 dark:text-amber-400 font-semibold">
                  +{Math.abs(currentAnom).toFixed(1)} °C
                </strong>{' '}
                à la normale de référence pour la période considérée. Cette moyenne spatiale indique une{' '}
                <strong className="text-slate-800 dark:text-slate-200">anomalie chaude régionale</strong>, issue des cellules échantillonnées sur l'ensemble du domaine, et non une mesure prise en un endroit précis. Elle ne suffit pas
                à déterminer si la région subit une <em>canicule marine</em> officielle (qui exige un dépassement du
                90ᵉ percentile pendant au moins 5 jours consécutifs).
              </p>
            ) : currentAnom <= -0.2 ? (
              <p>
                La température moyenne estimée de la zone ({currentSST?.toFixed(1)} °C) est inférieure de{' '}
                <strong className="text-sky-700 dark:text-sky-400 font-semibold">
                  -{Math.abs(currentAnom).toFixed(1)} °C
                </strong>{' '}
                à la température de référence trentenaire. Cette estimation régionale traduit une{' '}
                <strong className="text-slate-800 dark:text-slate-200">anomalie froide moyenne</strong> sur le domaine marin sélectionné. Cette
                baisse peut être induite par des remontées d'eaux profondes (upwellings), un régime éolien soutenu ou
                une phase océanique de refroidissement (telle que La Niña).
              </p>
            ) : (
              <p>
                La température moyenne estimée de la zone ({currentSST?.toFixed(1)} °C) est quasiment identique à la référence 1991–2020
                (écart négligeable de {currentAnom >= 0 ? '+' : ''}{currentAnom.toFixed(2)} °C sur le domaine). Cette valeur indique
                des conditions moyennes conformes à la saisonnalité trentenaire pour l'ensemble des cellules de la région sélectionnée.
              </p>
            )}
          </div>
        </div>

        {/* Colonne 2 : Quel est le lien avec le climat ? */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold">
            <span className="w-6 h-6 rounded-lg bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center text-xs">
              2
            </span>
            <h4>Quel est le lien avec le climat ?</h4>
          </div>

          <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/80 rounded-xl p-3.5">
            {dataSource === 'fallback' ? (
              <p className="text-amber-900 dark:text-amber-200">
                <strong>Conclusions climatiques suspendues :</strong> Les valeurs affichées n'étant pas des observations mesurées, aucune conclusion climatique, aucun diagnostic d'anomalie ni aucune extrapolation ne peut être déduite de cette simulation. Pour obtenir une analyse climatique rigoureuse, les mesures consolidées de la NOAA sont requises.
              </p>
            ) : trendAnalysis?.isShortTerm ? (
              <p>
                <strong className="text-slate-800 dark:text-slate-200">Échelle courte ({timeRange.label}) :</strong>{' '}
                Cette observation s'inscrit dans une fenêtre de court terme. Elle reflète l'état météorologique immédiat de l'océan
                et <strong className="text-amber-700 dark:text-amber-400">ne doit pas être confondue avec une tendance climatique de long terme</strong>.
                Pour évaluer un signal climatique réel, il est indispensable d'analyser plusieurs années ou décennies d'observations continues.
              </p>
            ) : trendAnalysis?.isMultiYear && trendAnalysis.slopePerDecade > 0.08 ? (
              <p>
                <strong className="text-slate-800 dark:text-slate-200">Signal pluriannuel confirmé :</strong>{' '}
                L'analyse statistique de la série observée ({timeRange.label}) met en évidence une tendance haussière de{' '}
                <strong className="text-rose-600 dark:text-rose-400">+{trendAnalysis.slopePerDecade.toFixed(2)} °C / décennie</strong>{' '}
                (R² = {trendAnalysis.r2.toFixed(2)}). Si des anomalies chaudes persistent ou se répètent, elles documentent
                directement l'accumulation d'énergie thermique dans l'océan superficiel, acteur majeur du système climatique planétaire.
              </p>
            ) : trendAnalysis?.isMultiYear && trendAnalysis.slopePerDecade < -0.08 ? (
              <p>
                <strong className="text-slate-800 dark:text-slate-200">Dynamique décennale négative :</strong>{' '}
                La série ({timeRange.label}) affiche une pente descendante de{' '}
                <strong className="text-sky-600 dark:text-sky-400">{trendAnalysis.slopePerDecade.toFixed(2)} °C / décennie</strong>{' '}
                (R² = {trendAnalysis.r2.toFixed(2)}). Cette dynamique traduit les cycles océaniques multidécennaux (cycles ENSO, PDO)
                ou une alternance naturelle qui module localement le réchauffement global.
              </p>
            ) : (
              <p>
                Si des anomalies chaudes persistent ou se répètent au fil des saisons, elles peuvent contribuer à documenter
                l'évolution du climat marin. Leur interprétation rigoureuse nécessite de tenir compte de la durée, de la saison et
                des variations naturelles propres à la région (<span className="italic">{zone.name}</span> : {zone.keyPhenomena}).
              </p>
            )}
          </div>
        </div>

        {/* Colonne 3 : Définitions et contexte scientifique */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold">
            <span className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-xs">
              3
            </span>
            <h4>Définitions et contexte scientifique</h4>
          </div>

          <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/80 rounded-xl p-3.5 space-y-2.5">
            <div className="space-y-1">
              <a
                href="https://oceanservice.noaa.gov/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between text-slate-700 dark:text-slate-200 hover:text-cyan-600 dark:hover:text-cyan-400 font-medium transition-colors group"
              >
                <span>Service océanique national de la NOAA</span>
                <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-cyan-500" />
              </a>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Fournisseur de l'analyse DOISST v2.1 à haute résolution spatiale.
              </p>
            </div>

            <div className="border-t border-slate-200 dark:border-slate-800/80 pt-2 space-y-1">
              <a
                href="https://wmo.int/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between text-slate-700 dark:text-slate-200 hover:text-cyan-600 dark:hover:text-cyan-400 font-medium transition-colors group"
              >
                <span>Normale OMM (1991–2020)</span>
                <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-cyan-500" />
              </a>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Période standardisée de référence sur 30 ans selon l'Organisation Météorologique Mondiale.
              </p>
            </div>

            {onOpenEncyclopedia && (
              <div className="border-t border-slate-200 dark:border-slate-800/80 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenEncyclopedia('anomalie')}
                  className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-medium transition-colors text-xs shadow-xs cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Consulter l'Encyclopédie Climat</span>
                  <ArrowRight className="w-3 h-3 ml-0.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
