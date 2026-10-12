import React, { useState } from 'react';
import {
  X,
  Compass,
  Eye,
  BookOpen,
  Sliders,
  Globe,
  Calendar,
  Download,
  FileSpreadsheet,
  Image,
  RefreshCw,
  Sun,
  Moon,
  Settings,
  ShieldCheck,
  Smartphone,
  HelpCircle,
  Sparkles,
  Layers,
  ChevronRight,
  ExternalLink,
  Search,
  Check,
  Bug
} from 'lucide-react';
import { GeographicZone, TimeRangeOption } from '../types';

interface HamburgerMenuProps {
  isOpen: boolean;
  onClose: () => void;
  // Navigation vers les sections
  onNavigateToSection: (sectionId: string) => void;
  // Zones & Périodes
  zones: Record<string, GeographicZone>;
  selectedZone: string;
  onSelectZone: (zoneId: string) => void;
  timeRanges: Record<string, TimeRangeOption>;
  selectedTimeRange: string;
  onSelectTimeRange: (rangeId: string) => void;
  // Modals & Vues
  onOpenEncyclopedia: () => void;
  onOpenAbout: () => void;
  onOpenSystemSettings: () => void;
  onOpenLegal: () => void;
  onStartTour: () => void;
  onOpenInstallModal: () => void;
  onOpenDebug?: () => void;
  // Données & Outils
  onRefreshData: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  pwaPrompt: any;
  appVersion: string;
}

export const HamburgerMenu: React.FC<HamburgerMenuProps> = ({
  isOpen,
  onClose,
  onNavigateToSection,
  zones,
  selectedZone,
  onSelectZone,
  timeRanges,
  selectedTimeRange,
  onSelectTimeRange,
  onOpenEncyclopedia,
  onOpenAbout,
  onOpenSystemSettings,
  onOpenLegal,
  onStartTour,
  onOpenInstallModal,
  onOpenDebug,
  onRefreshData,
  theme,
  onToggleTheme,
  pwaPrompt,
  appVersion
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const handleSectionClick = (sectionId: string) => {
    onNavigateToSection(sectionId);
    onClose();
  };

  const handleZoneClick = (zId: string) => {
    onSelectZone(zId);
    onClose();
    onNavigateToSection('section-04');
  };

  const handleTimeRangeClick = (tId: string) => {
    onSelectTimeRange(tId);
    onClose();
    onNavigateToSection('section-04');
  };

  return (
    <div className="fixed inset-0 z-50 flex animate-fade-in">
      {/* Arrière-plan obscurci avec fermeture au clic */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
      />

      {/* Tiroir latéral (Drawer) gauche */}
      <aside className="relative w-full max-w-md bg-white dark:bg-[#070b14] border-r border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 flex flex-col h-full shadow-2xl z-10 transition-colors">
        
        {/* En-tête du Menu */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/80 dark:bg-[#0c1220]/80 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/20">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-base text-slate-900 dark:text-white">
                  Menu Oceanor
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30">
                  v{appVersion}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Fonctionnalités & paramètres par catégorie
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            aria-label="Fermer le menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Boutons d'accès rapide en haut de menu */}
        <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#070b14] flex items-center justify-between gap-2">
          {/* Bascule thème rapide */}
          <button
            onClick={onToggleTheme}
            className="flex-1 py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span>Thème Clair</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-slate-700" />
                <span>Thème Sombre</span>
              </>
            )}
          </button>

          {/* Bouton Paramètres Système */}
          <button
            onClick={() => {
              onClose();
              onOpenSystemSettings();
            }}
            className="py-2 px-3 rounded-xl bg-cyan-50 dark:bg-cyan-950/40 hover:bg-cyan-100 dark:hover:bg-cyan-900/40 border border-cyan-200 dark:border-cyan-800/60 text-xs font-semibold text-cyan-800 dark:text-cyan-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            <span>Paramètres</span>
          </button>

          {/* Bouton Installer PWA */}
          <button
            onClick={() => {
              onClose();
              onOpenInstallModal();
            }}
            className="py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-sm shadow-blue-500/20"
          >
            <Download className="w-4 h-4" />
            <span className="hidden xs:inline">Installer</span>
          </button>
        </div>

        {/* Corps avec défilement des catégories */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">

          {/* CATÉGORIE 1 : NAVIGATION DANS LES SECTIONS */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Compass className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
              <span>1. Parcours & Sections du Dashboard</span>
            </div>

            <div className="grid grid-cols-1 gap-1.5">
              <button
                onClick={() => handleSectionClick('section-01')}
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800 text-left transition-colors flex items-center justify-between cursor-pointer group"
              >
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                    01 · Introduction
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Que nous apprend l'océan sur le climat ?
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors" />
              </button>

              <button
                onClick={() => handleSectionClick('section-02')}
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800 text-left transition-colors flex items-center justify-between cursor-pointer group"
              >
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                    02 · Ce que l'on observe
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Températures instantanées, anomalies & tendances
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors" />
              </button>

              <button
                onClick={() => handleSectionClick('section-03')}
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800 text-left transition-colors flex items-center justify-between cursor-pointer group"
              >
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                    03 · Comprendre le climat
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Stockage thermique, El Niño & écosystèmes marins
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors" />
              </button>

              <button
                onClick={() => handleSectionClick('section-04')}
                className="w-full p-2.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-left transition-colors flex items-center justify-between cursor-pointer group"
              >
                <div>
                  <div className="text-xs font-bold text-cyan-900 dark:text-cyan-200">
                    04 · Explorer les données
                  </div>
                  <div className="text-[11px] text-cyan-700 dark:text-cyan-400">
                    Console interactive, interprétation & graphique Retina
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              </button>
            </div>
          </div>

          {/* CATÉGORIE 2 : BASSINS OCÉANIQUES */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <Globe className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>2. Bassins Océaniques</span>
              </div>
              <span className="text-[10px] text-slate-400 lowercase">{Object.keys(zones).length} zones</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {Object.entries(zones).map(([key, zone]) => {
                const isCurrent = key === selectedZone;
                return (
                  <button
                    key={key}
                    onClick={() => handleZoneClick(key)}
                    className={`p-2 rounded-xl text-left text-xs transition-all border cursor-pointer ${
                      isCurrent
                        ? 'bg-cyan-600 text-white border-cyan-600 font-bold shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="truncate flex items-center justify-between">
                      <span>{zone.name}</span>
                      {isCurrent && <Check className="w-3.5 h-3.5 shrink-0" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* CATÉGORIE 3 : PÉRIODES TEMPORELLES */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>3. Échelles Temporelles</span>
              </div>
              <span className="text-[10px] text-slate-400 lowercase">5 échelles</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {Object.entries(timeRanges).map(([key, range]) => {
                const isCurrent = key === selectedTimeRange;
                return (
                  <button
                    key={key}
                    onClick={() => handleTimeRangeClick(key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border cursor-pointer ${
                      isCurrent
                        ? 'bg-amber-600 text-white border-amber-600 font-bold shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {range.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* CATÉGORIE 4 : OUTILS & ANALYSE SCIENTIFIQUE */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Sliders className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>4. Outils d'Analyse & Exports</span>
            </div>

            <div className="space-y-1.5">
              {/* Accès panneau Que signifie cette observation */}
              <button
                onClick={() => {
                  onNavigateToSection('climate-interpretation-panel');
                  onClose();
                }}
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-left transition-colors flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <HelpCircle className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      « Que signifie cette observation ? »
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Panneau d'interprétation climatique dynamique
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>

              {/* Rafraîchir les données */}
              <button
                onClick={() => {
                  onRefreshData();
                  onClose();
                }}
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-left transition-colors flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <RefreshCw className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      Actualiser les données NOAA
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Interroger le serveur ERDDAP / CoastWatch
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>

          {/* CATÉGORIE 5 : SAVOIRS & PÉDAGOGIE CLIMATIQUE */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <BookOpen className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
              <span>5. Savoirs & Pédagogie</span>
            </div>

            <div className="space-y-1.5">
              {/* Encyclopédie */}
              <button
                onClick={() => {
                  onClose();
                  onOpenEncyclopedia();
                }}
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-left transition-colors flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <BookOpen className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      Encyclopédie & Glossaire Climatique
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      SST, El Niño, Climatologie trentenaire 1991–2020
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>

              {/* Méthodologie */}
              <button
                onClick={() => {
                  onClose();
                  onOpenAbout();
                }}
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-left transition-colors flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Layers className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      Méthodologie Scientifique NOAA
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Spécifications OISST v2.1 & algorithmes d'interpolation
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>

              {/* Démarrer la visite guidée */}
              <button
                onClick={() => {
                  onClose();
                  onStartTour();
                }}
                className="w-full p-2.5 rounded-xl bg-gradient-to-r from-cyan-500/10 to-blue-500/10 hover:from-cyan-500/20 hover:to-blue-500/20 border border-cyan-500/30 text-left transition-colors flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                  <div>
                    <div className="text-xs font-semibold text-cyan-900 dark:text-cyan-200">
                      Visite Guidée Interactive
                    </div>
                    <div className="text-[11px] text-cyan-700 dark:text-cyan-400">
                      Lancer l'onboarding contextuel pas-à-pas
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              </button>
            </div>
          </div>

          {/* CATÉGORIE 6 : SYSTÈME, SÉCURITÉ & LÉGAL */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Settings className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
              <span>6. Système & Mentions Légales</span>
            </div>

            <div className="space-y-1.5">
              {/* Paramètres Système */}
              <button
                onClick={() => {
                  onClose();
                  onOpenSystemSettings();
                }}
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-left transition-colors flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Settings className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      Paramètres Système & Mises à jour
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Date de sortie, vérification, forcer mise à jour & cache
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>

              {/* Mentions Légales */}
              <button
                onClick={() => {
                  onClose();
                  onOpenLegal();
                }}
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-left transition-colors flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      Mentions Légales & Non-Responsabilité
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Clause de disclaimer de l'auteur & données éducatives
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>

              {/* Installer l'application */}
              <button
                onClick={() => {
                  onClose();
                  onOpenInstallModal();
                }}
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-left transition-colors flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Smartphone className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      Installer sur Mobile ou Ordinateur
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Ajouter Oceanor à l'écran d'accueil (PWA)
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>

              {/* Console de Débogage & Diagnostic */}
              {onOpenDebug && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenDebug();
                  }}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-left transition-colors flex items-center justify-between cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <Bug className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-white">
                        Diagnostic Système & Debug
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        État réseau, Service Worker, quota stockage & logs
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>
              )}
            </div>
          </div>

        </div>

        {/* Pied de tiroir */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-[#0c1220]/90 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
          <span>Oceanor · NOAA OISST v2.1</span>
          <span className="font-mono text-cyan-600 dark:text-cyan-400">Build 2026</span>
        </div>

      </aside>
    </div>
  );
};
