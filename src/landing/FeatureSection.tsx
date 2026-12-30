import React from 'react';
import { Globe2, LineChart, CalendarRange, MapPin, Waves, Flame, ArrowRight } from 'lucide-react';
import { appLink } from '../lib/entry';
import { Capture } from './Capture';
import { CAPTURE_DATE, MAP_DATE } from './content';

const FEATURES = [
  {
    icon: Globe2,
    title: "Aujourd'hui",
    text: 'Observer la situation thermique mondiale, les anomalies et les extrêmes du jour.',
    href: appLink(),
    img: { name: 'aujourdhui', w: 1400, h: 503 },
    alt: "Écran Aujourd'hui : titre donnant l'anomalie moyenne de l'océan mondial et quatre indicateurs du jour.",
    caption: `Relevé du ${MAP_DATE}`
  },
  {
    icon: LineChart,
    title: 'Explorer',
    text: "Comparer huit régions océaniques et cinq périodes d'observation, de 30 jours à l'historique complet.",
    href: appLink('explorer', 'zone=mediterranean&range=5years'),
    img: { name: 'explorer', w: 1200, h: 425 },
    alt: 'Graphique Explorer : température de surface de la Méditerranée sur cinq ans, comparée à la normale saisonnière, avec les épisodes de chaleur surlignés.',
    caption: 'Méditerranée, 5 ans, jusqu’au 9 décembre 2026'
  },
  {
    icon: CalendarRange,
    title: 'Années',
    text: 'Visualiser l’évolution annuelle des températures et les années les plus chaudes.',
    href: appLink('climat'),
    img: { name: 'annees', w: 1200, h: 483 },
    alt: 'Graphique Années : anomalie de l’océan global de chaque année depuis 1982, superposées, 2026 en rouge épais.',
    caption: 'Océan global, 1982 – 2026'
  },
  {
    icon: MapPin,
    title: 'Ma côte',
    text: "Explorer la température de l'eau en un point précis du littoral et consulter son historique.",
    href: appLink('cote', 'lat=43.2&lon=5.25'),
    img: { name: 'ma-cote', w: 1200, h: 654 },
    alt: 'Histogramme Ma côte à Marseille : température relevée autour du 28 décembre, une barre par année depuis 1982.',
    caption: 'Marseille, le 28 décembre de chaque année'
  },
  {
    icon: Waves,
    title: 'El Niño',
    text: "Comprendre l'oscillation ENSO et suivre l'indice ONI officiel.",
    href: appLink('enso'),
    img: { name: 'el-nino', w: 1200, h: 387 },
    alt: 'Histogramme El Niño : indice ONI sur les 30 dernières années, barres rouges pour les phases chaudes, bleues pour les phases froides.',
    caption: 'Indice ONI, NOAA CPC'
  },
  {
    icon: Flame,
    title: 'Chaleur',
    text: "Découvrir l'évolution du contenu thermique des océans jusqu'à 2 000 mètres de profondeur.",
    href: appLink('chaleur'),
    img: { name: 'chaleur', w: 1200, h: 445 },
    alt: 'Courbe Chaleur : contenu thermique de l’océan mondial entre 0 et 2 000 m, nettement en hausse entre 2005 et 2025.',
    caption: '0 – 2 000 m, NOAA NCEI, 2005 – 2025'
  }
];

export function FeatureSection() {
  return (
    <section id="explorer" className="lp-section lp-dark" aria-labelledby="lp-features-title">
      <div className="lp-container">
        <div className="lp-section__head lp-reveal">
          <p className="lp-eyebrow">Explorer les océans</p>
          <h2 id="lp-features-title" className="lp-h2">
            Un océan, plusieurs perspectives.
          </h2>
          <p className="lp-lead">
            Six vues complémentaires, du relevé du jour aux grandes tendances climatiques. Chaque capture ci-dessous a été prise dans l'application le{' '}
            {CAPTURE_DATE}, avec des données NOAA réelles.
          </p>
        </div>
        <ul className="lp-features">
          {FEATURES.map(({ icon: Icon, title, text, href, img, alt, caption }, i) => (
            <li key={title} className="lp-feature lp-reveal" style={{ '--d': `${(i % 3) * 80}ms` } as React.CSSProperties}>
              <Capture name={img.name} width={img.w} height={img.h} alt={alt} caption={caption} className="lp-feature__img" />
              <div className="lp-feature__body">
                <h3>
                  <span className="lp-feature__icon">
                    <Icon aria-hidden="true" />
                  </span>
                  {title}
                </h3>
                <p>{text}</p>
                <a href={href} className="lp-link lp-feature__link">
                  Ouvrir « {title} » <ArrowRight aria-hidden="true" />
                  <span className="lp-sr-only"> dans l'application</span>
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
