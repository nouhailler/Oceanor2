import React from 'react';

interface SectionHeaderProps {
  number: string; // e.g. "01 — INTRODUCTION"
  title: string;
  subtitle?: string;
  id?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  number,
  title,
  subtitle,
  id
}) => {
  return (
    <div id={id} className="mb-6 scroll-mt-24">
      {/* Numéro de section & label */}
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold tracking-wider uppercase bg-cyan-500/10 dark:bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border border-cyan-500/25 mb-2.5">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
        <span>{number}</span>
      </div>

      {/* Titre principal */}
      <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-snug">
        {title}
      </h2>

      {/* Sous-titre ou explication pédagogique */}
      {subtitle && (
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
};
