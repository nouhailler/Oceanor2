import React, { Component, ErrorInfo, ReactNode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { decideEntry } from './lib/entry';
import './index.css';

// `/` : page de présentation, chargée à part (son code n'alourdit pas l'application).
// `/app` : l'application, inchangée. Un ancien lien `/#/…` est réécrit en `/app#/…` avant le premier rendu.
const Landing = lazy(() => import('./landing/LandingPage'));
const entry = decideEntry({
  pathname: window.location.pathname,
  hash: window.location.hash,
  search: window.location.search,
  standalone: window.matchMedia?.('(display-mode: standalone)').matches || (navigator as any).standalone === true
});
if (entry.replaceWith) history.replaceState(history.state, '', entry.replaceWith);

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class RootErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[Oceanor] Erreur critique capturée par ErrorBoundary:', error, errorInfo);
  }

  handleReset = () => {
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch (_) {}
    window.location.reload();
  };

  handlePurgeAll = async () => {
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        for (const reg of regs) {
          await reg.unregister();
        }
      }
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      localStorage.clear();
      sessionStorage.clear();
    } catch (_) {}
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-bg text-ink flex items-center justify-center p-6 font-sans">
          <div className="max-w-md w-full bg-slate-900/95 border border-slate-800 rounded-3xl p-6 sm:p-8 text-center space-y-5 shadow-2xl backdrop-blur-xl">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-2xl font-bold shadow-lg shadow-cyan-500/10">
              🌊
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">Oceanor — Tableau de Bord Océanique</h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-2 leading-relaxed">
                Une interruption d'affichage a été interceptée avec succès. Vous pouvez recharger l'interface ou purger les caches et Service Workers pour restaurer l'affichage.
              </p>
            </div>
            {this.state.error && (
              <div className="text-left bg-black/60 rounded-xl p-3 border border-slate-800/80">
                <p className="text-[10px] font-mono uppercase text-slate-500 mb-1">Détail technique :</p>
                <p className="text-xs text-rose-300 font-mono break-words leading-tight">
                  {this.state.error.message || String(this.state.error)}
                </p>
              </div>
            )}
            <div className="space-y-2">
              <button
                onClick={this.handleReset}
                className="w-full py-3 px-5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-medium text-sm transition-all shadow-lg shadow-cyan-600/30 cursor-pointer"
              >
                Recharger l'application
              </button>
              <button
                onClick={this.handlePurgeAll}
                className="w-full py-2.5 px-5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-all cursor-pointer"
              >
                Purger Service Workers & Caches
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <RootErrorBoundary>
    {entry.space === 'app' ? (
      <App />
    ) : (
      <Suspense fallback={<div style={{ minHeight: '100vh', background: '#061827' }} />}>
        <Landing />
      </Suspense>
    )}
  </RootErrorBoundary>
);
