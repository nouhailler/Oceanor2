import React, { useMemo, useState } from 'react';
import { Search, ChevronDown, ExternalLink, RefreshCw, Trash2, ShieldCheck, Satellite, Database } from 'lucide-react';
import { CLIMATE_TERMS, GLOSSARY_CATEGORIES } from '../data/climateGlossary';
import { Card, CardHeader, SectionTitle } from '../components/ui';
import { clearApiCache } from '../services/api';

const SOURCES = [
  { name: 'NOAA OISST v2.1', role: 'Température de surface quotidienne, grille 0,25°, depuis sept. 1981', url: 'https://www.ncei.noaa.gov/products/optimum-interpolation-sst' },
  { name: 'ERDDAP CoastWatch (NOAA)', role: 'Serveur de données interrogé en direct (flux final et quasi temps réel)', url: 'https://coastwatch.pfeg.noaa.gov/erddap/griddap/ncdcOisst21Agg.html' },
  { name: 'NOAA Climate Prediction Center', role: 'Indice ONI officiel (El Niño / La Niña)', url: 'https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/ensostuff/ONI_v5.php' },
  { name: 'NOAA NCEI — Ocean Heat Content', role: 'Contenu thermique 0–700 m et 0–2000 m (Levitus et al.)', url: 'https://www.ncei.noaa.gov/access/global-ocean-heat-content/' }
];

export function LearnView({ version, onCheckUpdates, checking, statusMessage }: { version: string; onCheckUpdates: () => void; checking: boolean; statusMessage: string | null }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string>('all');
  const [open, setOpen] = useState<string | null>(null);
  const [cleared, setCleared] = useState(false);
  const terms = useMemo(
    () =>
      CLIMATE_TERMS.filter((t) => (cat === 'all' || t.category === cat) && `${t.term} ${t.abbreviation ?? ''} ${t.shortSummary}`.toLowerCase().includes(q.toLowerCase())),
    [q, cat]
  );

  return (
    <div className="space-y-8">
      <SectionTitle eyebrow="Comprendre" title="Méthode, sources et glossaire">
        Comment Oceanor calcule ce qu'il affiche, d'où viennent les données, et les notions clés pour les interpréter.
      </SectionTitle>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          { icon: <Satellite className="h-5 w-5" />, t: 'Mesures satellite', d: "La température de surface combine radiomètres satellites, bouées et navires, interpolés chaque jour sur une grille de 0,25° (≈ 28 km)." },
          { icon: <Database className="h-5 w-5" />, t: 'Anomalie', d: "Écart entre la température observée et la moyenne 1991–2020 du même jour. Elle retire le cycle des saisons pour isoler les changements." },
          { icon: <ShieldCheck className="h-5 w-5" />, t: 'Zéro donnée inventée', d: "Toutes les valeurs proviennent des serveurs NOAA. Hors ligne, seule la dernière copie réelle est affichée, clairement signalée." }
        ].map((b) => (
          <Card key={b.t} className="p-5">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent-soft text-accent">{b.icon}</div>
            <h3 className="mt-4 font-semibold text-ink">{b.t}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{b.d}</p>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader title="Méthodologie" />
        <ul className="space-y-3 px-5 pb-6 pt-3 text-sm leading-relaxed text-ink-2 sm:px-6">
          <li><b className="text-ink">Moyennes régionales :</b> chaque relevé est la moyenne des mailles de la région, pondérée par le cosinus de la latitude (surface réelle). La maille est adaptée à la durée demandée pour garder des requêtes raisonnables.</li>
          <li><b className="text-ink">Tendances :</b> régression linéaire par moindres carrés sur l'anomalie, affichée uniquement pour des séries d'au moins 3 ans.</li>
          <li><b className="text-ink">Épisodes de chaleur :</b> périodes où l'anomalie reste au-dessus d'un seuil choisi au moins 5 jours (ou 2 pas de temps). Il s'agit d'un indicateur simplifié à seuil fixe sur la moyenne régionale ; il ne reproduit pas la méthode des canicules marines de Hobday et al. (2016), qui compare chaque maille à son 90e percentile climatologique journalier.</li>
          <li><b className="text-ink">Classement des années :</b> moyenne annuelle de l'anomalie ; l'année en cours est comparée aux autres sur la même fenêtre calendaire.</li>
          <li><b className="text-ink">ENSO :</b> indice ONI publié par la NOAA, épisodes officiels = 5 saisons glissantes consécutives au-delà de ±0,5 °C.</li>
          <li><b className="text-ink">Carte du jour :</b> grille mondiale à 2°, flux quasi temps réel lorsqu'il est disponible ; les mailles vides correspondent aux terres et à la banquise.</li>
        </ul>
      </Card>

      <Card>
        <CardHeader title="Sources" />
        <div className="grid gap-2 p-3 sm:grid-cols-2 sm:p-4">
          {SOURCES.map((s) => (
            <a key={s.name} href={s.url} target="_blank" rel="noreferrer" className="group flex items-start gap-3 rounded-xl p-3 hover:bg-surface-2">
              <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-ink-3 group-hover:text-accent" />
              <span>
                <span className="block text-sm font-semibold text-ink">{s.name}</span>
                <span className="block text-xs text-ink-3">{s.role}</span>
              </span>
            </a>
          ))}
        </div>
      </Card>

      <section data-demo-id="glossaire">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-xl font-semibold tracking-tight text-ink">Glossaire</h3>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" />
            <input data-demo-id="glossaire-recherche" className="input w-full !pl-9" placeholder="Rechercher un terme…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4">
          {GLOSSARY_CATEGORIES.map((c) => (
            <button key={c.id} className="chip" data-active={cat === c.id} onClick={() => setCat(c.id)}>
              {c.label}
            </button>
          ))}
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {terms.map((t) => {
            const isOpen = open === t.id;
            return (
              <Card key={t.id} className="overflow-hidden" data-demo-id={`terme-${t.id}`}>
                <button onClick={() => setOpen(isOpen ? null : t.id)} className="flex w-full items-start gap-3 p-5 text-left">
                  <div className="flex-1">
                    <div className="eyebrow">{t.categoryLabel}</div>
                    <div className="mt-1 font-semibold text-ink">{t.term}</div>
                    {t.abbreviation && <div className="text-xs text-ink-3">{t.abbreviation}</div>}
                    <p className="mt-2 text-sm leading-relaxed text-ink-2">{t.shortSummary}</p>
                  </div>
                  <ChevronDown className={`mt-1 h-4 w-4 shrink-0 text-ink-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <div className="space-y-3 border-t border-line px-5 pb-5 pt-4 text-sm leading-relaxed text-ink-2">
                    <p>{t.fullExplanation}</p>
                    <p className="rounded-xl bg-surface-2 p-3 font-mono text-xs">{t.scientificDetail}</p>
                    <p><b className="text-ink">Impact : </b>{t.climateImpact}</p>
                    {t.historicalExample && <p className="text-ink-3"><b>Exemple : </b>{t.historicalExample}</p>}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </section>

      <Card className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-semibold text-ink">Oceanor v{version}</div>
            <p className="mt-1 max-w-2xl text-sm text-ink-3">
              Application à vocation éducative et informative. Les données NOAA sont fournies « en l'état » ; elles ne doivent pas servir à des décisions opérationnelles (navigation, sécurité, pêche…).
            </p>
            {statusMessage && <p className="mt-2 text-xs text-accent">{statusMessage}</p>}
          </div>
          <div className="flex gap-2">
            <button className="btn btn-ghost" onClick={onCheckUpdates} disabled={checking}>
              <RefreshCw className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`} /> Mises à jour
            </button>
            <button
              className="btn btn-ghost"
              onClick={() => {
                clearApiCache();
                setCleared(true);
              }}
            >
              <Trash2 className="h-4 w-4" /> {cleared ? 'Cache vidé' : 'Vider le cache'}
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}
