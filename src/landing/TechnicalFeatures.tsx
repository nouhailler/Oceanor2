import React from 'react';
import { Code2, Smartphone, MonitorSmartphone, SunMoon, Link2, FileSpreadsheet, HardDrive, Scale } from 'lucide-react';
import { Capture } from './Capture';

const TECH = [
  { icon: Code2, title: 'React et TypeScript', text: 'React 19, TypeScript strict, Vite, Tailwind CSS ; graphiques SVG et carte canvas sans bibliothèque lourde.' },
  { icon: Smartphone, title: 'Progressive Web App', text: "S'installe sur l'écran d'accueil et s'ouvre hors connexion grâce à un service worker." },
  { icon: MonitorSmartphone, title: 'Interface responsive', text: 'Du grand écran au téléphone, avec une barre de navigation dédiée sur mobile.' },
  { icon: SunMoon, title: 'Thèmes clair et sombre', text: 'Selon la préférence du système, ou au choix, mémorisé dans le navigateur.' },
  { icon: Link2, title: 'Liens partageables', text: 'Chaque vue a son adresse : région, période ou point du littoral se partagent tels quels.' },
  { icon: FileSpreadsheet, title: 'Export CSV', text: 'Les séries affichées dans Explorer se téléchargent pour un tableur ou un cours.' },
  { icon: HardDrive, title: 'Cache local de secours', text: 'La dernière réponse réelle est gardée dans le navigateur et affichée, datée, en cas de coupure.' },
  { icon: Scale, title: 'Open source, licence MIT', text: "Code ouvert sur GitHub ; l'application s'utilise sans compte et sans publicité." }
];

export function TechnicalFeatures() {
  return (
    <section id="technique" className="lp-section lp-light" aria-labelledby="lp-tech-title">
      <div className="lp-container lp-tech">
        <div className="lp-tech__intro">
          <div className="lp-section__head lp-reveal">
            <p className="lp-eyebrow">Une application moderne</p>
            <h2 id="lp-tech-title" className="lp-h2">
              Légère, ouverte, pensée pour durer.
            </h2>
            <p className="lp-lead">Une application web installable, sans serveur dédié : l'API tourne sur Cloudflare Pages et interroge directement la NOAA.</p>
          </div>
          <Capture
            name="mobile"
            width={700}
            height={1192}
            className="lp-tech__phone lp-reveal"
            alt="Oceanor sur un téléphone : écran Aujourd'hui en thème sombre avec l'anomalie de l'océan mondial et les indicateurs du jour."
            caption="Aujourd'hui sur téléphone (390 px), relevé du 28 décembre 2026."
          />
        </div>
        <ul className="lp-tech__grid">
          {TECH.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="lp-tech__item lp-reveal" style={{ '--d': `${(i % 2) * 70}ms` } as React.CSSProperties}>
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
    </section>
  );
}
