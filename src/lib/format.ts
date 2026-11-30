import type { Chord, RomanNumeral } from '@/core/theory';

/** "F#" → "F♯", "Bb" → "B♭" (apenas para nomes de nota). */
export const formatNote = (name: string): string => name.replace(/#/g, '♯').replace(/b/g, '♭');

/** Sufixos de cifra: só troca acidentes ligados a números ("b5", "#5"). */
export const formatSuffix = (suffix: string): string =>
  suffix.replace(/#(?=\d)/g, '♯').replace(/b(?=\d)/g, '♭');

export const formatChord = (chord: Chord): string => formatNote(chord.rootName) + formatSuffix(chord.quality.suffix);

export const formatRoman = (r: RomanNumeral): string =>
  formatNote(r.accidental) + r.numeral + formatSuffix(r.suffix);

/** Rótulo de intervalo: "b3" → "♭3", "bb7" → "𝄫7". */
export const formatInterval = (label: string): string =>
  label.replace(/^bb/, '𝄫').replace(/^b/, '♭').replace(/^#/, '♯');

export const cx = (...classes: (string | false | null | undefined)[]): string =>
  classes.filter(Boolean).join(' ');
