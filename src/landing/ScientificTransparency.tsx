import React from 'react';
import { Database, Ban, Clock3, FileText, AlertTriangle, HardDrive, ArrowUpRight } from 'lucide-react';
import { METHODO_URL } from './content';

const COMMITMENTS = [
  { icon: Database, title: 'Données issues des services NOAA', text: 'OISST v2.1 (ERDDAP CoastWatch), indice ONI (Climate Prediction Center), contenu thermique (NCEI), interrogés à la consultation.' },
  { icon: Ban, title: 'Aucune donnée simulée', text: "Si une source ne répond pas, l'application l'affiche avec un bouton « Réessayer ». Aucune valeur n'est jamais inventée pour combler un vide." },
  { icon: Clock3, title: 'Provisoire ou définitif', text: 'Le flux provisoire (1 à 2 jours de retard) et le jeu définitif (environ 2 semaines) sont distingués à côté de chaque valeur.' },
  { icon: FileText, title: 'Méthodes documentées', text: 'Moyennes pondérées par la surface, tendances, classements, épisodes de chaleur : chaque formule est décrite.' },
  { icon: AlertTriangle, title: 'Limites indiquées', text: "Boîtes rectangulaires, résolution des séries longues, incertitude avant 2005 : les limites sont écrites dans l'application et la documentation." },
  { icon: HardDrive, title: 'Copie locale de secours', text: "Hors connexion, seule la dernière réponse réellement reçue est affichée, avec la mention « Copie locale du … » et sa date." }
];

const NATURE = [
  { kind: 'Mesuré', tone: 'measure', items: 'Valeurs publiées par la NOAA, seulement agrégées : température de surface et anomalie, indice ONI, contenu thermique annuel.' },
  { kind: 'Calculé', tone: 'calc', items: 'Moyennes régionales pondérées par la surface, part de l’océan plus chaud que la normale, tendances, classements, puissance absorbée (W/m²). La moyenne annuelle est une estimation fondée sur un relevé tous les 30 jours.' },
  { kind: 'Simplifié', tone: 'simple', items: 'Épisodes de chaleur persistante : seuil fixe, et non la définition des canicules marines de Hobday et al. (2016).' },
  { kind: 'Pédagogique', tone: 'estimate', items: 'Équivalences d’ordre de grandeur (bombes d’Hiroshima par seconde, consommation humaine d’énergie), non physiques.' }
];

export function ScientificTransparency() {
  return (
    <section id="transparence" className="lp-section lp-dark lp-transparency" aria-labelledby="lp-transparency-title">
      <div className="lp-container">
        <div className="lp-section__head lp-reveal">
          <p className="lp-eyebrow">La transparence scientifique</p>
          <h2 id="lp-transparency-title" className="lp-h2">
            Des données réelles. Une méthodologie documentée.
          </h2>
          <p className="lp-lead">
            Oceanor est un outil éducatif : il doit être juste avant d'être spectaculaire. Ses engagements sont vérifiables dans le code et dans la
            documentation.
          </p>
        </div>

        <ul className="lp-commitments">
          {COMMITMENTS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="lp-commitment lp-reveal" style={{ '--d': `${(i % 3) * 70}ms` } as React.CSSProperties}>
              <Icon aria-hidden="true" />
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>

        <div className="lp-nature lp-reveal">
          <div className="lp-nature__intro">
            <h3>Tout n'est pas une mesure directe</h3>
            <p>
              Oceanor distingue ce qu'il mesure, ce qu'il calcule, ce qu'il simplifie et ce qui n'est qu'une équivalence pédagogique. L'application le précise à chaque
              fois.
            </p>
            <a href={METHODO_URL} className="lp-btn lp-btn--ghost" target="_blank" rel="noopener noreferrer">
              Lire la méthodologie scientifique <ArrowUpRight aria-hidden="true" />
              <span className="lp-sr-only"> (docs/METHODOLOGIE_SCIENTIFIQUE.md, nouvel onglet)</span>
            </a>
          </div>
          <dl className="lp-nature__list">
            {NATURE.map((n) => (
              <div key={n.kind} className={`lp-nature__row is-${n.tone}`}>
                <dt>{n.kind}</dt>
                <dd>{n.items}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="lp-disclaimer lp-reveal">
          Application éducative. Les données NOAA sont fournies « en l'état » et ne doivent pas servir à des décisions opérationnelles (navigation, sécurité
          en mer, pêche).
        </p>
      </div>
    </section>
  );
}
