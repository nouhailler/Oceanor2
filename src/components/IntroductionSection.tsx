import React from 'react';
import { SectionHeader } from './SectionHeader';
import { Waves, ArrowDown, BookOpen, Sparkles, Compass, ShieldCheck } from 'lucide-react';

interface IntroductionSectionProps {
  onExploreDataClick: () => void;
  onOpenEncyclopedia: () => void;
  selectedZoneName: string;
}

export const IntroductionSection: React.FC<IntroductionSectionProps> = ({
  onExploreDataClick,
  onOpenEncyclopedia,
  selectedZoneName
}) => {
  return (
    <section className="mb-14">
      <SectionHeader
        id="section-01"
        number="01 — INTRODUCTION"
        title="Que nous apprend l'océan sur le climat ?"
        subtitle="Explorez les températures de surface de la mer, comparez-les aux normales climatiques et découvrez ce qu'elles révèlent sur l'évolution du climat."
      />

      {/* Carte d'introduction narrative et accessible */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white via-cyan-50/40 to-blue-50/50 dark:from-[#0b1324] dark:via-[#09101f] dark:to-[#060a14] border border-cyan-500/20 dark:border-cyan-500/20 p-6 sm:p-8 shadow-sm dark:shadow-2xl">
        {/* Motif d'arrière-plan discret */}
        <div className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-cyan-500/5 dark:bg-cyan-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Texte narratif */}
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-700 dark:text-cyan-400">
              <Waves className="w-4 h-4 animate-bounce" />
              <span>Le thermomètre mondial de notre planète</span>
            </div>

            <p className="text-base sm:text-lg text-slate-700 dark:text-slate-200 leading-relaxed">
              Couvrant plus de <strong>70 % de la surface terrestre</strong>, les mers et océans jouent le rôle de réservoir thermique géant. Observer la température de l'eau en surface (SST), ce n'est pas seulement mesurer la météo marine : c'est <strong>mesurer le pouls énergétique du système climatique tout entier</strong>.
            </p>

            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              En comparant chaque mesure quotidienne à la normale trentenaire officielle (1991–2020), cette application vous permet de repérer instantanément si l'océan est anormalement chaud ou froid, de suivre les cycles naturels comme <em>El Niño</em> et de comprendre les conséquences directes sur les tempêtes, les récifs coralliens et notre climat quotidien.
            </p>

            {/* Boutons d'action rapides */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={onExploreDataClick}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-sm shadow-sm transition-all cursor-pointer group"
              >
                <span>Plonger dans les observations</span>
                <ArrowDown className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
              </button>

              <button
                onClick={onOpenEncyclopedia}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-semibold text-sm transition-all cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                <span>Encyclopédie & Glossaire</span>
              </button>
            </div>
          </div>

          {/* 3 repères fondamentaux pour le grand public */}
          <div className="lg:col-span-5 grid grid-cols-1 gap-3.5">
            <div className="p-4 rounded-2xl bg-white/80 dark:bg-[#0c1629]/90 border border-slate-200/90 dark:border-slate-800/90 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-cyan-500/10 dark:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0 font-bold font-mono text-sm">
                  90%
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">Tampon thermique de la Terre</h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    L'océan a capté plus de 90 % de l'excès de chaleur globale depuis 50 ans.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/80 dark:bg-[#0c1629]/90 border border-slate-200/90 dark:border-slate-800/90 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 font-bold font-mono text-xs">
                  30 ans
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">Norme de référence 1991–2020</h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Chaque relevé est comparé à la normale trentenaire officielle pour isoler l'anomalie.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/80 dark:bg-[#0c1629]/90 border border-slate-200/90 dark:border-slate-800/90 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-500/10 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0 font-bold font-mono text-xs">
                  0.25°
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">Surveillance satellitaire continue</h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Données NOAA OISST v2.1 alliant radiométrie spatiale et 4 000 balises en mer.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
