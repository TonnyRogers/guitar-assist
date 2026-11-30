/**
 * Notas com grafia explícita (letra + acidente).
 *
 * Guardar a letra separada da altura é o que permite grafar corretamente
 * cada tom: em Fá# maior a sétima nota é Mi# (não Fá), em Solb maior a
 * quarta é Dób (não Si).
 */

export const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;
export type Letter = (typeof LETTERS)[number];

const LETTER_PC: Record<Letter, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

const LETTER_NAME_PT: Record<Letter, string> = {
  C: 'Dó',
  D: 'Ré',
  E: 'Mi',
  F: 'Fá',
  G: 'Sol',
  A: 'Lá',
  B: 'Si',
};

export interface Note {
  readonly letter: Letter;
  /** Semitons em relação à letra natural: -2 (bb) … +2 (##). */
  readonly accidental: number;
}

export interface Interval {
  /** Distância em graus (0 = uníssono, 2 = terça, 6 = sétima, 8 = nona…). */
  readonly steps: number;
  /** Distância em semitons. */
  readonly semitones: number;
}

export const mod = (n: number, m: number): number => ((n % m) + m) % m;

export function pitchClass(note: Note): number {
  return mod(LETTER_PC[note.letter] + note.accidental, 12);
}

export function noteName(note: Note): string {
  const acc =
    note.accidental > 0 ? '#'.repeat(note.accidental) : 'b'.repeat(-note.accidental);
  return note.letter + acc;
}

/** Nome por extenso em português — ex.: "Fá sustenido". */
export function noteNamePt(note: Note): string {
  const base = LETTER_NAME_PT[note.letter];
  switch (note.accidental) {
    case 0:
      return base;
    case 1:
      return `${base} sustenido`;
    case -1:
      return `${base} bemol`;
    case 2:
      return `${base} dobrado sustenido`;
    case -2:
      return `${base} dobrado bemol`;
    default:
      return base;
  }
}

const NOTE_RE = /^([A-Ga-g])(##|#|bb|b|♯|♭)?$/;

export function parseNote(input: string): Note | null {
  const match = NOTE_RE.exec(input.trim());
  if (!match) return null;
  const letter = match[1].toUpperCase() as Letter;
  const acc = match[2] ?? '';
  const accidental =
    acc === '#' || acc === '♯' ? 1 : acc === '##' ? 2 : acc === 'b' || acc === '♭' ? -1 : acc === 'bb' ? -2 : 0;
  return { letter, accidental };
}

/** Transpõe respeitando a grafia: a letra anda `steps`, o acidente se ajusta. */
export function transpose(note: Note, interval: Interval): Note {
  const letterIndex = LETTERS.indexOf(note.letter);
  const letter = LETTERS[mod(letterIndex + interval.steps, 7)];
  const targetPc = mod(pitchClass(note) + interval.semitones, 12);
  let accidental = mod(targetPc - LETTER_PC[letter], 12);
  if (accidental > 6) accidental -= 12;
  return { letter, accidental };
}

export function sameNote(a: Note, b: Note): boolean {
  return a.letter === b.letter && a.accidental === b.accidental;
}
