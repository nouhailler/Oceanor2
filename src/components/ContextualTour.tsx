import React, { useState, useEffect } from 'react';
import {
  Compass,
  ArrowRight,
  ArrowLeft,
  X,
  Sparkles,
  Check,
  Eye,
  Sliders,
  HelpCircle,
  Menu,
  LineChart
} from 'lucide-react';

export interface TourStep {
  id: string;
  targetId?: string;
  title: string;
  category: string;
  description: string;
  tip: string;
  icon: React.ReactNode;
}

interface ContextualTourProps {
  isActive: boolean;
  onClose: () => void;
  onOpenHamburger?: () => void;
}

export const ContextualTour: React.FC<ContextualTourProps> = ({
  isActive,
  onClose,
  onOpenHamburger
}) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const steps: TourStep[] = [
    {
      id: 'step-hamburger',
      targetId: 'hamburger-menu-button',
      category: 'NAVIGATION & SYSTÈME',
      title: 'Menu Hamburger & Paramètres Système',
      description:
        'Le nouveau menu en haut à gauche regroupe toutes les fonctionnalités classées par catégorie : choix des bassins océaniques, outils d\'export, encyclopédie climatique, vérification des mises à jour automatiques et bascule du thème clair/sombre.',
      tip: 'Astuce : Vous y trouverez également le panneau des paramètres pour forcer une mise à jour en direct.',
      icon: <Menu className="w-5 h-5 text-cyan-400" />
    },
    {
      id: 'step-metrics',
      targetId: 'section-02',
      category: 'CE QUE L\'ON OBSERVE',
      title: 'Métriques Clés & Écart à la Normale',
      description:
        'Visualisez en un instant les 4 indicateurs fondamentaux : température de surface (SST) mesurée, anomalie thermique relative à la référence 1991–2020 de l\'OMM, évolution récente sur 30 jours et statut du capteur.',
      tip: 'Les cartes colorent automatiquement en rouge vif les anomalies chaudes et en bleu les anomalies froides.',
      icon: <Eye className="w-5 h-5 text-rose-400" />
    },
    {
      id: 'step-controls',
      targetId: 'section-04',
      category: 'EXPLORATION INTERACTIVE',
      title: 'Console de Contrôle des Régions & Périodes',
      description:
        'Sélectionnez parmi 6 régions océaniques stratégiques (Niño 3.4 pour le phénomène El Niño, Océan Global, Atlantique Nord...) et explorez sur 30 jours jusqu\'à plus de 40 années de relevés continus (1981–présent).',
      tip: 'Chaque changement de région recalcule automatiquement les normales climatiques et les tendances statistiques.',
      icon: <Sliders className="w-5 h-5 text-amber-400" />
    },
    {
      id: 'step-interpretation',
      targetId: 'climate-interpretation-panel',
      category: 'DÉCRYPTAGE SCIENTIFIQUE',
      title: 'Panneau « Que signifie cette observation ? »',
      description:
        'Situé juste au-dessus du graphique, ce module d\'interprétation automatique contextualise les chiffres : il explique l\'anomalie détectée, le lien avec le climat global et différencie formellement les fluctuations courtes d\'une tendance lourde de long terme.',
      tip: 'Une source de données certifiée NOAA OISST v2.1 garantit la traçabilité de chaque valeur affichée.',
      icon: <HelpCircle className="w-5 h-5 text-emerald-400" />
    },
    {
      id: 'step-chart',
      targetId: 'ocean-chart-container',
      category: 'VISUALISATION & EXPORTS',
      title: 'Graphique Canvas Haute Résolution & Export',
      description:
        'Le graphique bi-axial retina permet d\'inspecter chaque jour d\'observation au survol du curseur. Vous pouvez basculer l\'affichage (Température SST seule, Anomalie seule, ou les deux) et télécharger vos données en CSV ou image PNG haute fidélité.',
      tip: 'Utilisez les boutons d\'export en haut à droite du graphique pour vos rapports ou présentations.',
      icon: <LineChart className="w-5 h-5 text-indigo-400" />
    }
  ];

  const currentStep = steps[currentStepIndex];

  // Défilement automatique vers la section correspondante
  useEffect(() => {
    if (!isActive) return;
    if (currentStep.targetId) {
      const el = document.getElementById(currentStep.targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [currentStepIndex, isActive]);

  if (!isActive) return null;

  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 pointer-events-none flex items-end sm:items-center justify-center p-4">
      {/* Fond obscurci cliquable pour fermer */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px] pointer-events-auto transition-opacity"
      />

      {/* Boîte de dialogue du tour */}
      <div className="relative pointer-events-auto w-full max-w-lg bg-white dark:bg-[#0c1220] border-2 border-cyan-500/60 dark:border-cyan-500/50 rounded-3xl p-6 shadow-2xl text-slate-800 dark:text-slate-100 animate-fade-in z-10 transition-colors">
        
        {/* En-tête de l'étape */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 flex items-center justify-center border border-cyan-500/30">
              {currentStep.icon}
            </div>
            <div>
              <div className="text-[10px] font-bold font-mono uppercase tracking-wider text-cyan-700 dark:text-cyan-400">
                {currentStep.category} · Étape {currentStepIndex + 1}/{steps.length}
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {currentStep.title}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Fermer la visite"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Contenu pédagogique */}
        <div className="py-4 space-y-3">
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {currentStep.description}
          </p>

          <div className="p-3 rounded-xl bg-cyan-50/70 dark:bg-cyan-950/30 border border-cyan-200/80 dark:border-cyan-900/40 text-xs text-cyan-800 dark:text-cyan-300 flex items-start gap-2">
            <Sparkles className="w-4 h-4 shrink-0 text-cyan-600 dark:text-cyan-400 mt-0.5" />
            <span className="leading-snug">{currentStep.tip}</span>
          </div>
        </div>

        {/* Pied de navigation et progression */}
        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          
          {/* Indicateurs de progression (dots) */}
          <div className="flex items-center gap-1.5">
            {steps.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentStepIndex(idx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === currentStepIndex
                    ? 'w-6 bg-cyan-600'
                    : 'w-2 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400'
                }`}
                aria-label={`Aller à l'étape ${idx + 1}`}
              />
            ))}
          </div>

          {/* Boutons Suivant / Précédent */}
          <div className="flex items-center gap-2">
            {currentStepIndex > 0 && (
              <button
                onClick={handlePrev}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="hidden xs:inline">Précédent</span>
              </button>
            )}

            <button
              onClick={handleNext}
              className="px-4 py-1.5 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <span>{currentStepIndex === steps.length - 1 ? 'Terminer' : 'Suivant'}</span>
              {currentStepIndex === steps.length - 1 ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <ArrowRight className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
