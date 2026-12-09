import { describe, expect, it } from 'vitest';
import { buildChord, CHORD_QUALITIES, parseChordSymbol, parseNote } from '../theory';
import { defaultVoicing, findVoicing, getVoicings, indexOnlyStrings, isPlayable, selectVoicings } from './voicings';

const chord = (s: string) => {
  const c = parseChordSymbol(s);
  if (!c) throw new Error(s);
  return c;
};

const ids = (s: string) => getVoicings(chord(s)).map((v) => v.id);

describe('gerador de digitações', () => {
  it('encontra os shapes abertos clássicos', () => {
    expect(ids('C')).toContain('x-3-2-0-1-0');
    expect(ids('G')).toContain('3-2-0-0-0-3');
    expect(ids('Am')).toContain('x-0-2-2-1-0');
    expect(ids('D')).toContain('x-x-0-2-3-2');
    expect(ids('E')).toContain('0-2-2-1-0-0');
  });

  it('encontra pestanas nas formas de E e A', () => {
    const f = getVoicings(chord('F')).find((v) => v.id === '1-3-3-2-1-1');
    expect(f?.barre).toEqual({ fret: 1, fromString: 0, toString: 5 });
    expect(f?.fingers).toEqual([1, 3, 4, 2, 1, 1]);
    expect(ids('Bm')).toContain('x-2-4-4-3-2');
  });

  it('a digitação de referência de C é a aberta', () => {
    expect(defaultVoicing(chord('C'))?.id).toBe('x-3-2-0-1-0');
  });

  it('F pequeno usa mini-pestana (3-2-1-1)', () => {
    const f = getVoicings(chord('F')).find((v) => v.id === 'x-x-3-2-1-1');
    expect(f?.fingers).toEqual([null, null, 3, 2, 1, 1]);
    expect(f?.barre).toEqual({ fret: 1, fromString: 4, toString: 5 });
  });

  it('dedilhado do D aberto é 1-3-2', () => {
    const d = getVoicings(chord('D')).find((v) => v.id === 'x-x-0-2-3-2');
    expect(d?.fingers).toEqual([null, null, 0, 1, 3, 2]);
  });

  it('toda digitação contém as notas obrigatórias e usa no máximo 4 dedos', () => {
    const root = parseNote('Eb');
    if (!root) throw new Error();
    for (const q of CHORD_QUALITIES) {
      const c = buildChord(root, q.id);
      const all = getVoicings(c);
      expect(all.length, q.id).toBeGreaterThan(0);
      for (const v of all) {
        expect(isPlayable(v)).toBe(true);
        const pcs = new Set(v.notes.map((n) => n.tone.pc));
        for (const t of c.tones) if (!t.optional) expect(pcs.has(t.pc)).toBe(true);
      }
    }
  });

  it('a seleção remove quase-duplicatas e respeita o filtro', () => {
    const list = selectVoicings(getVoicings(chord('G7')), (v) => v.tags.includes('rootBass'), 12);
    expect(list.length).toBeGreaterThan(3);
    expect(list.every((v) => v.tags.includes('rootBass'))).toBe(true);
  });
});

describe('findVoicing e indexOnlyStrings', () => {
  it('acha a forma pedida com dedilhado e pestana do gerador', () => {
    const f = findVoicing(chord('F'), [1, 3, 3, 2, 1, 1])!;
    expect(f.barre?.fret).toBe(1);
    expect(f.fingers).toEqual([1, 3, 4, 2, 1, 1]);
    expect(findVoicing(chord('F'), [0, 0, 0, 0, 0, 0])).toBeNull();
  });

  it('F com pestana: o indicador sozinho só segura as cordas 6, 2 e 1', () => {
    expect(indexOnlyStrings(findVoicing(chord('F'), [1, 3, 3, 2, 1, 1])!)).toEqual([0, 4, 5]);
  });

  it('Fm (forma de E menor): também a 3ª corda', () => {
    expect(indexOnlyStrings(findVoicing(chord('Fm'), [1, 3, 3, 1, 1, 1])!)).toEqual([0, 3, 4, 5]);
  });

  it('Bb (forma de A): cordas 5 e 1; sem pestana, nenhuma', () => {
    expect(indexOnlyStrings(findVoicing(chord('Bb'), [null, 1, 3, 3, 3, 1])!)).toEqual([1, 5]);
    expect(indexOnlyStrings(findVoicing(chord('C'), [null, 3, 2, 0, 1, 0])!)).toEqual([]);
  });
});
