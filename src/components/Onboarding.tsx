import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, Sparkles, Waves, X } from 'lucide-react';
import {
  FEATURES,
  FULL_STATE,
  PROFILES,
  TERMS,
  USEFUL_ITEMS,
  emptyAnswers,
  profileById,
  recommend,
  stateForProfile,
  type Activity,
  type Answers,
  type Goal,
  type Improvement,
  type Level,
  type ProfileId,
  type ProfileState,
  type Usefulness
} from '../lib/profiles';

const ACTIVITIES: { id: Activity; label: string; hint: string }[] = [
  { id: 'curious', label: 'Simple curiosité', hint: "Je m'intéresse à l'océan et au climat" },
  { id: 'sea', label: 'Activités en mer', hint: 'Baignade, voile, pêche, plongée, surf…' },
  { id: 'teaching', label: 'Enseignement ou études', hint: 'Professeur, élève, étudiant, animateur' },
  { id: 'media', label: 'Journalisme ou communication', hint: "J'écris ou je parle de l'océan" },
  { id: 'research', label: 'Recherche ou métier de l’environnement', hint: 'Scientifique, ingénieur, gestionnaire' }
];

const LEVELS: { id: Level; label: string; hint: string }[] = [
  { id: 0, label: 'Je débute', hint: 'Je découvre le sujet' },
  { id: 1, label: "J'ai quelques bases", hint: "J'ai lu ou entendu parler du réchauffement de l'océan" },
  { id: 2, label: 'Je connais bien', hint: 'Je suis régulièrement le sujet' },
  { id: 3, label: 'Je suis du domaine', hint: "C'est mon métier ou ma formation" }
];

const GOALS: { id: Goal; label: string }[] = [
  { id: 'local', label: "Connaître la température de l'eau près de chez moi" },
  { id: 'warming', label: "Comprendre le réchauffement de l'océan" },
  { id: 'enso', label: 'Suivre El Niño et La Niña' },
  { id: 'analysis', label: 'Analyser des séries et récupérer les données' },
  { id: 'teach', label: 'Trouver de quoi expliquer ou enseigner' },
  { id: 'news', label: "Suivre l'actualité de l'océan au jour le jour" }
];

const IMPROVEMENTS: { id: Improvement; label: string }[] = [
  { id: 'knowledge', label: 'Mes connaissances' },
  { id: 'outings', label: 'La préparation de mes sorties en mer' },
  { id: 'lessons', label: 'Mes cours ou mes présentations' },
  { id: 'articles', label: 'Mes articles ou mes publications' },
  { id: 'research', label: 'Mon travail de recherche ou d’expertise' }
];

const USEFULNESS: { id: Usefulness; label: string }[] = [
  { id: 'useful', label: 'Utile' },
  { id: 'unsure', label: 'Sans avis' },
  { id: 'useless', label: 'Inutile' }
];

type Step = 'welcome' | 'activity' | 'level' | 'terms' | 'goals' | 'improve' | 'useful' | 'result';
const STEPS: Step[] = ['welcome', 'activity', 'level', 'terms', 'goals', 'improve', 'useful', 'result'];

export function Onboarding({ onDone, onClose, closable }: { onDone: (s: ProfileState) => void; onClose: () => void; closable: boolean }) {
  const [step, setStep] = useState<Step>('welcome');
  const [a, setA] = useState<Answers>(emptyAnswers);
  const [terms, setTerms] = useState<string[]>([]);
  const [picked, setPicked] = useState<ProfileId | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const idx = STEPS.indexOf(step);
  const go = (d: 1 | -1) => setStep(STEPS[Math.min(STEPS.length - 1, Math.max(0, idx + d))]);
  useEffect(() => titleRef.current?.focus(), [step]);

  const answers = useMemo(() => ({ ...a, termsKnown: terms.length }), [a, terms]);
  const reco = useMemo(() => recommend(answers), [answers]);
  // Profil choisi à la main sur l'écran de résultat : on l'applique tel quel, sans ajustement.
  const chosen: ProfileState = picked && picked !== reco.profile ? stateForProfile(picked) : { profile: reco.profile, hidden: reco.hidden };

  const canNext =
    (step === 'activity' && a.activity) ||
    (step === 'level' && a.level !== undefined) ||
    (step === 'improve' && a.improvement) ||
    step === 'welcome' ||
    step === 'terms' ||
    step === 'goals' ||
    step === 'useful';

  const skip = () => onDone({ ...FULL_STATE });
  // Échap fait comme le bouton du haut : « Annuler » quand le questionnaire est relancé, « Passer » au premier lancement.
  const dismiss = closable ? onClose : skip;
  const dialogRef = useRef<HTMLDivElement>(null);
  const dismissRef = useRef(dismiss);
  dismissRef.current = dismiss;

  // Fenêtre modale : le focus clavier reste dans le questionnaire (Tab et Maj+Tab bouclent),
  // Échap le ferme, et le focus revient à l'élément d'origine à la fermeture.
  // Élément qui avait le focus à l'ouverture : lu au premier rendu, avant que le titre ne prenne le focus.
  const [opener] = useState(() => document.activeElement as HTMLElement | null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        dismissRef.current();
        return;
      }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const items = focusables(dialogRef.current);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement as HTMLElement | null;
      const inside = !!active && dialogRef.current.contains(active);
      if (e.shiftKey && (!inside || active === first || active === titleRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (!inside || active === last)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (opener && opener !== document.body && document.contains(opener)) opener.focus();
    };
  }, [opener]);

  return (
    <div ref={dialogRef} className="fixed inset-0 z-50 overflow-y-auto bg-bg/90 backdrop-blur-xl" role="dialog" aria-modal="true" aria-labelledby="onb-title">
      <div className="mx-auto flex min-h-full max-w-2xl flex-col px-4 py-6 sm:py-12">
        <div className="mb-6 flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-sky-400 via-cyan-500 to-indigo-500 text-white">
            <Waves className="h-5 w-5" />
          </span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2" aria-hidden>
            <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${(idx / (STEPS.length - 1)) * 100}%` }} />
          </div>
          {step !== 'result' && (
            <button className="text-[13px] font-medium text-ink-3 hover:text-ink" onClick={dismiss} aria-keyshortcuts="Escape">
              {closable ? 'Annuler' : 'Passer'}
            </button>
          )}
          {closable && step === 'result' && (
            <button className="grid h-8 w-8 place-items-center rounded-lg text-ink-3 hover:text-ink" onClick={onClose} aria-label="Fermer">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div key={step} data-demo-id={`onb-etape-${step}`} className="card animate-rise p-5 sm:p-8">
          {step === 'welcome' && (
            <Intro titleRef={titleRef} />
          )}

          {step === 'activity' && (
            <Question titleRef={titleRef} n={1} title="Quelle est votre activité ?" hint="Celle qui vous amène sur Oceanor.">
              {ACTIVITIES.map((o) => (
                <Choice key={o.id} data-demo-id={`onb-activite-${o.id}`} active={a.activity === o.id} onClick={() => setA({ ...a, activity: o.id })} label={o.label} hint={o.hint} />
              ))}
            </Question>
          )}

          {step === 'level' && (
            <Question titleRef={titleRef} n={2} title="Connaissez-vous bien l'océan et le climat ?">
              {LEVELS.map((o) => (
                <Choice key={o.id} data-demo-id={`onb-niveau-${o.id}`} active={a.level === o.id} onClick={() => setA({ ...a, level: o.id })} label={o.label} hint={o.hint} />
              ))}
            </Question>
          )}

          {step === 'terms' && (
            <Question titleRef={titleRef} n={3} title="Quels termes sauriez-vous expliquer ?" hint="Cochez ceux que vous connaissez. Aucun ? C'est très bien : l'application les explique.">
              <div className="flex flex-wrap gap-2">
                {TERMS.map((t) => {
                  const on = terms.includes(t);
                  return (
                    <button key={t} className="chip" data-active={on} aria-pressed={on} onClick={() => setTerms(on ? terms.filter((x) => x !== t) : [...terms, t])}>
                      {on && <Check className="h-3.5 w-3.5" />} {t}
                    </button>
                  );
                })}
              </div>
            </Question>
          )}

          {step === 'goals' && (
            <Question titleRef={titleRef} n={4} title="Qu'attendez-vous d'Oceanor ?" hint="Plusieurs réponses possibles.">
              {GOALS.map((o) => {
                const on = a.goals.includes(o.id);
                return <Choice key={o.id} data-demo-id={`onb-attente-${o.id}`} multi active={on} onClick={() => setA({ ...a, goals: on ? a.goals.filter((g) => g !== o.id) : [...a.goals, o.id] })} label={o.label} />;
              })}
            </Question>
          )}

          {step === 'improve' && (
            <Question titleRef={titleRef} n={5} title="Que souhaitez-vous améliorer grâce à l'application ?">
              {IMPROVEMENTS.map((o) => (
                <Choice key={o.id} data-demo-id={`onb-ameliorer-${o.id}`} active={a.improvement === o.id} onClick={() => setA({ ...a, improvement: o.id })} label={o.label} />
              ))}
            </Question>
          )}

          {step === 'useful' && (
            <Question titleRef={titleRef} n={6} title="Qu'est-ce qui vous serait utile ou inutile ?" hint="Facultatif. Ce qui est jugé inutile sera masqué ; vous pourrez toujours le réafficher.">
              <div className="divide-y divide-line">
                {USEFUL_ITEMS.map((item) => (
                  <div key={item.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-sm text-ink">{item.label}</span>
                    <div className="inline-flex shrink-0 rounded-xl border border-line bg-surface-2 p-1" role="radiogroup" aria-label={item.label}>
                      {USEFULNESS.map((u) => {
                        const on = (a.usefulness[item.id] ?? 'unsure') === u.id;
                        return (
                          <button
                            key={u.id}
                            role="radio"
                            aria-checked={on}
                            onClick={() => setA({ ...a, usefulness: { ...a.usefulness, [item.id]: u.id } })}
                            className={`rounded-lg px-2.5 py-1 text-xs font-medium ${on ? 'bg-surface text-ink shadow-sm ring-1 ring-line' : 'text-ink-3 hover:text-ink'}`}
                          >
                            {u.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </Question>
          )}

          {step === 'result' && (
            <Result titleRef={titleRef} reco={reco} chosen={chosen} picked={picked ?? reco.profile} onPick={setPicked} />
          )}
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          {idx > 0 ? (
            <button className="btn btn-ghost" onClick={() => go(-1)}>
              <ArrowLeft className="h-4 w-4" /> Retour
            </button>
          ) : (
            <span />
          )}
          {step === 'result' ? (
            <div className="flex flex-wrap justify-end gap-2">
              <button className="btn btn-ghost" onClick={skip}>
                <Eye className="h-4 w-4" /> Tout afficher
              </button>
              <button data-demo-id="onb-adopter" className="btn btn-primary" onClick={() => onDone(chosen)}>
                <Check className="h-4 w-4" /> Adopter ce profil
              </button>
            </div>
          ) : (
            <button data-demo-id="onb-suivant" className="btn btn-primary" disabled={!canNext} onClick={() => go(1)}>
              {step === 'welcome' ? 'Commencer' : step === 'useful' ? 'Voir mon profil' : 'Continuer'} <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Intro({ titleRef }: { titleRef: React.RefObject<HTMLHeadingElement | null> }) {
  return (
    <div>
      <div className="eyebrow mb-2 text-accent">Bienvenue sur Oceanor</div>
      <h2 id="onb-title" ref={titleRef} tabIndex={-1} className="text-2xl font-semibold tracking-tight text-ink outline-none sm:text-3xl">
        Une application à votre mesure
      </h2>
      <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
        Six questions rapides (environ une minute) pour vous proposer un profil : Oceanor affichera d'abord ce qui vous est utile et masquera le reste.
      </p>
      <ul className="mt-5 space-y-2 text-sm text-ink-2">
        <li className="flex gap-2"><Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> Les données restent les mêmes : seules certaines parties sont masquées.</li>
        <li className="flex gap-2"><Eye className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> Tout peut être réaffiché à tout moment dans les Réglages (icône d'engrenage).</li>
        <li className="flex gap-2"><EyeOff className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> Vos réponses restent sur cet appareil : rien n'est envoyé.</li>
      </ul>
    </div>
  );
}

function Question({ titleRef, n, title, hint, children }: { titleRef: React.RefObject<HTMLHeadingElement | null>; n: number; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="eyebrow mb-2 text-accent">Question {n} sur 6</div>
      <h2 id="onb-title" ref={titleRef} tabIndex={-1} className="text-xl font-semibold tracking-tight text-ink outline-none sm:text-2xl">
        {title}
      </h2>
      {hint && <p className="mt-2 text-sm text-ink-3">{hint}</p>}
      <div className="mt-5 space-y-2">{children}</div>
    </div>
  );
}

function Choice({ active, onClick, label, hint, multi = false, 'data-demo-id': demoId }: { active: boolean; onClick: () => void; label: string; hint?: string; multi?: boolean; 'data-demo-id'?: string }) {
  return (
    <button
      data-demo-id={demoId}
      onClick={onClick}
      role={multi ? 'checkbox' : 'radio'}
      aria-checked={active}
      className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${active ? 'border-accent bg-accent-soft' : 'border-line bg-surface hover:border-line-strong'}`}
    >
      <span className={`grid h-5 w-5 shrink-0 place-items-center border ${multi ? 'rounded-md' : 'rounded-full'} ${active ? 'border-accent bg-accent text-white' : 'border-line-strong'}`}>
        {active && <Check className="h-3 w-3" />}
      </span>
      <span>
        <span className="block text-sm font-medium text-ink">{label}</span>
        {hint && <span className="block text-xs text-ink-3">{hint}</span>}
      </span>
    </button>
  );
}

function Result({
  titleRef,
  reco,
  chosen,
  picked,
  onPick
}: {
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  reco: ReturnType<typeof recommend>;
  chosen: ProfileState;
  picked: ProfileId;
  onPick: (p: ProfileId) => void;
}) {
  const p = profileById(chosen.profile);
  const hidden = FEATURES.filter((f) => chosen.hidden.includes(f.id));
  return (
    <div>
      <div className="eyebrow mb-2 text-accent">Profil proposé</div>
      <h2 id="onb-title" ref={titleRef} tabIndex={-1} className="text-2xl font-semibold tracking-tight text-ink outline-none sm:text-3xl">
        {profileById(reco.profile).label}
      </h2>
      <p className="mt-1 text-sm text-ink-3">{profileById(reco.profile).tagline}</p>
      <ul className="mt-4 space-y-1.5 text-sm text-ink-2">
        {reco.reasons.map((r) => (
          <li key={r} className="flex gap-2">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-good" /> {r}
          </li>
        ))}
      </ul>

      <div className="mt-6">
        <div className="eyebrow mb-2">Ou choisissez un autre profil</div>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Profil">
          {PROFILES.map((x) => (
            <button key={x.id} role="radio" aria-checked={picked === x.id} className="chip" data-active={picked === x.id} onClick={() => onPick(x.id)}>
              {x.label}
              {x.id === reco.profile && ' (proposé)'}
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm text-ink-2">{p.description}</p>
      </div>

      <div className="mt-5 rounded-xl bg-surface-2 p-4 text-sm">
        {hidden.length === 0 ? (
          <p className="text-ink-2">Rien n'est masqué : toute l'application est affichée.</p>
        ) : (
          <>
            <p className="font-medium text-ink">Masqué avec ce profil ({hidden.length}) :</p>
            <p className="mt-1 text-ink-3">{hidden.map((f) => f.label).join(' · ')}</p>
          </>
        )}
        <p className="mt-2 text-xs text-ink-3">Tout reste réaffichable depuis les Réglages.</p>
      </div>
    </div>
  );
}

/** Éléments atteignables au clavier dans la fenêtre, dans l'ordre du document. */
function focusables(root: HTMLElement): HTMLElement[] {
  const sel = 'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  return [...root.querySelectorAll<HTMLElement>(sel)].filter((el) => el.offsetParent !== null || el === document.activeElement);
}
