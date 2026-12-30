import React from 'react';
import { ArrowRight, Github } from 'lucide-react';
import { APP_URL, GITHUB_URL, IMG } from './content';

export function CallToAction() {
  return (
    <section className="lp-cta lp-dark" aria-labelledby="lp-cta-title">
      <img
        className="lp-cta__globe"
        src={IMG('globe-pacific')}
        srcSet={`${IMG('globe-pacific-800')} 800w, ${IMG('globe-pacific')} 1400w`}
        sizes="(max-width: 900px) 120vw, 70vw"
        width={1400}
        height={1400}
        loading="lazy"
        decoding="async"
        alt="L'océan Pacifique vu de l'espace, de l'Australie à la côte nord-américaine (image NASA Blue Marble)."
      />
      <div className="lp-container lp-cta__inner lp-reveal">
        <h2 id="lp-cta-title" className="lp-h2 lp-h2--xl">
          L'océan est notre plus grand système climatique. <span className="lp-gradient-text">Prenons le temps de le comprendre.</span>
        </h2>
        <p className="lp-lead">« Explorez les données, observez les évolutions et découvrez les mécanismes qui façonnent l'avenir de nos océans. »</p>
        <div className="lp-hero__actions">
          <a href={APP_URL} className="lp-btn lp-btn--primary lp-btn--lg">
            Découvrir Oceanor <ArrowRight aria-hidden="true" />
          </a>
          <a href={GITHUB_URL} className="lp-btn lp-btn--ghost lp-btn--lg" target="_blank" rel="noopener noreferrer">
            <Github aria-hidden="true" /> Voir le projet sur GitHub
            <span className="lp-sr-only"> (nouvel onglet)</span>
          </a>
        </div>
        <p className="lp-cta__credit">Image : NASA Visible Earth, « Blue Marble » (domaine public).</p>
      </div>
    </section>
  );
}
