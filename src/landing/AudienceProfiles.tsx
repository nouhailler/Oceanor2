import React from 'react';
import { Sprout, Sailboat, GraduationCap, Telescope, FlaskConical, ArrowRight, Lock, type LucideIcon } from 'lucide-react';
import { FEATURES, PROFILES, type ProfileId } from '../lib/profiles';
import { APP_URL } from './content';
import { Capture } from './Capture';

const ICONS: Record<ProfileId, LucideIcon> = {
  decouverte: Sprout,
  mer: Sailboat,
  education: GraduationCap,
  passionne: Telescope,
  complet: FlaskConical
};

const label = (id: string) => FEATURES.find((f) => f.id === id)?.label ?? id;
const TOTAL = FEATURES.length;

export function AudienceProfiles() {
  return (
    <section id="profils" className="lp-section lp-light" aria-labelledby="lp-profiles-title">
      <div className="lp-container">
        <div className="lp-section__head lp-reveal">
          <p className="lp-eyebrow">Une application pour tous</p>
          <h2 id="lp-profiles-title" className="lp-h2">
            La science accessible à chacun.
          </h2>
          <p className="lp-lead">
            À la première ouverture, un questionnaire d'environ une minute (activité, connaissances, vocabulaire, attentes) propose l'un des cinq profils
            d'affichage. On peut le passer, le refaire, ou tout réafficher à tout moment dans les Réglages.
          </p>
        </div>

        <div className="lp-depth-scale lp-reveal" aria-hidden="true">
          <span>Plus simple</span>
          <span className="lp-depth-scale__bar" />
          <span>Plus complet</span>
        </div>
        <ul className="lp-profiles">
          {PROFILES.map((p, i) => {
            const Icon = ICONS[p.id];
            const shown = TOTAL - p.hidden.length;
            return (
              <li key={p.id} className="lp-profile lp-reveal" style={{ '--d': `${i * 60}ms` } as React.CSSProperties}>
                <span className="lp-profile__icon">
                  <Icon aria-hidden="true" />
                </span>
                <h3>{p.label}</h3>
                <p className="lp-profile__tag">{p.tagline}</p>
                <div className="lp-meter" role="img" aria-label={`${shown} parties affichées sur ${TOTAL}`}>
                  {FEATURES.map((f) => (
                    <span key={f.id} className={p.hidden.includes(f.id) ? '' : 'is-on'} />
                  ))}
                </div>
                <p className="lp-profile__count">
                  {shown} / {TOTAL} parties affichées
                </p>
                <p className="lp-profile__hidden">{p.hidden.length ? `Masqué : ${p.hidden.map(label).join(', ')}.` : 'Rien n’est masqué.'}</p>
              </li>
            );
          })}
        </ul>

        <div className="lp-profiles__show">
          <Capture
            name="questionnaire"
            width={900}
            height={884}
            className="lp-reveal"
            alt="Écran final du questionnaire d'accueil : profil proposé « Découverte », la raison du choix, les autres profils au choix et la liste des parties masquées."
            caption="Résultat du questionnaire pour une personne curieuse qui débute."
          />
          <Capture
            name="reglages"
            width={1200}
            height={700}
            className="lp-reveal"
            alt="Réglages d'Oceanor : un interrupteur par partie de l'application, regroupées par onglet."
            caption="Réglages : chaque partie se masque ou se réaffiche d'un clic."
          />
          <div className="lp-guarantee lp-reveal">
            <Lock aria-hidden="true" />
            <div>
              <h3>Mêmes données, mêmes calculs</h3>
              <p>
                Un profil ne fait que <strong>masquer</strong> des parties existantes : il ne modifie aucune donnée ni aucun calcul. La carte et les
                indicateurs du jour ne sont jamais masqués. Les réponses et le profil restent dans votre navigateur : rien n'est envoyé.
              </p>
              <a href={APP_URL} className="lp-link">
                Faire le questionnaire <ArrowRight aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
