import React from 'react';
import { APP_URL, GITHUB_URL, LICENSE_URL, METHODO_URL, NAV, PUBLIC_APP_URL } from './content';

export function Footer() {
  const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;
  return (
    <footer className="lp-footer lp-dark">
      <div className="lp-container lp-footer__grid">
        <div className="lp-footer__about">
          <a href="#top" className="lp-brand" aria-label="Oceanor — retour en haut de la page">
            <img src="/oceanor-logo.svg" alt="" width={40} height={40} />
            <span className="lp-brand__text">
              <span className="lp-brand__name">Oceanor</span>
              <span className="lp-brand__tag">Ocean Science &amp; Climate Intelligence</span>
            </span>
          </a>
          <p>
            Une application libre et gratuite pour explorer l'état thermique des océans à partir des seules données NOAA, avec la méthode et les limites de
            chaque indicateur.
          </p>
        </div>
        <nav aria-label="Liens du pied de page" className="lp-footer__cols">
          <div>
            <h2>Oceanor</h2>
            <ul>
              <li>
                <a href={APP_URL}>Ouvrir l'application</a>
              </li>
              {NAV.slice(0, 4).map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`}>{n.label}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Projet</h2>
            <ul>
              <li>
                <a href={GITHUB_URL} {...ext}>
                  Dépôt GitHub
                </a>
              </li>
              <li>
                <a href={METHODO_URL} {...ext}>
                  Méthodologie scientifique
                </a>
              </li>
              <li>
                <a href={LICENSE_URL} {...ext}>
                  Licence MIT
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h2>Données</h2>
            <ul>
              <li>NOAA OISST v2.1 (ERDDAP CoastWatch)</li>
              <li>NOAA Climate Prediction Center (ONI)</li>
              <li>NOAA NCEI (contenu thermique)</li>
              <li>Normale climatique 1991–2020</li>
            </ul>
          </div>
        </nav>
      </div>
      <div className="lp-container lp-footer__bottom">
        <p>
          Données fournies par la NOAA « en l'état ». Oceanor n'est ni affilié à la NOAA ni approuvé par elle. Image du globe : NASA Visible Earth, Blue Marble.
        </p>
        <p>
          <a href={PUBLIC_APP_URL}>oceanor2.pages.dev</a> · usage éducatif, sans garantie opérationnelle.
        </p>
      </div>
    </footer>
  );
}
