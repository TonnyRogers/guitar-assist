import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { normalizeTonic, type ChordSize, type FieldMode } from '@/core/theory';
import type { StyleId } from '@/content/styles';

export type LabelMode = 'finger' | 'interval' | 'note';
export type Theme = 'dark' | 'light';

interface Preferences {
  tonic: string;
  mode: FieldMode;
  size: ChordSize;
  labelMode: LabelMode;
  leftHanded: boolean;
  theme: Theme;
  style: StyleId;
  rootInBass: boolean;
  autoplay: boolean;
}

interface Actions {
  setKey: (tonic: string, mode?: FieldMode) => void;
  set: <K extends keyof Preferences>(key: K, value: Preferences[K]) => void;
}

const prefersLight =
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: light)').matches;

/** Preferências do usuário, persistidas localmente (sem dados pessoais). */
export const usePrefs = create<Preferences & Actions>()(
  persist(
    (set) => ({
      tonic: 'C',
      mode: 'major',
      size: 'triad',
      labelMode: 'finger',
      leftHanded: false,
      theme: prefersLight ? 'light' : 'dark',
      style: 'all',
      rootInBass: true,
      autoplay: true,
      setKey: (tonic, mode) =>
        set((s) => {
          const nextMode = mode ?? s.mode;
          return { tonic: normalizeTonic(tonic, nextMode), mode: nextMode };
        }),
      set: (key, value) => set({ [key]: value } as Partial<Preferences>),
    }),
    { name: 'guitar-assist:prefs', version: 1 },
  ),
);
