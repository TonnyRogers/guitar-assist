import { buildChord, findQualityBySemitones, type Chord } from './chords';
import { MAJOR_SCALE_SEMITONES } from './intervals';
import { mod, pitchClass, type Note } from './notes';
import { buildScale, type ScaleId } from './scales';

export type FieldMode = 'major' | 'naturalMinor' | 'harmonicMinor' | 'melodicMinor';
export type ChordSize = 'triad' | 'seventh';

/**
 * Função harmônica tonal:
 *  - tonic        → Repouso   (estabilidade)
 *  - subdominant  → Movimento (afastamento, preparação)
 *  - dominant     → Tensão    (pede resolução)
 */
export type HarmonicFunction = 'tonic' | 'subdominant' | 'dominant';

export const FIELD_MODES: readonly FieldMode[] = ['major', 'naturalMinor', 'harmonicMinor', 'melodicMinor'];

const SCALE_OF: Record<FieldMode, ScaleId> = {
  major: 'major',
  naturalMinor: 'naturalMinor',
  harmonicMinor: 'harmonicMinor',
  // Menor melódica "do jazz": 6ª e 7ª elevadas também na descida.
  melodicMinor: 'melodicMinor',
};

const T = 'tonic' as const;
const S = 'subdominant' as const;
const D = 'dominant' as const;

/** Classificação funcional por grau (índice 0 = I). */
const FUNCTIONS: Record<FieldMode, readonly HarmonicFunction[]> = {
  major: [T, S, T, S, D, T, D],
  // No menor natural o V é menor (sem sensível) e o bVII cumpre papel de
  // dominante modal — ambos resolvem de forma mais suave que um V7.
  naturalMinor: [T, S, T, S, D, S, D],
  harmonicMinor: [T, S, T, S, D, S, D],
  // VIm7(b5) tem as mesmas notas de Im6 (ex.: Am7(b5) = C Eb G A = Cm6),
  // por isso é lido como tônica. VIIm7(b5) é um V7(9) sem fundamental.
  melodicMinor: [T, S, T, S, D, T, D],
};

/** Graus com dupla leitura funcional — mostrados como ambíguos na UI. */
const SECONDARY: Record<FieldMode, Partial<Record<number, HarmonicFunction>>> = {
  major: { 2: D }, // IIIm: tônica que compartilha notas com o V
  naturalMinor: { 5: T }, // bVI: substitui a tônica na cadência de engano
  harmonicMinor: { 5: T },
  melodicMinor: {},
};

const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

export interface RomanNumeral {
  /** "b", "#" ou "" — relativo à escala maior da mesma tônica. */
  readonly accidental: string;
  readonly numeral: string;
  /** Sufixo de cifra (padrão brasileiro: IIm7, V7, I7M, VIIm7(b5)). */
  readonly suffix: string;
  readonly text: string;
}

export interface FieldDegree {
  readonly index: number;
  readonly chord: Chord;
  readonly roman: RomanNumeral;
  readonly func: HarmonicFunction;
  readonly secondaryFunc?: HarmonicFunction;
  readonly mode: FieldMode;
}

function romanFor(index: number, tonic: Note, root: Note, suffix: string): RomanNumeral {
  let diff = mod(pitchClass(root) - pitchClass(tonic), 12) - MAJOR_SCALE_SEMITONES[index];
  if (diff > 6) diff -= 12;
  if (diff < -6) diff += 12;
  const accidental = diff < 0 ? 'b'.repeat(-diff) : '#'.repeat(diff);
  const numeral = NUMERALS[index];
  return { accidental, numeral, suffix, text: accidental + numeral + suffix };
}

const fieldCache = new Map<string, FieldDegree[]>();

export function buildHarmonicField(tonic: Note, mode: FieldMode, size: ChordSize): FieldDegree[] {
  const cacheKey = `${tonic.letter}${tonic.accidental}|${mode}|${size}`;
  const cached = fieldCache.get(cacheKey);
  if (cached) return cached;

  const scale = buildScale(tonic, SCALE_OF[mode]);
  const stack = size === 'triad' ? [0, 2, 4] : [0, 2, 4, 6];
  const families = size === 'triad' ? (['triad'] as const) : (['seventh'] as const);

  const field = scale.map((root, index): FieldDegree => {
    const rootPc = pitchClass(root);
    const semitones = stack.map((k) => pitchClass(scale[(index + k) % 7]) - rootPc);
    const quality = findQualityBySemitones(semitones, families);
    if (!quality) throw new Error(`Acorde não reconhecido no grau ${index + 1}`);
    const chord = buildChord(root, quality.id);
    return {
      index,
      chord,
      roman: romanFor(index, tonic, root, quality.suffix),
      func: FUNCTIONS[mode][index],
      secondaryFunc: SECONDARY[mode][index],
      mode,
    };
  });

  fieldCache.set(cacheKey, field);
  return field;
}
