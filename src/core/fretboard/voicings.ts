import type { Chord, ChordTone } from '../theory/chords';
import { mod } from '../theory/notes';
import { STANDARD_TUNING, type Tuning } from './tuning';

/**
 * Gerador de digitações.
 *
 * Em vez de uma tabela fixa de shapes, percorre o braço em janelas de até
 * 4 casas e avalia toda combinação de cordas que forma o acorde, aplicando
 * restrições físicas (abertura, número de dedos, pestana) e uma pontuação
 * de tocabilidade. Assim, qualquer qualidade de acorde nova ganha
 * digitações automaticamente.
 */

export interface Barre {
  readonly fret: number;
  readonly fromString: number;
  readonly toString: number;
}

export type VoicingTag = 'open' | 'barre' | 'rootBass' | 'inversion' | 'full' | 'top' | 'compact' | 'shell';

export interface VoicingNote {
  readonly string: number;
  readonly fret: number;
  readonly midi: number;
  readonly tone: ChordTone;
}

export interface Voicing {
  /** Identificador estável, ex.: "x-3-2-0-1-0". */
  readonly id: string;
  /** Casa por corda (índice 0 = 6ª corda); null = abafada. */
  readonly frets: readonly (number | null)[];
  /** Dedo por corda: 1–4, 0 = solta, null = abafada. */
  readonly fingers: readonly (number | null)[];
  readonly barre: Barre | null;
  readonly notes: readonly VoicingNote[];
  /** Menor/maior casa pressionada (0 quando só há cordas soltas). */
  readonly minFret: number;
  readonly maxFret: number;
  readonly bass: ChordTone;
  readonly tags: readonly VoicingTag[];
  /** Quanto menor, mais tocável/idiomática. */
  readonly score: number;
}

export interface GenerateOptions {
  readonly tuning?: Tuning;
  readonly maxFret?: number;
  /** Distância máxima entre a menor e a maior casa pressionada. */
  readonly maxSpan?: number;
}

const MAX_FINGERS = 4;

interface FingerResult {
  fingers: (number | null)[];
  barre: Barre | null;
}

function assignFingers(frets: readonly (number | null)[], fretted: VoicingNote[], minFret: number): FingerResult | null {
  const fingers: (number | null)[] = frets.map((f) => (f === null ? null : f === 0 ? 0 : -1));
  if (fretted.length === 0) return { fingers, barre: null };

  let barre: Barre | null = null;
  let individual = fretted;

  const atMin = fretted.filter((n) => n.fret === minFret);
  const lastPlayed = frets.reduce<number>((acc, f, i) => (f === null ? acc : i), -1);
  // Mini-pestana: notas na casa mais baixa em cordas vizinhas que terminam
  // na corda mais aguda tocada (ex.: F pequeno xx3211).
  const miniBarre =
    atMin.length >= 2 &&
    atMin[atMin.length - 1].string === lastPlayed &&
    atMin.every((n, i) => i === 0 || n.string === atMin[i - 1].string + 1);

  if (fretted.length > MAX_FINGERS || miniBarre) {
    if (atMin.length < 2) return null;
    const from = atMin[0].string;
    const to = atMin[atMin.length - 1].string;
    for (let s = from; s <= to; s++) {
      const f = frets[s];
      // A pestana pressiona todas as cordas do intervalo: nenhuma pode estar
      // abafada nem soar solta ali dentro.
      if (f === null || f < minFret) return null;
    }
    barre = { fret: minFret, fromString: from, toString: to };
    for (const n of atMin) fingers[n.string] = 1;
    individual = fretted.filter((n) => n.fret > minFret);
    if (individual.length > MAX_FINGERS - 1) return null;
  }

  // Um dedo por casa quando possível, sem ultrapassar o 4º dedo.
  const sorted = [...individual].sort((a, b) => a.fret - b.fret || a.string - b.string);
  let prev = barre ? 1 : 0;
  sorted.forEach((n, k) => {
    const roomLeft = MAX_FINGERS - (sorted.length - 1 - k);
    const byFret = n.fret - minFret + 1;
    const finger = Math.max(prev + 1, Math.min(byFret, roomLeft));
    fingers[n.string] = finger;
    prev = finger;
  });
  if (prev > MAX_FINGERS) return null;
  return { fingers, barre };
}

function evaluate(
  frets: (number | null)[],
  chord: Chord,
  toneByPc: Map<number, ChordTone>,
  requiredPcs: number[],
  tuning: Tuning,
): Voicing | null {
  const nStrings = tuning.strings.length;
  const isPower = chord.quality.id === '5';
  const minPlayed = isPower ? 2 : 3;

  const notes: VoicingNote[] = [];
  frets.forEach((fret, string) => {
    if (fret === null) return;
    const midi = tuning.strings[string] + fret;
    const tone = toneByPc.get(mod(midi, 12));
    if (tone) notes.push({ string, fret, midi, tone });
  });

  if (notes.length < minPlayed) return null;
  if (isPower && notes.length > 3) return null;

  const first = notes[0].string;
  const last = notes[notes.length - 1].string;
  const gaps = last - first + 1 - notes.length;
  if (gaps > 1) return null;

  const present = new Set(notes.map((n) => n.tone.pc));
  for (const pc of requiredPcs) if (!present.has(pc)) return null;

  const fretted = notes.filter((n) => n.fret > 0);
  const minFret = fretted.length ? Math.min(...fretted.map((n) => n.fret)) : 0;
  const maxFret = fretted.length ? Math.max(...fretted.map((n) => n.fret)) : 0;
  const fingering = assignFingers(frets, fretted, minFret);
  if (!fingering) return null;

  const byPitch = [...notes].sort((a, b) => a.midi - b.midi);
  const bass = byPitch[0].tone;
  const rootBass = bass.label === '1';
  const openCount = notes.length - fretted.length;
  const unisons = notes.length - new Set(notes.map((n) => n.midi)).size;
  const missingOptional = chord.tones.filter((t) => t.optional && !present.has(t.pc)).length;
  const fingersUsed = new Set(fingering.fingers.filter((f): f is number => f !== null && f > 0)).size;
  const span = maxFret - minFret;

  let score = 0;
  score += span * (minFret < 5 ? 1.2 : 0.8);
  score += minFret * 0.12;
  score += rootBass ? 0 : bass.label === '5' ? 4 : 3;
  score += (nStrings - notes.length) * 0.7;
  score += gaps * 2.5;
  score += fingering.barre ? 0.8 : 0;
  score += fingersUsed * 0.25;
  score += unisons * 1.2;
  score += missingOptional * 0.6;
  if (openCount && minFret <= 4) score -= openCount * 0.35;
  // Intervalos fechados muito graves soam embolados.
  if (byPitch.length > 1 && byPitch[0].midi < 52 && byPitch[1].midi - byPitch[0].midi < 5) score += 1.5;

  const tags: VoicingTag[] = [];
  if (openCount > 0) tags.push('open');
  if (fingering.barre) tags.push('barre');
  tags.push(rootBass ? 'rootBass' : 'inversion');
  if (notes.length >= 5) tags.push('full');
  if (first >= 2 && notes.length <= 4) tags.push('top');
  if (notes.length <= 4 && gaps === 0 && openCount === 0) tags.push('compact');
  if (chord.tones.length >= 4 && notes.length === 3) {
    const labels = new Set(notes.map((n) => n.tone.label));
    const hasThird = labels.has('3') || labels.has('b3');
    const hasSeventh = labels.has('7') || labels.has('b7') || labels.has('bb7');
    if (labels.has('1') && hasThird && hasSeventh) tags.push('shell');
  }

  return {
    id: frets.map((f) => (f === null ? 'x' : String(f))).join('-'),
    frets: [...frets],
    fingers: fingering.fingers,
    barre: fingering.barre,
    notes,
    minFret,
    maxFret,
    bass,
    tags,
    score: Math.round(score * 100) / 100,
  };
}

function computeVoicings(chord: Chord, tuning: Tuning, maxFret: number, maxSpan: number): Voicing[] {
  const toneByPc = new Map(chord.tones.map((t) => [t.pc, t]));
  const requiredPcs = chord.tones.filter((t) => !t.optional).map((t) => t.pc);
  const nStrings = tuning.strings.length;
  const results = new Map<string, Voicing>();

  for (let start = 0; start <= maxFret - maxSpan; start++) {
    const lo = Math.max(1, start);
    const hi = start + maxSpan;
    // Cordas soltas só fazem sentido nas primeiras posições.
    const allowOpen = start <= 2;
    const options = tuning.strings.map((open) => {
      const opts: (number | null)[] = [null];
      if (allowOpen && toneByPc.has(mod(open, 12))) opts.push(0);
      for (let f = lo; f <= hi; f++) if (toneByPc.has(mod(open + f, 12))) opts.push(f);
      return opts;
    });

    const current: (number | null)[] = new Array(nStrings).fill(null);
    const walk = (s: number): void => {
      if (s === nStrings) {
        const v = evaluate(current, chord, toneByPc, requiredPcs, tuning);
        if (v && !results.has(v.id)) results.set(v.id, v);
        return;
      }
      for (const o of options[s]) {
        current[s] = o;
        walk(s + 1);
      }
    };
    walk(0);
  }

  return [...results.values()].sort((a, b) => a.score - b.score);
}

const cache = new Map<string, Voicing[]>();

/** Todas as digitações válidas, da mais para a menos tocável (memoizado). */
export function getVoicings(chord: Chord, options: GenerateOptions = {}): Voicing[] {
  const tuning = options.tuning ?? STANDARD_TUNING;
  const maxFret = options.maxFret ?? 15;
  const maxSpan = options.maxSpan ?? 3;
  const key = `${chord.symbol}|${tuning.id}|${maxFret}|${maxSpan}`;
  let list = cache.get(key);
  if (!list) {
    list = computeVoicings(chord, tuning, maxFret, maxSpan);
    cache.set(key, list);
  }
  return list;
}

/** Duas digitações são "quase iguais" se só diferem por uma corda abafada. */
function nearlySame(a: Voicing, b: Voicing): boolean {
  let diff = 0;
  for (let i = 0; i < a.frets.length; i++) {
    const fa = a.frets[i];
    const fb = b.frets[i];
    if (fa === fb) continue;
    if (fa === null || fb === null) diff++;
    else return false;
  }
  return diff <= 1;
}

/**
 * Seleciona um conjunto variado (sem quase-duplicatas) mantendo a ordem de
 * tocabilidade, depois ordena pela posição no braço.
 */
export function selectVoicings(
  all: readonly Voicing[],
  predicate: (v: Voicing) => boolean = () => true,
  limit = 18,
): Voicing[] {
  const picked: Voicing[] = [];
  for (const v of all) {
    if (!predicate(v)) continue;
    if (picked.some((p) => nearlySame(p, v))) continue;
    picked.push(v);
    if (picked.length >= limit) break;
  }
  return picked.sort((a, b) => a.minFret - b.minFret || a.score - b.score);
}

/** Digitação "de referência" para ouvir o acorde. */
export function defaultVoicing(chord: Chord, tuning: Tuning = STANDARD_TUNING): Voicing | null {
  const all = getVoicings(chord, { tuning });
  return all.find((v) => v.tags.includes('rootBass') && v.maxFret <= 9) ?? all[0] ?? null;
}

/**
 * Procura, entre as digitações geradas, a que tem exatamente estas casas
 * (`null` = corda abafada). Serve para desenhar uma forma conhecida com o
 * dedilhado e a pestana calculados pelo gerador. `null` se o gerador não a aceita.
 */
export function findVoicing(chord: Chord, frets: readonly (number | null)[], tuning: Tuning = STANDARD_TUNING): Voicing | null {
  return (
    getVoicings(chord, { tuning }).find((v) => v.frets.length === frets.length && v.frets.every((f, i) => f === frets[i])) ?? null
  );
}

/**
 * Cordas que só o indicador aperta numa pestana: as que ficam na casa da
 * pestana, sem outro dedo à frente. É onde a pressão do indicador precisa
 * ser firme; nas outras cordas, os demais dedos fazem o trabalho.
 */
export function indexOnlyStrings(v: Voicing): number[] {
  if (!v.barre) return [];
  return v.frets.flatMap((f, i) => (f === v.barre!.fret && i >= v.barre!.fromString && i <= v.barre!.toString ? [i] : []));
}

export function voicingMidi(v: Voicing): number[] {
  return v.notes.map((n) => n.midi);
}

export function isPlayable(v: Voicing): boolean {
  const fingers = v.fingers.filter((f): f is number => f !== null && f > 0);
  return Math.max(0, ...fingers) <= MAX_FINGERS;
}
