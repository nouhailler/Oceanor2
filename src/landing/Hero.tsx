import React from 'react';
import { ArrowRight, ChevronDown, Satellite, History, Map as MapIcon, Github } from 'lucide-react';
import { APP_URL, IMG, MAP_DATE } from './content';

const FACTS = [
  { icon: Satellite, title: 'Données NOAA', text: 'OISST v2.1, CPC, NCEI' },
  { icon: History, title: 'Depuis 1982', text: "Plus de 40 ans d'historique" },
  { icon: MapIcon, title: '8 régions océaniques', text: 'Du Niño 3.4 à l’océan Austral' },
  { icon: Github, title: 'Gratuite et open source', text: 'Licence MIT, sans compte' }
];

export function Hero() {
  return (
    <section id="top" className="lp-hero lp-dark" aria-labelledby="lp-hero-title">
      <div className="lp-hero__grid-bg" aria-hidden="true" />
      <div className="lp-container lp-hero__inner">
        <div className="lp-hero__text">
          <p className="lp-eyebrow lp-rise" style={{ '--d': '0ms' } as React.CSSProperties}>
            Oceanor — Ocean Science &amp; Climate Intelligence
          </p>
          <h1 id="lp-hero-title" className="lp-hero__title lp-rise" style={{ '--d': '80ms' } as React.CSSProperties}>
            L'océan change. <span className="lp-gradient-text">Mesurons son évolution.</span>
          </h1>
          <p className="lp-hero__lead lp-rise" style={{ '--d': '160ms' } as React.CSSProperties}>
            « Explorez l'état thermique des océans, observez les anomalies de température et comprenez les grandes dynamiques du climat grâce aux données
            scientifiques de la NOAA. »
          </p>
          <div className="lp-hero__actions lp-rise" style={{ '--d': '240ms' } as React.CSSProperties}>
            <a href={APP_URL} className="lp-btn lp-btn--primary lp-btn--lg">
              Explorer Oceanor <ArrowRight aria-hidden="true" />
            </a>
            <a href="#observer" className="lp-btn lp-btn--ghost lp-btn--lg">
              Comprendre Oceanor <ChevronDown aria-hidden="true" />
            </a>
          </div>
          <ul className="lp-facts lp-rise" style={{ '--d': '320ms' } as React.CSSProperties} aria-label="Oceanor en bref">
            {FACTS.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <Icon aria-hidden="true" />
                <span>
                  <strong>{title}</strong>
                  <small>{text}</small>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <figure className="lp-hero__visual">
          <div className="lp-globe">
            <img
              src={IMG('globe-anomalies')}
              srcSet={`${IMG('globe-anomalies-760')} 760w, ${IMG('globe-anomalies')} 1400w`}
              sizes="(max-width: 900px) 88vw, 46vw"
              width={1400}
              height={1400}
              alt={`Globe centré sur l'Atlantique : anomalies de température de surface de la mer du ${MAP_DATE}, en orange et rouge là où l'eau est plus chaude que la normale 1991–2020, en bleu là où elle est plus froide.`}
              fetchPriority="high"
              decoding="async"
            />
          </div>
          <figcaption className="lp-hero__caption">
            <span className="lp-legend" aria-hidden="true">
              <span className="lp-legend__bar" />
              <span className="lp-legend__labels">
                <span>−3 °C</span>
                <span>normale</span>
                <span>+3 °C</span>
              </span>
            </span>
            <span>
              Anomalie de température de surface du <strong>{MAP_DATE}</strong> (NOAA OISST v2.1, données provisoires, grille 2°), superposée à l'image
              Blue Marble de la NASA. Image fixe : les valeurs du jour sont dans l'application.
            </span>
          </figcaption>
        </figure>
      </div>
      <a href="#observer" className="lp-scroll-cue" aria-label="Faire défiler vers la présentation">
        <ChevronDown aria-hidden="true" />
      </a>
    </section>
  );
}
