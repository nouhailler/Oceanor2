import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { FULL_STATE, STORAGE_KEY, isVisible, parseState, type FeatureId, type ProfileState } from '../lib/profiles';

function read(): ProfileState | null {
  try {
    return parseState(localStorage.getItem(STORAGE_KEY));
  } catch {
    return { ...FULL_STATE };
  }
}

interface ProfileContextValue {
  /** État courant (tout afficher tant que le questionnaire n'a pas été rempli ou passé). */
  state: ProfileState;
  /** Vrai au premier lancement : aucun profil n'a encore été enregistré. */
  firstRun: boolean;
  save: (s: ProfileState) => void;
  show: (id: FeatureId) => boolean;
}

const ProfileContext = createContext<ProfileContextValue>({
  state: FULL_STATE,
  firstRun: false,
  save: () => {},
  show: () => true
});

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [stored, setStored] = useState<ProfileState | null>(read);
  const save = useCallback((s: ProfileState) => {
    setStored(s);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    } catch {
      /* stockage indisponible : le choix vaut pour la session */
    }
  }, []);
  const value = useMemo<ProfileContextValue>(() => {
    const state = stored ?? FULL_STATE;
    return { state, firstRun: stored === null, save, show: (id) => isVisible(state, id) };
  }, [stored, save]);
  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export const useProfile = () => useContext(ProfileContext);
