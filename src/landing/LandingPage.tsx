/**
 * Page de présentation d'Oceanor (`/`). Indépendante de l'application : elle n'appelle aucune route /api et
 * n'utilise aucun calcul scientifique. Ses visuels sont des captures datées et des images créditées.
 */
import React, { useEffect } from 'react';
import { useTheme } from '../hooks/useTheme';
import { Header } from './Header';
import { Hero } from './Hero';
import { OceanDataSection } from './OceanDataSection';
import { FeatureSection } from './FeatureSection';
import { ClimateSection } from './ClimateSection';
import { AudienceProfiles } from './AudienceProfiles';
import { ScientificTransparency } from './ScientificTransparency';
import { TechnicalFeatures } from './TechnicalFeatures';
import { CallToAction } from './CallToAction';
import { Footer } from './Footer';
import './landing.css';

export const LANDING_TITLE = "Oceanor — Explorer et comprendre l'évolution des océans";
const FONTS = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Manrope:wght@500;600;700;800&display=swap';

/** Apparition progressive : ajoute `is-visible` aux éléments `.lp-reveal` qui entrent à l'écran. */
function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.lp-reveal'));
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            io.unobserve(e.target);
          }
        }),
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

export default function LandingPage() {
  const { isDark, toggleTheme } = useTheme();
  useReveal();

  useEffect(() => {
    document.title = LANDING_TITLE;
    const root = document.documentElement;
    root.classList.add('lp-root');
    if (!document.querySelector(`link[href="${FONTS}"]`)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = FONTS;
      document.head.appendChild(link);
    }
    // Arrivée directe sur une ancre (`/#comprendre`) : le contenu n'existait pas au chargement.
    const id = decodeURIComponent(location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView();
    return () => root.classList.remove('lp-root');
  }, []);

  return (
    <div className="lp">
      <a href="#lp-main" className="lp-skip">
        Aller au contenu
      </a>
      <Header isDark={isDark} onToggleTheme={toggleTheme} />
      <main id="lp-main" tabIndex={-1}>
        <Hero />
        <OceanDataSection isDark={isDark} />
        <FeatureSection />
        <ClimateSection />
        <AudienceProfiles />
        <ScientificTransparency />
        <TechnicalFeatures />
        <CallToAction />
      </main>
      <Footer />
    </div>
  );
}
