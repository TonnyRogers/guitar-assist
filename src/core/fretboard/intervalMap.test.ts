import { describe, expect, it } from 'vitest';
import { intervalColumn, intervalMap, SEMITONE_LABELS, stringGaps } from './intervalMap';

const labels = (rootString: number, rootFret: number, offset: number) =>
  intervalColumn(rootString, rootFret, offset).map((p) => p.label);

describe('intervalColumn', () => {
  it('na casa da tônica (6ª corda): 1 4 b7 b3 5 1', () => {
    expect(labels(0, 7, 0)).toEqual(['1', '4', 'b7', 'b3', '5', '1']);
  });

  it('meio tom antes da tônica: 7 3 6 9 #11 7', () => {
    expect(labels(0, 7, -1)).toEqual(['7', '3', '6', '9', '#11', '7']);
  });

  it('vale para qualquer casa (o nome da nota não importa)', () => {
    for (let fret = 1; fret <= 12; fret++) {
      expect(labels(0, fret, 0)).toEqual(['1', '4', 'b7', 'b3', '5', '1']);
      expect(labels(0, fret, -1)).toEqual(['7', '3', '6', '9', '#11', '7']);
    }
  });

  it('com a tônica na 5ª corda a sequência muda depois da corda Sol', () => {
    expect(labels(1, 7, 0)).toEqual(['5', '1', '4', 'b7', '9', '5']);
  });

  it('a primeira e a última corda têm a mesma nota, duas oitavas acima', () => {
    const col = intervalColumn(0, 7, 0);
    expect(col[5].midi - col[0].midi).toBe(24);
  });
});

describe('intervalMap', () => {
  it('cobre os 12 intervalos numa região de 4 casas', () => {
    const seen = new Set(intervalMap(0, 7, 6, 9).map((p) => p.label));
    expect(seen.size).toBe(12);
    expect([...seen].sort()).toEqual([...SEMITONE_LABELS].sort());
  });
});

describe('stringGaps', () => {
  it('afinação padrão: 5 5 5 4 5', () => {
    expect(stringGaps()).toEqual([5, 5, 5, 4, 5]);
  });
});
