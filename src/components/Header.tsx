import React from 'react';
import { Waves, Wifi, WifiOff, Download, HelpCircle, BookOpen, Sun, Moon, Menu, Settings } from 'lucide-react';

interface HeaderProps {
  isOffline: boolean;
  onOpenHamburger: () => void;
  onOpenAbout: () => void;
  onOpenEncyclopedia: () => void;
  onOpenSystemSettings: () => void;
  onOpenInstallModal: () => void;
  pwaPrompt: any;
  onInstallPWA: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  isOffline,
  onOpenHamburger,
  onOpenAbout,
  onOpenEncyclopedia,
  onOpenSystemSettings,
  onOpenInstallModal,
  pwaPrompt,
  onInstallPWA,
  theme,
  onToggleTheme
}) => {
  return (
    <header className="border-b border-slate-200 dark:border-slate-800/80 bg-white/95 dark:bg-[#070b14]/95 backdrop-blur-md sticky top-0 z-40 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        
        {/* Menu Hamburger & Logo */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Bouton Menu Hamburger */}
          <button
            id="hamburger-menu-button"
            onClick={onOpenHamburger}
            className="p-2 sm:px-3 sm:py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 transition-all flex items-center gap-2 cursor-pointer shadow-sm hover:scale-[1.02] active:scale-[0.98]"
            title="Ouvrir le menu des fonctionnalités par catégorie"
            aria-label="Ouvrir le menu principal"
          >
            <Menu className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            <span className="hidden md:inline text-xs font-bold text-slate-800 dark:text-slate-200">
              Menu
            </span>
          </button>

          {/* Logo & Titre */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 text-white shrink-0">
              <Waves className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="font-bold text-base sm:text-lg text-slate-900 dark:text-white tracking-tight">
                  Oceanor
                </span>
                <span className="text-[10px] font-mono font-medium px-1.5 sm:px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30">
                  OISST v2.1
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden lg:block">
                Surveillance des températures de surface & anomalies océaniques
              </p>
            </div>
          </div>
        </div>

        {/* Statuts & Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Badge En Ligne / Hors Ligne */}
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
              isOffline
                ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30'
                : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
            }`}
          >
            {isOffline ? (
              <>
                <WifiOff className="w-3.5 h-3.5" />
                <span className="hidden sm:inline text-[11px]">Hors-ligne</span>
              </>
            ) : (
              <>
                <Wifi className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="hidden sm:inline text-[11px]">Connecté</span>
              </>
            )}
          </div>

          {/* Bouton Encyclopédie Climatique */}
          <button
            onClick={onOpenEncyclopedia}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold bg-cyan-50 dark:bg-cyan-950/60 hover:bg-cyan-100 dark:hover:bg-cyan-900/60 text-cyan-800 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800/60 hover:border-cyan-400 dark:hover:border-cyan-500 transition-all cursor-pointer shadow-sm"
            title="Ouvrir l'encyclopédie et le glossaire des concepts climatiques"
          >
            <BookOpen className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
            <span className="hidden sm:inline">Encyclopédie</span>
          </button>

          {/* Bouton d'installation de l'application (PWA) pour mobile et desktop */}
          <button
            onClick={() => {
              if (pwaPrompt) {
                onInstallPWA();
              } else {
                onOpenInstallModal();
              }
            }}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white transition-all shadow-sm shadow-cyan-600/25 cursor-pointer"
            title="Installer l'application Oceanor sur votre écran d'accueil ou bureau"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Installer l'application</span>
          </button>

          {/* Bouton Paramètres Système */}
          <button
            onClick={onOpenSystemSettings}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            title="Paramètres système & mises à jour"
            aria-label="Paramètres système"
          >
            <Settings className="w-4 h-4" />
          </button>

          {/* Bouton Thème Clair / Sombre */}
          <button
            onClick={onToggleTheme}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-amber-500 dark:hover:text-amber-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            title={theme === 'dark' ? 'Passer au thème clair' : 'Passer au thème sombre'}
            aria-label="Basculer le thème clair / sombre"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          {/* Bouton Aide & À Propos */}
          <button
            onClick={onOpenAbout}
            title="Méthodologie NOAA et documentation"
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
