import React, { useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Check,
  ExternalLink,
  BookOpen,
  Info,
  Scale,
  Sparkles,
  ArrowRight
} from 'lucide-react';

interface LegalOnboardingModalProps {
  isOpen: boolean;
  onAccept: (startTour?: boolean) => void;
  canCloseWithoutAccepting?: boolean;
  onClose?: () => void;
}

export const LegalOnboardingModal: React.FC<LegalOnboardingModalProps> = ({
  isOpen,
  onAccept,
  canCloseWithoutAccepting = false,
  onClose
}) => {
  const [isChecked, setIsChecked] = useState(true);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
      <div className="bg-white dark:bg-[#0c1220] border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl flex flex-col text-slate-800 dark:text-slate-100 transition-colors">
        
        {/* En-tête */}
        <div className="p-6 sm:p-7 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-indigo-500/10 dark:from-cyan-950/40 dark:via-blue-950/40 dark:to-indigo-950/40 flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-cyan-600 text-white flex items-center justify-center shadow-lg shadow-cyan-600/30 shrink-0">
              <Scale className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-400">
                  Bienvenue sur Oceanor
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-800 dark:text-cyan-300 border border-cyan-500/30">
                  Information Légale Obligatoire
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
                Mentions Légales & Clause de Non-Responsabilité
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                Veuillez prendre connaissance des conditions d'utilisation et de la nature éducative des données présentées.
              </p>
            </div>
          </div>
        </div>

        {/* Corps textuel et juridique détaillé */}
        <div className="p-6 sm:p-7 space-y-6 text-xs sm:text-sm leading-relaxed">
          
          {/* Clause de non-responsabilité explicite (Demande spécifique de l'utilisateur) */}
          <div className="p-4 sm:p-5 rounded-2xl bg-amber-500/10 dark:bg-amber-500/15 border border-amber-500/30 text-amber-950 dark:text-amber-200 space-y-2">
            <div className="flex items-center gap-2 font-bold text-sm text-amber-900 dark:text-amber-300">
              <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>1. Clause expresse de Non-Responsabilité (Disclaimer)</span>
            </div>
            <p className="text-xs sm:text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
              <strong>L'auteur, le développeur et l'éditeur de l'application Oceanor déclinent formellement toute responsabilité</strong> quant à l'exactitude, la précision, la fraîcheur, l'exhaustivité, les éventuelles omissions ou l'interprétation des données météorologiques, océanographiques et climatiques diffusées dans cette application.
            </p>
            <p className="text-xs sm:text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
              L'application et l'ensemble de ses visualisations, calculs, graphiques, modèles de secours et synthèses sont fournis <strong>« en l'état » (as-is)</strong>, à des fins <strong>strictement informatives, pédagogiques et de sensibilisation scientifique</strong>. L'auteur ne saurait en aucun cas être tenu responsable de tout préjudice direct ou indirect, perte, décision maritime, opérationnelle, commerciale, agricole, civile ou financière prise sur le fondement des informations consultées dans l'application.
            </p>
          </div>

          {/* Source des données & Partenariats scientifiques */}
          <div className="space-y-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              <span>2. Origine des Données & Propriété Intellectuelle</span>
            </h3>
            <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-[13px]">
              Les données de températures de surface de la mer (SST) proviennent du jeu de données public <strong>NOAA Daily Optimum Interpolation Sea Surface Temperature (OISST) Version 2.1</strong>, distribué par la <em>National Oceanic and Atmospheric Administration (NOAA CoastWatch / ERDDAP)</em> des États-Unis.
            </p>
            <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-[13px]">
              Les normales climatologiques correspondent aux standards de l'<strong>Organisation Météorologique Mondiale (OMM / WMO) pour la période trentenaire 1991–2020</strong>. L'application Oceanor est un projet indépendant d'observation et de vulgarisation climatique et n'est pas affiliée directement ou financée par l'administration fédérale NOAA.
            </p>
          </div>

          {/* Confidentialité & Absence de traçage */}
          <div className="space-y-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>3. Respect de la Vie Privée & Stockage Local</span>
            </h3>
            <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-[13px]">
              L'application applique une politique stricte de respect de votre vie privée : <strong>aucun cookie publicitaire, aucun outil de pistage (tracking) ni télémétrie invasive</strong> n'est utilisé. Vos choix (thème clair ou sombre, région océanique préférée, acceptation légale) sont exclusivement stockés dans la mémoire locale de votre navigateur (<code className="font-mono text-cyan-600 dark:text-cyan-400">localStorage</code>).
            </p>
          </div>

          {/* Validation de l'engagement */}
          <div className="pt-2">
            <label className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isChecked}
                onChange={(e) => setIsChecked(e.target.checked)}
                className="mt-1 w-4 h-4 rounded text-cyan-600 focus:ring-cyan-500 border-slate-300 dark:border-slate-700 cursor-pointer"
              />
              <span className="text-xs text-slate-700 dark:text-slate-300">
                <strong>J'ai lu, compris et j'accepte</strong> les présentes mentions légales, la clause de non-responsabilité de l'auteur concernant les données fournies et l'usage pédagogique de l'application.
              </span>
            </label>
          </div>

        </div>

        {/* Actions en bas */}
        <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex flex-col sm:flex-row items-center justify-between gap-3">
          {canCloseWithoutAccepting && onClose ? (
            <button
              onClick={onClose}
              className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors cursor-pointer"
            >
              Fermer la fenêtre
            </button>
          ) : (
            <div className="text-[11px] text-slate-400 dark:text-slate-500">
              Acceptation requise pour naviguer sereinement
            </div>
          )}

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={() => onAccept(false)}
              disabled={!isChecked}
              className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl text-xs font-semibold bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-colors disabled:opacity-50 cursor-pointer"
            >
              Accéder directement
            </button>

            <button
              onClick={() => onAccept(true)}
              disabled={!isChecked}
              className="flex-1 sm:flex-initial px-6 py-2.5 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white transition-all shadow-md shadow-cyan-600/25 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <span>Accepter & Visite Guidée</span>
              <Sparkles className="w-4 h-4 text-cyan-200" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
