import React, { useState } from 'react';
import {
  X,
  Settings,
  RefreshCw,
  Zap,
  Clock,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Database,
  Wifi,
  WifiOff,
  Cpu,
  Layers,
  Sparkles,
  ShieldCheck,
  Trash2
} from 'lucide-react';
import { UpdateInfo } from '../hooks/useAppUpdater';

interface SystemSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentVersion: string;
  releaseDate: string;
  lastCheckDate: string | null;
  isChecking: boolean;
  updateAvailable: boolean;
  remoteInfo: UpdateInfo | null;
  statusMessage: string | null;
  autoUpdateEnabled: boolean;
  onToggleAutoUpdate: (enabled: boolean) => void;
  onCheckForUpdates: () => Promise<boolean>;
  onForceUpdate: () => Promise<void>;
  isOffline: boolean;
  onOpenLegal: () => void;
  onOpenInstallModal: () => void;
}

export const SystemSettingsModal: React.FC<SystemSettingsModalProps> = ({
  isOpen,
  onClose,
  currentVersion,
  releaseDate,
  lastCheckDate,
  isChecking,
  updateAvailable,
  remoteInfo,
  statusMessage,
  autoUpdateEnabled,
  onToggleAutoUpdate,
  onCheckForUpdates,
  onForceUpdate,
  isOffline,
  onOpenLegal,
  onOpenInstallModal
}) => {
  const [cacheCleared, setCacheCleared] = useState(false);

  if (!isOpen) return null;

  // Formatage lisible de la date de dernière vérification
  const formatCheckDate = (isoStr: string | null) => {
    if (!isoStr) return 'Jamais vérifié';
    try {
      const date = new Date(isoStr);
      return date.toLocaleString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    } catch {
      return isoStr;
    }
  };

  const handleClearLocalData = () => {
    try {
      // Nettoyer uniquement les caches de données sans casser les préférences critiques
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.startsWith('oceanor-cache') || k.startsWith('noaa-sst'))) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
      setCacheCleared(true);
      setTimeout(() => setCacheCleared(false), 3000);
    } catch (e) {
      console.warn('Erreur lors du nettoyage du cache:', e);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-[#0c1220] border border-slate-200 dark:border-slate-800 rounded-3xl max-w-xl w-full max-h-[92vh] overflow-y-auto shadow-2xl flex flex-col text-slate-800 dark:text-slate-100 transition-colors">
        
        {/* En-tête */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between sticky top-0 bg-white/95 dark:bg-[#0c1220]/95 backdrop-blur-sm z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 dark:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center border border-cyan-500/30">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                Paramètres Système
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30">
                  v{currentVersion}
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Gestion des mises à jour, diagnostics, mémoire cache et options système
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

          {/* Bannière de notification si mise à jour disponible */}
          {updateAvailable && (
            <div className="p-4 rounded-2xl bg-amber-500/10 dark:bg-amber-500/15 border border-amber-500/30 text-amber-900 dark:text-amber-200 flex items-start gap-3">
              <Sparkles className="w-5 h-5 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
              <div className="text-xs space-y-2 flex-1">
                <p className="font-bold text-sm">
                  Nouvelle version disponible {remoteInfo?.version ? `(v${remoteInfo.version})` : ''} !
                </p>
                <p className="text-slate-600 dark:text-slate-300">
                  Une mise à jour de l'application est prête à être déployée sur votre appareil.
                </p>
                <button
                  onClick={onForceUpdate}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold transition-colors cursor-pointer shadow-sm flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Installer et redémarrer maintenant</span>
                </button>
              </div>
            </div>
          )}

          {/* Section 1 : Informations de version & Mises à jour */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
              <Cpu className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
              État de la version logicielle
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Version actuelle */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs mb-1">
                  <Layers className="w-3.5 h-3.5" />
                  <span>Version déployée</span>
                </div>
                <div className="text-base font-bold font-mono text-slate-900 dark:text-white">
                  v{currentVersion}
                </div>
                <div className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-1 font-medium">
                  <CheckCircle2 className="w-3 h-3" />
                  Build optimisé de production
                </div>
              </div>

              {/* Date de sortie */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs mb-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Date de sortie officielle</span>
                </div>
                <div className="text-base font-bold text-slate-900 dark:text-white">
                  {releaseDate}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Dernier cycle de livraison stable
                </div>
              </div>

              {/* Date de la dernière vérification */}
              <div className="sm:col-span-2 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Dernière vérification des mises à jour</span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    Auto-check
                  </span>
                </div>
                <div className="text-sm font-semibold font-mono text-slate-900 dark:text-white">
                  {formatCheckDate(lastCheckDate)}
                </div>
                {statusMessage && (
                  <p className="text-xs text-cyan-600 dark:text-cyan-400 mt-1 font-medium">
                    {statusMessage}
                  </p>
                )}
              </div>
            </div>

            {/* Boutons d'action pour les mises à jour */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                onClick={() => onCheckForUpdates()}
                disabled={isChecking}
                className="w-full py-3 px-4 rounded-2xl bg-cyan-50 dark:bg-cyan-950/40 hover:bg-cyan-100 dark:hover:bg-cyan-900/40 text-cyan-800 dark:text-cyan-200 border border-cyan-200 dark:border-cyan-800/60 font-semibold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 shadow-sm"
              >
                <RefreshCw className={`w-4 h-4 ${isChecking ? 'animate-spin text-cyan-600' : ''}`} />
                <span>{isChecking ? 'Vérification...' : 'Vérifier les mises à jour'}</span>
              </button>

              <button
                onClick={onForceUpdate}
                disabled={isChecking}
                className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-blue-500/20 disabled:opacity-60"
              >
                <Zap className="w-4 h-4 text-amber-300" />
                <span>Forcer la mise à jour</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              Le bouton <strong>« Forcer la mise à jour »</strong> purge immédiatement tous les caches mémoire (Service Worker et assets), recharge les ressources les plus récentes depuis le serveur et rafraîchit l'interface.
            </p>
          </div>

          {/* Section 2 : Système de mises à jour automatiques en arrière-plan */}
          <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                  Mises à jour automatiques en arrière-plan
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Vérifie périodiquement les nouvelles versions toutes les 15 minutes sans perturber votre navigation.
                </p>
              </div>

              {/* Toggle switch */}
              <button
                role="switch"
                aria-checked={autoUpdateEnabled}
                onClick={() => onToggleAutoUpdate(!autoUpdateEnabled)}
                className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                  autoUpdateEnabled ? 'bg-cyan-600 justify-end' : 'bg-slate-300 dark:bg-slate-700 justify-start'
                }`}
              >
                <div className="w-4 h-4 rounded-full bg-white shadow-md transition-transform" />
              </button>
            </div>
          </div>

          {/* Section 3 : Diagnostics & Environnement d'exécution */}
          <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
              <Database className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
              Diagnostics & Environnement
            </h3>

            <div className="space-y-2 text-xs">
              {/* Connectivité */}
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  {isOffline ? (
                    <WifiOff className="w-4 h-4 text-amber-500" />
                  ) : (
                    <Wifi className="w-4 h-4 text-emerald-500" />
                  )}
                  <span>Connectivité réseau</span>
                </div>
                <span className={`font-semibold ${isOffline ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                  {isOffline ? 'Mode hors-ligne actif' : 'Connecté à Internet'}
                </span>
              </div>

              {/* Service Worker */}
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <Sparkles className="w-4 h-4 text-cyan-500" />
                  <span>Service Worker PWA</span>
                </div>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400 font-mono">
                  {'serviceWorker' in navigator ? 'Actif (Scope /)' : 'Non pris en charge'}
                </span>
              </div>
            </div>

            {/* Action nettoyage cache local */}
            <div className="pt-2 flex items-center justify-between">
              <button
                onClick={handleClearLocalData}
                className="px-3.5 py-2 rounded-xl text-xs font-medium bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-900/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/40 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Purger le cache des données</span>
              </button>
              {cacheCleared && (
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold animate-fade-in">
                  ✓ Cache local vidé
                </span>
              )}
            </div>
          </div>

          {/* Section 4 : Raccourcis utiles */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-2 text-xs">
            <button
              onClick={() => {
                onClose();
                onOpenLegal();
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-500" />
              <span>Mentions légales & Non-responsabilité</span>
            </button>

            <button
              onClick={() => {
                onClose();
                onOpenInstallModal();
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Cpu className="w-3.5 h-3.5 text-blue-500" />
              <span>Guide d'installation PWA</span>
            </button>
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
