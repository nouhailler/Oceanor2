/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useEffect, useState } from 'react';
import { Moon, Sun, Globe2, LineChart as LineIcon, CalendarRange, MapPin, Waves, Flame, BookOpen, WifiOff, Download, Settings, EyeOff, Eye } from 'lucide-react';
import { useTheme } from './hooks/useTheme';
import { useApi } from './hooks/useApi';
import { useAppUpdater } from './hooks/useAppUpdater';
import { useRoute, VIEWS, ViewId } from './lib/router';
import type { MapResponse } from './types';
import { OverviewView } from './views/OverviewView';
import { ExplorerView } from './views/ExplorerView';
import { ClimateView } from './views/ClimateView';
import { PointView } from './views/PointView';
import { EnsoView } from './views/EnsoView';
import { HeatView } from './views/HeatView';
import { LearnView } from './views/LearnView';
import { UpdateNotificationToast } from './components/UpdateNotificationToast';
import { SettingsView } from './views/SettingsView';
import { Onboarding } from './components/Onboarding';
import { Card } from './components/ui';
import { ProfileProvider, useProfile } from './hooks/useProfile';
import { profileById, setHidden, type FeatureId } from './lib/profiles';

const ICONS: Record<ViewId, React.ReactNode> = {
  overview: <Globe2 className="h-4 w-4" />,
  explorer: <LineIcon className="h-4 w-4" />,
  climate: <CalendarRange className="h-4 w-4" />,
  point: <MapPin className="h-4 w-4" />,
  enso: <Waves className="h-4 w-4" />,
  heat: <Flame className="h-4 w-4" />,
  learn: <BookOpen className="h-4 w-4" />,
  settings: <Settings className="h-4 w-4" />
};

/** Onglet → élément du profil qui peut le masquer (Aujourd'hui et Réglages sont toujours affichés). */
const VIEW_FEATURE: Partial<Record<ViewId, FeatureId>> = {
  explorer: 'view.explorer',
  climate: 'view.climate',
  point: 'view.point',
  enso: 'view.enso',
  heat: 'view.heat',
  learn: 'view.learn'
};

export default function App() {
  return (
    <ProfileProvider>
      <Shell />
    </ProfileProvider>
  );
}

function Shell() {
  const { isDark, toggleTheme } = useTheme();
  const { route, navigate } = useRoute();
  const profile = useProfile();
  const [onboarding, setOnboarding] = useState(false);
  // Onglets masqués ouverts quand même (lien partagé, clic depuis la carte) pendant cette session.
  const [revealed, setRevealed] = useState<ViewId[]>([]);
  const showOnboarding = profile.firstRun || onboarding;
  const navViews = VIEWS.filter((v) => v.nav !== false && (!VIEW_FEATURE[v.id] || profile.show(VIEW_FEATURE[v.id]!)));
  const viewFeature = VIEW_FEATURE[route.view];
  const viewHidden = !!viewFeature && !profile.show(viewFeature) && !revealed.includes(route.view);
  const mapState = useApi<MapResponse>('/api/map');
  const updater = useAppUpdater();
  const [offline, setOffline] = useState(() => !navigator.onLine);
  const [installPrompt, setInstallPrompt] = useState<any>(null);

  useEffect(() => {
    const on = () => setOffline(false);
    const off = () => setOffline(true);
    const bip = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    window.addEventListener('beforeinstallprompt', bip);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
      window.removeEventListener('beforeinstallprompt', bip);
    };
  }, []);

  useEffect(() => {
    if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http')) return;
    const devOrFrame = import.meta.env.DEV || location.hostname === 'localhost' || window.self !== window.top;
    if (devOrFrame) navigator.serviceWorker.getRegistrations().then((r) => r.forEach((x) => x.unregister())).catch(() => {});
    else navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
  }, []);

  useEffect(() => {
    const label = VIEWS.find((v) => v.id === route.view)?.label;
    document.title = route.view === 'overview' ? "Oceanor — L'état de l'océan aujourd'hui" : `${label} · Oceanor`;
  }, [route.view]);

  const view = (() => {
    if (viewHidden) {
      const label = VIEWS.find((v) => v.id === route.view)?.label;
      return (
        <Card className="mx-auto max-w-xl p-6 text-center sm:p-8">
          <div className="mx-auto grid h-11 w-11 place-items-center rounded-2xl bg-accent-soft text-accent">
            <EyeOff className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-ink">L'onglet « {label} » est masqué</h2>
          <p className="mt-2 text-sm text-ink-3">Votre profil « {profileById(profile.state.profile).label} » le masque. Vous pouvez l'ouvrir pour cette fois ou le réafficher durablement.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button className="btn btn-ghost" onClick={() => setRevealed([...revealed, route.view])}>
              <Eye className="h-4 w-4" /> Ouvrir cette fois
            </button>
            <button className="btn btn-primary" onClick={() => profile.save(setHidden(profile.state, viewFeature!, false))}>
              Réafficher l'onglet
            </button>
          </div>
        </Card>
      );
    }
    switch (route.view) {
      case 'settings':
        return <SettingsView onRestartOnboarding={() => setOnboarding(true)} />;
      case 'explorer':
        return <ExplorerView params={route.params} navigate={navigate} mapState={mapState} />;
      case 'climate':
        return <ClimateView params={route.params} navigate={navigate} />;
      case 'point':
        return <PointView params={route.params} navigate={navigate} mapState={mapState} />;
      case 'enso':
        return <EnsoView />;
      case 'heat':
        return <HeatView />;
      case 'learn':
        return <LearnView version={updater.currentVersion} onCheckUpdates={updater.checkForUpdates} checking={updater.isChecking} statusMessage={updater.statusMessage} />;
      default:
        return <OverviewView mapState={mapState} navigate={navigate} />;
    }
  })();

  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <header className="sticky top-0 z-40 border-b border-line bg-bg/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
          <button onClick={() => navigate('overview')} className="flex items-center gap-2.5" aria-label="Accueil">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-sky-400 via-cyan-500 to-indigo-500 text-white shadow-lg shadow-cyan-500/25">
              <Waves className="h-5 w-5" />
            </span>
            <span className="text-lg font-semibold tracking-tight text-ink">Oceanor</span>
          </button>

          <nav data-demo-id="onglets" className="no-scrollbar ml-4 hidden flex-1 items-center gap-1 overflow-x-auto md:flex">
            {navViews.map((v) => (
              <button
                key={v.id}
                data-demo-id={`onglet-${v.id}`}
                onClick={() => navigate(v.id)}
                className={`flex items-center gap-2 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors ${
                  route.view === v.id ? 'bg-surface-2 text-ink' : 'text-ink-3 hover:text-ink'
                }`}
              >
                {ICONS[v.id]}
                {v.label}
              </button>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            {offline && (
              <span className="flex items-center gap-1.5 rounded-full bg-warm-soft px-3 py-1 text-xs font-semibold text-warm">
                <WifiOff className="h-3.5 w-3.5" /> Hors ligne
              </span>
            )}
            {installPrompt && (
              <button
                className="btn btn-ghost !px-3 !py-2 text-[13px]"
                onClick={async () => {
                  installPrompt.prompt();
                  await installPrompt.userChoice;
                  setInstallPrompt(null);
                }}
              >
                <Download className="h-4 w-4" /> Installer
              </button>
            )}
            <button
              data-demo-id="bouton-reglages"
              onClick={() => navigate('settings')}
              className={`grid h-9 w-9 place-items-center rounded-xl border border-line text-ink-2 hover:text-ink ${route.view === 'settings' ? 'bg-surface-2 text-ink' : 'bg-surface'}`}
              aria-label="Réglages et profil"
              title="Réglages et profil"
            >
              <Settings className="h-4 w-4" />
            </button>
            <button data-demo-id="bouton-theme" onClick={toggleTheme} className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-surface text-ink-2 hover:text-ink" aria-label="Changer de thème">
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <main key={route.view} className="animate-rise mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        {view}
      </main>

      <footer className="mx-auto max-w-7xl px-4 pb-10 pt-4 text-xs text-ink-3 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
          <span>Données : NOAA OISST v2.1 · NOAA CPC · NOAA NCEI — normale climatique 1991–2020.</span>
          <span>
            Oceanor v{updater.currentVersion} · usage éducatif, sans garantie opérationnelle ·{' '}
            <a href="/" className="underline underline-offset-2 hover:text-ink">
              Présentation
            </a>
          </span>
        </div>
      </footer>

      {/* Navigation mobile */}
      <nav className="fixed inset-x-3 bottom-3 z-40 flex justify-between rounded-2xl border border-line bg-surface/90 p-1.5 shadow-2xl backdrop-blur-xl md:hidden">
        {navViews.map((v) => (
          <button
            key={v.id}
            onClick={() => navigate(v.id)}
            className={`flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10px] font-medium ${route.view === v.id ? 'bg-accent-soft text-accent' : 'text-ink-3'}`}
          >
            {ICONS[v.id]}
            <span className="max-w-full truncate px-0.5">{v.label}</span>
          </button>
        ))}
      </nav>

      {showOnboarding && (
        <Onboarding
          closable={!profile.firstRun}
          onClose={() => setOnboarding(false)}
          onDone={(s) => {
            profile.save(s);
            setOnboarding(false);
            setRevealed([]);
          }}
        />
      )}

      <UpdateNotificationToast isOpen={updater.updateAvailable} remoteInfo={updater.remoteInfo} onApply={updater.applyUpdate} onDismiss={updater.dismissNotification} />
    </div>
  );
}
