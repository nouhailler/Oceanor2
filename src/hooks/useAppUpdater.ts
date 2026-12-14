import { useState, useEffect, useCallback, useRef } from 'react';

export interface UpdateInfo {
  version: string;
  buildDate: string;
  releaseName?: string;
  features?: string[];
}

export const APP_CURRENT_VERSION = '3.0.0';
export const APP_RELEASE_DATE = '14 décembre 2026';

const LAST_CHECK_KEY = 'oceanor-last-update-check';
const AUTO_UPDATE_KEY = 'oceanor-auto-update-enabled';
const CHECK_INTERVAL_MS = 15 * 60 * 1000; // 15 minutes

export function useAppUpdater() {
  const [currentVersion] = useState<string>(APP_CURRENT_VERSION);
  const [releaseDate] = useState<string>(APP_RELEASE_DATE);
  const [lastCheckDate, setLastCheckDate] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        return localStorage.getItem(LAST_CHECK_KEY);
      } catch (_) {
        return null;
      }
    }
    return null;
  });

  const [autoUpdateEnabled, setAutoUpdateState] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(AUTO_UPDATE_KEY);
        return stored !== null ? stored === 'true' : true;
      } catch (_) {
        return true;
      }
    }
    return true;
  });

  const [isChecking, setIsChecking] = useState<boolean>(false);
  const [updateAvailable, setUpdateAvailable] = useState<boolean>(false);
  const [remoteInfo, setRemoteInfo] = useState<UpdateInfo | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const isCheckingRef = useRef(false);

  // Sauvegarder la préférence de mise à jour auto
  const setAutoUpdateEnabled = useCallback((enabled: boolean) => {
    setAutoUpdateState(enabled);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(AUTO_UPDATE_KEY, String(enabled));
      } catch (_) {}
    }
  }, []);

  // Fonction de vérification des mises à jour
  const checkForUpdates = useCallback(async (manual: boolean = false): Promise<boolean> => {
    if (isCheckingRef.current) return false;
    isCheckingRef.current = true;
    setIsChecking(true);
    setStatusMessage(manual ? 'Vérification de la disponibilité de nouvelles versions...' : null);

    try {
      const nowIso = new Date().toISOString();
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(LAST_CHECK_KEY, nowIso);
        } catch (_) {}
        setLastCheckDate(nowIso);
      }

      // 1. Déclenche une mise à jour du Service Worker si disponible
      if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
        try {
          const reg = await navigator.serviceWorker.getRegistration();
          if (reg) {
            await reg.update();
            if (reg.waiting) {
              setUpdateAvailable(true);
              setStatusMessage('Nouvelle version prête à être installée.');
              return true;
            }
          }
        } catch (swErr) {
          console.warn('[Updater] Erreur vérification SW:', swErr);
        }
      }

      // 2. Vérification auprès du fichier version.json avec cache-bust
      const response = await fetch(`/version.json?t=${Date.now()}`, {
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache', Pragma: 'no-cache' }
      });

      if (response.ok) {
        const info: UpdateInfo = await response.json();
        setRemoteInfo(info);

        if (info.version && info.version !== APP_CURRENT_VERSION) {
          setUpdateAvailable(true);
          setStatusMessage(`Nouvelle version ${info.version} disponible !`);
          return true;
        }
      }

      if (manual) {
        setStatusMessage('Vous disposez de la version la plus récente.');
      }
      return false;
    } catch (err) {
      console.warn('[Updater] Impossible de contacter le serveur de mise à jour:', err);
      if (manual) {
        setStatusMessage('Impossible de vérifier les mises à jour (vérifiez votre connexion).');
      }
      return false;
    } finally {
      setIsChecking(false);
      isCheckingRef.current = false;
    }
  }, []);

  // Forcer la mise à jour immédiate : purge du cache et rechargement
  const forceUpdate = useCallback(async () => {
    setStatusMessage('Nettoyage du cache et installation de la mise à jour...');
    setIsChecking(true);

    try {
      // 1. Purge des caches CacheStorage
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }

      // 2. Dé-enregistrement du Service Worker pour forcer la dernière version
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        for (const reg of regs) {
          if (reg.waiting) {
            reg.waiting.postMessage({ type: 'SKIP_WAITING' });
          }
          await reg.unregister();
        }
      }

      // 3. Mettre à jour l'horodatage
      const nowIso = new Date().toISOString();
      localStorage.setItem(LAST_CHECK_KEY, nowIso);

      // 4. Rechargement forcé de la fenêtre
      setTimeout(() => {
        window.location.reload();
      }, 500);
    } catch (e) {
      console.error('[Updater] Erreur lors du forçage de mise à jour:', e);
      window.location.reload();
    }
  }, []);

  // Appliquer la mise à jour (rechargement propre)
  const applyUpdate = useCallback(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistration().then((reg) => {
        if (reg && reg.waiting) {
          reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        }
      });
    }
    setTimeout(() => {
      window.location.reload();
    }, 200);
  }, []);

  // Système de vérification périodique en arrière-plan
  useEffect(() => {
    // Vérification initiale légère au démarrage
    const timerInit = setTimeout(() => {
      checkForUpdates(false);
    }, 3000);

    // Intervalle régulier en arrière-plan
    let intervalId: any = null;
    if (autoUpdateEnabled) {
      intervalId = setInterval(() => {
        checkForUpdates(false);
      }, CHECK_INTERVAL_MS);
    }

    // Vérifier également au retour de visibilité de l'onglet
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && autoUpdateEnabled) {
        checkForUpdates(false);
      }
    };

    // Vérifier quand le réseau revient
    const handleOnline = () => {
      if (autoUpdateEnabled) {
        checkForUpdates(false);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('online', handleOnline);

    return () => {
      clearTimeout(timerInit);
      if (intervalId) clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('online', handleOnline);
    };
  }, [autoUpdateEnabled, checkForUpdates]);

  return {
    currentVersion,
    releaseDate,
    lastCheckDate,
    isChecking,
    updateAvailable,
    remoteInfo,
    statusMessage,
    autoUpdateEnabled,
    setAutoUpdateEnabled,
    checkForUpdates,
    forceUpdate,
    applyUpdate,
    dismissNotification: () => setUpdateAvailable(false)
  };
}
