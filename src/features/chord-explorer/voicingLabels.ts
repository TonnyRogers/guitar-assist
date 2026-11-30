import type { Voicing, VoicingTag } from '@/core/fretboard';
import { noteName, type Chord } from '@/core/theory';
import { formatChord, formatNote } from '@/lib/format';

export const TAG_LABEL: Record<VoicingTag, string> = {
  open: 'Cordas soltas',
  barre: 'Pestana',
  rootBass: 'Fundamental no baixo',
  inversion: 'Inversão',
  full: 'Acorde cheio',
  top: 'Cordas agudas',
  compact: 'Compacto (móvel)',
  shell: 'Shell (1-3-7)',
};

export function positionLabel(v: Voicing): string {
  if (v.minFret === 0 || (v.tags.includes('open') && v.minFret <= 3)) return 'Posição aberta';
  return `${v.minFret}ª casa`;
}

/** Cifra com baixo invertido no padrão brasileiro: "C/E". */
export function slashSymbol(chord: Chord, v: Voicing): string {
  const base = formatChord(chord);
  return v.bass.label === '1' ? base : `${base}/${formatNote(noteName(v.bass.note))}`;
}

const INVERSION: Record<string, string> = {
  '3': '1ª inversão: 3ª no baixo',
  b3: '1ª inversão: 3ª no baixo',
  '5': '2ª inversão: 5ª no baixo',
  b5: '2ª inversão: 5ª no baixo',
  '#5': '2ª inversão: 5ª no baixo',
  '7': '3ª inversão: 7ª no baixo',
  b7: '3ª inversão: 7ª no baixo',
  bb7: '3ª inversão: 7ª no baixo',
};

export function bassDescription(v: Voicing): string {
  if (v.bass.label === '1') return 'Fundamental no baixo';
  return INVERSION[v.bass.label] ?? `Baixo na ${v.bass.label}`;
}
