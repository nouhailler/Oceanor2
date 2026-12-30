import React from 'react';
import { AlertTriangle, RefreshCw, Database, Radio } from 'lucide-react';
import { fmtRelative } from '../../lib/format';

export function Card({ className = '', children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`card ${className}`} {...rest}>
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, icon, right }: { title: React.ReactNode; subtitle?: React.ReactNode; icon?: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
      <div className="flex items-start gap-3 min-w-0">
        {icon && <div className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">{icon}</div>}
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold tracking-tight text-ink">{title}</h3>
          {subtitle && <p className="mt-0.5 text-[13px] leading-relaxed text-ink-3">{subtitle}</p>}
        </div>
      </div>
      {right}
    </div>
  );
}

export function Stat({
  label,
  value,
  unit,
  hint,
  tone = 'default',
  icon,
  big = false
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  unit?: string;
  hint?: React.ReactNode;
  tone?: 'default' | 'warm' | 'cold' | 'accent';
  icon?: React.ReactNode;
  big?: boolean;
}) {
  const toneClass = { default: 'text-ink', warm: 'text-warm', cold: 'text-cold', accent: 'text-accent' }[tone];
  return (
    <div className="card p-5 animate-rise">
      <div className="flex items-center justify-between gap-2">
        <span className="eyebrow">{label}</span>
        {icon && <span className="text-ink-3">{icon}</span>}
      </div>
      <div className={`mt-3 flex items-baseline gap-1 tnum font-semibold tracking-tight ${toneClass} ${big ? 'text-5xl' : 'text-3xl'}`}>
        {value}
        {unit && <span className="text-base font-medium text-ink-3">{unit}</span>}
      </div>
      {hint && <div className="mt-2 text-[13px] leading-snug text-ink-3">{hint}</div>}
    </div>
  );
}

/** `demoIdPrefix` : repères des tutoriels vidéo (`data-demo-id="<préfixe>-<id>"`), sans effet sur le comportement. */
export function Segmented<T extends string>({ options, value, onChange, size = 'md', demoIdPrefix }: { options: { id: T; label: React.ReactNode }[]; value: T; onChange: (v: T) => void; size?: 'sm' | 'md'; demoIdPrefix?: string }) {
  return (
    <div className="inline-flex rounded-xl border border-line bg-surface-2 p-1">
      {options.map((o) => (
        <button
          key={o.id}
          data-demo-id={demoIdPrefix ? `${demoIdPrefix}-${o.id}` : undefined}
          onClick={() => onChange(o.id)}
          className={`rounded-lg font-medium transition-all ${size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-[13px]'} ${
            value === o.id ? 'bg-surface text-ink shadow-sm ring-1 ring-line' : 'text-ink-3 hover:text-ink'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Badge({ children, tone = 'default' }: { children: React.ReactNode; tone?: 'default' | 'warm' | 'cold' | 'accent' | 'good' }) {
  const cls = {
    default: 'bg-surface-2 text-ink-2',
    warm: 'bg-warm-soft text-warm',
    cold: 'bg-cold-soft text-cold',
    accent: 'bg-accent-soft text-accent',
    good: 'bg-accent-soft text-good'
  }[tone];
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{children}</span>;
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`skeleton ${className}`} />;
}

export function ErrorState({ message, onRetry, compact = false }: { message: string; onRetry?: () => void; compact?: boolean }) {
  return (
    <div className={`flex flex-col items-center justify-center text-center ${compact ? 'gap-2 py-8' : 'gap-3 py-16'}`}>
      <div className="grid h-11 w-11 place-items-center rounded-2xl bg-warm-soft text-warm">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <div>
        <p className="font-semibold text-ink">Données indisponibles</p>
        <p className="mt-1 max-w-md text-sm text-ink-3">{message}. Aucune valeur de substitution n'est affichée : Oceanor ne montre que des mesures réelles.</p>
      </div>
      {onRetry && (
        <button onClick={onRetry} className="btn btn-ghost mt-1">
          <RefreshCw className="h-4 w-4" /> Réessayer
        </button>
      )}
    </div>
  );
}

/**
 * Statut d'une donnée affichée : origine (réseau / copie locale), date de récupération,
 * et nature OISST (provisoire = flux quasi temps réel « NRT », définitive = flux final).
 */
export function SourceTag({ origin, fetchedAt, source, dataset }: { origin: 'live' | 'cache' | null; fetchedAt: string | null; source?: string; dataset?: string }) {
  if (!origin) return null;
  const kind = dataset ? (/nrt/i.test(dataset) ? 'provisoire' : /oisst/i.test(dataset) ? 'définitive' : null) : null;
  const when = fetchedAt ? new Date(fetchedAt).toLocaleString('fr-FR') : '';
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-ink-3" title={`${source ?? ''}${dataset ? ` · jeu ${dataset}` : ''} · récupéré le ${when}`}>
      {origin === 'live' ? <Radio className="h-3.5 w-3.5 text-good" /> : <Database className="h-3.5 w-3.5 text-warm" />}
      {origin === 'live' ? 'Données NOAA' : `Copie locale du ${when}`}
      {origin === 'live' && ` · ${fmtRelative(fetchedAt)}`}
      {kind && <span className={kind === 'provisoire' ? 'text-warm' : ''}> · {kind}</span>}
    </span>
  );
}

export function SectionTitle({ eyebrow, title, children }: { eyebrow?: string; title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="mb-6">
      {eyebrow && <div className="eyebrow mb-2 text-accent">{eyebrow}</div>}
      <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{title}</h2>
      {children && <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-ink-2">{children}</p>}
    </div>
  );
}

export function AnomalyLegend({ min = -3, max = 4.5, label = 'Anomalie (°C)' }: { min?: number; max?: number; label?: string }) {
  return (
    <div className="flex items-center gap-2 text-[11px] text-ink-3">
      <span>{label}</span>
      <span className="tnum">≤ {min}</span>
      <span
        className="h-2 w-40 rounded-full"
        style={{
          background:
            'linear-gradient(90deg, rgb(37,52,148), rgb(44,127,184), rgb(65,182,196), rgb(199,233,238), rgb(245,245,240), rgb(254,232,200), rgb(253,174,97), rgb(230,85,50), rgb(178,24,43), rgb(110,0,60))'
        }}
      />
      <span className="tnum">≥ +{String(max).replace('.', ',')}</span>
    </div>
  );
}
