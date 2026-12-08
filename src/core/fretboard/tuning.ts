export interface Tuning {
  readonly id: string;
  readonly name: string;
  /** Notas MIDI das cordas soltas, da mais grave (6ª) para a mais aguda (1ª). */
  readonly strings: readonly number[];
  /** Nome da nota de cada corda solta, na mesma ordem de `strings` (ASCII). */
  readonly labels: readonly string[];
}

export const STANDARD_TUNING: Tuning = {
  id: 'standard',
  name: 'Padrão (E A D G B E)',
  strings: [40, 45, 50, 55, 59, 64],
  labels: ['E', 'A', 'D', 'G', 'B', 'E'],
};

/** Número da corda na convenção do violonista (6 = Mi grave). */
export function stringNumber(index: number, tuning: Tuning = STANDARD_TUNING): number {
  return tuning.strings.length - index;
}
