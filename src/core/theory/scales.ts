import { transpose, type Note } from './notes';

export type ScaleId = 'major' | 'naturalMinor' | 'harmonicMinor' | 'melodicMinor';

export interface ScaleDef {
  readonly id: ScaleId;
  readonly name: string;
  /** Semitons de cada grau a partir da tônica (sempre 7 graus). */
  readonly semitones: readonly number[];
}

export const SCALES: Record<ScaleId, ScaleDef> = {
  major: { id: 'major', name: 'Maior', semitones: [0, 2, 4, 5, 7, 9, 11] },
  naturalMinor: { id: 'naturalMinor', name: 'Menor natural', semitones: [0, 2, 3, 5, 7, 8, 10] },
  harmonicMinor: { id: 'harmonicMinor', name: 'Menor harmônica', semitones: [0, 2, 3, 5, 7, 8, 11] },
  melodicMinor: { id: 'melodicMinor', name: 'Menor melódica', semitones: [0, 2, 3, 5, 7, 9, 11] },
};

/**
 * Distância em semitons entre graus consecutivos, incluindo o retorno à
 * oitava. Maior → [2, 2, 1, 2, 2, 2, 1] (T T S T T T S).
 */
export function scaleSteps(id: ScaleId): number[] {
  const s = SCALES[id].semitones;
  return s.map((v, i) => (i + 1 < s.length ? s[i + 1] : 12) - v);
}

/** Constrói a escala com uma letra por grau (grafia sempre correta). */
export function buildScale(tonic: Note, id: ScaleId): Note[] {
  return SCALES[id].semitones.map((semitones, steps) => transpose(tonic, { steps, semitones }));
}
