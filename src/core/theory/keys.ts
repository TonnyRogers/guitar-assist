import type { FieldMode } from './harmonicField';
import { noteName, parseNote, pitchClass, transpose, type Note } from './notes';
import { buildScale } from './scales';

/** Círculo das quintas, sentido horário a partir do topo. */
export const MAJOR_CIRCLE = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'] as const;
export const MINOR_CIRCLE = ['A', 'E', 'B', 'F#', 'C#', 'G#', 'D#', 'Bb', 'F', 'C', 'G', 'D'] as const;

/** Grafias enarmônicas alternativas de cada tom (mesmo som, outra armadura). */
const MAJOR_ALTS: Record<string, string> = { B: 'Cb', Cb: 'B', 'F#': 'Gb', Gb: 'F#', Db: 'C#', 'C#': 'Db' };
const MINOR_ALTS: Record<string, string> = { 'G#': 'Ab', Ab: 'G#', 'D#': 'Eb', Eb: 'D#', Bb: 'A#', 'A#': 'Bb' };

export const isMinorMode = (mode: FieldMode): boolean => mode !== 'major';

export function enharmonicAlternative(tonic: string, mode: FieldMode): string | null {
  return (isMinorMode(mode) ? MINOR_ALTS : MAJOR_ALTS)[tonic] ?? null;
}

/** Posição (0–11) do tom no círculo, aceitando grafias alternativas. */
export function circleIndex(tonic: string, mode: FieldMode): number {
  const circle: readonly string[] = isMinorMode(mode) ? MINOR_CIRCLE : MAJOR_CIRCLE;
  const direct = circle.indexOf(tonic);
  if (direct >= 0) return direct;
  const alt = enharmonicAlternative(tonic, mode);
  return alt ? circle.indexOf(alt) : -1;
}

export interface KeySignature {
  readonly type: 'sharps' | 'flats' | 'none';
  readonly count: number;
  readonly notes: readonly string[];
}

const SHARP_ORDER = ['F', 'C', 'G', 'D', 'A', 'E', 'B'];
const FLAT_ORDER = ['B', 'E', 'A', 'D', 'G', 'C', 'F'];

/** Armadura de clave — no menor harmônico vale a do menor natural. */
export function keySignature(tonic: Note, mode: FieldMode): KeySignature {
  const scale = buildScale(tonic, isMinorMode(mode) ? 'naturalMinor' : 'major');
  const altered = scale.filter((n) => n.accidental !== 0);
  if (altered.length === 0) return { type: 'none', count: 0, notes: [] };
  const sharps = altered[0].accidental > 0;
  const order = sharps ? SHARP_ORDER : FLAT_ORDER;
  const sorted = [...altered].sort((a, b) => order.indexOf(a.letter) - order.indexOf(b.letter));
  return { type: sharps ? 'sharps' : 'flats', count: sorted.length, notes: sorted.map(noteName) };
}

/** Tom relativo: maior ↔ menor com a mesma armadura. */
export function relativeKey(tonic: Note, mode: FieldMode): { tonic: Note; mode: FieldMode } {
  return isMinorMode(mode)
    ? { tonic: transpose(tonic, { steps: 2, semitones: 3 }), mode: 'major' }
    : { tonic: transpose(tonic, { steps: 5, semitones: 9 }), mode: 'naturalMinor' };
}

/**
 * As 12 tônicas em ordem cromática a partir de C, com a grafia usual de
 * cada modo (ex.: Db maior, mas C# menor).
 */
export function chromaticTonics(mode: FieldMode): string[] {
  const circle: readonly string[] = isMinorMode(mode) ? MINOR_CIRCLE : MAJOR_CIRCLE;
  return [...circle].sort((a, b) => pitchClass(parseTonicOrDefault(a)) - pitchClass(parseTonicOrDefault(b)));
}

/**
 * Garante uma grafia de tônica usual para o modo: se o tom não existe no
 * círculo daquele modo (ex.: Db menor), troca pelo enarmônico (C# menor).
 */
export function normalizeTonic(tonic: string, mode: FieldMode): string {
  if (circleIndex(tonic, mode) >= 0) return tonic;
  const pc = pitchClass(parseTonicOrDefault(tonic));
  return chromaticTonics(mode).find((t) => pitchClass(parseTonicOrDefault(t)) === pc) ?? tonic;
}

export function keyLabel(tonic: string, mode: FieldMode): string {
  return isMinorMode(mode) ? `${tonic}m` : tonic;
}

export function parseTonicOrDefault(input: string): Note {
  return parseNote(input) ?? { letter: 'C', accidental: 0 };
}
