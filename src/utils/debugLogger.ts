/**
 * Utilitaire de journalisation et diagnostic pour Oceanor
 * Capture les logs d'erreurs, l'état réseau, le statut Service Worker et les quotas de stockage.
 */

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error';
  message: string;
  source?: string;
  stack?: string;
}

export interface NetworkDiagnostic {
  isOnline: boolean;
  connectionType?: string;
  effectiveType?: string;
  downlinkMb?: number;
  rttMs?: number;
  lastPingMs?: number;
  lastPingStatus?: 'success' | 'failed' | 'testing' | 'idle';
  lastPingMessage?: string;
}

export interface ServiceWorkerDiagnostic {
  supported: boolean;
  isIframe: boolean;
  controllerPresent: boolean;
  controllerState?: string;
  registrationsCount: number;
  registrations: Array<{
    scope: string;
    activeState?: string;
    installing?: boolean;
    waiting?: boolean;
  }>;
}

export interface StorageDiagnostic {
  quotaSupported: boolean;
  usageBytes?: number;
  quotaBytes?: number;
  usagePercent?: number;
  localStorageCount: number;
  localStorageApproxKb: number;
  sessionStorageCount: number;
  keys: string[];
}

const MAX_LOGS = 150;
const memoryLogs: LogEntry[] = [];
let listeners: Array<() => void> = [];

function notifyListeners() {
  listeners.forEach((cb) => {
    try {
      cb();
    } catch (_) {}
  });
}

export function subscribeToLogs(callback: () => void): () => void {
  listeners.push(callback);
  return () => {
    listeners = listeners.filter((l) => l !== callback);
  };
}

export function addDiagnosticLog(
  level: 'info' | 'warn' | 'error',
  message: string,
  source?: string,
  stack?: string
) {
  const entry: LogEntry = {
    id: `${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    timestamp: new Date().toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      fractionalSecondDigits: 3,
    }),
    level,
    message,
    source,
    stack,
  };

  memoryLogs.unshift(entry);
  if (memoryLogs.length > MAX_LOGS) {
    memoryLogs.pop();
  }
  notifyListeners();
}

export function getDiagnosticLogs(): LogEntry[] {
  return [...memoryLogs];
}

export function clearDiagnosticLogs() {
  memoryLogs.length = 0;
  notifyListeners();
}

// Initialisation des écouteurs globaux si côté client
if (typeof window !== 'undefined') {
  // Capture unhandled errors
  window.addEventListener('error', (event) => {
    addDiagnosticLog(
      'error',
      event.message || 'Erreur d\'exécution JS non interceptée',
      event.filename ? `${event.filename}:${event.lineno}:${event.colno}` : 'window.onerror',
      event.error?.stack
    );
  });

  // Capture unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason;
    addDiagnosticLog(
      'error',
      reason instanceof Error ? reason.message : String(reason),
      'unhandledrejection',
      reason instanceof Error ? reason.stack : undefined
    );
  });

  // Interception safe de console.error et console.warn
  const originalConsoleError = console.error;
  console.error = function (...args: any[]) {
    try {
      const msg = args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ');
      addDiagnosticLog('error', msg, 'console.error');
    } catch (_) {}
    originalConsoleError.apply(console, args);
  };

  const originalConsoleWarn = console.warn;
  console.warn = function (...args: any[]) {
    try {
      const msg = args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ');
      addDiagnosticLog('warn', msg, 'console.warn');
    } catch (_) {}
    originalConsoleWarn.apply(console, args);
  };

  // Enregistrement initial
  addDiagnosticLog('info', 'Logger de diagnostic Oceanor initialisé avec succès', 'system');
}

/**
 * Récupère l'état du réseau en temps réel
 */
export function getNetworkDiagnostic(): NetworkDiagnostic {
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  const nav = typeof navigator !== 'undefined' ? (navigator as any) : {};
  const conn = nav.connection || nav.mozConnection || nav.webkitConnection;

  return {
    isOnline,
    connectionType: conn?.type,
    effectiveType: conn?.effectiveType,
    downlinkMb: conn?.downlink,
    rttMs: conn?.rtt,
  };
}

/**
 * Récupère l'état des Service Workers
 */
export async function getServiceWorkerDiagnostic(): Promise<ServiceWorkerDiagnostic> {
  const isIframe = typeof window !== 'undefined' && window.self !== window.top;
  const supported = typeof navigator !== 'undefined' && 'serviceWorker' in navigator;

  if (!supported) {
    return {
      supported: false,
      isIframe,
      controllerPresent: false,
      registrationsCount: 0,
      registrations: [],
    };
  }

  try {
    const controller = navigator.serviceWorker.controller;
    const registrations = await navigator.serviceWorker.getRegistrations();

    const regDetails = registrations.map((r) => ({
      scope: r.scope,
      activeState: r.active ? r.active.state : undefined,
      installing: !!r.installing,
      waiting: !!r.waiting,
    }));

    return {
      supported: true,
      isIframe,
      controllerPresent: !!controller,
      controllerState: controller ? controller.state : undefined,
      registrationsCount: registrations.length,
      registrations: regDetails,
    };
  } catch (err: any) {
    return {
      supported: true,
      isIframe,
      controllerPresent: false,
      registrationsCount: 0,
      registrations: [],
    };
  }
}

/**
 * Récupère les informations de quota et de stockage local
 */
export async function getStorageDiagnostic(): Promise<StorageDiagnostic> {
  let usageBytes: number | undefined;
  let quotaBytes: number | undefined;
  let usagePercent: number | undefined;
  let quotaSupported = false;

  if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.estimate) {
    try {
      const estimate = await navigator.storage.estimate();
      quotaSupported = true;
      usageBytes = estimate.usage;
      quotaBytes = estimate.quota;
      if (usageBytes && quotaBytes && quotaBytes > 0) {
        usagePercent = Math.round((usageBytes / quotaBytes) * 100);
      }
    } catch (_) {}
  }

  let localStorageCount = 0;
  let localStorageApproxKb = 0;
  const keys: string[] = [];

  try {
    if (typeof localStorage !== 'undefined') {
      localStorageCount = localStorage.length;
      let totalChars = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) {
          keys.push(key);
          const val = localStorage.getItem(key) || '';
          totalChars += key.length + val.length;
        }
      }
      localStorageApproxKb = Math.round((totalChars * 2) / 1024); // UTF-16
    }
  } catch (_) {}

  let sessionStorageCount = 0;
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorageCount = sessionStorage.length;
    }
  } catch (_) {}

  return {
    quotaSupported,
    usageBytes,
    quotaBytes,
    usagePercent,
    localStorageCount,
    localStorageApproxKb,
    sessionStorageCount,
    keys,
  };
}

/**
 * Test de connectivité vers le serveur local et l'API
 */
export async function testApiConnectivity(): Promise<{ success: boolean; latencyMs: number; message: string }> {
  const start = performance.now();
  try {
    const res = await fetch('/version.json?_t=' + Date.now(), { cache: 'no-store' });
    const end = performance.now();
    const latency = Math.round(end - start);
    if (res.ok) {
      return { success: true, latencyMs: latency, message: `Connecté (HTTP ${res.status})` };
    }
    return { success: false, latencyMs: latency, message: `Réponse serveur inattendue: HTTP ${res.status}` };
  } catch (err: any) {
    const end = performance.now();
    return { success: false, latencyMs: Math.round(end - start), message: err?.message || 'Échec de connexion' };
  }
}
