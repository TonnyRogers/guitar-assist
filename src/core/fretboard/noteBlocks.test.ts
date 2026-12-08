import { describe, expect, it } from 'vitest';
import { mod } from '../theory/notes';
import { BLOCK_CYCLE, noteBlocks, notePositions, shapeBlocks } from './noteBlocks';
import { STANDARD_TUNING } from './tuning';

const C = 0;
const pos = (b: { notes: readonly { string: number; fret: number }[] }) => b.notes.map((n) => `${n.string}/${n.fret}`);

describe('noteBlocks', () => {
  it('Dó: os 5 blocos da sequência C A G E D, casas 1 a 13', () => {
    const blocks = noteBlocks(C);
    expect(blocks.map((b) => b.shape)).toEqual(['C', 'A', 'G', 'E', 'D']);
    expect(blocks.map((b) => [b.minFret, b.maxFret])).toEqual([
      [1, 3],
      [3, 5],
      [5, 8],
      [8, 10],
      [10, 13],
    ]);
    expect(pos(blocks[0])).toEqual(['1/3', '4/1']); // A3 e B1 (forma de C)
    expect(pos(blocks[2])).toEqual(['0/8', '3/5', '5/8']); // primeiro triângulo
    expect(pos(blocks[3])).toEqual(['0/8', '2/10', '5/8']); // segundo triângulo
  });

  it('em todas as notas: só a nota certa, ciclo na ordem e blocos vizinhos compartilham uma posição', () => {
    for (let pc = 0; pc < 12; pc++) {
      const blocks = noteBlocks(pc);
      expect(blocks).toHaveLength(5);
      const start = BLOCK_CYCLE.indexOf(blocks[0].shape);
      blocks.forEach((b, i) => {
        expect(b.shape).toBe(BLOCK_CYCLE[(start + i) % 5]);
        expect(b.minFret).toBeGreaterThanOrEqual(0);
        expect(b.maxFret).toBeLessThanOrEqual(17);
        for (const n of b.notes) {
          expect(mod(n.midi, 12)).toBe(pc);
          expect(STANDARD_TUNING.strings[n.string] + n.fret).toBe(n.midi);
        }
        const next = blocks[i + 1];
        if (next) expect(pos(b).filter((p) => pos(next).includes(p))).not.toHaveLength(0);
      });
    }
  });

  it('o mapa de Ré é o de Dó deslocado 2 casas (cada forma anda 2 casas)', () => {
    const c = noteBlocks(0);
    const d = noteBlocks(2);
    for (const shape of BLOCK_CYCLE) {
      const bc = c.find((b) => b.shape === shape)!;
      const bd = d.find((b) => b.shape === shape)!;
      expect(mod(bd.minFret - bc.minFret, 12)).toBe(2);
      expect(bd.notes.map((n) => n.string)).toEqual(bc.notes.map((n) => n.string));
    }
    // Em Ré o ciclo começa pela forma de D, o acorde de Ré aberto.
    expect(d[0].shape).toBe('D');
    expect(pos(d[0])).toEqual(['2/0', '4/3']);
  });
});

describe('shapeBlocks', () => {
  it('segundo triângulo de Dó, Ré e Mi: casas 8, 10 e 12 (e 0 no Mi)', () => {
    expect(shapeBlocks(0, 'E', 17).map((b) => b.minFret)).toEqual([8]);
    expect(shapeBlocks(2, 'E', 17).map((b) => b.minFret)).toEqual([10]);
    expect(shapeBlocks(4, 'E', 17).map((b) => b.minFret)).toEqual([0, 12]);
  });
});

describe('notePositions', () => {
  it('Dó até a casa 13', () => {
    expect(notePositions(C, 13).map((n) => `${n.string}/${n.fret}`)).toEqual(['0/8', '1/3', '2/10', '3/5', '4/1', '4/13', '5/8']);
  });
});
