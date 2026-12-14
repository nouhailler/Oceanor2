import React from 'react';
import { GeographicZone, TimeRangeOption, SSTDataPoint, OceanMetrics } from '../types';
import { SectionHeader } from './SectionHeader';
import { Controls } from './Controls';
import { ClimateInterpretationPanel } from './ClimateInterpretationPanel';
import { OceanChart } from './OceanChart';
import { WorldOceanAnomalyMap } from './WorldOceanAnomalyMap';
import { SeasonalComparisonPanel } from './SeasonalComparisonPanel';
import { InfoTooltip } from './InfoTooltip';
import { Database, Globe, Compass, Shield, Scale } from 'lucide-react';

interface DataExplorerSectionProps {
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
  data: SSTDataPoint[];
  metrics: OceanMetrics;
  currentZoneConfig: GeographicZone;
  currentTimeConfig: TimeRangeOption;
  isOffline: boolean;
  theme: 'dark' | 'light';
  onOpenEncyclopedia?: (termId?: string) => void;
}

export const DataExplorerSection: React.FC<DataExplorerSectionProps> = ({
  zones,
  selectedZone,
  onZoneChange,
  timeRanges,
  selectedTimeRange,
  onTimeRangeChange,
  onRefresh,
  loading,
  dataSource,
  lastUpdated,
  data,
  metrics,
  currentZoneConfig,
  currentTimeConfig,
  isOffline,
  theme,
  onOpenEncyclopedia
}) => {
  const [explorerView, setExplorerView] = React.useState<'both' | 'chart' | 'map' | 'comparison'>('both');

  return (
    <section id="section-04" className="mb-14 scroll-mt-20">
      <SectionHeader
        number="04 — EXPLORER LES DONNÉES"
        title="Plongez dans les observations"
        subtitle="Choisissez une région, une période et observez les températures ainsi que leurs écarts à la normale climatique."
      />

      {/* 1. Panneau de commande (Zones, Fenêtres temporelles, Statut source) */}
      <Controls
        zones={zones}
        selectedZone={selectedZone}
        onZoneChange={onZoneChange}
        timeRanges={timeRanges}
        selectedTimeRange={selectedTimeRange}
        onTimeRangeChange={onTimeRangeChange}
        onRefresh={onRefresh}
        loading={loading}
        dataSource={dataSource}
        lastUpdated={lastUpdated}
      />

      {/* 2. Panneau d'interprétation climatique contextualisé : « Que signifie cette observation ? » */}
      <ClimateInterpretationPanel
        data={data}
        metrics={metrics}
        zone={currentZoneConfig}
        timeRange={currentTimeConfig}
        dataSource={dataSource}
        lastUpdated={lastUpdated}
        loading={loading}
        onOpenEncyclopedia={onOpenEncyclopedia}
      />

      {/* 3. Sélecteur de mode de visualisation */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#0b1324] border border-slate-200 dark:border-slate-800 rounded-xl p-2 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
          <span className="text-slate-500 dark:text-slate-400 mr-1.5 hidden sm:inline">Visualisation :</span>
          <button
            onClick={() => setExplorerView('both')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              explorerView === 'both'
                ? 'bg-cyan-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <span>⚡ Vue Complète</span>
          </button>
          <button
            onClick={() => setExplorerView('comparison')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              explorerView === 'comparison'
                ? 'bg-cyan-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Scale className="w-3.5 h-3.5 text-cyan-400" />
            <span>Comparateur de Périodes (Iso-Saisonnier)</span>
          </button>
          <button
            onClick={() => setExplorerView('chart')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              explorerView === 'chart'
                ? 'bg-cyan-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <span>📈 Graphique Temporel</span>
          </button>
          <button
            onClick={() => setExplorerView('map')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              explorerView === 'map'
                ? 'bg-cyan-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Carte Mondiale</span>
          </button>
        </div>

        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
          Région sélectionnée : <span className="font-semibold text-cyan-600 dark:text-cyan-400">{currentZoneConfig.name}</span>
        </div>
      </div>

      {/* 4. Comparateur de Deux Périodes de Même Saison (Iso-Saisonnier) */}
      {(explorerView === 'comparison' || explorerView === 'both') && (
        <SeasonalComparisonPanel
          zone={currentZoneConfig}
          currentData={data}
          theme={theme}
          onOpenEncyclopedia={onOpenEncyclopedia}
        />
      )}

      {/* 5. Carte Mondiale des Anomalies Océaniques */}
      {(explorerView === 'map' || explorerView === 'both') && (
        <div className="mb-6">
          <WorldOceanAnomalyMap
            zones={zones}
            selectedZone={selectedZone}
            onSelectZone={onZoneChange}
            theme={theme}
            onOpenEncyclopedia={onOpenEncyclopedia}
          />
        </div>
      )}

      {/* 6. Graphique Canvas interactif Haute Précision */}
      {(explorerView === 'chart' || explorerView === 'both') && (
        <OceanChart
          data={data}
          zone={currentZoneConfig}
          timeRange={currentTimeConfig}
          loading={loading}
          isOffline={isOffline}
          theme={theme}
          dataSource={dataSource}
        />
      )}

      {/* 3. Piliers scientifiques et méthodologie technique */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs text-slate-600 dark:text-slate-400">
        <div className="bg-white dark:bg-[#0b1220]/60 border border-slate-200 dark:border-slate-800/80 rounded-xl p-4 relative group shadow-xs dark:shadow-none transition-colors">
          <div className="flex items-center justify-between text-slate-900 dark:text-slate-200 font-semibold mb-1.5">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              <span>Capteurs & Méthode</span>
            </div>
            <InfoTooltip
              title="Technologie NOAA OISST v2.1"
              content="L'analyse DOISST (Daily Optimum Interpolation) fusionne les radiomètres infrarouges AVHRR montés sur satellites polaires avec le réseau mondial de 4 000 bouées dérivantes Argo et de navires marchands."
              scientificFormula="Résolution spatiale : 0.25° (~27 km) · Fréquence : Journalière"
              impact="L'interpolation statistique comble les zones masquées par les nuages tout en corrigeant les dérives des capteurs satellites."
              placement="auto"
            />
          </div>
          <p className="leading-relaxed">
            Optimum Interpolation SST v2.1 agrégé au pas de 0.25° par la NOAA NCEI.
            Combinaison AVHRR et bouées dérivantes in situ.
          </p>
        </div>

        <div className="bg-white dark:bg-[#0b1220]/60 border border-slate-200 dark:border-slate-800/80 rounded-xl p-4 relative group shadow-xs dark:shadow-none transition-colors">
          <div className="flex items-center justify-between text-slate-900 dark:text-slate-200 font-semibold mb-1.5">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Norme OMM 1991–2020</span>
            </div>
            <InfoTooltip
              title="Baseline Climatologique Trentenaire"
              content="L'Organisation Météorologique Mondiale (OMM) actualise les périodes de référence tous les dix ans. 1991–2020 remplace l'ancienne baseline 1981–2010 pour mieux refléter les conditions climatiques contemporaines."
              scientificFormula="Norme de référence : 1er Janvier 1991 au 31 Décembre 2020"
              impact="Permet de distinguer les canicules marines exceptionnelles du réchauffement séculaire de fond."
              placement="auto"
            />
          </div>
          <p className="leading-relaxed">
            Norme officielle calculée pour chaque jour calendaire sur 30 ans.
            L'anomalie reflète directement l'écart à cette climatologie.
          </p>
        </div>

        <div className="bg-white dark:bg-[#0b1220]/60 border border-slate-200 dark:border-slate-800/80 rounded-xl p-4 relative group shadow-xs dark:shadow-none transition-colors">
          <div className="flex items-center justify-between text-slate-900 dark:text-slate-200 font-semibold mb-1.5">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>Surveillance ENSO</span>
            </div>
            <InfoTooltip
              title="L'Oscillation Australe ENSO"
              content="Le couplage océan-atmosphère le plus puissant de la planète. L'indice ONI dans la zone Niño 3.4 pilote le déclenchement des alertes mondiales El Niño et La Niña pour l'agriculture, l'énergie et la sécurité civile."
              scientificFormula="Diagnostic officiel ONI : |Moyenne 3 mois| ≥ 0.5°C pendant au moins 5 saisons glissantes"
              impact="Conditionne les feux de forêts en Amazonie/Australie, les cyclones dans les Caraïbes et les hivers en Amérique."
              placement="auto"
            />
          </div>
          <p className="leading-relaxed">
            Surveillance continue de la boîte de référence Niño 3.4.
            Anomalies ponctuelles et suivi de l'indice opérationnel ONI.
          </p>
        </div>

        <div className="bg-white dark:bg-[#0b1220]/60 border border-slate-200 dark:border-slate-800/80 rounded-xl p-4 relative group shadow-xs dark:shadow-none transition-colors">
          <div className="flex items-center justify-between text-slate-900 dark:text-slate-200 font-semibold mb-1.5">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <span>Architecture Cloudflare</span>
            </div>
            <InfoTooltip
              title="Déploiement Cloudflare & PWA"
              content="L'application est conçue pour être servie depuis la racine (/) sans dépendre de GitHub Pages. Les requêtes ERDDAP sont accélérées par Cloudflare Pages Functions avec mise en cache edge."
              scientificFormula="Edge Functions : functions/api/ · Cache PWA : Service Worker"
              impact="Temps de réponse instantané pour les utilisateurs du monde entier et consultation possible hors-ligne."
              placement="auto"
            />
          </div>
          <p className="leading-relaxed">
            Compatible Cloudflare Pages & Workers sans GitHub Pages.
            Fonctions Edge prêtes et support PWA hors-ligne actif.
          </p>
        </div>
      </div>
    </section>
  );
};
