import React from 'react';
import { X, Download, Smartphone, Monitor, Apple, CheckCircle2, Share, PlusSquare, ArrowRight } from 'lucide-react';

interface InstallAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  pwaPrompt: any;
  onInstallNative: () => void;
}

export const InstallAppModal: React.FC<InstallAppModalProps> = ({
  isOpen,
  onClose,
  pwaPrompt,
  onInstallNative
}) => {
  if (!isOpen) return null;

  const isStandalone = typeof window !== 'undefined' && (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone === true
  );

  const isIOS = typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent);
  const isAndroid = typeof navigator !== 'undefined' && /Android/.test(navigator.userAgent);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-[#0c1220] border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col text-slate-800 dark:text-slate-100 transition-colors">
        
        {/* En-tête */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between sticky top-0 bg-white/95 dark:bg-[#0c1220]/95 backdrop-blur-sm z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 dark:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center border border-cyan-500/30">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Installer Oceanor
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Application Web Progressive (PWA) · Accès direct & hors-ligne
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Corps */}
        <div className="p-6 space-y-6">
          {/* Si déjà installée */}
          {isStandalone ? (
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
              <div className="text-xs space-y-1">
                <p className="font-semibold">Application déjà installée</p>
                <p className="text-slate-600 dark:text-slate-400">
                  Oceanor est actuellement lancée en mode autonome (Standalone). Vous profitez de l'expérience plein écran et du support hors-ligne optimal.
                </p>
              </div>
            </div>
          ) : pwaPrompt ? (
            /* Installation directe 1-clic si supporté par le navigateur */
            <div className="p-5 rounded-2xl bg-gradient-to-br from-cyan-500/15 to-blue-500/15 border border-cyan-500/30 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-cyan-600 text-white flex items-center justify-center shadow-lg shadow-cyan-600/30">
                <Download className="w-6 h-6 animate-bounce" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Installation instantanée disponible
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                  Votre navigateur prend en charge l'installation directe en 1 clic sur votre écran d'accueil ou votre bureau d'ordinateur.
                </p>
              </div>
              <button
                onClick={() => {
                  onInstallNative();
                  onClose();
                }}
                className="w-full py-3 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-sm transition-all shadow-md shadow-cyan-600/25 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Installer maintenant sur mon appareil</span>
              </button>
            </div>
          ) : null}

          {/* Avantages de l'installation */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Pourquoi installer l'application ?
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs">
                <div className="font-semibold text-slate-900 dark:text-white mb-1 flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                  Accès en 1 clic
                </div>
                <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                  Icône sur l'écran d'accueil de votre téléphone ou dans vos applications d'ordinateur, sans barre d'adresse.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs">
                <div className="font-semibold text-slate-900 dark:text-white mb-1 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  Fonctionnement hors-ligne
                </div>
                <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                  Consultez les dernières données océaniques même en déplacement ou en zone à faible connectivité.
                </p>
              </div>
            </div>
          </div>

          {/* Guide d'installation manuel selon le système */}
          <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Instructions détaillées par appareil
            </h4>

            {/* iOS Safari */}
            <div className={`p-4 rounded-2xl border transition-all ${
              isIOS ? 'bg-cyan-50/50 dark:bg-cyan-950/20 border-cyan-500/40 ring-1 ring-cyan-500/20' : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800'
            }`}>
              <div className="flex items-center gap-2 mb-2 font-semibold text-xs text-slate-900 dark:text-white">
                <Apple className="w-4 h-4 text-slate-700 dark:text-slate-300" />
                <span>iPhone / iPad (Navigateur Safari)</span>
                {isIOS && <span className="ml-auto text-[10px] bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 px-2 py-0.5 rounded-full font-mono">Votre appareil</span>}
              </div>
              <ol className="text-xs text-slate-600 dark:text-slate-400 space-y-2 list-decimal list-inside pl-1">
                <li className="leading-relaxed">
                  Dans Safari, touchez le bouton de <strong>Partage</strong> <Share className="w-3.5 h-3.5 inline mx-1 text-cyan-600 dark:text-cyan-400" /> situé en bas ou en haut de l'écran.
                </li>
                <li className="leading-relaxed">
                  Faites défiler le menu et sélectionnez <strong>« Sur l'écran d'accueil »</strong> <PlusSquare className="w-3.5 h-3.5 inline mx-1 text-cyan-600 dark:text-cyan-400" />.
                </li>
                <li className="leading-relaxed">
                  Touchez <strong>« Ajouter »</strong> en haut à droite. L'icône Oceanor apparaîtra sur votre écran d'accueil.
                </li>
              </ol>
            </div>

            {/* Android Chrome */}
            <div className={`p-4 rounded-2xl border transition-all ${
              isAndroid && !pwaPrompt ? 'bg-cyan-50/50 dark:bg-cyan-950/20 border-cyan-500/40 ring-1 ring-cyan-500/20' : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800'
            }`}>
              <div className="flex items-center gap-2 mb-2 font-semibold text-xs text-slate-900 dark:text-white">
                <Smartphone className="w-4 h-4 text-slate-700 dark:text-slate-300" />
                <span>Smartphone Android (Chrome / Brave / Firefox)</span>
                {isAndroid && <span className="ml-auto text-[10px] bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 px-2 py-0.5 rounded-full font-mono">Votre appareil</span>}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Ouvrez le menu à trois points <strong>(⋮)</strong> en haut à droite du navigateur, puis touchez <strong>« Installer l'application »</strong> ou <strong>« Ajouter à l'écran d'accueil »</strong>.
              </p>
            </div>

            {/* Ordinateur Desktop */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2 mb-2 font-semibold text-xs text-slate-900 dark:text-white">
                <Monitor className="w-4 h-4 text-slate-700 dark:text-slate-300" />
                <span>Ordinateur Desktop (Chrome, Edge, Brave)</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Cliquez sur l'icône d'installation <Download className="w-3.5 h-3.5 inline mx-1 text-cyan-600 dark:text-cyan-400" /> située à droite dans la barre d'adresse du navigateur, ou utilisez le menu du navigateur : <strong>Paramètres &gt; Enregistrer et partager &gt; Installer Oceanor</strong>.
              </p>
            </div>
          </div>
        </div>

        {/* Pied de page */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-semibold bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-colors cursor-pointer"
          >
            Fermer
          </button>
        </div>

      </div>
    </div>
  );
};
