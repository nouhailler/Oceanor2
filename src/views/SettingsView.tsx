import React from 'react';
import { Eye, ListChecks, RotateCcw, UserRound } from 'lucide-react';
import { Card, CardHeader, SectionTitle, Badge } from '../components/ui';
import { useProfile } from '../hooks/useProfile';
import { FEATURES, FULL_STATE, PROFILES, isAdjusted, isVisible, profileById, setHidden, stateForProfile, type Feature } from '../lib/profiles';

const GROUP_LABEL: Record<Feature['group'], string> = {
  overview: "Aujourd'hui",
  explorer: 'Explorer',
  climate: 'Années',
  point: 'Ma côte',
  enso: 'El Niño',
  heat: 'Chaleur',
  learn: 'Comprendre'
};

export function SettingsView({ onRestartOnboarding }: { onRestartOnboarding: () => void }) {
  const { state, save } = useProfile();
  const current = profileById(state.profile);
  const adjusted = isAdjusted(state);
  const groups = Object.keys(GROUP_LABEL) as Feature['group'][];

  return (
    <div className="space-y-6">
      <SectionTitle eyebrow="Réglages" title="Profil et affichage">
        Un profil masque les parties de l'application dont vous n'avez pas besoin. Les données et les calculs restent les mêmes ; tout peut être réaffiché ici. Ces réglages sont enregistrés sur cet appareil uniquement.
      </SectionTitle>

      <Card data-demo-id="reglages-profil-actuel">
        <CardHeader
          icon={<UserRound className="h-4 w-4" />}
          title={
            <span className="flex flex-wrap items-center gap-2">
              Profil actuel : {current.label} {adjusted && <Badge tone="accent">ajusté</Badge>}
            </span>
          }
          subtitle={adjusted ? `${current.description} Vous avez modifié les éléments masqués de ce profil.` : current.description}
        />
        <div className="flex flex-wrap gap-2 px-5 pb-5 pt-4 sm:px-6">
          <button data-demo-id="reglages-tout-afficher" className="btn btn-primary" onClick={() => save({ ...FULL_STATE })} disabled={state.hidden.length === 0}>
            <Eye className="h-4 w-4" /> Tout afficher
          </button>
          <button data-demo-id="reglages-refaire-questionnaire" className="btn btn-ghost" onClick={onRestartOnboarding}>
            <RotateCcw className="h-4 w-4" /> Refaire le questionnaire
          </button>
        </div>
      </Card>

      <Card data-demo-id="reglages-profils">
        <CardHeader icon={<ListChecks className="h-4 w-4" />} title="Changer de profil" subtitle="Le profil choisi remplace les éléments masqués actuels." />
        <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-3" role="radiogroup" aria-label="Profil">
          {PROFILES.map((p) => {
            const active = p.id === state.profile && !adjusted;
            return (
              <button
                key={p.id}
                role="radio"
                aria-checked={active}
                onClick={() => save(stateForProfile(p.id))}
                className={`rounded-xl border p-4 text-left transition-colors ${active ? 'border-accent bg-accent-soft' : 'border-line hover:border-line-strong'}`}
              >
                <span className="block font-semibold text-ink">{p.label}</span>
                <span className="block text-xs text-ink-3">{p.tagline}</span>
                <span className="mt-2 block text-[13px] leading-snug text-ink-2">{p.description}</span>
                <span className="mt-2 block text-xs text-ink-3">{p.hidden.length === 0 ? 'Rien de masqué' : `${p.hidden.length} élément${p.hidden.length > 1 ? 's' : ''} masqué${p.hidden.length > 1 ? 's' : ''}`}</span>
              </button>
            );
          })}
        </div>
      </Card>

      <Card data-demo-id="reglages-parties">
        <CardHeader title="Afficher ou masquer chaque partie" subtitle="La carte et les indicateurs du jour, ainsi que ces réglages, restent toujours affichés." />
        <div className="grid grid-cols-1 gap-x-8 p-5 sm:p-6 lg:grid-cols-2">
          {groups.map((g) => (
            <div key={g} className="py-2">
              <div className="eyebrow mb-1">{GROUP_LABEL[g]}</div>
              <div className="divide-y divide-line">
                {FEATURES.filter((f) => f.group === g).map((f) => {
                  const own = !state.hidden.includes(f.id);
                  const parentHidden = f.parent ? state.hidden.includes(f.parent) : false;
                  const visible = isVisible(state, f.id);
                  return (
                    <label key={f.id} className={`flex cursor-pointer items-center justify-between gap-4 py-2.5 ${f.parent && f.group === FEATURES.find((x) => x.id === f.parent)?.group ? 'pl-4' : ''}`}>
                      <span>
                        <span className={`block text-sm ${visible ? 'text-ink' : 'text-ink-3'}`}>{f.label}</span>
                        <span className="block text-xs text-ink-3">
                          {f.description}
                          {parentHidden && own && ` · masqué avec ${FEATURES.find((x) => x.id === f.parent)!.label.toLowerCase()}`}
                        </span>
                      </span>
                      <Switch checked={visible} onChange={(on) => save(setHidden(state, f.id, !on))} label={f.label} />
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={`${checked ? 'Masquer' : 'Afficher'} : ${label}`}
      onClick={(e) => {
        e.preventDefault();
        onChange(!checked);
      }}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? 'bg-accent' : 'bg-surface-3'}`}
    >
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
    </button>
  );
}
