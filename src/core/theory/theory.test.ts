import { describe, expect, it } from 'vitest';
import {
  buildChord,
  buildHarmonicField,
  buildScale,
  chromaticTonics,
  keySignature,
  normalizeTonic,
  MAJOR_CIRCLE,
  MINOR_CIRCLE,
  noteName,
  parseChordSymbol,
  parseNote,
  relativeKey,
  resolveProgression,
  scaleSteps,
  semitonesToTonesPt,
  CHORD_QUALITIES,
  capoOptions,
  soundingPc,
} from './index';

const note = (s: string) => {
  const n = parseNote(s);
  if (!n) throw new Error(s);
  return n;
};

const symbols = (tonic: string, mode: Parameters<typeof buildHarmonicField>[1], size: 'triad' | 'seventh') =>
  buildHarmonicField(note(tonic), mode, size).map((d) => d.chord.symbol);

describe('escalas e grafia', () => {
  it('F# maior usa E# (não F)', () => {
    expect(buildScale(note('F#'), 'major').map(noteName)).toEqual(['F#', 'G#', 'A#', 'B', 'C#', 'D#', 'E#']);
  });

  it('Gb maior usa Cb', () => {
    expect(buildScale(note('Gb'), 'major').map(noteName)).toEqual(['Gb', 'Ab', 'Bb', 'Cb', 'Db', 'Eb', 'F']);
  });

  it('todos os tons do círculo têm 7 letras distintas', () => {
    for (const t of MAJOR_CIRCLE) {
      expect(new Set(buildScale(note(t), 'major').map((n) => n.letter)).size).toBe(7);
    }
    for (const t of MINOR_CIRCLE) {
      expect(new Set(buildScale(note(t), 'harmonicMinor').map((n) => n.letter)).size).toBe(7);
    }
  });

  it('armaduras seguem o círculo das quintas', () => {
    expect(keySignature(note('D'), 'major')).toMatchObject({ type: 'sharps', count: 2, notes: ['F#', 'C#'] });
    expect(keySignature(note('Eb'), 'major')).toMatchObject({ type: 'flats', count: 3, notes: ['Bb', 'Eb', 'Ab'] });
    expect(keySignature(note('A'), 'harmonicMinor')).toMatchObject({ type: 'none', count: 0 });
    expect(keySignature(note('F#'), 'naturalMinor')).toMatchObject({ type: 'sharps', count: 3 });
  });

  it('tônicas em ordem cromática com a grafia de cada modo', () => {
    expect(chromaticTonics('major')).toEqual(['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']);
    expect(chromaticTonics('harmonicMinor')).toEqual(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B']);
  });

  it('normaliza a grafia da tônica ao trocar de modo', () => {
    expect(normalizeTonic('Db', 'naturalMinor')).toBe('C#');
    expect(normalizeTonic('G#', 'major')).toBe('Ab');
    expect(normalizeTonic('Gb', 'major')).toBe('Gb'); // grafia alternativa válida é mantida
    expect(normalizeTonic('Eb', 'melodicMinor')).toBe('Eb');
  });

  it('relativas', () => {
    const r = relativeKey(note('C'), 'major');
    expect(noteName(r.tonic)).toBe('A');
    expect(noteName(relativeKey(note('E'), 'naturalMinor').tonic)).toBe('G');
  });
});

describe('tons e semitons', () => {
  it('fórmulas das escalas', () => {
    expect(scaleSteps('major')).toEqual([2, 2, 1, 2, 2, 2, 1]);
    expect(scaleSteps('naturalMinor')).toEqual([2, 1, 2, 2, 1, 2, 2]);
    expect(scaleSteps('harmonicMinor')).toEqual([2, 1, 2, 2, 1, 3, 1]);
    for (const id of ['major', 'naturalMinor', 'harmonicMinor', 'melodicMinor'] as const) {
      expect(scaleSteps(id).reduce((a, b) => a + b)).toBe(12);
    }
  });

  it('semitons em tons', () => {
    expect(semitonesToTonesPt(1)).toBe('meio tom');
    expect(semitonesToTonesPt(3)).toBe('1 tom e meio');
    expect(semitonesToTonesPt(4)).toBe('2 tons');
    expect(semitonesToTonesPt(7)).toBe('3 tons e meio');
  });
});

describe('campo harmônico', () => {
  it('C maior — tríades', () => {
    expect(symbols('C', 'major', 'triad')).toEqual(['C', 'Dm', 'Em', 'F', 'G', 'Am', 'B°']);
  });

  it('C maior — tétrades', () => {
    expect(symbols('C', 'major', 'seventh')).toEqual(['C7M', 'Dm7', 'Em7', 'F7M', 'G7', 'Am7', 'Bm7(b5)']);
  });

  it('A menor harmônica — tétrades', () => {
    expect(symbols('A', 'harmonicMinor', 'seventh')).toEqual([
      'Am(7M)',
      'Bm7(b5)',
      'C7M(#5)',
      'Dm7',
      'E7',
      'F7M',
      'G#°7',
    ]);
  });

  it('C menor melódica — tríades e tétrades', () => {
    expect(symbols('C', 'melodicMinor', 'triad')).toEqual(['Cm', 'Dm', 'Eb+', 'F', 'G', 'A°', 'B°']);
    expect(symbols('C', 'melodicMinor', 'seventh')).toEqual([
      'Cm(7M)',
      'Dm7',
      'Eb7M(#5)',
      'F7',
      'G7',
      'Am7(b5)',
      'Bm7(b5)',
    ]);
    expect(buildHarmonicField(note('C'), 'melodicMinor', 'seventh').map((d) => d.roman.text)).toEqual([
      'Im(7M)',
      'IIm7',
      'bIII7M(#5)',
      'IV7',
      'V7',
      'VIm7(b5)',
      'VIIm7(b5)',
    ]);
  });

  it('menor melódica: grafia com 7 letras em todos os tons e fórmula T S T T T T S', () => {
    expect(scaleSteps('melodicMinor')).toEqual([2, 1, 2, 2, 2, 2, 1]);
    for (const t of MINOR_CIRCLE) {
      expect(new Set(buildScale(note(t), 'melodicMinor').map((n) => n.letter)).size).toBe(7);
    }
    expect(buildScale(note('G#'), 'melodicMinor').map(noteName)).toEqual(['G#', 'A#', 'B', 'C#', 'D#', 'E#', 'F##']);
  });

  it('empréstimo só é marcado quando o acorde muda', () => {
    const def = {
      id: 't',
      name: 't',
      modes: ['harmonicMinor', 'melodicMinor'] as const,
      steps: [{ degree: 3, from: 'naturalMinor' as const }, { degree: 4, from: 'harmonicMinor' as const }],
      feel: '',
      description: '',
    };
    const harm = resolveProgression(def, note('A'), 'harmonicMinor', 'triad');
    expect(harm.map((s) => [s.chord.symbol, s.borrowedFrom])).toEqual([
      ['Dm', undefined],
      ['E', undefined],
    ]);
    const mel = resolveProgression(def, note('A'), 'melodicMinor', 'triad');
    expect(mel.map((s) => [s.chord.symbol, s.borrowedFrom])).toEqual([
      ['Dm', 'naturalMinor'],
      ['E', undefined],
    ]);
  });

  it('numerais romanos no padrão brasileiro', () => {
    expect(buildHarmonicField(note('A'), 'naturalMinor', 'triad').map((d) => d.roman.text)).toEqual([
      'Im',
      'II°',
      'bIII',
      'IVm',
      'Vm',
      'bVI',
      'bVII',
    ]);
    expect(buildHarmonicField(note('C'), 'major', 'seventh').map((d) => d.roman.text)).toEqual([
      'I7M',
      'IIm7',
      'IIIm7',
      'IV7M',
      'V7',
      'VIm7',
      'VIIm7(b5)',
    ]);
  });

  it('funções do campo maior', () => {
    expect(buildHarmonicField(note('G'), 'major', 'triad').map((d) => d.func)).toEqual([
      'tonic',
      'subdominant',
      'tonic',
      'subdominant',
      'dominant',
      'tonic',
      'dominant',
    ]);
  });
});

describe('cifras', () => {
  it('ida e volta para todas as qualidades', () => {
    for (const q of CHORD_QUALITIES) {
      const c = buildChord(note('Bb'), q.id);
      expect(parseChordSymbol(c.symbol)?.symbol).toBe(c.symbol);
    }
  });

  it('aceita aliases', () => {
    expect(parseChordSymbol('Cmaj7')?.symbol).toBe('C7M');
    expect(parseChordSymbol('Bm7b5')?.symbol).toBe('Bm7(b5)');
    expect(parseChordSymbol('F♯m')?.symbol).toBe('F#m');
    expect(parseChordSymbol('H7')).toBeNull();
  });

  it('dim7 usa sétima diminuta (bb7)', () => {
    expect(buildChord(note('G#'), 'dim7').tones.map((t) => noteName(t.note))).toEqual(['G#', 'B', 'D', 'F']);
  });
});

describe('capoOptions', () => {
  const EASY = ['C', 'D', 'E', 'G', 'A', 'Am', 'Dm', 'Em'];
  const I_V_vi_IV = (tonic: string) => {
    const field = buildHarmonicField(note(tonic), 'major', 'triad');
    return [0, 4, 5, 3].map((i) => field[i].chord);
  };

  it('Sib maior (Bb F Gm Eb): capo 3 com as formas G D Em C', () => {
    const [best] = capoOptions(I_V_vi_IV('Bb'), EASY);
    expect(best.capo).toBe(3);
    expect(best.shapes).toEqual(['G', 'D', 'Em', 'C']);
    expect(best.easy).toBe(4);
  });

  it('Si maior (B F# G#m E): capo 4 com G D Em C', () => {
    expect(capoOptions(I_V_vi_IV('B'), EASY)[0]).toMatchObject({ capo: 4, shapes: ['G', 'D', 'Em', 'C'] });
  });

  it('Dó maior (C G Am F): sem capo são 3 fáceis; capo 5 (G D Em C) evita o F', () => {
    const options = capoOptions(I_V_vi_IV('C'), EASY);
    expect(options[0]).toMatchObject({ capo: 5, easy: 4 });
    expect(options.find((o) => o.capo === 0)).toMatchObject({ shapes: ['C', 'G', 'Am', 'F'], easy: 3 });
  });

  it('no empate, o capo mais baixo vem primeiro', () => {
    const options = capoOptions(I_V_vi_IV('Eb'), EASY);
    expect(options[0].easy).toBeGreaterThanOrEqual(options[1].easy);
    if (options[0].easy === options[1].easy) expect(options[0].capo).toBeLessThan(options[1].capo);
  });

  it('soundingPc: forma de G (7) com capo 3 soa Bb (10)', () => {
    expect(soundingPc(7, 3)).toBe(10);
    expect(soundingPc(9, 5)).toBe(2);
  });
});

describe('intervalNamePt', () => {
  it('nomeia oitava, tensões e intervalos simples', async () => {
    const { intervalNamePt, parseInterval } = await import('./intervals');
    expect(intervalNamePt(parseInterval('8'))).toBe('Oitava justa');
    expect(intervalNamePt(parseInterval('b2'))).toBe('Segunda menor');
    expect(intervalNamePt(parseInterval('#4'))).toBe('Quarta aumentada');
    expect(intervalNamePt(parseInterval('#11'))).toBe('Décima primeira aumentada');
    expect(intervalNamePt(parseInterval('13'))).toBe('Décima terceira maior');
  });
});
