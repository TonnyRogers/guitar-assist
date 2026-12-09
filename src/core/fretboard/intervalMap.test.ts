import { describe, expect, it } from 'vitest';
import { intervalColumn, intervalLabelFor, intervalMap, stringGaps } from './intervalMap';

const labels = (rootString: number, rootFret: number, offset: number) =>
  intervalColumn(rootString, rootFret, offset).map((p) => p.label);

describe('intervalColumn', () => {
  it('na casa da tônica (6ª corda): 1 4 b7 b3 5 8', () => {
    expect(labels(0, 7, 0)).toEqual(['1', '4', 'b7', 'b3', '5', '8']);
  });

  it('meio tom antes da tônica: 7 3 6 9 #11 7', () => {
    expect(labels(0, 7, -1)).toEqual(['7', '3', '6', '9', '#11', '7']);
  });

  it('vale para qualquer casa (o nome da nota não importa)', () => {
    for (let fret = 1; fret <= 12; fret++) {
      expect(labels(0, fret, 0)).toEqual(['1', '4', 'b7', 'b3', '5', '8']);
      expect(labels(0, fret, -1)).toEqual(['7', '3', '6', '9', '#11', '7']);
    }
  });

  it('com a tônica na 5ª corda a sequência muda a partir da corda Si', () => {
    expect(labels(1, 7, 0)).toEqual(['5', '1', '4', 'b7', '9', '5']);
  });

  it('a primeira e a última corda têm a mesma nota, duas oitavas acima', () => {
    const col = intervalColumn(0, 7, 0);
    expect(col[5].midi - col[0].midi).toBe(24);
  });
});

describe('intervalLabelFor', () => {
  it('distância real: b2 colada na tônica, b9 uma oitava acima', () => {
    expect(intervalLabelFor(1)).toBe('b2');
    expect(intervalLabelFor(13)).toBe('b9');
    expect(intervalLabelFor(6)).toBe('#4');
    expect(intervalLabelFor(18)).toBe('#11');
    expect(intervalLabelFor(21)).toBe('13');
  });

  it('notas do acorde não viram compostas; oitava exata é 8', () => {
    expect(intervalLabelFor(15)).toBe('b3');
    expect(intervalLabelFor(22)).toBe('b7');
    expect(intervalLabelFor(12)).toBe('8');
    expect(intervalLabelFor(0)).toBe('1');
  });

  it('abaixo da tônica usa a classe do intervalo', () => {
    expect(intervalLabelFor(-5)).toBe('5');
    expect(intervalLabelFor(-2)).toBe('b7');
  });
});

describe('intervalMap', () => {
  it('cobre as 12 classes de intervalo numa região de 4 casas', () => {
    expect(new Set(intervalMap(0, 7, 6, 9).map((p) => p.semitones)).size).toBe(12);
  });
});

describe('stringGaps', () => {
  it('afinação padrão: 5 5 5 4 5', () => {
    expect(stringGaps()).toEqual([5, 5, 5, 4, 5]);
  });
});
