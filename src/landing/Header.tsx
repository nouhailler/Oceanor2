import React, { useEffect, useRef, useState } from 'react';
import { Menu, Moon, Sun, X, ArrowUpRight } from 'lucide-react';
import { APP_URL, NAV } from './content';

interface Props {
  isDark: boolean;
  onToggleTheme: () => void;
}

export function Header({ isDark, onToggleTheme }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  // Section en cours de lecture (lien de navigation actif)
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    NAV.forEach((n) => {
      const el = document.getElementById(n.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  // Menu mobile : Échap le ferme et rend le focus au bouton ; le focus va au premier lien à l'ouverture.
  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLElement>('a')?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [open]);

  return (
    <header className={`lp-header ${scrolled || open ? 'is-solid' : ''}`}>
      <div className="lp-container lp-header__bar">
        <a href="#top" className="lp-brand" aria-label="Oceanor — retour en haut de la page">
          <img src="/oceanor-logo.svg" alt="" width={36} height={36} />
          <span className="lp-brand__text">
            <span className="lp-brand__name">Oceanor</span>
            <span className="lp-brand__tag">Ocean Science &amp; Climate Intelligence</span>
          </span>
        </a>

        <nav className="lp-nav" aria-label="Sections de la page">
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`} aria-current={active === n.id ? 'true' : undefined}>
              {n.label}
            </a>
          ))}
        </nav>

        <div className="lp-header__actions">
          <button type="button" className="lp-icon-btn" onClick={onToggleTheme} aria-label={isDark ? 'Passer au thème clair' : 'Passer au thème sombre'}>
            {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
          </button>
          <a href={APP_URL} className="lp-btn lp-btn--primary lp-btn--sm lp-header__cta">
            Ouvrir l'application <ArrowUpRight aria-hidden="true" />
          </a>
          <button
            ref={toggle}
            type="button"
            className="lp-icon-btn lp-menu-btn"
            aria-expanded={open}
            aria-controls="lp-mobile-menu"
            aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
            onClick={() => setOpen(!open)}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div id="lp-mobile-menu" ref={panel} className="lp-mobile-menu" hidden={!open}>
        <nav aria-label="Sections de la page (menu mobile)">
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`} onClick={() => setOpen(false)}>
              {n.label}
            </a>
          ))}
          <a href={APP_URL} className="lp-btn lp-btn--primary">
            Ouvrir l'application <ArrowUpRight aria-hidden="true" />
          </a>
        </nav>
      </div>
    </header>
  );
}
