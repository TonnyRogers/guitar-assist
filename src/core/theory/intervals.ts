import type { Interval } from './notes';

/** Semitons dos graus da escala maior — referência para nomear intervalos. */
const MAJOR_REF = [0, 2, 4, 5, 7, 9, 11];

const NUMBER_NAMES_PT: Record<number, string> = {
  1: 'Fundamental',
  2: 'Segunda',
  3: 'Terça',
  4: 'Quarta',
  5: 'Quinta',
  6: 'Sexta',
  7: 'Sétima',
  8: 'Oitava',
  9: 'Nona',
  11: 'Décima primeira',
  13: 'Décima terceira',
};

function referenceSemitones(steps: number): number {
  return MAJOR_REF[steps % 7] + 12 * Math.floor(steps / 7);
}

function isPerfectClass(steps: number): boolean {
  const s = steps % 7;
  return s === 0 || s === 3 || s === 4;
}

const LABEL_RE = /^(bb|b|##|#)?(\d{1,2})$/;

/** Converte rótulos como "b3", "#5", "bb7", "9" em intervalos. */
export function parseInterval(label: string): Interval {
  const match = LABEL_RE.exec(label);
  if (!match) throw new Error(`Intervalo inválido: ${label}`);
  const num = Number(match[2]);
  const acc = match[1] ?? '';
  const shift = acc === 'b' ? -1 : acc === 'bb' ? -2 : acc === '#' ? 1 : acc === '##' ? 2 : 0;
  const steps = num - 1;
  return { steps, semitones: referenceSemitones(steps) + shift };
}

/** Rótulo curto usado nos diagramas: "1", "b3", "5", "b7"… */
export function intervalLabel(iv: Interval): string {
  const diff = iv.semitones - referenceSemitones(iv.steps);
  const prefix = diff > 0 ? '#'.repeat(diff) : 'b'.repeat(-diff);
  return prefix + String(iv.steps + 1);
}

/** Nome por extenso — ex.: "Terça menor", "Quinta justa". */
export function intervalNamePt(iv: Interval): string {
  const num = iv.steps + 1;
  if (num === 1) return NUMBER_NAMES_PT[1];
  const base = NUMBER_NAMES_PT[num] ?? `${num}ª`;
  const diff = iv.semitones - referenceSemitones(iv.steps);
  let quality: string;
  if (isPerfectClass(iv.steps)) {
    quality = diff === 0 ? 'justa' : diff < 0 ? 'diminuta' : 'aumentada';
  } else {
    quality =
      diff === 0 ? 'maior' : diff === -1 ? 'menor' : diff < -1 ? 'diminuta' : 'aumentada';
  }
  return `${base} ${quality}`;
}

/** Semitons expressos em tons: 3 → "1 tom e meio", 7 → "3 tons e meio". */
export function semitonesToTonesPt(semitones: number): string {
  const whole = Math.floor(semitones / 2);
  const half = semitones % 2 === 1;
  if (whole === 0) return half ? 'meio tom' : 'uníssono';
  const tones = whole === 1 ? '1 tom' : `${whole} tons`;
  return half ? `${tones} e meio` : tones;
}

export const MAJOR_SCALE_SEMITONES = MAJOR_REF;
