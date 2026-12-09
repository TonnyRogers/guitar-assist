/**
 * Geradores de perguntas do teste rápido. Funções puras: a resposta certa
 * vem sempre do core (o mesmo código que desenha os diagramas), nunca de
 * texto escrito à mão. `rand` é injetável para os testes.
 */

import { BARRE_SHAPE_ORDER, BARRE_SHAPES, shapeFrets } from '@/content/barreLesson';
import { CAPO_PROGRESSION, EASY_OPEN_SHAPES, HARD_CHORDS } from '@/content/hardChordsLesson';
import { BLOCK_INFO } from '@/content/noteMapLesson';
import { LESSON_SCALES, type LessonScaleId } from '@/content/pentatonicLesson';
import {
  BLOCK_CYCLE,
  findVoicing,
  indexOnlyStrings,
  intervalColumn,
  noteBlocks,
  octaveCells,
  STANDARD_TUNING,
  stringNumber,
} from '@/core/fretboard';
import {
  buildHarmonicField,
  capoOptions,
  chromaticTonics,
  intervalNamePt,
  mod,
  noteNamePt,
  parseChordSymbol,
  parseInterval,
  parseTonicOrDefault,
  pitchClass,
  semitonesToTonesPt,
  soundingPc,
} from '@/core/theory';
import { formatChord, formatInterval, formatNote } from '@/lib/format';
import { chordNameFor } from './chordNames';
import type { NeckDot } from './LessonNeck';

export type Rand = () => number;

export interface QuizNeck {
  readonly first: number;
  readonly last: number;
  readonly dots: readonly NeckDot[];
  readonly box?: { readonly from: number; readonly to: number; readonly label?: string };
  readonly variant?: 'zoom' | 'full';
  readonly label: string;
}

export interface QuizQuestion {
  readonly prompt: string;
  readonly options: readonly string[];
  /** Índice da opção certa em `options`. */
  readonly answer: number;
  readonly explain: string;
  readonly neck?: QuizNeck;
  /** Notas MIDI para ouvir (pergunta de ouvido). */
  readonly audio?: readonly number[];
}

const pick = <T,>(items: readonly T[], rand: Rand): T => items[Math.floor(rand() * items.length)];

function shuffle<T>(items: readonly T[], rand: Rand): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Monta as opções (certa + distratores únicos) embaralhadas. */
function options(correct: string, distractors: readonly string[], rand: Rand, count = 4): { options: string[]; answer: number } {
  const unique = [...new Set(distractors.filter((d) => d !== correct))];
  const chosen = shuffle(unique, rand).slice(0, count - 1);
  const mixed = shuffle([correct, ...chosen], rand);
  // Casas e dedos (só números) ficam em ordem crescente: mais fácil de ler.
  const all = mixed.every((o) => /^\d+$/.test(o)) ? mixed.sort((a, b) => Number(a) - Number(b)) : mixed;
  return { options: all, answer: all.indexOf(correct) };
}

/** Casas vizinhas como distratores (sem casas negativas). */
const nearbyFrets = (fret: number) => [fret - 2, fret - 1, fret + 1, fret + 2].filter((f) => f >= 0).map(String);

const ordinal = (string: number) => `${stringNumber(string)}ª`;
const NOTE_NAMES = chromaticTonics('major');

const showChord = (symbol: string) => formatChord(parseChordSymbol(symbol)!);
const showFrets = (frets: readonly (number | null)[]) => frets.map((f) => (f === null ? 'x' : String(f))).join('-');
const stringList = (strings: readonly number[]) => {
  const names = strings.map(ordinal);
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} e ${names.at(-1)}` : (names[0] ?? 'nenhuma');
};

// --- Aula: pestana ----------------------------------------------------------

export function barreQuestion(rand: Rand = Math.random): QuizQuestion {
  const shape = BARRE_SHAPES[pick(BARRE_SHAPE_ORDER, rand)];
  const open = STANDARD_TUNING.strings[shape.rootString];
  const kind = rand();

  if (kind < 0.4) {
    const fret = 1 + Math.floor(rand() * 11);
    const pc = mod(open + fret, 12);
    const name = chordNameFor(pc, shape.suffix);
    const v = findVoicing(parseChordSymbol(name)!, shapeFrets(shape, fret))!;
    return {
      prompt: `${shape.name} com a pestana na casa ${fret}. Que acorde é este?`,
      ...options(
        showChord(name),
        [-2, -1, 1, 2].map((d) => showChord(chordNameFor(mod(pc + d, 12), shape.suffix))),
        rand,
      ),
      explain: `A fundamental fica na ${ordinal(shape.rootString)} corda, na casa da pestana: casa ${fret} é ${noteNamePt(parseTonicOrDefault(name.replace(/m$/, '')))}. ${
        shape.suffix ? 'A forma é menor' : 'A forma é maior'
      }, então o acorde é ${showChord(name)}.`,
      neck: {
        first: Math.max(1, fret - 1),
        last: Math.max(1, fret - 1) + 4,
        dots: v.frets.flatMap((f, string) =>
          f === null ? [] : [{ string, fret: f, text: String(v.fingers[string]), root: string === shape.rootString }],
        ),
        label: `${shape.name} com pestana na casa ${fret}`,
      },
    };
  }

  if (kind < 0.75) {
    const names = chromaticTonics(shape.suffix === 'm' ? 'naturalMinor' : 'major');
    const root = pick(names, rand);
    const name = root + shape.suffix;
    const fret = mod(pitchClass(parseTonicOrDefault(root)) - open, 12) || 12;
    return {
      prompt: `Para tocar ${showChord(name)} usando a ${shape.name}, em que casa vai a pestana?`,
      ...options(String(fret), nearbyFrets(fret).filter((f) => f !== '0'), rand),
      explain: `A fundamental desta forma fica na ${ordinal(shape.rootString)} corda. Nela, ${noteNamePt(parseTonicOrDefault(root))} está na casa ${fret}.`,
    };
  }

  const fret = 1 + Math.floor(rand() * 9);
  const name = chordNameFor(mod(open + fret, 12), shape.suffix);
  const v = findVoicing(parseChordSymbol(name)!, shapeFrets(shape, fret))!;
  const strings = indexOnlyStrings(v);
  const others = BARRE_SHAPE_ORDER.map((id) => {
    const s = BARRE_SHAPES[id];
    const n = chordNameFor(mod(STANDARD_TUNING.strings[s.rootString] + 5, 12), s.suffix);
    return stringList(indexOnlyStrings(findVoicing(parseChordSymbol(n)!, shapeFrets(s, 5))!));
  });
  return {
    prompt: `${showChord(name)} na ${shape.name.toLowerCase()}, pestana na casa ${fret}. Em quais cordas o indicador trabalha sozinho?`,
    ...options(stringList(strings), [...others, 'Em todas as cordas da pestana'], rand),
    explain: `Nas cordas ${stringList(strings)} não há outro dedo à frente do indicador. Nas demais, os outros dedos apertam a corda numa casa mais alta, então a pressão do indicador ali não importa.`,
    neck: {
      first: Math.max(1, fret - 1),
      last: Math.max(1, fret - 1) + 4,
      dots: v.frets.flatMap((f, string) => (f === null ? [] : [{ string, fret: f, text: String(v.fingers[string]) }])),
      label: `${shape.name} com pestana na casa ${fret}`,
    },
  };
}

// --- Aula: acordes difíceis --------------------------------------------------

/** Tons em que a melhor casa do capo é única (sem empate), para a pergunta ter uma só resposta. */
const CAPO_KEYS = chromaticTonics('major').filter((t) => {
  const field = buildHarmonicField(parseTonicOrDefault(t), 'major', 'triad');
  const opts = capoOptions(CAPO_PROGRESSION.degrees.map((i) => field[i].chord), EASY_OPEN_SHAPES);
  return opts[0].capo > 0 && opts[0].easy > opts[1].easy;
});

export function hardChordsQuestion(rand: Rand = Math.random): QuizQuestion {
  const kind = rand();

  if (kind < 0.35) {
    const key = pick(CAPO_KEYS, rand);
    const field = buildHarmonicField(parseTonicOrDefault(key), 'major', 'triad');
    const chords = CAPO_PROGRESSION.degrees.map((i) => field[i].chord);
    const best = capoOptions(chords, EASY_OPEN_SHAPES)[0];
    return {
      prompt: `Música em ${formatNote(key)} maior com ${CAPO_PROGRESSION.label}: ${chords.map(formatChord).join(' – ')}. Em que casa colocar o capo para usar só formas abertas fáceis?`,
      ...options(String(best.capo), ['0', '1', '2', '3', '4', '5', '6', '7'], rand),
      explain: `Com o capo na casa ${best.capo}, você toca as formas ${best.shapes.map(showChord).join(' – ')}.`,
    };
  }

  if (kind < 0.65) {
    const shape = pick(EASY_OPEN_SHAPES, rand);
    const capo = 1 + Math.floor(rand() * 7);
    const suffix = shape.endsWith('m') ? 'm' : '';
    const pc = soundingPc(pitchClass(parseChordSymbol(shape)!.root), capo);
    const name = chordNameFor(pc, suffix);
    return {
      prompt: `Com o capo na casa ${capo}, a forma de ${showChord(shape)} soa como qual acorde?`,
      ...options(
        showChord(name),
        [-2, -1, 1, 2].map((d) => showChord(chordNameFor(mod(pc + d, 12), suffix))),
        rand,
      ),
      explain: `Cada casa sobe meio tom. ${showChord(shape)} + ${capo} ${capo === 1 ? 'semitom' : 'semitons'} = ${showChord(name)}.`,
    };
  }

  const hc = pick(HARD_CHORDS, rand);
  const noBarre = hc.alternatives.filter(
    (a) => a.kind === 'reduced' && findVoicing(parseChordSymbol(a.symbol)!, a.frets)?.barre === null,
  );
  const alt = pick(noBarre, rand);
  const wrong = [
    showFrets(hc.full),
    ...HARD_CHORDS.filter((o) => o.symbol !== hc.symbol).flatMap((o) => o.alternatives.filter((a) => a.kind === 'reduced').map((a) => showFrets(a.frets))),
  ];
  return {
    prompt: `Qual destas é uma versão de ${showChord(hc.symbol)} sem pestana? (casas da 6ª para a 1ª corda; x = não tocar)`,
    ...options(showFrets(alt.frets), wrong, rand),
    explain: `${showFrets(alt.frets)} (${alt.name.toLowerCase()}): ${alt.tradeoff} A forma ${showFrets(hc.full)} é a completa, com pestana.`,
  };
}

// --- Aula: mapa da nota em 5 blocos ---------------------------------------

export function noteMapQuestion(rand: Rand = Math.random): QuizQuestion {
  if (rand() < 0.4) {
    const i = Math.floor(rand() * BLOCK_CYCLE.length);
    const shape = BLOCK_CYCLE[i];
    const next = BLOCK_CYCLE[(i + 1) % BLOCK_CYCLE.length];
    const o = options(
      BLOCK_INFO[next].name,
      BLOCK_CYCLE.map((b) => BLOCK_INFO[b].name).filter((n) => n !== BLOCK_INFO[shape].name),
      rand,
    );
    return {
      prompt: `Você está no bloco "${BLOCK_INFO[shape].name}". Subindo o braço (em direção ao corpo), qual bloco vem a seguir?`,
      ...o,
      explain: `A ordem é sempre C → A → G → E → D, e depois volta ao C. Depois de "${BLOCK_INFO[shape].name}" vem "${BLOCK_INFO[next].name}".`,
    };
  }

  const name = pick(NOTE_NAMES, rand);
  const pc = pitchClass(parseTonicOrDefault(name));
  const block = pick(noteBlocks(pc), rand);
  const target = pick(block.notes, rand);
  const last = Math.max(15, block.maxFret);
  const shown = formatNote(name);
  return {
    prompt: `Este é o bloco "${BLOCK_INFO[block.shape].name}" de ${shown}. Em que casa da ${ordinal(target.string)} corda está o outro ${shown} do bloco?`,
    ...options(String(target.fret), nearbyFrets(target.fret), rand),
    explain: `${BLOCK_INFO[block.shape].where} Neste bloco, o ${shown} da ${ordinal(target.string)} corda fica na casa ${target.fret}.`,
    neck: {
      variant: 'full',
      first: 0,
      last,
      box: { from: block.minFret, to: block.maxFret, label: BLOCK_INFO[block.shape].short },
      dots: block.notes.map((n) =>
        n === target ? { string: n.string, fret: n.fret, text: '?', active: true } : { string: n.string, fret: n.fret, text: shown, root: true },
      ),
      label: `Bloco ${BLOCK_INFO[block.shape].name} de ${shown}; uma posição escondida na ${ordinal(target.string)} corda`,
    },
  };
}

// --- Aula: intervalos descendo pela mesma casa -----------------------------

/** Intervalos usados no treino de ouvido (os que o plano de estudo pede primeiro, mais a 4ª e a 7ª maior). */
const EAR_INTERVALS = ['b3', '3', '4', '5', 'b7', '7'];

export function intervalQuestion(rand: Rand = Math.random): QuizQuestion {
  if (rand() < 0.35) {
    const label = pick(EAR_INTERVALS, rand);
    const root = 45 + Math.floor(rand() * 8);
    const semis = parseInterval(label).semitones;
    const o = options(
      intervalNamePt(parseInterval(label)),
      EAR_INTERVALS.map((l) => intervalNamePt(parseInterval(l))),
      rand,
    );
    return {
      prompt: 'Ouça a tônica e depois a nota de cima, soando juntas. Que intervalo é?',
      ...o,
      audio: [root, root + semis],
      explain: `É uma ${intervalNamePt(parseInterval(label)).toLowerCase()} (${formatInterval(label)}): ${semis} semitons, ${semitonesToTonesPt(semis)} acima da tônica.`,
    };
  }

  const rootFret = 1 + Math.floor(rand() * 12);
  const offset = rand() < 0.5 ? 0 : -1;
  const column = intervalColumn(0, rootFret, offset);
  const candidates = offset === 0 ? column.slice(1) : column;
  const target = pick(candidates, rand);
  const all = [...intervalColumn(0, rootFret, 0), ...intervalColumn(0, rootFret, -1)].map((p) => formatInterval(p.label));
  const fret = rootFret + offset;
  const first = Math.max(0, Math.min(fret, rootFret) - 1);
  const sequence = column.map((p) => formatInterval(p.label)).join(' → ');
  return {
    prompt: `Tônica na 6ª corda, casa ${rootFret}. Que intervalo é a nota marcada (${ordinal(target.string)} corda, casa ${fret})?`,
    ...options(formatInterval(target.label), all, rand),
    explain: `${offset === 0 ? 'Na casa da tônica' : 'Meio tom antes da tônica'}, descendo da 6ª corda: ${sequence}. Na ${ordinal(target.string)} corda é ${intervalNamePt(parseInterval(target.label)).toLowerCase()}.`,
    neck: {
      first,
      last: first + 3,
      dots: [
        { string: 0, fret: rootFret, text: '1', root: true },
        ...(target.string === 0 && target.fret === rootFret ? [] : [{ string: target.string, fret: target.fret, text: '?', active: true }]),
      ],
      label: `Tônica na 6ª corda, casa ${rootFret}, e uma nota marcada na ${ordinal(target.string)} corda, casa ${fret}`,
    },
  };
}

// --- Aula: pentatônica por oitavas -----------------------------------------

export function pentatonicQuestion(scaleId: LessonScaleId, rand: Rand = Math.random): QuizQuestion {
  const scale = LESSON_SCALES[scaleId];
  const name = pick(chromaticTonics(scale.spelling), rand);
  const pc = pitchClass(parseTonicOrDefault(name));
  const cell = pick(octaveCells(scale.shape, pc), rand);
  const fingers = cell.notes.map((n) => n.finger).join(' ');
  const first = Math.max(1, cell.minFret - 1);
  const last = Math.max(cell.maxFret + 1, first + 4);

  if (rand() < 0.55) {
    const top = cell.notes.at(-1)!;
    return {
      prompt: `${scale.name}: célula com a tônica na ${ordinal(cell.rootString)} corda, casa ${cell.rootFret}. Em que casa da ${ordinal(top.string)} corda ela termina (a tônica de cima)?`,
      ...options(String(top.fret), nearbyFrets(top.fret), rand),
      explain: `Dedos ${fingers}. ${
        cell.shift > 0
          ? 'O desenho cruza da corda Sol para a Si, então as notas a partir dali andam uma casa'
          : 'O desenho não passa pela corda Si, então fica igual'
      }: termina na casa ${top.fret}.`,
      neck: {
        first,
        last,
        dots: [{ string: cell.notes[0].string, fret: cell.notes[0].fret, text: String(cell.notes[0].finger), root: true }],
        label: `Tônica na ${ordinal(cell.rootString)} corda, casa ${cell.rootFret}`,
      },
    };
  }

  const hidden = pick(cell.notes.slice(1), rand);
  return {
    prompt: `${scale.name}: qual dedo toca a nota marcada nesta célula?`,
    ...options(String(hidden.finger), ['1', '2', '3', '4'], rand),
    explain: `Um dedo por casa, sempre a mesma sequência: ${fingers}.${
      hidden.shifted ? ' Depois da corda Sol a mão anda uma casa, mas os dedos não mudam.' : ''
    }`,
    neck: {
      first,
      last,
      dots: cell.notes.map((n) =>
        n === hidden
          ? { string: n.string, fret: n.fret, text: '?', active: true }
          : { string: n.string, fret: n.fret, text: String(n.finger), root: n.degree === 0 },
      ),
      label: `Célula de ${scale.name} a partir da ${ordinal(cell.rootString)} corda, casa ${cell.rootFret}, com uma nota marcada`,
    },
  };
}
