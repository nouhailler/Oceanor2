import React from 'react';
import { X, ExternalLink, Database, Globe, Info, Compass, ShieldCheck } from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 dark:bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-[#0b1220] border border-slate-200 dark:border-slate-700 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl text-slate-800 dark:text-slate-200 transition-colors">
        {/* Header Modal */}
        <div className="sticky top-0 bg-white/95 dark:bg-[#0b1220]/95 backdrop-blur-md px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Info className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">À propos d'Oceanor & Méthodologie NOAA</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contenu */}
        <div className="p-6 space-y-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {/* Section 1 : Dataset */}
          <div>
            <h4 className="font-semibold text-slate-900 dark:text-white text-sm flex items-center gap-2 mb-2">
              <Database className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              Source des données : NOAA OISST v2.1
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Le jeu de données <strong>Optimum Interpolation Sea Surface Temperature (OISST v2.1)</strong> de la NOAA/NCEI
              fournit des analyses quotidiennes mondiales à une résolution spatiale de <strong>0.25° (environ 27 km)</strong>.
              Il combine les observations satellitaires infrarouges (AVHRR) et les mesures <em>in situ</em> (bouées dérivantes Argo, navires météorologiques).
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">
              <strong>Agrégation spatiale :</strong> Les métriques régionales présentées dans l'application (température moyenne estimée de la zone, écart moyen à la normale) sont calculées par pondération cosinus(latitude) sur l'ensemble des cellules de la boîte géographique choisie. Elles représentent une estimation moyenne globale de la zone et non une mesure ponctuelle unique.
            </p>
          </div>

          {/* Section 2 : Baseline 1991-2020 */}
          <div>
            <h4 className="font-semibold text-slate-900 dark:text-white text-sm flex items-center gap-2 mb-2">
              <Globe className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Période de référence climatologique (1991–2020)
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Conformément aux normes de l'Organisation Météorologique Mondiale (OMM), l'<strong>anomalie</strong> représente
              l'écart thermique par rapport à la moyenne historique calculée sur la période trentenaire <strong>1991–2020</strong> pour le même jour de l'année :
            </p>
            <div className="mt-2 p-2.5 bg-slate-50 dark:bg-slate-900/90 rounded-lg font-mono text-[11px] text-cyan-800 dark:text-cyan-300 border border-slate-200 dark:border-slate-800">
              Anomalie(t) = Température_SST(t) - Climatologie_Normale_1991_2020(jour_année)
            </div>
          </div>

          {/* Section 3 : Suivi ENSO & Indice ONI */}
          <div>
            <h4 className="font-semibold text-slate-900 dark:text-white text-sm flex items-center gap-2 mb-2">
              <Compass className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              Surveillance El Niño / La Niña (Zone Niño 3.4 & Indice ONI)
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              La zone <strong>Niño 3.4</strong> (5°S–5°N, 170°W–120°W) est la région de référence mondiale pour le suivi de l'Oscillation Australe (ENSO). Il convient de distinguer :
            </p>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-400 list-disc list-inside">
              <li><strong>Observation ponctuelle</strong> : anomalie de température mesurée à une date donnée dans la boîte Niño 3.4.</li>
              <li><strong>Interprétation</strong> : une anomalie ponctuelle ≥ +0,5 °C (resp. ≤ -0,5 °C) est compatible avec une phase chaude (resp. froide).</li>
              <li><strong>Diagnostic officiel ENSO (indice ONI)</strong> : la NOAA exige que la moyenne sur 3 mois glissants (Oceanic Niño Index) atteigne ou dépasse ±0,5 °C pendant au moins 5 trimestres consécutifs (critère de persistance). Une mesure isolée ne vaut pas diagnostic officiel.</li>
              <li><strong>Périmètre géographique</strong> : ces seuils s'appliquent à la boîte Niño 3.4 et ne doivent pas être transposés à la moyenne du Pacifique tropical dans son ensemble.</li>
            </ul>
          </div>

          {/* Section 4 : Cloudflare & PWA */}
          <div>
            <h4 className="font-semibold text-slate-900 dark:text-white text-sm flex items-center gap-2 mb-2">
              <ShieldCheck className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              Architecture PWA & Déploiement Cloudflare
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              L'application a été entièrement modernisée pour être déployée directement sur <strong>Cloudflare Pages</strong> (ou Cloudflare Workers) :
            </p>
            <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-400 list-disc list-inside">
              <li><strong>Racine absolue (<code className="text-slate-700 dark:text-slate-300 font-mono">/</code>)</strong> : aucune dépendance envers GitHub Pages.</li>
              <li><strong>Fonctions Cloudflare Edge</strong> prêtes dans le dossier <code className="text-slate-700 dark:text-slate-300 font-mono">functions/api/</code>.</li>
              <li><strong>Support Hors-ligne complet</strong> grâce au Service Worker et au cache local.</li>
              <li><strong>Échantillonnage adaptatif</strong> pour garantir des temps de réponse sous 2 secondes.</li>
            </ul>
          </div>

          {/* Liens externes */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-4 text-xs font-medium">
            <a
              href="https://www.ncei.noaa.gov/products/optimum-interpolation-sst"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-cyan-600 dark:text-cyan-400 hover:text-cyan-500 dark:hover:text-cyan-300"
            >
              <span>Documentation NOAA NCEI</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://coastwatch.pfeg.noaa.gov/erddap/griddap/ncdcOisst21Agg.html"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-cyan-600 dark:text-cyan-400 hover:text-cyan-500 dark:hover:text-cyan-300"
            >
              <span>Portail ERDDAP CoastWatch</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Footer Modal */}
        <div className="px-6 py-3.5 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
