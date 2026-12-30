import React from 'react';
import { IMG } from './content';

interface Props {
  name: string;
  alt: string;
  width: number;
  height: number;
  caption?: React.ReactNode;
  /** Variantes plus légères : `${name}-${w}.webp` */
  smaller?: number;
  sizes?: string;
  eager?: boolean;
  className?: string;
  /** Capture de l'application (badge « Capture réelle ») ou image d'archive */
  kind?: 'capture' | 'image';
}

/** Image de la page de présentation avec sa légende de provenance. */
export function Capture({ name, alt, width, height, caption, smaller, sizes, eager, className = '', kind = 'capture' }: Props) {
  const src = IMG(name);
  const srcSet = smaller ? `${IMG(`${name}-${smaller}`)} ${smaller}w, ${src} ${width}w` : undefined;
  return (
    <figure className={`lp-capture ${className}`}>
      <div className="lp-capture__frame">
        <img
          src={src}
          srcSet={srcSet}
          sizes={srcSet ? sizes : undefined}
          alt={alt}
          width={width}
          height={height}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          {...(eager ? { fetchPriority: 'high' as const } : {})}
        />
      </div>
      {(caption || kind === 'capture') && (
        <figcaption className="lp-capture__caption">
          {kind === 'capture' && <span className="lp-capture__badge">Capture réelle</span>}
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
