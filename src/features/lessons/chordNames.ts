import { chromaticTonics, parseChordSymbol, parseTonicOrDefault, pitchClass, type Chord } from '@/core/theory';

/**
 * Cifra usual (ASCII) de um acorde maior ou menor a partir da classe de altura
 * da fundamental: a grafia segue as tônicas usuais de cada modo (Db maior,
 * C# menor), como no resto do app.
 */
export function chordNameFor(pc: number, suffix: '' | 'm'): string {
  const names = chromaticTonics(suffix === 'm' ? 'naturalMinor' : 'major');
  return (names.find((t) => pitchClass(parseTonicOrDefault(t)) === pc) ?? 'C') + suffix;
}

/** `parseChordSymbol` para cifras que sabemos válidas (geradas pelo próprio app). */
export function chordOf(symbol: string): Chord {
  const chord = parseChordSymbol(symbol);
  if (!chord) throw new Error(`Cifra inválida: ${symbol}`);
  return chord;
}
