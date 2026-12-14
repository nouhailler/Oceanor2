import React from 'react';
import { SectionHeader } from './SectionHeader';
import { OceanHeatContentPanel } from './OceanHeatContentPanel';
import { Flame, Wind, Fish, BookOpen, ArrowRight, ShieldCheck, Waves } from 'lucide-react';

interface ClimateUnderstandingSectionProps {
  onOpenEncyclopedia: (termId?: string) => void;
  theme?: 'dark' | 'light';
}

export const ClimateUnderstandingSection: React.FC<ClimateUnderstandingSectionProps> = ({
  onOpenEncyclopedia,
  theme = 'dark'
}) => {
  return (
    <section className="mb-14">
      <SectionHeader
        id="section-03"
        number="03 — COMPRENDRE LE LIEN CLIMATIQUE"
        title="Pourquoi est-ce important ?"
        subtitle="L'océan est le régulateur thermique et la mécanique motrice du climat terrestre. Voici les trois piliers pour comprendre pourquoi chaque dixième de degré compte."
      />

      {/* Les 3 piliers d'explication */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* ========================================================
            Pilier 1 : L'océan stocke la chaleur
           ======================================================== */}
        <div className="bg-white dark:bg-[#0b1324] border border-slate-200 dark:border-slate-800/90 rounded-3xl p-6 shadow-xs hover:border-amber-500/50 dark:hover:border-amber-500/50 transition-all flex flex-col justify-between group">
          <div>
            {/* Badge & Icône */}
            <div className="flex items-center justify-between mb-4">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
                Tampon Thermique
              </span>
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Flame className="w-5 h-5" />
              </div>
            </div>

            {/* Titre & Sous-titre exacts du brief */}
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 leading-snug">
              L'océan stocke la chaleur
            </h3>
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-3 italic leading-relaxed">
              Il absorbe et redistribue l'énergie, ce qui influence le climat à différentes échelles.
            </p>

            {/* Explication vulgarisée */}
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed space-y-2">
              L'eau liquide possède une capacité calorifique immense (près de 1 000 fois supérieure à celle de l'air). L'océan a absorbé <strong>plus de 90 % de l'excédent d'énergie</strong> piégé sur Terre par l'effet de serre depuis 1970. Sans cet amortisseur colossal, les terres émergées subiraient des chaleurs intenables. Mais cette énergie emmagasinée ne disparaît pas : elle réchauffe les couches profondes et est lentement redistribuée par les grands courants marins.
            </p>
          </div>

          {/* Repère quantitatif */}
          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px]">
            <span className="text-slate-500 dark:text-slate-400">Capacité thermique :</span>
            <span className="font-mono font-bold text-amber-600 dark:text-amber-400">+90 % absorbé</span>
          </div>
        </div>

        {/* ========================================================
            Pilier 2 : L'océan influence les phénomènes climatiques
           ======================================================== */}
        <div className="bg-white dark:bg-[#0b1324] border border-slate-200 dark:border-slate-800/90 rounded-3xl p-6 shadow-xs hover:border-cyan-500/50 dark:hover:border-cyan-500/50 transition-all flex flex-col justify-between group">
          <div>
            {/* Badge & Icône */}
            <div className="flex items-center justify-between mb-4">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/20">
                Couplage & Météo
              </span>
              <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 dark:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Wind className="w-5 h-5" />
              </div>
            </div>

            {/* Titre & Sous-titre exacts du brief */}
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 leading-snug">
              L'océan influence les phénomènes climatiques
            </h3>
            <p className="text-xs font-semibold text-cyan-700 dark:text-cyan-400 mb-3 italic leading-relaxed">
              Les variations de température dans le Pacifique tropical, par exemple, participent au phénomène El Niño–La Niña.
            </p>

            {/* Explication vulgarisée */}
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              L'océan et l'atmosphère fonctionnent en miroir. Une hausse de seulement 0,5 à 1 °C dans la région Pacifique Niño 3.4 modifie la trajectoire des alizés et déplace les courants-jets. Ce mécanisme, appelé <strong>téléconnexion</strong>, provoque des sécheresses sévères en Australie et en Amazonie, tout en décuplant les inondations sur la façade Pacifique des Amériques et en modifiant les saisons cycloniques.
            </p>
          </div>

          {/* Repère quantitatif */}
          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px]">
            <span className="text-slate-500 dark:text-slate-400">Effet déclencheur :</span>
            <span className="font-mono font-bold text-cyan-600 dark:text-cyan-400">Seuil ENSO ±0.5 °C</span>
          </div>
        </div>

        {/* ========================================================
            Pilier 3 : Le réchauffement transforme les milieux marins
           ======================================================== */}
        <div className="bg-white dark:bg-[#0b1324] border border-slate-200 dark:border-slate-800/90 rounded-3xl p-6 shadow-xs hover:border-rose-500/50 dark:hover:border-rose-500/50 transition-all flex flex-col justify-between group">
          <div>
            {/* Badge & Icône */}
            <div className="flex items-center justify-between mb-4">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20">
                Écosystèmes Marins
              </span>
              <div className="w-10 h-10 rounded-2xl bg-rose-500/10 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Fish className="w-5 h-5" />
              </div>
            </div>

            {/* Titre & Sous-titre exacts du brief */}
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 leading-snug">
              Le réchauffement transforme les milieux marins
            </h3>
            <p className="text-xs font-semibold text-rose-700 dark:text-rose-400 mb-3 italic leading-relaxed">
              Des températures anormalement élevées peuvent exercer un stress sur les coraux et d'autres écosystèmes.
            </p>

            {/* Explication vulgarisée */}
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Une mer trop chaude déclenche des <strong>canicules marines</strong>. Lorsque les températures dépassent les seuils de tolérance pendant plusieurs semaines, les récifs coralliens blanchissent et meurent, privant 25 % des espèces marines de leur habitat. En parallèle, les eaux plus chaudes contiennent moins d'oxygène dissous et forcent les poissons pélagiques à migrer vers les pôles, bouleversant l'ensemble de la chaîne alimentaire.
            </p>
          </div>

          {/* Repère quantitatif */}
          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px]">
            <span className="text-slate-500 dark:text-slate-400">Impact critique :</span>
            <span className="font-mono font-bold text-rose-600 dark:text-rose-400">Blanchissement & Hypoxie</span>
          </div>
        </div>
      </div>

      {/* MODULE DÉDIÉ : DISTINCTION SST (Surface) VS OHC (Chaleur Stockée en Profondeur) */}
      <OceanHeatContentPanel
        theme={theme}
        onOpenEncyclopedia={onOpenEncyclopedia}
      />

      {/* Passerelle directe vers l'Encyclopédie pour approfondir */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-indigo-500/10 dark:from-cyan-950/40 dark:via-blue-950/30 dark:to-slate-900 border border-cyan-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Envie d'explorer les notions scientifiques en détail ?
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Consultez notre Encyclopédie climatique : 18 fiches détaillées (AMOC, bouées Argo, Contenu Thermique OHC, OISST v2.1, Indice ONI, El Niño...).
            </p>
          </div>
        </div>

        <button
          onClick={() => onOpenEncyclopedia()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-semibold shadow-xs transition-all cursor-pointer shrink-0"
        >
          <span>Ouvrir l'Encyclopédie</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </section>
  );
};
