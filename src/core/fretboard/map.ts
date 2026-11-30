import type { Chord, ChordTone } from '../theory/chords';
import { mod } from '../theory/notes';
import { STANDARD_TUNING, type Tuning } from './tuning';

export interface FretPosition {
  readonly string: number;
  readonly fret: number;
  readonly tone: ChordTone;
}

/** Todas as posições de notas do acorde no braço, até `maxFret`. */
export function chordToneMap(chord: Chord, tuning: Tuning = STANDARD_TUNING, maxFret = 15): FretPosition[] {
  const toneByPc = new Map(chord.tones.map((t) => [t.pc, t]));
  const positions: FretPosition[] = [];
  tuning.strings.forEach((open, string) => {
    for (let fret = 0; fret <= maxFret; fret++) {
      const tone = toneByPc.get(mod(open + fret, 12));
      if (tone) positions.push({ string, fret, tone });
    }
  });
  return positions;
}

export const FRET_INLAYS: readonly number[] = [3, 5, 7, 9, 12, 15];
