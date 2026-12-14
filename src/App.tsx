/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useOceanData } from './hooks/useOceanData';
import { useAppUpdater } from './hooks/useAppUpdater';
import { Header } from './components/Header';
import { IntroductionSection } from './components/IntroductionSection';
import { ObservationSection } from './components/ObservationSection';
import { ClimateUnderstandingSection } from './components/ClimateUnderstandingSection';
import { DataExplorerSection } from './components/DataExplorerSection';
import { AboutModal } from './components/AboutModal';
import { ClimateEncyclopediaModal } from './components/ClimateEncyclopediaModal';
import { HamburgerMenu } from './components/HamburgerMenu';
import { SystemSettingsModal } from './components/SystemSettingsModal';
import { LegalOnboardingModal } from './components/LegalOnboardingModal';
import { ContextualTour } from './components/ContextualTour';
import { InstallAppModal } from './components/InstallAppModal';
import { UpdateNotificationToast } from './components/UpdateNotificationToast';
import { ConnectivityNotice } from './components/ConnectivityNotice';
import { DebugModal } from './components/DebugModal';
import { BookOpen, Compass, Layers, Eye, ArrowUp, Scale, Settings, Bug } from 'lucide-react';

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

  // Système de mise à jour de l'application
  const {
    currentVersion,
    releaseDate,
    lastCheckDate,
    isChecking: isCheckingUpdates,
    updateAvailable,
    remoteInfo,
    statusMessage: updateStatusMessage,
    autoUpdateEnabled,
    setAutoUpdateEnabled,
    checkForUpdates,
    forceUpdate,
    applyUpdate,
    dismissNotification
  } = useAppUpdater();

  const [pwaPrompt, setPwaPrompt] = useState<any>(null);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isEncyclopediaOpen, setIsEncyclopediaOpen] = useState(false);
  const [isHamburgerOpen, setIsHamburgerOpen] = useState(false);
  const [isSystemSettingsOpen, setIsSystemSettingsOpen] = useState(false);
  const [isLegalOpen, setIsLegalOpen] = useState(false);
  const [isTourActive, setIsTourActive] = useState(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [isDebugOpen, setIsDebugOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        return new URLSearchParams(window.location.search).has('debug');
      } catch (_) {}
    }
    return false;
  });
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('oceanor-theme');
        if (saved === 'light' || saved === 'dark') return saved;
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
          return 'light';
        }
      } catch (_) {}
    }
    return 'dark';
  });

  // Vérification de l'acceptation légale au premier lancement
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const legalAccepted = localStorage.getItem('oceanor-legal-accepted');
        if (legalAccepted !== 'true') {
          setIsLegalOpen(true);
        }
      } catch (_) {}
    }
  }, []);

  const handleAcceptLegal = (startTour: boolean = false) => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('oceanor-legal-accepted', 'true');
      } catch (_) {}
    }
    setIsLegalOpen(false);
    if (startTour) {
      setTimeout(() => {
        setIsTourActive(true);
      }, 300);
    }
  };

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
    try {
      localStorage.setItem('oceanor-theme', theme);
    } catch (_) {}
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Suivi du défilement pour le bouton retour en haut
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Enregistrement sécurisé du Service Worker (uniquement en prod hors-iframe)
  useEffect(() => {
    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
      const isIframe = window.self !== window.top;
      const isDevOrPreview =
        window.location.hostname === 'localhost' ||
        window.location.hostname.includes('run.app') ||
        import.meta.env.DEV;

      if (isIframe || isDevOrPreview) {
        // En iframe de preview ou développement, purger les anciens Service Workers pour éviter l'écran blanc
        navigator.serviceWorker.getRegistrations().then((regs) => {
          regs.forEach((r) => r.unregister());
        }).catch(() => {});
      } else {
        navigator.serviceWorker
          .register('/sw.js', { scope: '/' })
          .then((reg) => {
            console.log('[Oceanor] Service Worker actif (scope /)', reg.scope);
          })
          .catch((err) => {
            console.warn('[Oceanor] Erreur enregistrement SW:', err);
          });
      }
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

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const currentZoneConfig = zones[selectedZone] || zones.nino34;
  const currentTimeConfig = timeRanges[selectedTimeRange] || timeRanges['5years'];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070b14] text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      {/* 1. Barre de navigation supérieure */}
      <Header
        isOffline={isOffline}
        onOpenHamburger={() => setIsHamburgerOpen(true)}
        onOpenAbout={() => setIsAboutOpen(true)}
        onOpenEncyclopedia={() => setIsEncyclopediaOpen(true)}
        onOpenSystemSettings={() => setIsSystemSettingsOpen(true)}
        onOpenInstallModal={() => setIsInstallModalOpen(true)}
        pwaPrompt={pwaPrompt}
        onInstallPWA={handleInstallPWA}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* Barre de navigation rapide entre les 4 sections */}
      <div className="border-b border-slate-200/80 dark:border-slate-800/80 bg-white/70 dark:bg-[#070b14]/70 backdrop-blur-md sticky top-16 z-30 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 overflow-x-auto no-scrollbar flex items-center justify-between gap-4">
          <nav className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={() => scrollToSection('section-01')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
            >
              01 · Introduction
            </button>
            <span className="text-slate-300 dark:text-slate-700 text-xs">/</span>
            <button
              onClick={() => scrollToSection('section-02')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
            >
              02 · Ce que l'on observe
            </button>
            <span className="text-slate-300 dark:text-slate-700 text-xs">/</span>
            <button
              onClick={() => scrollToSection('section-03')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
            >
              03 · Comprendre le climat
            </button>
            <span className="text-slate-300 dark:text-slate-700 text-xs">/</span>
            <button
              onClick={() => scrollToSection('section-04')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-cyan-700 dark:text-cyan-400 bg-cyan-500/10 hover:bg-cyan-500/20 rounded-lg transition-colors cursor-pointer"
            >
              04 · Explorer les données
            </button>
          </nav>

          <div className="hidden md:flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 shrink-0">
            <span>Région active :</span>
            <span className="font-semibold text-slate-900 dark:text-slate-200">
              {currentZoneConfig.name}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Corps principal de l'application orchestré en 4 étapes */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Notice si la connexion NOAA est occupée */}
        {error && <ConnectivityNotice onRetry={refresh} loading={loading} />}

        {/* 01 — INTRODUCTION */}
        <IntroductionSection
          selectedZoneName={currentZoneConfig.name}
          onExploreDataClick={() => scrollToSection('section-04')}
          onOpenEncyclopedia={() => setIsEncyclopediaOpen(true)}
        />

        {/* 02 — CE QUE L'ON OBSERVE */}
        <ObservationSection
          metrics={metrics}
          zone={currentZoneConfig}
          dataSource={dataSource}
          onJumpToExplorer={() => scrollToSection('section-04')}
        />

        {/* 03 — COMPRENDRE LE LIEN CLIMATIQUE */}
        <ClimateUnderstandingSection
          theme={theme}
          onOpenEncyclopedia={(termId?: string) => setIsEncyclopediaOpen(true)}
        />

        {/* 04 — EXPLORER LES DONNÉES */}
        <DataExplorerSection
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
          data={data}
          metrics={metrics}
          currentZoneConfig={currentZoneConfig}
          currentTimeConfig={currentTimeConfig}
          isOffline={isOffline}
          theme={theme}
          onOpenEncyclopedia={() => setIsEncyclopediaOpen(true)}
        />
      </main>

      {/* Bouton flottant retour en haut */}
      {showScrollTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-6 right-6 z-40 p-3 rounded-2xl bg-cyan-600 hover:bg-cyan-500 text-white shadow-xl hover:shadow-cyan-500/25 transition-all cursor-pointer animate-fade-in"
          title="Remonter en haut de page"
          aria-label="Remonter en haut de page"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}

      {/* 3. Pied de page */}
      <footer className="border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#070b14] py-8 text-xs text-slate-500 dark:text-slate-500 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-left">
            <span className="font-semibold text-slate-800 dark:text-slate-300">Oceanor</span> · Dashboard OISST v2.1 NOAA CoastWatch & ERDDAP
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
              Surveillance des températures de surface de la mer, normales climatiques 1991–2020 et vulgarisation climatique.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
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
            <button
              onClick={() => setIsLegalOpen(true)}
              className="hover:text-slate-800 dark:hover:text-slate-300 transition-colors cursor-pointer"
            >
              Mentions Légales & Non-Responsabilité
            </button>
            <span>·</span>
            <button
              onClick={() => setIsSystemSettingsOpen(true)}
              className="hover:text-slate-800 dark:hover:text-slate-300 transition-colors cursor-pointer"
            >
              Paramètres Système
            </button>
            <span>·</span>
            {/* Bouton Debug / Diagnostic demandé par l'utilisateur */}
            <button
              onClick={() => setIsDebugOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 hover:text-cyan-500 dark:hover:text-cyan-300 font-medium transition-all cursor-pointer border border-cyan-500/30"
              title="Afficher les logs de diagnostic (Network status, SW state, storage quota)"
            >
              <Bug className="w-3.5 h-3.5" />
              <span>Debug</span>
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

      {/* Menu Hamburger catégorisé */}
      <HamburgerMenu
        isOpen={isHamburgerOpen}
        onClose={() => setIsHamburgerOpen(false)}
        onNavigateToSection={scrollToSection}
        zones={zones}
        selectedZone={selectedZone}
        onSelectZone={setSelectedZone}
        timeRanges={timeRanges}
        selectedTimeRange={selectedTimeRange}
        onSelectTimeRange={setSelectedTimeRange}
        onOpenEncyclopedia={() => setIsEncyclopediaOpen(true)}
        onOpenAbout={() => setIsAboutOpen(true)}
        onOpenSystemSettings={() => setIsSystemSettingsOpen(true)}
        onOpenLegal={() => setIsLegalOpen(true)}
        onStartTour={() => setIsTourActive(true)}
        onOpenInstallModal={() => setIsInstallModalOpen(true)}
        onOpenDebug={() => setIsDebugOpen(true)}
        onRefreshData={refresh}
        theme={theme}
        onToggleTheme={toggleTheme}
        pwaPrompt={pwaPrompt}
        appVersion={currentVersion}
      />

      {/* Modal Paramètres Système & Mises à Jour */}
      <SystemSettingsModal
        isOpen={isSystemSettingsOpen}
        onClose={() => setIsSystemSettingsOpen(false)}
        currentVersion={currentVersion}
        releaseDate={releaseDate}
        lastCheckDate={lastCheckDate}
        isChecking={isCheckingUpdates}
        updateAvailable={updateAvailable}
        remoteInfo={remoteInfo}
        statusMessage={updateStatusMessage}
        autoUpdateEnabled={autoUpdateEnabled}
        onToggleAutoUpdate={setAutoUpdateEnabled}
        onCheckForUpdates={() => checkForUpdates(true)}
        onForceUpdate={forceUpdate}
        isOffline={isOffline}
        onOpenLegal={() => setIsLegalOpen(true)}
        onOpenInstallModal={() => setIsInstallModalOpen(true)}
      />

      {/* Modal Onboarding Mentions Légales & Clause de Non-Responsabilité */}
      <LegalOnboardingModal
        isOpen={isLegalOpen}
        onAccept={handleAcceptLegal}
        canCloseWithoutAccepting={typeof window !== 'undefined' && (() => {
          try {
            return localStorage.getItem('oceanor-legal-accepted') === 'true';
          } catch (_) {
            return false;
          }
        })()}
        onClose={() => setIsLegalOpen(false)}
      />

      {/* Visite Guidée / Onboarding Contextuel pas-à-pas */}
      <ContextualTour
        isActive={isTourActive}
        onClose={() => setIsTourActive(false)}
        onOpenHamburger={() => setIsHamburgerOpen(true)}
      />

      {/* Modal d'Installation PWA tous appareils */}
      <InstallAppModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
        pwaPrompt={pwaPrompt}
        onInstallNative={handleInstallPWA}
      />

      {/* Notification Toast de Mise à Jour Automatique */}
      <UpdateNotificationToast
        isOpen={updateAvailable}
        onApply={applyUpdate}
        onDismiss={dismissNotification}
        remoteInfo={remoteInfo}
      />

      {/* Modal Méthodologie */}
      <AboutModal isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} />

      {/* Modal Encyclopédie & Glossaire Climatique */}
      <ClimateEncyclopediaModal
        isOpen={isEncyclopediaOpen}
        onClose={() => setIsEncyclopediaOpen(false)}
      />

      {/* Modal Diagnostic & Debug */}
      <DebugModal
        isOpen={isDebugOpen}
        onClose={() => setIsDebugOpen(false)}
        appVersion={currentVersion}
      />
    </div>
  );
}
