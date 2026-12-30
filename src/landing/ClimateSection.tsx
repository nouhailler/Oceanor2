import React from 'react';
import { ArrowRight } from 'lucide-react';
import { appLink } from '../lib/entry';
import { Capture } from './Capture';

interface Theme {
  n: string;
  title: string;
  paras: string[];
  facts: { k: string; v: string }[];
  link: { href: string; label: string };
  visual: React.ReactNode;
}

const THEMES: Theme[] = [
  {
    n: '01',
    title: 'Le réchauffement de la surface des océans',
    paras: [
      "La température de surface est l'indicateur le plus direct et le plus suivi : elle est mesurée chaque jour, partout, par satellite. Elle varie aussi beaucoup d'une semaine et d'une saison à l'autre.",
      "Pour voir la tendance derrière ces variations, Oceanor superpose toutes les années depuis 1982 et colore chacune selon son anomalie moyenne : ce sont les « bandes du réchauffement »."
    ],
    facts: [
      { k: 'Indicateur', v: 'Anomalie de température de surface' },
      { k: 'Source', v: 'NOAA OISST v2.1' },
      { k: 'Nature', v: 'Mesure (analyse satellite) ; moyennes et tendances calculées' }
    ],
    link: { href: appLink('climat'), label: 'Ouvrir « Années »' },
    visual: (
      <>
        <Capture
          name="bandes"
          width={1200}
          height={229}
          alt="Bandes du réchauffement de l'océan global : une bande verticale par année depuis 1982, du bleu au rouge, les années récentes étant les plus rouges."
          caption="Bandes du réchauffement, océan global 60°S–60°N, 1982 – 2026 (année en cours incomplète)."
        />
        <Capture
          name="annees"
          width={1200}
          height={483}
          alt="Toutes les années depuis 1982 superposées, du bleu (anciennes) au rouge (récentes) ; 2026 en rouge épais au-dessus des autres."
          caption="Anomalie de l'océan global, une courbe par année. Données NOAA jusqu'au 3 décembre 2026."
        />
      </>
    )
  },
  {
    n: '02',
    title: 'Les phénomènes El Niño et La Niña',
    paras: [
      "Dans le Pacifique équatorial, l'oscillation ENSO alterne des phases chaudes (El Niño) et froides (La Niña) tous les deux à sept ans environ. Elle module la température de surface mondiale d'une année à l'autre.",
      "Oceanor affiche l'indice ONI officiel de la NOAA : moyenne sur trois mois de l'anomalie de la région Niño 3.4. À partir de +0,5 °C, on parle de conditions El Niño (−0,5 °C et moins : La Niña) ; un épisode n'est déclaré qu'après cinq saisons consécutives."
    ],
    facts: [
      { k: 'Indicateur', v: 'Oceanic Niño Index (ONI)' },
      { k: 'Source', v: 'NOAA Climate Prediction Center' },
      { k: 'Nature', v: 'Indice officiel ; règle des 5 saisons appliquée' }
    ],
    link: { href: appLink('enso'), label: 'Ouvrir « El Niño »' },
    visual: (
      <Capture
        name="el-nino"
        width={1200}
        height={387}
        alt="Indice ONI sur 30 ans : barres rouges au-dessus de +0,5 °C pour El Niño, bleues sous −0,5 °C pour La Niña."
        caption="Historique de l'indice ONI, capture du 30 décembre 2026."
      />
    )
  },
  {
    n: '03',
    title: "L'accumulation de chaleur dans les profondeurs",
    paras: [
      "La surface ne représente que quelques mètres d'eau. Selon le GIEC, l'essentiel de l'excès de chaleur lié au réchauffement climatique est absorbé par l'océan, et une grande partie descend sous la surface.",
      'Le contenu thermique mesure cette énergie stockée entre 0 et 700 m (depuis 1955) et entre 0 et 2 000 m (depuis 2005, grâce aux flotteurs Argo). Il varie lentement et reflète l’accumulation sur le long terme.'
    ],
    facts: [
      { k: 'Indicateur', v: 'Contenu thermique océanique (ZJ)' },
      { k: 'Source', v: 'NOAA NCEI' },
      { k: 'Nature', v: 'Mesure annuelle ; rythmes et équivalences calculés' }
    ],
    link: { href: appLink('chaleur'), label: 'Ouvrir « Chaleur »' },
    visual: (
      <Capture
        name="chaleur"
        width={1200}
        height={445}
        alt="Contenu thermique de l'océan mondial entre 0 et 2 000 m, de 2005 à 2025, avec l'erreur standard en zone ombrée."
        caption="Anomalie annuelle du contenu thermique 0 – 2 000 m, NOAA NCEI, 2005 – 2025."
      />
    )
  }
];

const SCALES = [
  { title: 'Température de surface', where: 'Les premiers mètres, partout', time: 'du jour aux décennies', text: 'Réagit vite, mais mêle météo, saisons et tendance de fond.' },
  { title: 'Indice ONI', where: 'Surface du Pacifique équatorial', time: 'des mois aux années', text: 'Variabilité naturelle qui réchauffe ou refroidit la surface mondiale pendant un temps.' },
  { title: 'Contenu thermique', where: 'De 0 à 700 m et de 0 à 2 000 m', time: 'des années aux décennies', text: 'Intègre la chaleur accumulée ; peu sensible aux fluctuations de surface.' }
];

export function ClimateSection() {
  return (
    <section id="comprendre" className="lp-section lp-editorial lp-dark" aria-labelledby="lp-climate-title">
      <div className="lp-container">
        <div className="lp-section__head lp-section__head--wide lp-reveal">
          <p className="lp-eyebrow">Comprendre le changement climatique</p>
          <h2 id="lp-climate-title" className="lp-h2 lp-h2--xl">
            La température de surface ne raconte pas toute l'histoire.
          </h2>
          <p className="lp-lead">
            Trois indicateurs, trois échelles de temps, trois profondeurs. Aucun ne suffit seul ; ensemble, ils distinguent la variabilité naturelle de
            l'évolution de fond.
          </p>
        </div>

        <ol className="lp-themes">
          {THEMES.map((t, i) => (
            <li key={t.n} className={`lp-theme ${i % 2 ? 'lp-theme--rev' : ''}`}>
              <div className="lp-theme__text lp-reveal">
                <span className="lp-theme__n" aria-hidden="true">
                  {t.n}
                </span>
                <h3>{t.title}</h3>
                {t.paras.map((p) => (
                  <p key={p.slice(0, 20)}>{p}</p>
                ))}
                <dl className="lp-facts-list">
                  {t.facts.map((f) => (
                    <div key={f.k}>
                      <dt>{f.k}</dt>
                      <dd>{f.v}</dd>
                    </div>
                  ))}
                </dl>
                <a href={t.link.href} className="lp-link">
                  {t.link.label} <ArrowRight aria-hidden="true" />
                </a>
              </div>
              <div className="lp-theme__visual lp-reveal">{t.visual}</div>
            </li>
          ))}
        </ol>

        <div className="lp-complement lp-reveal">
          <h3 className="lp-complement__title">Des indicateurs complémentaires</h3>
          <ul className="lp-scales">
            {SCALES.map((s) => (
              <li key={s.title}>
                <span className="lp-scales__where">{s.where}</span>
                <strong>{s.title}</strong>
                <span className="lp-scales__time">{s.time}</span>
                <p>{s.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
