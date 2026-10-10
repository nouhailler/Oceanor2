import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Bug,
  Activity,
  Wifi,
  WifiOff,
  Cpu,
  HardDrive,
  RefreshCw,
  Trash2,
  Copy,
  Check,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Layers,
  Terminal,
  ShieldAlert,
  Server
} from 'lucide-react';
import {
  LogEntry,
  NetworkDiagnostic,
  ServiceWorkerDiagnostic,
  StorageDiagnostic,
  getDiagnosticLogs,
  clearDiagnosticLogs,
  subscribeToLogs,
  getNetworkDiagnostic,
  getServiceWorkerDiagnostic,
  getStorageDiagnostic,
  testApiConnectivity,
  addDiagnosticLog
} from '../utils/debugLogger';

interface DebugModalProps {
  isOpen: boolean;
  onClose: () => void;
  appVersion?: string;
}

export const DebugModal: React.FC<DebugModalProps> = ({
  isOpen,
  onClose,
  appVersion = '2.6.1'
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'logs' | 'actions'>('overview');
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [logFilter, setLogFilter] = useState<'all' | 'error' | 'warn'>('all');
  const [networkInfo, setNetworkInfo] = useState<NetworkDiagnostic>(getNetworkDiagnostic);
  const [swInfo, setSwInfo] = useState<ServiceWorkerDiagnostic | null>(null);
  const [storageInfo, setStorageInfo] = useState<StorageDiagnostic | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pingResult, setPingResult] = useState<{ testing: boolean; latency?: number; message?: string; success?: boolean }>({
    testing: false
  });
  const [copied, setCopied] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  const refreshAllDiagnostics = useCallback(async () => {
    setIsRefreshing(true);
    setNetworkInfo(getNetworkDiagnostic());
    setLogs(getDiagnosticLogs());

    try {
      const sw = await getServiceWorkerDiagnostic();
      setSwInfo(sw);
    } catch (_) {}

    try {
      const storage = await getStorageDiagnostic();
      setStorageInfo(storage);
    } catch (_) {}

    setIsRefreshing(false);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    refreshAllDiagnostics();
    const unsubscribe = subscribeToLogs(() => {
      setLogs(getDiagnosticLogs());
    });

    const interval = setInterval(() => {
      setNetworkInfo(getNetworkDiagnostic());
    }, 4000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [isOpen, refreshAllDiagnostics]);

  if (!isOpen) return null;

  const handleTestPing = async () => {
    setPingResult({ testing: true });
    addDiagnosticLog('info', 'Lancement d\'un test de connectivité réseau...', 'diagnostic');
    const res = await testApiConnectivity();
    setPingResult({
      testing: false,
      latency: res.latencyMs,
      message: res.message,
      success: res.success
    });
    addDiagnosticLog(
      res.success ? 'info' : 'warn',
      `Résultat connectivité: ${res.message} (${res.latencyMs}ms)`,
      'diagnostic'
    );
  };

  const handleUnregisterSW = async () => {
    if (!('serviceWorker' in navigator)) {
      setActionFeedback('Service Worker non supporté par ce navigateur.');
      return;
    }
    try {
      const regs = await navigator.serviceWorker.getRegistrations();
      for (const reg of regs) {
        await reg.unregister();
      }
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      setActionFeedback(`Succès: ${regs.length} Service Worker(s) et caches purgés.`);
      addDiagnosticLog('info', `${regs.length} Service Worker(s) désinscrits et caches purgés`, 'action');
      await refreshAllDiagnostics();
    } catch (e: any) {
      setActionFeedback(`Erreur: ${e.message}`);
      addDiagnosticLog('error', `Échec désinscription SW: ${e.message}`, 'action');
    }
  };

  const handleClearLocalStorage = () => {
    try {
      const count = localStorage.length;
      localStorage.clear();
      sessionStorage.clear();
      setActionFeedback(`Succès: ${count} entrées de stockage local purgées.`);
      addDiagnosticLog('info', 'Stockage localStorage & sessionStorage réinitialisé', 'action');
      refreshAllDiagnostics();
    } catch (e: any) {
      setActionFeedback(`Erreur: ${e.message}`);
    }
  };

  const handleCopyReport = () => {
    const report = {
      appVersion,
      generatedAt: new Date().toISOString(),
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'N/A',
      isIframe: typeof window !== 'undefined' ? window.self !== window.top : false,
      location: typeof window !== 'undefined' ? window.location.href : 'N/A',
      network: networkInfo,
      serviceWorker: swInfo,
      storage: storageInfo,
      pingTest: pingResult,
      recentLogs: logs.slice(0, 30)
    };

    const text = '```json\n' + JSON.stringify(report, null, 2) + '\n```';
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const filteredLogs = logs.filter((log) => {
    if (logFilter === 'error') return log.level === 'error';
    if (logFilter === 'warn') return log.level === 'warn';
    return true;
  });

  const isIframe = typeof window !== 'undefined' && window.self !== window.top;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="debug-title"
    >
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-700/80 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] text-slate-100 font-sans">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Bug className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 id="debug-title" className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Diagnostic Système & Logs
                </h2>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-semibold border border-cyan-500/30">
                  v{appVersion}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Surveillance de l'état réseau, Service Worker, quota de stockage et journal d'erreurs
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={refreshAllDiagnostics}
              disabled={isRefreshing}
              title="Rafraîchir les métriques"
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-cyan-400' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
              aria-label="Fermer la boîte de diagnostic"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mini Status Banner */}
        <div className="px-5 sm:px-6 py-2.5 bg-slate-950/40 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            {/* Réseau */}
            <div className="flex items-center gap-1.5">
              {networkInfo.isOnline ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span className="text-emerald-300 font-medium">Réseau En ligne</span>
                  {networkInfo.effectiveType && (
                    <span className="text-slate-500 font-mono text-[11px]">({networkInfo.effectiveType})</span>
                  )}
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                  <span className="text-rose-400 font-medium">Réseau Hors-ligne</span>
                </>
              )}
            </div>

            {/* Service Worker */}
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">SW:</span>
              {swInfo?.controllerPresent ? (
                <span className="text-amber-300 font-medium">Actif (contrôleur actif)</span>
              ) : swInfo?.registrationsCount && swInfo.registrationsCount > 0 ? (
                <span className="text-cyan-300 font-medium">{swInfo.registrationsCount} enregistré(s)</span>
              ) : (
                <span className="text-slate-400">Désactivé / Inactif</span>
              )}
            </div>

            {/* Contexte iFrame */}
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">Contexte:</span>
              {isIframe ? (
                <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-medium border border-amber-500/30">
                  iFrame (AI Studio)
                </span>
              ) : (
                <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] font-medium">
                  Fenêtre Principale
                </span>
              )}
            </div>
          </div>

          {/* Quick Copy Report */}
          <button
            onClick={handleCopyReport}
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-medium text-xs transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-cyan-400" />}
            <span>{copied ? 'Rapport copié !' : 'Copier le rapport'}</span>
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center px-5 sm:px-6 border-b border-slate-800 bg-slate-900/50">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3 px-4 text-xs font-semibold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'overview'
                ? 'border-cyan-500 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Vue d'ensemble</span>
          </button>

          <button
            onClick={() => setActiveTab('logs')}
            className={`py-3 px-4 text-xs font-semibold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'logs'
                ? 'border-cyan-500 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>Journal des Logs ({logs.length})</span>
            {logs.some((l) => l.level === 'error') && (
              <span className="w-2 h-2 rounded-full bg-rose-500"></span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('actions')}
            className={`py-3 px-4 text-xs font-semibold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'actions'
                ? 'border-cyan-500 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>Actions & Dépannage</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-5">
              {/* Alert si iFrame détecté */}
              {isIframe && (
                <div className="p-4 rounded-xl bg-cyan-950/30 border border-cyan-800/40 text-cyan-200 text-xs flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-white">Mode iFrame AI Studio détecté :</span>
                    <p className="mt-1 text-cyan-300/90 leading-relaxed">
                      L'application est exécutée à l'intérieur d'un bac à sable iFrame. Les Service Workers sont volontairement isolés ou désactivés pour éviter les blocages de cache de modules Vite et garantir un affichage fluide sans écran blanc.
                    </p>
                  </div>
                </div>
              )}

              {/* Grid 3 Cartes */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* 1. Carte Réseau */}
                <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Wifi className="w-4 h-4 text-cyan-400" />
                      Connectivité Réseau
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                        networkInfo.isOnline
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {networkInfo.isOnline ? 'En ligne' : 'Hors-ligne'}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-300">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Type de liaison:</span>
                      <span className="font-mono">{networkInfo.effectiveType || 'Standard'}</span>
                    </div>
                    {networkInfo.rttMs !== undefined && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">RTT estimé:</span>
                        <span className="font-mono">{networkInfo.rttMs} ms</span>
                      </div>
                    )}
                    {networkInfo.downlinkMb !== undefined && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">Débit estimé:</span>
                        <span className="font-mono">{networkInfo.downlinkMb} Mbps</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-800/80">
                    <button
                      onClick={handleTestPing}
                      disabled={pingResult.testing}
                      className="w-full py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {pingResult.testing ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                          <span>Test en cours...</span>
                        </>
                      ) : (
                        <>
                          <Activity className="w-3.5 h-3.5 text-cyan-400" />
                          <span>Tester la latence HTTP</span>
                        </>
                      )}
                    </button>
                    {pingResult.message && (
                      <div className={`mt-2 text-[11px] p-2 rounded-lg font-mono ${
                        pingResult.success ? 'bg-emerald-950/40 text-emerald-300 border border-emerald-900/50' : 'bg-rose-950/40 text-rose-300 border border-rose-900/50'
                      }`}>
                        {pingResult.message} ({pingResult.latency}ms)
                      </div>
                    )}
                  </div>
                </div>

                {/* 2. Carte Service Worker */}
                <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-cyan-400" />
                      Service Worker
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                        swInfo?.controllerPresent
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {swInfo?.controllerPresent ? 'Actif' : 'Non actif'}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-300">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Support API:</span>
                      <span className="font-mono text-emerald-400">
                        {swInfo?.supported ? 'Oui' : 'Non'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Enregistrements:</span>
                      <span className="font-mono">{swInfo?.registrationsCount ?? 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Contrôleur:</span>
                      <span className="font-mono text-xs">
                        {swInfo?.controllerPresent ? swInfo.controllerState || 'Prêt' : 'Aucun'}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80">
                    <button
                      onClick={handleUnregisterSW}
                      className="w-full py-2 px-3 rounded-lg bg-rose-950/40 hover:bg-rose-900/50 border border-rose-900/50 text-xs font-medium text-rose-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                      <span>Purger SW & Caches</span>
                    </button>
                  </div>
                </div>

                {/* 3. Carte Quota de Stockage */}
                <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <HardDrive className="w-4 h-4 text-cyan-400" />
                      Quota & Stockage
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-cyan-500/20 text-cyan-300 font-mono">
                      {storageInfo?.usagePercent !== undefined ? `${storageInfo.usagePercent}% utilisé` : 'OK'}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-300">
                    {storageInfo?.usageBytes !== undefined && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">Espace utilisé:</span>
                        <span className="font-mono">
                          {(storageInfo.usageBytes / (1024 * 1024)).toFixed(2)} Mo
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-slate-400">Clés localStorage:</span>
                      <span className="font-mono">{storageInfo?.localStorageCount ?? 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Poids local (approx):</span>
                      <span className="font-mono">{storageInfo?.localStorageApproxKb ?? 0} Ko</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80">
                    <button
                      onClick={handleClearLocalStorage}
                      className="w-full py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-slate-400" />
                      <span>Purger Stockage Local</span>
                    </button>
                  </div>
                </div>

              </div>

              {/* Détails Environnement & Navigateur */}
              <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <Server className="w-4 h-4 text-cyan-400" />
                  Environnement d'Exécution & Métadonnées
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800/80">
                    <span className="text-[10px] text-slate-500 block uppercase font-mono">URL Actuelle</span>
                    <span className="text-slate-200 font-mono break-all text-[11px]">
                      {typeof window !== 'undefined' ? window.location.href : 'N/A'}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800/80">
                    <span className="text-[10px] text-slate-500 block uppercase font-mono">Viewport / Fenêtre</span>
                    <span className="text-slate-200 font-mono text-[11px]">
                      {typeof window !== 'undefined' ? `${window.innerWidth} x ${window.innerHeight} px` : 'N/A'}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800/80">
                    <span className="text-[10px] text-slate-500 block uppercase font-mono">User Agent</span>
                    <span className="text-slate-300 font-mono text-[10px] line-clamp-2" title={typeof navigator !== 'undefined' ? navigator.userAgent : ''}>
                      {typeof navigator !== 'undefined' ? navigator.userAgent : 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              {actionFeedback && (
                <div className="p-3 rounded-xl bg-slate-800/90 border border-slate-700 text-xs text-white flex items-center justify-between">
                  <span>{actionFeedback}</span>
                  <button onClick={() => setActionFeedback(null)} className="text-slate-400 hover:text-white">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: LOGS */}
          {activeTab === 'logs' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setLogFilter('all')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                      logFilter === 'all'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    Tous ({logs.length})
                  </button>
                  <button
                    onClick={() => setLogFilter('error')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                      logFilter === 'error'
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    Erreurs ({logs.filter((l) => l.level === 'error').length})
                  </button>
                  <button
                    onClick={() => setLogFilter('warn')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                      logFilter === 'warn'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    Avertissements ({logs.filter((l) => l.level === 'warn').length})
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={clearDiagnosticLogs}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>Effacer les logs</span>
                  </button>
                </div>
              </div>

              {filteredLogs.length === 0 ? (
                <div className="p-8 text-center bg-slate-950/40 border border-slate-800 rounded-2xl space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                  <p className="text-sm font-semibold text-white">Aucun log dans cette catégorie</p>
                  <p className="text-xs text-slate-400">
                    Le système fonctionne de manière nominale sans erreur signalée.
                  </p>
                </div>
              ) : (
                <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
                  {filteredLogs.map((log) => (
                    <div
                      key={log.id}
                      className={`p-3 rounded-xl border font-mono text-xs leading-relaxed ${
                        log.level === 'error'
                          ? 'bg-rose-950/30 border-rose-900/60 text-rose-200'
                          : log.level === 'warn'
                          ? 'bg-amber-950/30 border-amber-900/60 text-amber-200'
                          : 'bg-slate-950/60 border-slate-800 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-1.5 py-0.2 rounded text-[10px] font-bold uppercase ${
                              log.level === 'error'
                                ? 'bg-rose-500/20 text-rose-300'
                                : log.level === 'warn'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-cyan-500/20 text-cyan-300'
                            }`}
                          >
                            {log.level}
                          </span>
                          <span className="text-[11px] text-slate-500">{log.timestamp}</span>
                          {log.source && (
                            <span className="text-[11px] text-slate-400">[{log.source}]</span>
                          )}
                        </div>
                      </div>
                      <div className="break-words select-text">{log.message}</div>
                      {log.stack && (
                        <details className="mt-2 text-[10px] text-slate-500 cursor-pointer">
                          <summary>Voir la trace de pile (Stack Trace)</summary>
                          <pre className="mt-1 p-2 rounded bg-black/60 overflow-x-auto text-slate-400 whitespace-pre-wrap">
                            {log.stack}
                          </pre>
                        </details>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ACTIONS */}
          {activeTab === 'actions' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-cyan-400" />
                  Procédure de Récupération d'Urgence
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Si l'application est apparue blanche ou si des requêtes restent bloquées, utilisez l'une des actions suivantes pour forcer le nettoyage complet des caches et relancer l'application dans un état propre :
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                    <span className="text-xs font-semibold text-white block">1. Réinitialisation Complète & Rechargement</span>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Désinscrit tous les Service Workers, supprime les caches CacheStorage et vide localStorage avant de recharger la page.
                    </p>
                    <button
                      onClick={async () => {
                        await handleUnregisterSW();
                        handleClearLocalStorage();
                        window.location.reload();
                      }}
                      className="w-full py-2 px-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-medium cursor-pointer transition-colors shadow-lg shadow-cyan-600/20"
                    >
                      Purger tout et recharger
                    </button>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                    <span className="text-xs font-semibold text-white block">2. Rechargement Forcé du Navigateur</span>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Force le rechargement immédiat en contournant le cache mémoire du navigateur (`window.location.reload()`).
                    </p>
                    <button
                      onClick={() => window.location.reload()}
                      className="w-full py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium cursor-pointer transition-colors"
                    >
                      Recharger la page maintenant
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between text-xs text-slate-400">
          <span className="font-mono text-[11px]">
            Océanor Diagnostics Suite · OISST v2.1
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium transition-colors cursor-pointer"
          >
            Fermer
          </button>
        </div>

      </div>
    </div>
  );
};
