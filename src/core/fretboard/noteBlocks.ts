import { mod } from '../theory/notes';
import { STANDARD_TUNING, type Tuning } from './tuning';

/**
 * Mapa de uma nota no braço em 5 blocos (sistema CAGED).
 *
 * Na afinação padrão, as posições de uma mesma nota se agrupam sempre na
 * mesma sequência de 5 blocos, que lembram os acordes abertos de C, A, G, E
 * e D. Blocos vizinhos compartilham uma das posições. O ciclo se repete a
 * cada 12 casas e vale para qualquer nota: só muda o ponto de partida.
 *
 * Os moldes abaixo valem apenas para a afinação padrão.
 */

export type BlockShape = 'C' | 'A' | 'G' | 'E' | 'D';

/** Ordem em que os blocos aparecem subindo o braço (C → A → G → E → D → C…). */
export const BLOCK_CYCLE: readonly BlockShape[] = ['C', 'A', 'G', 'E', 'D'];

/**
 * [corda, casa] relativos à posição da nota na 6ª corda (0 = 6ª corda Mi).
 * Ex.: na forma de E a nota está na 6ª e na 1ª corda (mesma casa) e na 4ª, duas casas à frente.
 */
const TEMPLATES: Record<BlockShape, readonly (readonly [number, number])[]> = {
  E: [
    [0, 0],
    [2, 2],
    [5, 0],
  ],
  D: [
    [2, 2],
    [4, 5],
  ],
  C: [
    [1, 7],
    [4, 5],
  ],
  A: [
    [1, 7],
    [3, 9],
  ],
  G: [
    [0, 12],
    [3, 9],
    [5, 12],
  ],
};

export interface BlockNote {
  readonly string: number;
  readonly fret: number;
  readonly midi: number;
}

export interface NoteBlock {
  readonly shape: BlockShape;
  /** Notas do bloco, da mais grave para a mais aguda. */
  readonly notes: readonly BlockNote[];
  readonly minFret: number;
  readonly maxFret: number;
}

function buildBlock(shape: BlockShape, base: number, tuning: Tuning): NoteBlock {
  const notes = TEMPLATES[shape]
    .map(([string, offset]) => ({ string, fret: base + offset, midi: tuning.strings[string] + base + offset }))
    .sort((a, b) => a.midi - b.midi);
  const frets = notes.map((n) => n.fret);
  return { shape, notes, minFret: Math.min(...frets), maxFret: Math.max(...frets) };
}

/**
 * Os 5 blocos da nota (classe de altura 0–11), a partir do primeiro que
 * começa na casa 0 ou depois, em ordem de casa.
 */
export function noteBlocks(pc: number, tuning: Tuning = STANDARD_TUNING): NoteBlock[] {
  const lowE = mod(pc - tuning.strings[0], 12);
  const all: NoteBlock[] = [];
  for (const k of [-12, 0, 12]) {
    for (const shape of BLOCK_CYCLE) all.push(buildBlock(shape, lowE + k, tuning));
  }
  return all
    .filter((b) => b.minFret >= 0)
    .sort((a, b) => a.minFret - b.minFret)
    .slice(0, BLOCK_CYCLE.length);
}

/** Todas as ocorrências de um bloco da nota entre a casa 0 e `maxFret`, da mais grave para a mais aguda. */
export function shapeBlocks(pc: number, shape: BlockShape, maxFret: number, tuning: Tuning = STANDARD_TUNING): NoteBlock[] {
  const lowE = mod(pc - tuning.strings[0], 12);
  return [-12, 0, 12, 24]
    .map((k) => buildBlock(shape, lowE + k, tuning))
    .filter((b) => b.minFret >= 0 && b.maxFret <= maxFret);
}

/** Todas as posições da nota no braço, de `0` até `maxFret`. */
export function notePositions(pc: number, maxFret: number, tuning: Tuning = STANDARD_TUNING): BlockNote[] {
  const out: BlockNote[] = [];
  tuning.strings.forEach((open, string) => {
    for (let fret = mod(pc - open, 12); fret <= maxFret; fret += 12) out.push({ string, fret, midi: open + fret });
  });
  return out;
}
