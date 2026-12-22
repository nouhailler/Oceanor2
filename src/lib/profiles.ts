/**
 * Profils d'affichage : quelles parties de l'application sont masquées.
 *
 * Logique pure (testée dans tests/profiles.test.ts). Rien n'est envoyé au réseau : le profil
 * et les éléments masqués sont enregistrés dans le navigateur (localStorage) uniquement.
 * Masquer une partie ne change aucune donnée ni aucun calcul ; tout peut être réaffiché
 * depuis les réglages.
 */

export type FeatureId =
  | 'view.explorer'
  | 'view.climate'
  | 'view.point'
  | 'view.enso'
  | 'view.heat'
  | 'view.learn'
  | 'overview.ranking'
  | 'overview.extremes'
  | 'overview.enso'
  | 'explorer.episodes'
  | 'explorer.export'
  | 'climate.stripes'
  | 'climate.annual'
  | 'point.history';

export interface Feature {
  id: FeatureId;
  label: string;
  description: string;
  /** Onglet qui contient la partie (pour les regrouper dans les réglages). */
  group: 'overview' | 'explorer' | 'climate' | 'point' | 'enso' | 'heat' | 'learn';
  /** Partie d'un onglet : elle n'est visible que si son onglet l'est. */
  parent?: FeatureId;
}

export const FEATURES: Feature[] = [
  { id: 'overview.ranking', group: 'overview', label: 'Classement des bassins', description: "Les grandes régions classées selon l'anomalie du jour" },
  { id: 'overview.extremes', group: 'overview', label: 'Extrêmes du jour', description: 'Les points les plus chauds et les plus froids par rapport à la normale' },
  { id: 'overview.enso', group: 'overview', parent: 'view.enso', label: 'Encadré El Niño', description: "L'état actuel du Pacifique équatorial, en page d'accueil" },
  { id: 'view.explorer', group: 'explorer', label: 'Onglet Explorer', description: 'Séries de 8 grandes régions, de 30 jours à 1982, tendances' },
  { id: 'explorer.episodes', group: 'explorer', parent: 'view.explorer', label: 'Épisodes de chaleur persistante', description: 'Périodes prolongées au-dessus de la normale (indicateur simplifié)' },
  { id: 'explorer.export', group: 'explorer', parent: 'view.explorer', label: 'Export CSV', description: 'Téléchargement des données affichées' },
  { id: 'view.climate', group: 'climate', label: 'Onglet Années', description: 'Toutes les années depuis 1982 superposées' },
  { id: 'climate.stripes', group: 'climate', parent: 'view.climate', label: 'Bandes du réchauffement', description: 'Une bande colorée par année' },
  { id: 'climate.annual', group: 'climate', parent: 'view.climate', label: 'Anomalie annuelle et top 10', description: 'Moyenne de chaque année et années les plus chaudes' },
  { id: 'view.point', group: 'point', label: 'Onglet Ma côte', description: "La température de l'eau en un point précis" },
  { id: 'point.history', group: 'point', parent: 'view.point', label: 'Historique depuis 1982', description: 'Le même jour chaque année et les bandes du réchauffement local' },
  { id: 'view.enso', group: 'enso', label: 'Onglet El Niño', description: "L'indice ONI officiel et les épisodes historiques" },
  { id: 'view.heat', group: 'heat', label: 'Onglet Chaleur', description: "La chaleur accumulée dans l'océan jusqu'à 2000 m" },
  { id: 'view.learn', group: 'learn', label: 'Onglet Comprendre', description: 'Méthode, sources et glossaire' }
];

export const FEATURE_IDS = FEATURES.map((f) => f.id);
const isFeatureId = (x: unknown): x is FeatureId => typeof x === 'string' && (FEATURE_IDS as string[]).includes(x);

export type ProfileId = 'decouverte' | 'mer' | 'education' | 'passionne' | 'complet';

export interface Profile {
  id: ProfileId;
  label: string;
  tagline: string;
  description: string;
  hidden: FeatureId[];
}

export const PROFILES: Profile[] = [
  {
    id: 'decouverte',
    label: 'Découverte',
    tagline: "Pour commencer en douceur",
    description: "L'essentiel du jour, votre côte, les bandes du réchauffement et les explications. Les séries détaillées et les indicateurs spécialisés sont masqués.",
    hidden: ['overview.ranking', 'overview.extremes', 'overview.enso', 'view.explorer', 'climate.annual', 'view.enso', 'view.heat']
  },
  {
    id: 'mer',
    label: 'En mer',
    tagline: 'Baignade, voile, pêche, plongée, surf',
    description: "La température de l'eau là où vous allez, avec sa normale de saison et son historique. Les indicateurs climatiques globaux sont masqués.",
    hidden: ['overview.ranking', 'overview.enso', 'view.explorer', 'view.climate', 'view.enso', 'view.heat']
  },
  {
    id: 'education',
    label: 'Enseignement',
    tagline: 'Pour expliquer et faire comprendre',
    description: "Tous les onglets, pour illustrer un cours. L'export CSV et l'indicateur simplifié d'épisodes de chaleur sont masqués.",
    hidden: ['explorer.episodes', 'explorer.export']
  },
  {
    id: 'passionne',
    label: 'Passionné',
    tagline: "Pour suivre l'océan de près",
    description: "Tous les onglets et tous les indicateurs. Seul l'export CSV est masqué.",
    hidden: ['explorer.export']
  },
  {
    id: 'complet',
    label: 'Complet',
    tagline: 'Toutes les fonctionnalités',
    description: "Rien n'est masqué. Recommandé aux personnes du métier et à qui veut tout voir.",
    hidden: []
  }
];

export const profileById = (id: ProfileId) => PROFILES.find((p) => p.id === id)!;

// ---------------------------------------------------------------- Questionnaire

export type Activity = 'curious' | 'sea' | 'teaching' | 'media' | 'research';
export type Level = 0 | 1 | 2 | 3;
export type Goal = 'local' | 'warming' | 'enso' | 'analysis' | 'teach' | 'news';
export type Improvement = 'knowledge' | 'outings' | 'lessons' | 'articles' | 'research';
export type Usefulness = 'useful' | 'useless' | 'unsure';

/** Ce que la personne juge utile ou inutile, formulé avec ses mots plutôt qu'avec ceux de l'interface. */
export interface UsefulItem {
  id: string;
  label: string;
  features: FeatureId[];
}

export const USEFUL_ITEMS: UsefulItem[] = [
  { id: 'local', label: "La température de l'eau à un endroit précis", features: ['view.point'] },
  { id: 'localHistory', label: "L'historique d'un lieu depuis 1982", features: ['point.history'] },
  { id: 'regions', label: 'Les séries et tendances des grandes régions océaniques', features: ['view.explorer'] },
  { id: 'years', label: 'La comparaison des années et les bandes du réchauffement', features: ['view.climate'] },
  { id: 'enso', label: 'Le suivi d’El Niño et de La Niña', features: ['view.enso', 'overview.enso'] },
  { id: 'heat', label: 'La chaleur stockée en profondeur', features: ['view.heat'] },
  { id: 'daily', label: 'Les classements et les extrêmes du jour', features: ['overview.ranking', 'overview.extremes'] },
  { id: 'episodes', label: 'Les épisodes de chaleur prolongée', features: ['explorer.episodes'] },
  { id: 'export', label: 'Le téléchargement des données (CSV)', features: ['explorer.export'] },
  { id: 'learn', label: 'Les explications, méthodes et glossaire', features: ['view.learn'] }
];

/** Termes proposés pour évaluer la familiarité avec le vocabulaire. */
export const TERMS = ['Anomalie de température', 'Normale 1991–2020', 'El Niño / La Niña', 'Indice ONI', 'Contenu thermique', 'Zettajoule'];

const GOAL_FEATURES: Record<Goal, FeatureId[]> = {
  local: ['view.point'],
  warming: ['view.climate', 'climate.stripes', 'climate.annual', 'view.heat'],
  enso: ['view.enso', 'overview.enso'],
  analysis: ['view.explorer', 'explorer.episodes', 'explorer.export'],
  teach: ['view.climate', 'climate.stripes', 'view.learn'],
  news: ['overview.ranking', 'overview.extremes']
};

export interface Answers {
  activity?: Activity;
  level?: Level;
  /** Nombre de termes de TERMS que la personne saurait expliquer. */
  termsKnown?: number;
  goals: Goal[];
  improvement?: Improvement;
  usefulness: Record<string, Usefulness>;
}

export const emptyAnswers = (): Answers => ({ goals: [], usefulness: {} });

/** 0 à 3 selon la part des termes connus. */
export function termsScore(known: number): Level {
  const n = Math.max(0, Math.min(TERMS.length, Math.round(known)));
  if (n === 0) return 0;
  if (n <= 2) return 1;
  if (n <= 4) return 2;
  return 3;
}

export interface Recommendation {
  profile: ProfileId;
  /** Éléments masqués après ajustement aux attentes et aux réponses utile / inutile. */
  hidden: FeatureId[];
  /** Raisons lisibles du choix, dans l'ordre. */
  reasons: string[];
}

/** Profil de base selon l'activité, le niveau et ce que la personne veut améliorer. */
export function baseProfile(a: Answers): { profile: ProfileId; reason: string } {
  const knowledge = (a.level ?? 0) + termsScore(a.termsKnown ?? 0);
  if (a.activity === 'research' || a.improvement === 'research')
    return { profile: 'complet', reason: 'Vous travaillez sur ces sujets : rien n’est masqué.' };
  if (knowledge >= 5) return { profile: 'complet', reason: 'Vous maîtrisez le domaine et son vocabulaire : rien n’est masqué.' };
  if (a.activity === 'teaching' || a.improvement === 'lessons')
    return { profile: 'education', reason: 'Vous enseignez ou étudiez : tous les onglets sont utiles pour expliquer.' };
  if (a.activity === 'sea' || a.improvement === 'outings')
    return { profile: 'mer', reason: "Vous allez en mer : la température de l'eau près de vous passe avant tout." };
  if (a.activity === 'media' || a.improvement === 'articles')
    return { profile: 'passionne', reason: 'Vous écrivez ou communiquez sur l’océan : tous les indicateurs sont affichés.' };
  if (knowledge <= 2) return { profile: 'decouverte', reason: 'Vous débutez : l’essentiel d’abord, le reste reste accessible.' };
  return { profile: 'passionne', reason: 'Vous avez de bonnes bases : tous les indicateurs sont affichés.' };
}

/** Ajoute les parents des éléments visibles et masque les enfants des onglets masqués. */
function normalize(hidden: Set<FeatureId>, forcedVisible: Set<FeatureId>): FeatureId[] {
  for (const id of forcedVisible) {
    const parent = FEATURES.find((f) => f.id === id)?.parent;
    if (parent) hidden.delete(parent);
  }
  return FEATURE_IDS.filter((id) => hidden.has(id));
}

export function recommend(a: Answers): Recommendation {
  const { profile, reason } = baseProfile(a);
  const reasons = [reason];
  const hidden = new Set(profileById(profile).hidden);
  const shown = new Set<FeatureId>();

  // Masqué lui-même ou par son onglet.
  const masked = (f: FeatureId) => hidden.has(f) || hidden.has(FEATURES.find((x) => x.id === f)?.parent as FeatureId);
  const goalShown = a.goals.flatMap((g) => GOAL_FEATURES[g]).filter(masked);
  for (const f of goalShown) {
    hidden.delete(f);
    shown.add(f);
  }
  if (goalShown.length) reasons.push(`Réaffiché pour vos attentes : ${labels(goalShown)}.`);

  const useful: FeatureId[] = [];
  const useless: FeatureId[] = [];
  for (const item of USEFUL_ITEMS) {
    const v = a.usefulness[item.id];
    if (v === 'useful') useful.push(...item.features);
    else if (v === 'useless') useless.push(...item.features);
  }
  const added = useful.filter((f) => masked(f) && !shown.has(f));
  for (const f of useful) {
    hidden.delete(f);
    shown.add(f);
  }
  if (added.length) reasons.push(`Réaffiché car jugé utile : ${labels(added)}.`);
  const rejected = useless.filter((f) => !useful.includes(f));
  const removed = rejected.filter((f) => !masked(f));
  for (const f of rejected) {
    hidden.add(f);
    shown.delete(f);
  }
  if (removed.length) reasons.push(`Masqué car jugé inutile : ${labels(removed)}.`);

  // Une partie réaffichée rend son onglet visible, sauf si cet onglet a été jugé inutile
  // (une partie jugée utile explicitement l'emporte sur tout).
  const forced = new Set([...shown].filter((f) => useful.includes(f) || !rejected.includes(FEATURES.find((x) => x.id === f)?.parent as FeatureId)));
  return { profile, hidden: normalize(hidden, forced), reasons };
}

const labels = (ids: FeatureId[]) => [...new Set(ids)].map((id) => FEATURES.find((f) => f.id === id)!.label.replace(/^Onglet /, '')).join(', ');

// ---------------------------------------------------------------- État enregistré

export interface ProfileState {
  /** Profil choisi ; les éléments masqués peuvent avoir été ajustés ensuite. */
  profile: ProfileId;
  hidden: FeatureId[];
}

export const STORAGE_KEY = 'oceanor-profile';
export const FULL_STATE: ProfileState = { profile: 'complet', hidden: [] };

/** Lit l'état enregistré ; `null` si absent (premier lancement) ; tout afficher s'il est illisible. */
export function parseState(raw: string | null): ProfileState | null {
  if (raw == null) return null;
  try {
    const v = JSON.parse(raw);
    if (!v || !PROFILES.some((p) => p.id === v.profile) || !Array.isArray(v.hidden)) return { ...FULL_STATE };
    return { profile: v.profile, hidden: FEATURE_IDS.filter((id) => v.hidden.includes(id) && isFeatureId(id)) };
  } catch {
    return { ...FULL_STATE };
  }
}

export const stateForProfile = (id: ProfileId): ProfileState => ({ profile: id, hidden: [...profileById(id).hidden] });

/** Vrai si les éléments masqués ne correspondent plus exactement au profil choisi. */
export function isAdjusted(s: ProfileState): boolean {
  const base = profileById(s.profile).hidden;
  return base.length !== s.hidden.length || base.some((id) => !s.hidden.includes(id));
}

/** Visible : ni l'élément ni son onglet ne sont masqués. */
export function isVisible(s: ProfileState, id: FeatureId): boolean {
  if (s.hidden.includes(id)) return false;
  const parent = FEATURES.find((f) => f.id === id)?.parent;
  return parent ? !s.hidden.includes(parent) : true;
}

export function setHidden(s: ProfileState, id: FeatureId, hide: boolean): ProfileState {
  const hidden = new Set(s.hidden);
  if (hide) hidden.add(id);
  else {
    hidden.delete(id);
    const parent = FEATURES.find((f) => f.id === id)?.parent;
    if (parent) hidden.delete(parent);
  }
  return { profile: s.profile, hidden: FEATURE_IDS.filter((x) => hidden.has(x)) };
}
