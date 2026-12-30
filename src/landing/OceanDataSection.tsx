import React, { useState } from 'react';
import { Thermometer, Activity, MapPinned, Gauge, ArrowRight, Satellite } from 'lucide-react';
import { APP_URL, IMG, MAP_DATE, CAPTURE_DATE } from './content';

const POINTS = [
  {
    icon: Thermometer,
    title: 'La température de surface',
    text: "Analyse quotidienne NOAA OISST v2.1 : satellites infrarouges et mesures in situ (bouées, navires, flotteurs), interpolées sur une grille de 0,25°."
  },
  {
    icon: Activity,
    title: 'Les anomalies thermiques',
    text: "L'écart à la normale du même jour sur 1991–2020, fourni par la NOAA. Une eau à 15 °C peut être exceptionnellement chaude ici et froide ailleurs."
  },
  {
    icon: MapPinned,
    title: 'Les différences régionales',
    text: 'Huit régions définies par des boîtes de latitude et de longitude, comparées entre elles, et n’importe quel point du littoral.'
  },
  {
    icon: Gauge,
    title: 'Les indicateurs globaux',
    text: "Anomalie moyenne 60°S–60°N pondérée par la surface, part de l'océan au-dessus de la normale, extrêmes du jour : des calculs explicités."
  }
];

type Mode = 'anom' | 'sst';

export function OceanDataSection({ isDark }: { isDark: boolean }) {
  const [mode, setMode] = useState<Mode>('anom');
  const name = mode === 'sst' ? 'carte-temperature' : isDark ? 'carte-anomalies' : 'carte-anomalies-clair';
  return (
    <section id="observer" className="lp-section lp-light" aria-labelledby="lp-observer-title">
      <div className="lp-container">
        <div className="lp-section__head lp-reveal">
          <p className="lp-eyebrow">L'océan en quasi temps réel</p>
          <h2 id="lp-observer-title" className="lp-h2">
            Observer l'océan, au-delà des apparences.
          </h2>
          <p className="lp-lead">
            Chaque jour, la carte mondiale d'Oceanor montre la température de surface de la mer et, surtout, son écart à la normale. Les données arrivent avec
            un à deux jours de retard : c'est le délai de publication de la NOAA.
          </p>
        </div>

        <div className="lp-observer">
          <figure className="lp-capture lp-observer__map lp-reveal">
            <div className="lp-switch" role="group" aria-label="Carte affichée">
              <button type="button" aria-pressed={mode === 'anom'} onClick={() => setMode('anom')}>
                Anomalie
              </button>
              <button type="button" aria-pressed={mode === 'sst'} onClick={() => setMode('sst')}>
                Température
              </button>
            </div>
            <div className="lp-capture__frame">
              <img
                key={name}
                src={IMG(name)}
                srcSet={`${IMG(`${name}-800`)} 800w, ${IMG(name)} 1600w`}
                sizes="(max-width: 1024px) 92vw, 760px"
                width={1600}
                height={855}
                loading="lazy"
                decoding="async"
                alt={
                  mode === 'anom'
                    ? `Carte mondiale du jour d'Oceanor en mode anomalie, relevé du ${MAP_DATE} : l'essentiel de l'océan apparaît en orange (plus chaud que la normale), avec des zones bleues plus froides.`
                    : `Carte mondiale du jour d'Oceanor en mode température, relevé du ${MAP_DATE} : eaux chaudes en rouge sous les tropiques, eaux froides en violet près des pôles.`
                }
              />
            </div>
            <figcaption className="lp-capture__caption">
              <span className="lp-capture__badge">Capture réelle</span>
              Carte mondiale du jour, capture d'Oceanor du {CAPTURE_DATE}. Relevé NOAA OISST v2.1 du {MAP_DATE}, flux provisoire, grille de 2°. Dans
              l'application, la carte se survole et se clique.
            </figcaption>
          </figure>

          <ul className="lp-observer__points">
            {POINTS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="lp-point lp-reveal" style={{ '--d': `${i * 70}ms` } as React.CSSProperties}>
                <span className="lp-point__icon">
                  <Icon aria-hidden="true" />
                </span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="lp-provenance lp-reveal">
          <Satellite aria-hidden="true" />
          <p>
            <strong>Provenance.</strong> Températures et anomalies : <abbr title="National Oceanic and Atmospheric Administration">NOAA</abbr> OISST v2.1,
            servies par ERDDAP CoastWatch. Jeu <em>provisoire</em> (environ 1 à 2 jours de retard) pour la carte du jour, jeu <em>définitif</em> (environ 2
            semaines) pour les séries longues. Le statut de chaque valeur est affiché à côté d'elle.
          </p>
          <a href={APP_URL} className="lp-link">
            Voir la carte du jour <ArrowRight aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
