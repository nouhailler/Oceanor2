/**
 * Profils d'affichage et questionnaire d'accueil (src/lib/profiles.ts).
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  FEATURES,
  FEATURE_IDS,
  FULL_STATE,
  PROFILES,
  USEFUL_ITEMS,
  baseProfile,
  emptyAnswers,
  isAdjusted,
  isVisible,
  parseState,
  recommend,
  setHidden,
  stateForProfile,
  termsScore,
  type Answers
} from '../src/lib/profiles';

const answers = (x: Partial<Answers>): Answers => ({ ...emptyAnswers(), ...x });

describe('catalogue', () => {
  it('chaque profil ne masque que des éléments connus, et le profil Complet ne masque rien', () => {
    for (const p of PROFILES) for (const id of p.hidden) assert.ok(FEATURE_IDS.includes(id), `${p.id}: ${id}`);
    assert.deepEqual(PROFILES.find((p) => p.id === 'complet')!.hidden, []);
  });
  it('chaque parent existe et chaque réponse utile/inutile vise des éléments connus', () => {
    for (const f of FEATURES) if (f.parent) assert.ok(FEATURE_IDS.includes(f.parent));
    for (const item of USEFUL_ITEMS) for (const id of item.features) assert.ok(FEATURE_IDS.includes(id));
  });
});

describe('profil de base', () => {
  it('débutant curieux → Découverte', () => {
    assert.equal(baseProfile(answers({ activity: 'curious', level: 0, termsKnown: 0 })).profile, 'decouverte');
  });
  it('curieux avec de bonnes bases → Passionné', () => {
    assert.equal(baseProfile(answers({ activity: 'curious', level: 2, termsKnown: 3 })).profile, 'passionne');
  });
  it('activité en mer → En mer ; enseignement → Enseignement ; journalisme → Passionné', () => {
    assert.equal(baseProfile(answers({ activity: 'sea', level: 1 })).profile, 'mer');
    assert.equal(baseProfile(answers({ activity: 'teaching', level: 1 })).profile, 'education');
    assert.equal(baseProfile(answers({ activity: 'media', level: 1 })).profile, 'passionne');
  });
  it('recherche, ou maîtrise du domaine et du vocabulaire → Complet', () => {
    assert.equal(baseProfile(answers({ activity: 'research', level: 0 })).profile, 'complet');
    assert.equal(baseProfile(answers({ activity: 'sea', level: 3, termsKnown: 5 })).profile, 'complet');
  });
  it('ce que la personne veut améliorer départage une activité générale', () => {
    assert.equal(baseProfile(answers({ activity: 'curious', level: 0, improvement: 'outings' })).profile, 'mer');
    assert.equal(baseProfile(answers({ activity: 'curious', level: 0, improvement: 'lessons' })).profile, 'education');
  });
  it('score de vocabulaire de 0 à 3', () => {
    assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(termsScore), [0, 1, 1, 2, 2, 3, 3]);
  });
});

describe('ajustement aux réponses', () => {
  it('sans attente ni avis, les éléments masqués sont ceux du profil', () => {
    const r = recommend(answers({ activity: 'sea', level: 1 }));
    assert.deepEqual(r.hidden, stateForProfile('mer').hidden);
    assert.equal(r.reasons.length, 1);
  });
  it('une attente réaffiche ce qui la sert', () => {
    const r = recommend(answers({ activity: 'sea', level: 1, goals: ['enso'] }));
    assert.ok(!r.hidden.includes('view.enso'));
    assert.ok(!r.hidden.includes('overview.enso'));
  });
  it('« utile » sur une partie réaffiche aussi son onglet', () => {
    const r = recommend(answers({ activity: 'curious', level: 0, usefulness: { export: 'useful' } }));
    assert.ok(!r.hidden.includes('view.explorer'));
    assert.ok(!r.hidden.includes('explorer.export'));
  });
  it('« inutile » masque, même si le profil l’affichait, et l’emporte sur une attente', () => {
    const r = recommend(answers({ activity: 'research', goals: ['analysis'], usefulness: { regions: 'useless', heat: 'useless' } }));
    assert.equal(r.profile, 'complet');
    assert.ok(r.hidden.includes('view.explorer'));
    assert.ok(r.hidden.includes('view.heat'));
    assert.ok(r.reasons.some((x) => x.startsWith('Masqué car jugé inutile')));
  });
});

describe('état enregistré', () => {
  it('absent → premier lancement ; illisible ou inconnu → tout afficher', () => {
    assert.equal(parseState(null), null);
    assert.deepEqual(parseState('{pas du json'), FULL_STATE);
    assert.deepEqual(parseState(JSON.stringify({ profile: 'inconnu', hidden: [] })), FULL_STATE);
  });
  it('les éléments inconnus sont ignorés', () => {
    assert.deepEqual(parseState(JSON.stringify({ profile: 'mer', hidden: ['view.heat', 'view.inexistante'] })), { profile: 'mer', hidden: ['view.heat'] });
  });
  it('une partie est masquée avec son onglet, et la réafficher réaffiche l’onglet', () => {
    const s = stateForProfile('decouverte');
    assert.equal(isVisible(s, 'explorer.export'), false);
    const s2 = setHidden(s, 'explorer.export', false);
    assert.equal(isVisible(s2, 'explorer.export'), true);
    assert.equal(isVisible(s2, 'view.explorer'), true);
    assert.equal(isAdjusted(s2), true);
    assert.equal(isAdjusted(s), false);
  });
  it('tout afficher rend chaque élément visible', () => {
    for (const id of FEATURE_IDS) assert.equal(isVisible(FULL_STATE, id), true);
  });
});
