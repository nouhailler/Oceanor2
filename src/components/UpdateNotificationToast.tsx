import React from 'react';
import { Sparkles, RefreshCw, X, ArrowRight } from 'lucide-react';
import { UpdateInfo } from '../hooks/useAppUpdater';

interface UpdateNotificationToastProps {
  isOpen: boolean;
  onApply: () => void;
  onDismiss: () => void;
  remoteInfo: UpdateInfo | null;
}

export const UpdateNotificationToast: React.FC<UpdateNotificationToastProps> = ({
  isOpen,
  onApply,
  onDismiss,
  remoteInfo
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed bottom-6 left-4 right-4 sm:left-auto sm:right-6 z-50 max-w-md w-full bg-white dark:bg-[#0f172a] border-2 border-cyan-500/80 rounded-2xl p-4 shadow-2xl animate-fade-in text-slate-800 dark:text-slate-100 flex items-start gap-3.5">
      <div className="w-10 h-10 rounded-xl bg-cyan-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-cyan-600/30">
        <Sparkles className="w-5 h-5 text-amber-300" />
      </div>

      <div className="flex-1 text-xs space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="font-bold text-slate-900 dark:text-white text-sm">
            Mise à jour Oceanor disponible !
          </span>
          <button
            onClick={onDismiss}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer p-0.5"
            aria-label="Ignorer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
          Une nouvelle version {remoteInfo?.version ? `(v${remoteInfo.version})` : ''} a été téléchargée en arrière-plan.
        </p>

        <div className="pt-1 flex items-center gap-2">
          <button
            onClick={onApply}
            className="px-3.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Mettre à jour maintenant</span>
          </button>

          <button
            onClick={onDismiss}
            className="px-3 py-1.5 rounded-xl text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors cursor-pointer"
          >
            Plus tard
          </button>
        </div>
      </div>
    </div>
  );
};
