import type { Chord } from './chords';
import { chromaticTonics, parseTonicOrDefault } from './keys';
import { mod, pitchClass } from './notes';

/**
 * Capotraste: com o capo na casa N, cada forma soa N semitons acima. Para
 * tocar um acorde X, use a forma que está N semitons abaixo de X.
 */

export interface CapoOption {
  readonly capo: number;
  /** Forma a tocar para cada acorde (cifra ASCII), na mesma ordem. */
  readonly shapes: readonly string[];
  /** Quantas dessas formas estão na lista de formas fáceis. */
  readonly easy: number;
}

/** Nome de forma para uma classe de altura: grafia usual das tônicas maiores (C, Db, D, Eb…). */
function shapeName(pc: number, suffix: string): string {
  const root = chromaticTonics('major').find((t) => pitchClass(parseTonicOrDefault(t)) === pc) ?? 'C';
  return root + suffix;
}

/**
 * Todas as casas de 0 a `maxCapo`, da melhor para a pior: mais formas fáceis
 * primeiro e, no empate, o capo mais baixo (soa mais encorpado).
 * `easyShapes` são cifras ASCII de formas abertas confortáveis (ex.: 'C', 'Am').
 */
export function capoOptions(chords: readonly Chord[], easyShapes: readonly string[], maxCapo = 7): CapoOption[] {
  const easy = new Set(easyShapes);
  const options: CapoOption[] = [];
  for (let capo = 0; capo <= maxCapo; capo++) {
    const shapes = chords.map((c) => shapeName(mod(pitchClass(c.root) - capo, 12), c.quality.suffix));
    options.push({ capo, shapes, easy: shapes.filter((s) => easy.has(s)).length });
  }
  return options.sort((a, b) => b.easy - a.easy || a.capo - b.capo);
}

/** Acorde que soa quando você toca a forma `shapePc` com o capo na casa `capo` (classe de altura). */
export const soundingPc = (shapePc: number, capo: number): number => mod(shapePc + capo, 12);
