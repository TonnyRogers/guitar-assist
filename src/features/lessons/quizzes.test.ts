import { describe, expect, it } from 'vitest';
import { LESSON_SCALE_ORDER, LESSON_SCALES } from '@/content/pentatonicLesson';
import { findVoicing, intervalLabelFor, STANDARD_TUNING } from '@/core/fretboard';
import { mod, parseChordSymbol, pitchClass } from '@/core/theory';
import { formatInterval } from '@/lib/format';
import {
  barreQuestion,
  hardChordsQuestion,
  intervalQuestion,
  noteMapQuestion,
  pentatonicQuestion,
  type QuizQuestion,
} from './quizzes';

/** Gerador pseudoaleatório com semente (mulberry32): testes reproduzíveis. */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const midi = (string: number, fret: number) => STANDARD_TUNING.strings[string] + fret;
const RUNS = 300;

function wellFormed(q: QuizQuestion) {
  expect(q.options.length).toBeGreaterThanOrEqual(3);
  expect(new Set(q.options).size).toBe(q.options.length);
  expect(q.answer).toBeGreaterThanOrEqual(0);
  expect(q.answer).toBeLessThan(q.options.length);
  expect(q.explain.length).toBeGreaterThan(0);
}

const hiddenDot = (q: QuizQuestion) => q.neck?.dots.find((d) => d.text === '?');

describe('noteMapQuestion', () => {
  it('a casa certa tem a mesma nota das outras posições do bloco', () => {
    const rand = seeded(1);
    for (let i = 0; i < RUNS; i++) {
      const q = noteMapQuestion(rand);
      wellFormed(q);
      const hidden = hiddenDot(q);
      if (!hidden) continue; // pergunta sobre a ordem dos blocos
      const ref = q.neck!.dots.find((d) => d.text !== '?')!;
      expect(q.options[q.answer]).toBe(String(hidden.fret));
      expect(mod(midi(hidden.string, hidden.fret) - midi(ref.string, ref.fret), 12)).toBe(0);
    }
  });
});

describe('intervalQuestion', () => {
  it('o intervalo certo é a distância real até a tônica', () => {
    const rand = seeded(2);
    for (let i = 0; i < RUNS; i++) {
      const q = intervalQuestion(rand);
      wellFormed(q);
      if (q.audio) {
        expect(q.audio).toHaveLength(2);
        continue;
      }
      const root = q.neck!.dots.find((d) => d.root)!;
      const hidden = hiddenDot(q)!;
      const label = intervalLabelFor(midi(hidden.string, hidden.fret) - midi(root.string, root.fret));
      expect(q.options[q.answer]).toBe(formatInterval(label));
    }
  });
});

describe('barreQuestion', () => {
  it('nome do acorde e casa da pestana batem com a fundamental na corda indicada', () => {
    const rand = seeded(4);
    const seen = { fret: 0, name: 0, index: 0 };
    for (let i = 0; i < RUNS; i++) {
      const q = barreQuestion(rand);
      wellFormed(q);
      if (q.prompt.includes('trabalha sozinho')) seen.index++;
      const fretQ = /Para tocar (.+?) usando a Forma de (E|A)/.exec(q.prompt);
      if (fretQ) {
        seen.fret++;
        const string = fretQ[2] === 'E' ? 0 : 1;
        const fret = Number(q.options[q.answer]);
        const root = parseChordSymbol(fretQ[1].replace('♯', '#').replace('♭', 'b'))!.root;
        expect(mod(midi(string, fret), 12)).toBe(pitchClass(root));
        expect(fret).toBeGreaterThanOrEqual(1);
        continue;
      }
      const nameQ = /pestana na casa (\d+)\. Que acorde/.exec(q.prompt);
      if (nameQ) {
        seen.name++;
        const string = q.prompt.startsWith('Forma de E') ? 0 : 1;
        const answer = parseChordSymbol(q.options[q.answer].replace('♯', '#').replace('♭', 'b'))!;
        expect(pitchClass(answer.root)).toBe(mod(midi(string, Number(nameQ[1])), 12));
      }
    }
    // Os três tipos de pergunta foram exercitados.
    expect(seen.fret).toBeGreaterThan(0);
    expect(seen.name).toBeGreaterThan(0);
    expect(seen.index).toBeGreaterThan(0);
  });
});

describe('hardChordsQuestion', () => {
  it('capo, som com capo e versão sem pestana estão corretos', () => {
    const rand = seeded(5);
    const seen = { capo: 0, sound: 0, version: 0 };
    for (let i = 0; i < RUNS; i++) {
      const q = hardChordsQuestion(rand);
      wellFormed(q);
      if (q.prompt.includes('Em que casa colocar o capo')) seen.capo++;
      const sound = /capo na casa (\d+), a forma de (.+?) soa/.exec(q.prompt);
      if (sound) {
        seen.sound++;
        const shape = parseChordSymbol(sound[2].replace('♯', '#').replace('♭', 'b'))!;
        const answer = parseChordSymbol(q.options[q.answer].replace('♯', '#').replace('♭', 'b'))!;
        expect(pitchClass(answer.root)).toBe(mod(pitchClass(shape.root) + Number(sound[1]), 12));
        expect(answer.quality.id).toBe(shape.quality.id);
      }
      const version = /versão de (.+?) sem pestana/.exec(q.prompt);
      if (version) {
        seen.version++;
        const frets = q.options[q.answer].split('-').map((f) => (f === 'x' ? null : Number(f)));
        const v = findVoicing(parseChordSymbol(version[1].replace('♯', '#').replace('♭', 'b'))!, frets);
        expect(v).not.toBeNull();
        expect(v!.barre).toBeNull();
      }
    }
    expect(seen.capo).toBeGreaterThan(0);
    expect(seen.sound).toBeGreaterThan(0);
    expect(seen.version).toBeGreaterThan(0);
  });
});

describe('pentatonicQuestion', () => {
  for (const id of LESSON_SCALE_ORDER) {
    it(`${id}: a resposta é uma nota da escala (fim da célula = tônica uma oitava acima)`, () => {
      const rand = seeded(3);
      const scale = LESSON_SCALES[id];
      for (let i = 0; i < RUNS; i++) {
        const q = pentatonicQuestion(id, rand);
        wellFormed(q);
        const hidden = hiddenDot(q);
        if (hidden) {
          // Pergunta de dedo: a nota marcada pertence à escala da tônica mostrada.
          const root = q.neck!.dots.find((d) => d.root)!;
          const semis = mod(midi(hidden.string, hidden.fret) - midi(root.string, root.fret), 12);
          expect(scale.shape.semitones).toContain(semis);
          expect(['1', '2', '3', '4']).toContain(q.options[q.answer]);
        } else {
          // Pergunta da casa final: na corda indicada, a casa certa dá a tônica uma oitava acima.
          const root = q.neck!.dots[0];
          const string = 6 - Number(/da (\d)ª corda ela termina/.exec(q.prompt)![1]);
          const fret = Number(q.options[q.answer]);
          expect(midi(string, fret) - midi(root.string, root.fret)).toBe(12);
        }
      }
    });
  }
});
