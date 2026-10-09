import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { HelpCircle, Info, X } from 'lucide-react';

interface InfoTooltipProps {
  title: string;
  content: string | React.ReactNode;
  scientificFormula?: string;
  impact?: string;
  placement?: 'top' | 'bottom' | 'auto' | 'left' | 'right';
  className?: string;
  size?: 'sm' | 'md';
}

export const InfoTooltip: React.FC<InfoTooltipProps> = ({
  title,
  content,
  scientificFormula,
  impact,
  placement = 'auto',
  className = '',
  size = 'sm'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; placeAbove: boolean } | null>(null);

  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);

  // Calcul dynamique et précis de la position sur l'écran
  const updatePosition = useCallback(() => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();

    // Largeur de l'infobulle adaptée à l'écran
    const tooltipWidth = Math.min(340, window.innerWidth - 32);
    
    // Déterminer s'il faut afficher au-dessus ou en-dessous
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    let placeAbove = false;
    if (placement === 'top') {
      placeAbove = true;
    } else if (placement === 'bottom') {
      placeAbove = false;
    } else {
      // 'auto' : si moins de 240px en dessous et plus d'espace au dessus, on place au-dessus
      placeAbove = spaceBelow < 250 && spaceAbove > spaceBelow;
    }

    // Centrage horizontal avec contrainte de marge minimale (16px des bords)
    let left = rect.left + rect.width / 2 - tooltipWidth / 2;
    left = Math.max(16, Math.min(window.innerWidth - tooltipWidth - 16, left));

    let top = 0;
    if (placeAbove) {
      // Au-dessus du bouton
      top = rect.top - 8;
    } else {
      // En-dessous du bouton
      top = rect.bottom + 8;
    }

    setCoords({ top, left, placeAbove });
  }, [placement]);

  useEffect(() => {
    if (isOpen) {
      updatePosition();
      const handleScrollOrResize = () => updatePosition();
      window.addEventListener('scroll', handleScrollOrResize, true);
      window.addEventListener('resize', handleScrollOrResize);
      return () => {
        window.removeEventListener('scroll', handleScrollOrResize, true);
        window.removeEventListener('resize', handleScrollOrResize);
      };
    }
  }, [isOpen, updatePosition]);

  // Fermer au clic extérieur ou touche Échap
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        tooltipRef.current &&
        !tooltipRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen((prev) => !prev);
  };

  const tooltipElement =
    isOpen && coords && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={tooltipRef}
            role="tooltip"
            className="fixed z-[99999] p-4 bg-white dark:bg-[#090f1d] border border-slate-200 dark:border-cyan-500/40 rounded-2xl shadow-xl dark:shadow-[0_20px_50px_rgba(0,0,0,0.85)] backdrop-blur-xl text-xs text-slate-700 dark:text-slate-200 font-sans leading-relaxed animate-fade-in pointer-events-auto transition-colors"
            style={{
              width: 'min(340px, calc(100vw - 32px))',
              left: `${coords.left}px`,
              top: coords.placeAbove ? 'auto' : `${coords.top}px`,
              bottom: coords.placeAbove ? `${window.innerHeight - coords.top}px` : 'auto',
              maxHeight: 'calc(100vh - 48px)',
              overflowY: 'auto'
            }}
          >
            {/* En-tête */}
            <div className="flex items-start justify-between gap-2 pb-2.5 mb-2.5 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white text-xs">
                <span className="p-1 rounded-lg bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                  <Info className="w-3.5 h-3.5" />
                </span>
                <span className="tracking-tight">{title}</span>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
                aria-label="Fermer l'infobulle"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Corps de l'explication */}
            <div className="space-y-2.5 text-slate-600 dark:text-slate-300">
              {typeof content === 'string' ? <p>{content}</p> : content}

              {/* Formule ou repère scientifique */}
              {scientificFormula && (
                <div className="p-2.5 bg-slate-50 dark:bg-slate-950/90 rounded-xl border border-slate-200 dark:border-slate-800 text-[11px] font-mono text-cyan-800 dark:text-cyan-300 leading-normal">
                  {scientificFormula}
                </div>
              )}

              {/* Impact climatique ou météo */}
              {impact && (
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800/80 text-[11px] text-amber-800 dark:text-amber-200/90 flex items-start gap-2">
                  <span className="font-semibold text-amber-600 dark:text-amber-400 shrink-0">Impact :</span>
                  <span className="leading-normal">{impact}</span>
                </div>
              )}
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        className={`text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-300 focus:outline-none focus:text-cyan-600 dark:focus:text-cyan-300 transition-colors p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/60 cursor-pointer inline-flex items-center justify-center ${className}`}
        aria-label={`En savoir plus sur : ${title}`}
        aria-expanded={isOpen}
      >
        <HelpCircle className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
      </button>
      {tooltipElement}
    </>
  );
};
