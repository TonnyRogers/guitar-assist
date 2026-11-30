import { intervalLabel, parseInterval } from './intervals';
import { mod, noteName, noteNamePt, parseNote, pitchClass, transpose, type Interval, type Note } from './notes';

export type ChordFamily = 'triad' | 'seventh' | 'extended' | 'other';

export type ChordQualityId =
  | 'maj'
  | 'min'
  | 'dim'
  | 'aug'
  | 'sus2'
  | 'sus4'
  | '5'
  | '6'
  | 'm6'
  | 'maj7'
  | '7'
  | 'm7'
  | 'm7b5'
  | 'dim7'
  | 'mMaj7'
  | 'maj7#5'
  | '7sus4'
  | 'add9'
  | '9'
  | 'maj9'
  | 'm9';

export interface ChordQuality {
  readonly id: ChordQualityId;
  /** Sufixo da cifra no padrão brasileiro (ex.: "7M", "m7(b5)"). */
  readonly suffix: string;
  /** Nome em português, usado após o nome da fundamental. */
  readonly name: string;
  readonly family: ChordFamily;
  /** Fórmula em rótulos de intervalo. */
  readonly formula: readonly string[];
  /** Rótulos que podem ser omitidos numa digitação (normalmente a 5ª justa). */
  readonly optional?: readonly string[];
  /** Grafias alternativas aceitas ao interpretar uma cifra. */
  readonly aliases?: readonly string[];
}

export const CHORD_QUALITIES: readonly ChordQuality[] = [
  { id: 'maj', suffix: '', name: 'maior', family: 'triad', formula: ['1', '3', '5'], aliases: ['M', 'maj'] },
  { id: 'min', suffix: 'm', name: 'menor', family: 'triad', formula: ['1', 'b3', '5'], aliases: ['min', '-'] },
  { id: 'dim', suffix: '°', name: 'diminuto', family: 'triad', formula: ['1', 'b3', 'b5'], aliases: ['dim', 'o'] },
  { id: 'aug', suffix: '+', name: 'aumentado', family: 'triad', formula: ['1', '3', '#5'], aliases: ['aug', '(#5)'] },
  { id: 'sus2', suffix: 'sus2', name: 'com segunda suspensa', family: 'triad', formula: ['1', '2', '5'] },
  { id: 'sus4', suffix: 'sus4', name: 'com quarta suspensa', family: 'triad', formula: ['1', '4', '5'], aliases: ['sus'] },
  { id: '5', suffix: '5', name: 'power chord', family: 'other', formula: ['1', '5'] },
  { id: '6', suffix: '6', name: 'com sexta', family: 'seventh', formula: ['1', '3', '5', '6'], optional: ['5'] },
  { id: 'm6', suffix: 'm6', name: 'menor com sexta', family: 'seventh', formula: ['1', 'b3', '5', '6'], optional: ['5'] },
  { id: 'maj7', suffix: '7M', name: 'com sétima maior', family: 'seventh', formula: ['1', '3', '5', '7'], optional: ['5'], aliases: ['maj7', 'M7', '7+', 'Δ'] },
  { id: '7', suffix: '7', name: 'com sétima', family: 'seventh', formula: ['1', '3', '5', 'b7'], optional: ['5'] },
  { id: 'm7', suffix: 'm7', name: 'menor com sétima', family: 'seventh', formula: ['1', 'b3', '5', 'b7'], optional: ['5'], aliases: ['min7', '-7'] },
  { id: 'm7b5', suffix: 'm7(b5)', name: 'meio-diminuto', family: 'seventh', formula: ['1', 'b3', 'b5', 'b7'], aliases: ['m7b5', 'ø', 'ø7'] },
  { id: 'dim7', suffix: '°7', name: 'diminuto com sétima', family: 'seventh', formula: ['1', 'b3', 'b5', 'bb7'], aliases: ['dim7', 'o7'] },
  { id: 'mMaj7', suffix: 'm(7M)', name: 'menor com sétima maior', family: 'seventh', formula: ['1', 'b3', '5', '7'], optional: ['5'], aliases: ['m7M', 'mMaj7', 'm(maj7)'] },
  { id: 'maj7#5', suffix: '7M(#5)', name: 'com sétima maior e quinta aumentada', family: 'seventh', formula: ['1', '3', '#5', '7'], aliases: ['maj7#5', '7M#5'] },
  { id: '7sus4', suffix: '7sus4', name: 'com sétima e quarta suspensa', family: 'seventh', formula: ['1', '4', '5', 'b7'], optional: ['5'] },
  { id: 'add9', suffix: 'add9', name: 'com nona adicionada', family: 'extended', formula: ['1', '3', '5', '9'], aliases: ['(9)'] },
  { id: '9', suffix: '7(9)', name: 'com sétima e nona', family: 'extended', formula: ['1', '3', '5', 'b7', '9'], optional: ['5'], aliases: ['9'] },
  { id: 'maj9', suffix: '7M(9)', name: 'com sétima maior e nona', family: 'extended', formula: ['1', '3', '5', '7', '9'], optional: ['5'], aliases: ['maj9'] },
  { id: 'm9', suffix: 'm7(9)', name: 'menor com sétima e nona', family: 'extended', formula: ['1', 'b3', '5', 'b7', '9'], optional: ['5'], aliases: ['m9'] },
];

const QUALITY_BY_ID = new Map(CHORD_QUALITIES.map((q) => [q.id, q]));

const QUALITY_BY_SUFFIX = new Map<string, ChordQuality>();
for (const q of CHORD_QUALITIES) {
  QUALITY_BY_SUFFIX.set(q.suffix, q);
  for (const alias of q.aliases ?? []) QUALITY_BY_SUFFIX.set(alias, q);
}

export function getQuality(id: ChordQualityId): ChordQuality {
  const q = QUALITY_BY_ID.get(id);
  if (!q) throw new Error(`Qualidade desconhecida: ${id}`);
  return q;
}

export interface ChordTone {
  readonly note: Note;
  readonly interval: Interval;
  /** Rótulo do intervalo ("1", "b3"…). */
  readonly label: string;
  readonly pc: number;
  readonly optional: boolean;
}

export interface Chord {
  readonly root: Note;
  readonly quality: ChordQuality;
  readonly tones: readonly ChordTone[];
  /** Cifra em ASCII, ex.: "Bbm7(b5)". */
  readonly symbol: string;
  readonly rootName: string;
}

export function buildChord(root: Note, qualityId: ChordQualityId): Chord {
  const quality = getQuality(qualityId);
  const tones = quality.formula.map((label): ChordTone => {
    const interval = parseInterval(label);
    const note = transpose(root, interval);
    return {
      note,
      interval,
      label: intervalLabel(interval),
      pc: pitchClass(note),
      optional: quality.optional?.includes(label) ?? false,
    };
  });
  const rootName = noteName(root);
  return { root, quality, tones, symbol: rootName + quality.suffix, rootName };
}

/** Nome por extenso: "Lá menor com sétima". */
export function chordNamePt(chord: Chord): string {
  return `${noteNamePt(chord.root)} ${chord.quality.name}`;
}

const SYMBOL_RE = /^([A-Ga-g](?:##|#|bb|b|♯|♭)?)(.*)$/;

export function parseChordSymbol(input: string): Chord | null {
  const match = SYMBOL_RE.exec(input.trim());
  if (!match) return null;
  const root = parseNote(match[1]);
  if (!root) return null;
  const suffix = match[2].replace(/♯/g, '#').replace(/♭/g, 'b').trim();
  const quality = QUALITY_BY_SUFFIX.get(suffix);
  if (!quality) return null;
  return buildChord(root, quality.id);
}

/**
 * Identifica a qualidade a partir do conjunto de semitons em relação à
 * fundamental — usado para nomear os acordes empilhados em terças.
 */
export function findQualityBySemitones(
  semitones: readonly number[],
  families: readonly ChordFamily[],
): ChordQuality | null {
  const key = [...new Set(semitones.map((s) => mod(s, 12)))].sort((a, b) => a - b).join(',');
  for (const q of CHORD_QUALITIES) {
    if (!families.includes(q.family)) continue;
    const qKey = q.formula
      .map((l) => mod(parseInterval(l).semitones, 12))
      .sort((a, b) => a - b)
      .join(',');
    if (qKey === key) return q;
  }
  return null;
}
