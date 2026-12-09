import { describe, expect, it } from 'vitest';
import { findVoicing, STANDARD_TUNING } from '@/core/fretboard';
import { chromaticTonics, mod, parseChordSymbol, parseTonicOrDefault, pitchClass } from '@/core/theory';
import { BARRE_SHAPE_ORDER, BARRE_SHAPES, F_BUILD_UP, shapeFrets } from './barreLesson';
import { HARD_CHORDS } from './hardChordsLesson';

const chord = (s: string) => {
  const c = parseChordSymbol(s);
  if (!c) throw new Error(s);
  return c;
};

describe('aula de pestana: formas móveis', () => {
  for (const id of BARRE_SHAPE_ORDER) {
    it(`${BARRE_SHAPES[id].name}: casas 1 a 12 existem no gerador com pestana`, () => {
      const shape = BARRE_SHAPES[id];
      for (let fret = 1; fret <= 12; fret++) {
        const pc = mod(STANDARD_TUNING.strings[shape.rootString] + fret, 12);
        const root = chromaticTonics('major').find((t) => pitchClass(parseTonicOrDefault(t)) === pc)!;
        const v = findVoicing(chord(root + shape.suffix), shapeFrets(shape, fret));
        expect(v, `${root}${shape.suffix} na casa ${fret}`).not.toBeNull();
        expect(v!.barre?.fret).toBe(fret);
      }
    });
  }

  it('o F em etapas: cada etapa é um F válido; só a última tem pestana de 6 cordas', () => {
    const vs = F_BUILD_UP.map((step) => findVoicing(chord('F'), step.frets));
    expect(vs.every(Boolean)).toBe(true);
    expect(vs[0]!.barre).toBeNull();
    expect(vs[1]!.barre).toMatchObject({ fret: 1, fromString: 4, toString: 5 });
    expect(vs[2]!.barre).toMatchObject({ fret: 1, fromString: 0, toString: 5 });
  });
});

describe('aula de acordes difíceis', () => {
  for (const hc of HARD_CHORDS) {
    it(`${hc.symbol}: forma completa com pestana e alternativas válidas`, () => {
      expect(findVoicing(chord(hc.symbol), hc.full)?.barre).not.toBeNull();
      for (const alt of hc.alternatives) {
        const v = findVoicing(chord(alt.symbol), alt.frets);
        expect(v, `${alt.symbol} ${alt.frets.join('-')}`).not.toBeNull();
        // Alternativa não pode exigir pestana maior que uma mini-pestana (até 3 cordas).
        if (v!.barre) expect(v!.barre.toString - v!.barre.fromString).toBeLessThanOrEqual(2);
        if (alt.kind === 'reduced') expect(alt.symbol).toBe(hc.symbol);
        else expect(chord(alt.symbol).root).toEqual(chord(hc.symbol).root);
      }
    });
  }
});
