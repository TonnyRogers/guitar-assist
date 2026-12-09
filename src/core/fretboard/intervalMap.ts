import { mod } from '../theory/notes';
import { STANDARD_TUNING, type Tuning } from './tuning';

/**
 * Mapa de intervalos em relação a uma tônica fixa no braço.
 *
 * Ir para a corda vizinha mais aguda ("embaixo", olhando o braço enquanto
 * toca) na mesma casa soma sempre o intervalo entre as cordas soltas: uma 4ª
 * justa (5 semitons), exceto da corda Sol para a Si, que soma uma 3ª maior
 * (4 semitons). Por isso cada casa tem uma sequência fixa de intervalos, que
 * vale para qualquer tônica.
 */

/** Rótulo simples de cada classe de intervalo (0–11 semitons). */
export const SEMITONE_LABELS: readonly string[] = ['1', 'b2', '2', 'b3', '3', '4', '#4', '5', 'b6', '6', 'b7', '7'];

/** Tensões: com mais de uma oitava de distância, 2ª, 4ª e 6ª viram 9ª, 11ª e 13ª. */
const TENSIONS: Readonly<Record<number, string>> = { 1: 'b9', 2: '9', 5: '11', 6: '#11', 8: 'b13', 9: '13' };

/**
 * Rótulo pela distância real em semitons até a tônica (pode ser negativa).
 * Notas do acorde (1, 3, 5, 7) mantêm o nome simples em qualquer oitava; as
 * tensões ganham o nome composto a partir de uma oitava acima (14 → 9,
 * 18 → #11). Uma ou mais oitavas exatas acima da tônica → '8'.
 */
export function intervalLabelFor(distance: number): string {
  const cls = mod(distance, 12);
  if (distance >= 12 && cls === 0) return '8';
  if (distance >= 12 && TENSIONS[cls]) return TENSIONS[cls];
  return SEMITONE_LABELS[cls];
}

export interface IntervalPosition {
  readonly string: number;
  readonly fret: number;
  readonly midi: number;
  /** Classe do intervalo: semitons acima da tônica, reduzidos à oitava (0–11). */
  readonly semitones: number;
  readonly label: string;
}

function position(string: number, fret: number, rootMidi: number, tuning: Tuning): IntervalPosition {
  const midi = tuning.strings[string] + fret;
  return { string, fret, midi, semitones: mod(midi - rootMidi, 12), label: intervalLabelFor(midi - rootMidi) };
}

/**
 * Uma casa inteira (todas as cordas) lida a partir da tônica em
 * `rootString`/`rootFret`. `offset` = casas em relação à tônica (-1 = meio tom antes).
 * Ordem: da corda mais grave para a mais aguda.
 */
export function intervalColumn(
  rootString: number,
  rootFret: number,
  offset = 0,
  tuning: Tuning = STANDARD_TUNING,
): IntervalPosition[] {
  const rootMidi = tuning.strings[rootString] + rootFret;
  return tuning.strings.map((_, string) => position(string, rootFret + offset, rootMidi, tuning));
}

/** Todas as posições entre as casas `from` e `to` (inclusive), com o intervalo de cada uma. */
export function intervalMap(
  rootString: number,
  rootFret: number,
  from: number,
  to: number,
  tuning: Tuning = STANDARD_TUNING,
): IntervalPosition[] {
  const rootMidi = tuning.strings[rootString] + rootFret;
  const out: IntervalPosition[] = [];
  for (let fret = Math.max(0, from); fret <= to; fret++) {
    tuning.strings.forEach((_, string) => out.push(position(string, fret, rootMidi, tuning)));
  }
  return out;
}

/** Semitons entre cada corda e a seguinte mais aguda (padrão: 5 5 5 4 5). */
export function stringGaps(tuning: Tuning = STANDARD_TUNING): number[] {
  return tuning.strings.slice(1).map((m, i) => m - tuning.strings[i]);
}
