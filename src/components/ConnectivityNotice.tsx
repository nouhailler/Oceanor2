import React, { useState } from 'react';
import { AlertCircle, ChevronDown, ChevronUp, RefreshCw, X, Server, CheckCircle2, HelpCircle } from 'lucide-react';

interface ConnectivityNoticeProps {
  onRetry: () => void;
  loading: boolean;
}

export const ConnectivityNotice: React.FC<ConnectivityNoticeProps> = ({
  onRetry,
  loading
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  if (isDismissed) return null;

  return (
    <div className="mb-6 rounded-2xl bg-amber-50/90 dark:bg-[#14120b] border border-amber-200 dark:border-amber-500/30 p-4 sm:p-5 text-amber-900 dark:text-amber-200/90 shadow-xs dark:shadow-xl backdrop-blur-md animate-fade-in transition-colors">
      {/* Ligne principale */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3 flex-1">
          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-sm text-amber-950 dark:text-amber-300 tracking-tight">
                Données simulées — démonstration uniquement
              </h3>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30 font-semibold">
                Source NOAA indisponible
              </span>
            </div>
            <p className="text-xs text-amber-800/90 dark:text-amber-200/80 mt-1 leading-relaxed">
              La source officielle NOAA est momentanément inaccessible. Les valeurs affichées proviennent d'un modèle synthétique simplifié à des fins de démonstration technique. <strong>Ces valeurs ne sont pas des observations mesurées et ne doivent pas être utilisées pour tirer des conclusions climatiques.</strong>
            </p>
          </div>
        </div>

        {/* Boutons d'action */}
        <div className="flex items-center gap-2 self-end sm:self-center shrink-0 pt-2 sm:pt-0">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium text-amber-800 dark:text-amber-300 hover:text-amber-950 dark:hover:text-white hover:bg-amber-100 dark:hover:bg-amber-500/10 transition-colors cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{isExpanded ? 'Réduire' : 'Comprendre ce qui se passe'}</span>
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5 ml-0.5" /> : <ChevronDown className="w-3.5 h-3.5 ml-0.5" />}
          </button>

          <button
            onClick={onRetry}
            disabled={loading}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-600 hover:bg-amber-500 dark:bg-amber-500/20 dark:hover:bg-amber-500/30 border border-amber-600 dark:border-amber-500/40 text-white dark:text-amber-200 rounded-xl text-xs font-semibold shadow-xs transition-all cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Reconnexion...' : 'Réessayer'}</span>
          </button>

          <button
            onClick={() => setIsDismissed(true)}
            title="Masquer ce message"
            className="p-1.5 text-amber-600/70 hover:text-amber-950 dark:text-amber-400/60 dark:hover:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-500/10 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Accordéon explicatif vulgarisé (dépliable) */}
      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-amber-200 dark:border-amber-500/20 text-xs space-y-3 animate-fade-in font-sans">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Point 1 */}
            <div className="p-3 bg-white dark:bg-[#0c1424]/90 rounded-xl border border-amber-200/80 dark:border-slate-800 shadow-xs dark:shadow-none">
              <div className="flex items-center gap-2 text-cyan-700 dark:text-cyan-400 font-semibold mb-1 text-xs">
                <Server className="w-4 h-4 shrink-0" />
                <span>1. Pourquoi ce ralentissement ?</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                Les serveurs publics ERDDAP de la NOAA CoastWatch traitent des millions de requêtes mondiales. Lorsqu'ils régulent leur trafic ou subissent une maintenance, l'application bascule sur son mode de secours pour éviter un écran vide.
              </p>
            </div>

            {/* Point 2 */}
            <div className="p-3 bg-white dark:bg-[#0c1424]/90 rounded-xl border border-amber-200/80 dark:border-slate-800 shadow-xs dark:shadow-none">
              <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-semibold mb-1 text-xs">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>2. Ces valeurs sont-elles des observations ?</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                Non. Le générateur de secours utilise des formules mathématiques simplifiées pour simuler des courbes démonstratives. Il ne s'agit pas d'observations mesurées ni d'une reconstitution fidèle des séries officielles de la NOAA.
              </p>
            </div>

            {/* Point 3 */}
            <div className="p-3 bg-white dark:bg-[#0c1424]/90 rounded-xl border border-amber-200/80 dark:border-slate-800 shadow-xs dark:shadow-none">
              <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-semibold mb-1 text-xs">
                <RefreshCw className="w-4 h-4 shrink-0" />
                <span>3. Que devez-vous faire ?</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                Vous pouvez manipuler l'interface et ses filtres à titre de démonstration. Cliquez sur <strong>« Réessayer »</strong> pour tenter de rétablir le flux de données réelles mesurées par les satellites NOAA.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
