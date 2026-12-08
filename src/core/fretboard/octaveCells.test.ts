import { describe, expect, it } from 'vitest';
import { mod } from '../theory/notes';
import { chainCells, octaveCell, octaveCells, type CellShape } from './octaveCells';
import { STANDARD_TUNING } from './tuning';

const MINOR_PENT: CellShape = { semitones: [0, 3, 5, 7, 10], rootFinger: 1 };
const MAJOR_PENT: CellShape = { semitones: [0, 2, 4, 7, 9], rootFinger: 2 };
const MAJOR: CellShape = { semitones: [0, 2, 4, 5, 7, 9, 11], rootFinger: 2 };
const SHAPES = { MINOR_PENT, MAJOR_PENT, MAJOR };
const A = 9;

const layout = (shape: CellShape, string: number, fret: number) => {
  const cell = octaveCell(shape, string, fret);
  if (!cell) throw new Error(`sem célula em ${string}/${fret}`);
  return {
    strings: cell.notes.map((n) => n.string),
    frets: cell.notes.map((n) => n.fret),
    fingers: cell.notes.map((n) => n.finger),
    shifted: cell.notes.map((n) => n.shifted),
    shift: cell.shift,
  };
};

describe('octaveCell', () => {
  it('Lá menor pentatônica a partir da 6ª corda: dedos 1 4 · 1 3 · 1 3', () => {
    const c = layout(MINOR_PENT, 0, 5);
    expect(c.strings).toEqual([0, 0, 1, 1, 2, 2]);
    expect(c.frets).toEqual([5, 8, 5, 7, 5, 7]);
    expect(c.fingers).toEqual([1, 4, 1, 3, 1, 3]);
    expect(c.shift).toBe(0);
  });

  it('a mesma célula a partir da 4ª corda desloca 1 casa ao entrar na corda Si', () => {
    const c = layout(MINOR_PENT, 2, 7);
    expect(c.frets).toEqual([7, 10, 7, 9, 8, 10]);
    expect(c.fingers).toEqual([1, 4, 1, 3, 1, 3]);
    expect(c.shifted).toEqual([false, false, false, false, true, true]);
    expect(c.shift).toBe(1);
  });

  it('escala de Lá maior: 2 4 · 1 2 4 · 1 3 4, nas duas regiões', () => {
    const low = layout(MAJOR, 0, 5);
    expect(low.frets).toEqual([5, 7, 4, 5, 7, 4, 6, 7]);
    expect(low.fingers).toEqual([2, 4, 1, 2, 4, 1, 3, 4]);
    const high = layout(MAJOR, 2, 7);
    expect(high.frets).toEqual([7, 9, 6, 7, 9, 7, 9, 10]);
    expect(high.fingers).toEqual([2, 4, 1, 2, 4, 1, 3, 4]);
  });

  it('com tônica na 3ª corda, as duas cordas seguintes já vêm deslocadas', () => {
    const c = layout(MINOR_PENT, 3, 2);
    expect(c.frets).toEqual([2, 5, 3, 5, 3, 5]);
    expect(c.shifted).toEqual([false, false, true, true, true, true]);
  });

  it('recusa células com corda solta ou sem cordas suficientes', () => {
    expect(octaveCell(MINOR_PENT, 1, 0)).toBeNull();
    expect(octaveCell(MINOR_PENT, 4, 10)).toBeNull();
  });
});

describe('octaveCells e chainCells em todos os tons', () => {
  for (const [name, shape] of Object.entries(SHAPES)) {
    it(`${name}: notas certas, mesmos dedos em toda célula e duas oitavas encadeadas`, () => {
      const degreesPc = (tonic: number) => new Set(shape.semitones.map((s) => mod(tonic + s, 12)));
      for (let tonic = 0; tonic < 12; tonic++) {
        const cells = octaveCells(shape, tonic);
        expect(cells.length).toBeGreaterThanOrEqual(2);
        const fingers = cells[0].notes.map((n) => n.finger).join('');
        for (const cell of cells) {
          expect(cell.notes.map((n) => n.finger).join('')).toBe(fingers);
          for (const n of cell.notes) {
            expect(degreesPc(tonic).has(mod(n.midi, 12))).toBe(true);
            expect(STANDARD_TUNING.strings[n.string] + n.fret).toBe(n.midi);
            expect(n.fret).toBeGreaterThanOrEqual(1);
            expect(n.fret).toBeLessThanOrEqual(15);
          }
          expect(cell.notes.at(-1)!.midi - cell.notes[0].midi).toBe(12);
        }
        const chain = chainCells(shape, tonic);
        expect(chain).not.toBeNull();
        expect(chain![1].notes[0].midi).toBe(chain![0].notes.at(-1)!.midi);
      }
    });
  }

  it('Lá menor: células nas cordas 6, 5, 4 e 3', () => {
    expect(octaveCells(MINOR_PENT, A).map((c) => c.id)).toEqual(['0-5', '1-12', '2-7', '3-2']);
  });
});
