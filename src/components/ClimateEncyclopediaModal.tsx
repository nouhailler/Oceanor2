import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Search,
  X,
  Compass,
  Waves,
  Satellite,
  Globe,
  Sparkles,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  ShieldAlert
} from 'lucide-react';
import { CLIMATE_TERMS, GLOSSARY_CATEGORIES, GlossaryTerm } from '../data/climateGlossary';

interface ClimateEncyclopediaModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTermId?: string;
}

export const ClimateEncyclopediaModal: React.FC<ClimateEncyclopediaModalProps> = ({
  isOpen,
  onClose,
  initialTermId
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedTermId, setExpandedTermId] = useState<string | null>(initialTermId || 'sst');

  // Filtrage combiné par recherche et par catégorie
  const filteredTerms = useMemo(() => {
    return CLIMATE_TERMS.filter((item) => {
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      if (!q) return matchesCategory;

      const matchesSearch =
        item.term.toLowerCase().includes(q) ||
        (item.abbreviation && item.abbreviation.toLowerCase().includes(q)) ||
        item.shortSummary.toLowerCase().includes(q) ||
        item.fullExplanation.toLowerCase().includes(q) ||
        item.climateImpact.toLowerCase().includes(q);

      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  if (!isOpen) return null;

  const toggleExpand = (id: string) => {
    setExpandedTermId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/50 dark:bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-white dark:bg-[#090f1d] border border-slate-200 dark:border-cyan-500/30 rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl dark:shadow-[0_25px_60px_rgba(0,0,0,0.9)] overflow-hidden text-slate-800 dark:text-slate-200 transition-colors">
        {/* 1. Header de l'encyclopédie */}
        <div className="px-6 py-5 bg-slate-50 dark:bg-[#0b1426] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 text-white">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                  Encyclopédie & Glossaire Climatique
                </h2>
                <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/20">
                  {CLIMATE_TERMS.length} notions décryptées
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Comprendre facilement les concepts, les mesures satellites et les phénomènes océaniques d'Oceanor
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            aria-label="Fermer l'encyclopédie"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 2. Barre de recherche et Filtres par catégorie */}
        <div className="p-4 sm:px-6 bg-slate-50/60 dark:bg-[#090f1d] border-b border-slate-200 dark:border-slate-800/80 shrink-0 space-y-3">
          {/* Champ de recherche */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher une notion (ex: El Niño, SST, anomalie, canicule marine, Argo, AMOC)..."
              className="w-full bg-white dark:bg-[#060a12] border border-slate-300 dark:border-slate-700/80 focus:border-cyan-500 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-xs sm:text-sm rounded-xl py-2.5 pl-10 pr-10 focus:outline-none focus:ring-2 focus:ring-cyan-500/30 transition-all shadow-xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filtres par thématique */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
            {GLOSSARY_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-cyan-50 dark:bg-cyan-500/20 text-cyan-800 dark:text-cyan-300 border border-cyan-300 dark:border-cyan-500/40 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800/50 border border-transparent'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Liste des fiches de l'encyclopédie */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
          {filteredTerms.length === 0 ? (
            <div className="text-center py-12">
              <Search className="w-10 h-10 text-slate-400 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Aucun résultat trouvé pour « {searchQuery} »</p>
              <p className="text-xs text-slate-500 mt-1">
                Essayez un autre mot-clé ou réinitialisez le filtre par catégorie.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="mt-4 px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-cyan-700 dark:text-cyan-400 text-xs font-medium rounded-xl transition-colors cursor-pointer"
              >
                Réinitialiser la recherche
              </button>
            </div>
          ) : (
            filteredTerms.map((term) => {
              const isExpanded = expandedTermId === term.id;

              return (
                <div
                  key={term.id}
                  className={`border rounded-2xl transition-all ${
                    isExpanded
                      ? 'bg-cyan-50/40 dark:bg-[#0c1424] border-cyan-300 dark:border-cyan-500/40 shadow-md dark:shadow-xl'
                      : 'bg-white dark:bg-[#080d1a]/80 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs'
                  }`}
                >
                  {/* Entête accordéon */}
                  <button
                    onClick={() => toggleExpand(term.id)}
                    className="w-full text-left p-4 sm:p-5 flex items-start justify-between gap-4 cursor-pointer"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-bold text-sm sm:text-base text-slate-900 dark:text-white tracking-tight">
                          {term.term}
                        </span>
                        {term.abbreviation && (
                          <span className="text-[11px] font-mono text-cyan-700 dark:text-cyan-400 bg-cyan-100/70 dark:bg-cyan-950/60 px-2 py-0.5 rounded-md border border-cyan-200 dark:border-cyan-800/40">
                            {term.abbreviation}
                          </span>
                        )}
                        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                          {term.categoryLabel}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {term.shortSummary}
                      </p>
                    </div>

                    <div className="p-1 rounded-lg bg-slate-100 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 shrink-0 mt-0.5">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </button>

                  {/* Détail déplié */}
                  {isExpanded && (
                    <div className="px-4 pb-5 sm:px-5 sm:pb-6 pt-1 border-t border-slate-200 dark:border-slate-800/80 text-xs space-y-3.5 animate-fade-in">
                      {/* Explication complète */}
                      <div>
                        <h4 className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 font-mono">
                          Explication Approfondie
                        </h4>
                        <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                          {term.fullExplanation}
                        </p>
                      </div>

                      {/* Repère scientifique / Formule */}
                      <div className="p-3 bg-slate-50 dark:bg-[#060a12] rounded-xl border border-slate-200 dark:border-slate-800 font-mono text-[11px] text-cyan-800 dark:text-cyan-300">
                        <span className="font-semibold text-slate-600 dark:text-slate-400 mr-2">Repère Scientifique :</span>
                        {term.scientificDetail}
                      </div>

                      {/* Impact climatique & météorologique */}
                      <div className="p-3 bg-amber-50/70 dark:bg-amber-500/5 rounded-xl border border-amber-200 dark:border-amber-500/20 text-amber-900 dark:text-amber-200/90 leading-relaxed">
                        <strong className="text-amber-700 dark:text-amber-400 font-semibold block mb-0.5">
                          Conséquences Climatologiques & Humaines :
                        </strong>
                        {term.climateImpact}
                      </div>

                      {/* Événement historique */}
                      {term.historicalExample && (
                        <div className="text-[11px] text-slate-600 dark:text-slate-400 pt-1 flex items-start gap-2">
                          <span className="font-semibold text-cyan-700 dark:text-cyan-400 shrink-0">Observation mémorable :</span>
                          <span>{term.historicalExample}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* 4. Footer de l'encyclopédie */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-[#0b1426] border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400 shrink-0">
          <div>
            Sources : <strong>NOAA NCEI</strong> · <strong>Organisation Météorologique Mondiale (OMM)</strong> · Projet <strong>Argo</strong>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-white rounded-xl font-semibold transition-colors cursor-pointer"
          >
            Fermer l'encyclopédie
          </button>
        </div>
      </div>
    </div>
  );
};
