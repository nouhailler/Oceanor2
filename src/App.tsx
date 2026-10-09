/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useOceanData } from './hooks/useOceanData';
import { Header } from './components/Header';
import { Controls } from './components/Controls';
import { MetricsCards } from './components/MetricsCards';
import { OceanChart } from './components/OceanChart';
import { AboutModal } from './components/AboutModal';
import { ClimateEncyclopediaModal } from './components/ClimateEncyclopediaModal';
import { InfoTooltip } from './components/InfoTooltip';
import { ConnectivityNotice } from './components/ConnectivityNotice';
import { AlertTriangle, Database, Info, Globe, Shield, Compass, BookOpen, ArrowRight } from 'lucide-react';

export default function App() {
  const {
    data,
    loading,
    error,
    dataSource,
    lastUpdated,
    isOffline,
    selectedZone,
    selectedTimeRange,
    setSelectedZone,
    setSelectedTimeRange,
    metrics,
    refresh,
    zones,
    timeRanges
  } = useOceanData('nino34', '5years');

  const [pwaPrompt, setPwaPrompt] = useState<any>(null);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isEncyclopediaOpen, setIsEncyclopediaOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('oceanor-theme');
      if (saved === 'light' || saved === 'dark') return saved;
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        return 'light';
      }
    }
    return 'dark';
  });

  // Synchronisation du thème avec l'élément <html> racine
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
    }
    localStorage.setItem('oceanor-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Enregistrement propre du Service Worker (scope racine / pour Cloudflare)
  useEffect(() => {
    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then((reg) => {
          console.log('[Oceanor] Service Worker actif (scope /)', reg.scope);
        })
        .catch((err) => {
          console.warn('[Oceanor] Erreur enregistrement SW:', err);
        });
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setPwaPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleInstallPWA = async () => {
    if (!pwaPrompt) return;
    pwaPrompt.prompt();
    const { outcome } = await pwaPrompt.userChoice;
    if (outcome === 'accepted') {
      console.log('[Oceanor] PWA installée avec succès');
    }
    setPwaPrompt(null);
  };

  const currentZoneConfig = zones[selectedZone] || zones.nino34;
  const currentTimeConfig = timeRanges[selectedTimeRange] || timeRanges['5years'];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070b14] text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      {/* 1. Barre de navigation supérieure */}
      <Header
        isOffline={isOffline}
        onOpenAbout={() => setIsAboutOpen(true)}
        onOpenEncyclopedia={() => setIsEncyclopediaOpen(true)}
        pwaPrompt={pwaPrompt}
        onInstallPWA={handleInstallPWA}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* 2. Corps principal */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Notice vulgarisée si la connexion NOAA est occupée */}
        {error && (
          <ConnectivityNotice onRetry={refresh} loading={loading} />
        )}

        {/* Panneau de contrôle (Zones & Fenêtres temporelles) */}
        <Controls
          zones={zones}
          selectedZone={selectedZone}
          onZoneChange={setSelectedZone}
          timeRanges={timeRanges}
          selectedTimeRange={selectedTimeRange}
          onTimeRangeChange={setSelectedTimeRange}
          onRefresh={refresh}
          loading={loading}
          dataSource={dataSource}
          lastUpdated={lastUpdated}
        />

        {/* Métriques clés & KPIs */}
        <MetricsCards metrics={metrics} zone={currentZoneConfig} />

        {/* Graphique principal Canvas Haute Précision */}
        <OceanChart
          data={data}
          zone={currentZoneConfig}
          timeRange={currentTimeConfig}
          loading={loading}
          isOffline={isOffline}
          theme={theme}
        />

        {/* Section explicative contextuelle avec infobulles approfondies */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs text-slate-600 dark:text-slate-400">
          <div className="bg-white dark:bg-[#0b1220]/60 border border-slate-200 dark:border-slate-800/80 rounded-xl p-4 relative group shadow-xs dark:shadow-none transition-colors">
            <div className="flex items-center justify-between text-slate-900 dark:text-slate-200 font-semibold mb-1.5">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                <span>Capteurs & Méthode</span>
              </div>
              <InfoTooltip
                title="Technologie NOAA OISST v2.1"
                content="L'analyse DOISST (Daily Optimum Interpolation) fusionne les radiomètres infrarouges AVHRR montés sur satellites polaires avec le réseau mondial de 4000 bouées dérivantes Argo et de navires marchands."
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
                scientificFormula="Seuil d'alerte : |Anomalie| ≥ 0.5°C pendant 5 saisons glissantes"
                impact="Conditionne les feux de forêts en Amazonie/Australie, les cyclones dans les Caraïbes et les hivers en Amérique."
                placement="auto"
              />
            </div>
            <p className="leading-relaxed">
              Surveillance continue de la thermocline du Pacifique équatorial.
              Régimes El Niño (réchauffement) et La Niña (refroidissement).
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

        {/* Bannière d'accès direct à l'Encyclopédie Climatique */}
        <div className="mt-6 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-indigo-500/10 dark:from-cyan-950/40 dark:via-blue-950/30 dark:to-slate-900 border border-cyan-500/30 dark:border-cyan-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 dark:bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                <span>Encyclopédie & Glossaire Climatique Océanique</span>
                <span className="text-[10px] font-mono uppercase bg-cyan-500/10 dark:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 px-2 py-0.5 rounded-full border border-cyan-500/20">
                  18 Notions
                </span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Besoin d'approfondir ? Découvrez la définition complète de la SST, des anomalies, du phénomène El Niño, des bouées Argo et de l'AMOC.
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsEncyclopediaOpen(true)}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-semibold shadow-xs transition-all cursor-pointer shrink-0"
          >
            <span>Consulter le Glossaire</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </main>

      {/* 3. Pied de page */}
      <footer className="border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#070b14] py-6 text-xs text-slate-500 dark:text-slate-500 text-center transition-colors">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <span className="font-semibold text-slate-700 dark:text-slate-400">Oceanor</span> · Dashboard OISST v2.1 NOAA CoastWatch
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsEncyclopediaOpen(true)}
              className="text-cyan-600 dark:text-cyan-400 hover:text-cyan-500 dark:hover:text-cyan-300 font-medium transition-colors cursor-pointer"
            >
              Encyclopédie & Glossaire
            </button>
            <span>·</span>
            <button
              onClick={() => setIsAboutOpen(true)}
              className="hover:text-slate-800 dark:hover:text-slate-300 transition-colors cursor-pointer"
            >
              Documentation & Méthodologie
            </button>
            <span>·</span>
            <a
              href="https://coastwatch.pfeg.noaa.gov/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-800 dark:hover:text-slate-300 transition-colors"
            >
              Portail NOAA ERDDAP
            </a>
          </div>
        </div>
      </footer>

      {/* Modal Méthodologie */}
      <AboutModal isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} />

      {/* Modal Encyclopédie & Glossaire Climatique */}
      <ClimateEncyclopediaModal
        isOpen={isEncyclopediaOpen}
        onClose={() => setIsEncyclopediaOpen(false)}
      />
    </div>
  );
}
