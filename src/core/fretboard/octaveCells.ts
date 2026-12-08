import { mod } from '../theory/notes';
import { STANDARD_TUNING, type Tuning } from './tuning';

/**
 * Células de uma oitava: o mesmo desenho de escala, da tônica até a tônica
 * seguinte, repetido a partir de cada corda onde a tônica aparece.
 *
 * O desenho é calculado numa afinação "ideal", só de quartas justas (5 casas
 * entre cordas vizinhas) a partir da corda da tônica. Na afinação padrão, a
 * distância entre Sol e Si é de 4 casas: toda nota que cai na corda Si ou
 * acima dela anda uma casa para frente (`shift`). Os dedos continuam os mesmos.
 */

export interface CellShape {
  /** Semitons de cada grau a partir da tônica, sem a oitava (ex.: [0, 3, 5, 7, 10]). */
  readonly semitones: readonly number[];
  /** Dedo que toca a tônica (1 = indicador). Define a janela de 4 casas. */
  readonly rootFinger: 1 | 2 | 3 | 4;
}

export interface CellNote {
  readonly string: number;
  readonly fret: number;
  /** Dedo da mão que pressiona (1–4), um dedo por casa. */
  readonly finger: 1 | 2 | 3 | 4;
  readonly midi: number;
  /** Índice do grau na escala (0 = tônica); a oitava final volta a 0. */
  readonly degree: number;
  /** A nota caiu depois da passagem Sol→Si e andou uma casa a mais. */
  readonly shifted: boolean;
}

export interface OctaveCell {
  /** `${rootString}-${rootFret}` */
  readonly id: string;
  readonly rootString: number;
  readonly rootFret: number;
  readonly notes: readonly CellNote[];
  readonly minFret: number;
  readonly maxFret: number;
  /** Quantas casas a mão desloca no meio da célula (0 se não cruza Sol→Si). */
  readonly shift: number;
}

const FOURTH = 5;

/**
 * Monta a célula com a tônica em `rootString`/`rootFret`. Devolve `null` se
 * o desenho não couber nas cordas disponíveis, usar corda solta ou passar de
 * `maxFret`.
 */
export function octaveCell(
  shape: CellShape,
  rootString: number,
  rootFret: number,
  tuning: Tuning = STANDARD_TUNING,
  maxFret = 15,
): OctaveCell | null {
  const open = tuning.strings;
  const rootMidi = open[rootString] + rootFret;
  const low = rootFret - (shape.rootFinger - 1);
  const high = low + 3;
  if (low < 1) return null;

  // Desvio de cada corda em relação à afinação ideal em quartas.
  const shiftOf = (string: number) => open[rootString] + FOURTH * (string - rootString) - open[string];

  const offsets = [...shape.semitones, 12];
  const notes: CellNote[] = [];
  let string = rootString;
  for (let i = 0; i < offsets.length; i++) {
    const midi = rootMidi + offsets[i];
    let virtual = midi - (open[rootString] + FOURTH * (string - rootString));
    while (virtual > high) {
      string++;
      if (string >= open.length) return null;
      virtual -= FOURTH;
    }
    if (virtual < low) return null;
    // Ex.: corda Si ideal = 60 (Sol + 5), real = 59 → a nota fica 1 casa adiante.
    const shift = shiftOf(string);
    const fret = virtual + shift;
    if (fret > maxFret) return null;
    notes.push({
      string,
      fret,
      finger: (virtual - low + 1) as CellNote['finger'],
      midi,
      degree: i % shape.semitones.length,
      shifted: shift !== 0,
    });
  }

  const frets = notes.map((n) => n.fret);
  return {
    id: `${rootString}-${rootFret}`,
    rootString,
    rootFret,
    notes,
    minFret: Math.min(...frets),
    maxFret: Math.max(...frets),
    shift: Math.max(0, ...notes.map((n) => shiftOf(n.string))),
  };
}

/** Todas as células da tônica (classe de altura 0–11) no braço, da corda mais grave para a mais aguda. */
export function octaveCells(shape: CellShape, tonicPc: number, tuning: Tuning = STANDARD_TUNING, maxFret = 15): OctaveCell[] {
  const cells: OctaveCell[] = [];
  tuning.strings.forEach((open, string) => {
    for (let fret = mod(tonicPc - open, 12); fret <= maxFret; fret += 12) {
      const cell = octaveCell(shape, string, fret, tuning, maxFret);
      if (cell) cells.push(cell);
    }
  });
  return cells;
}

/**
 * Duas (ou mais) células encadeadas: a última nota de uma é a tônica da
 * próxima. Começa pela célula mais grave que permitir o encadeamento.
 */
export function chainCells(
  shape: CellShape,
  tonicPc: number,
  length = 2,
  tuning: Tuning = STANDARD_TUNING,
  maxFret = 15,
): OctaveCell[] | null {
  for (const first of octaveCells(shape, tonicPc, tuning, maxFret)) {
    const chain = [first];
    while (chain.length < length) {
      const top = chain[chain.length - 1].notes.at(-1)!;
      const next = octaveCell(shape, top.string, top.fret, tuning, maxFret);
      if (!next) break;
      chain.push(next);
    }
    if (chain.length === length) return chain;
  }
  return null;
}
