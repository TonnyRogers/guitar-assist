/**
 * Aula "Decore a pentatônica uma oitava de cada vez".
 *
 * Método: em vez de decorar a escala inteira numa região do braço (várias
 * oitavas de uma vez), aprenda só uma oitava, com uma digitação fixa, e
 * repita esse mesmo desenho a partir de cada tônica do braço. A única
 * exceção é a passagem da corda Sol para a Si, afinadas com meio tom a menos
 * de distância: ali o desenho anda uma casa para frente.
 */

import type { CellShape } from '@/core/fretboard';
import { parseInterval, type FieldMode } from '@/core/theory';

export type LessonScaleId = 'minorPentatonic' | 'majorPentatonic' | 'major';

export interface LessonScale {
  readonly id: LessonScaleId;
  readonly name: string;
  readonly short: string;
  /** Graus da escala, sem a oitava. */
  readonly degrees: readonly string[];
  /** Modo usado para a grafia das tônicas (Db maior, mas C# menor). */
  readonly spelling: FieldMode;
  readonly shape: CellShape;
  readonly blurb: string;
}

const shape = (degrees: readonly string[], rootFinger: CellShape['rootFinger']): CellShape => ({
  semitones: degrees.map((d) => parseInterval(d).semitones),
  rootFinger,
});

const MINOR_PENT = ['1', 'b3', '4', '5', 'b7'];
const MAJOR_PENT = ['1', '2', '3', '5', '6'];
const MAJOR = ['1', '2', '3', '4', '5', '6', '7'];

export const LESSON_SCALES: Record<LessonScaleId, LessonScale> = {
  minorPentatonic: {
    id: 'minorPentatonic',
    name: 'Pentatônica menor',
    short: 'Penta menor',
    degrees: MINOR_PENT,
    spelling: 'naturalMinor',
    shape: shape(MINOR_PENT, 1),
    blurb: 'A escala do rock e do blues. Cinco notas, duas por corda, tônica no indicador.',
  },
  majorPentatonic: {
    id: 'majorPentatonic',
    name: 'Pentatônica maior',
    short: 'Penta maior',
    degrees: MAJOR_PENT,
    spelling: 'major',
    shape: shape(MAJOR_PENT, 2),
    blurb: 'Som aberto e alegre, do country ao pop. Cinco notas, tônica no dedo médio.',
  },
  major: {
    id: 'major',
    name: 'Escala maior',
    short: 'Maior',
    degrees: MAJOR,
    spelling: 'major',
    shape: shape(MAJOR, 2),
    blurb: 'O método vale para qualquer escala. Com 7 notas a célula tem 8 notas, mas a lógica é a mesma.',
  },
};

export const LESSON_SCALE_ORDER: readonly LessonScaleId[] = ['minorPentatonic', 'majorPentatonic', 'major'];

export const LESSON_TEXT = {
  eyebrow: 'Aula · Escalas',
  title: 'Decore a pentatônica uma oitava de cada vez',
  lead: 'Ficou semanas patinando numa escala? Provavelmente você tentou decorar informação demais de uma vez. Aqui você aprende um desenho pequeno e reaproveita no braço todo.',

  problem: {
    title: 'Por que a escala não entra na cabeça',
    body: 'Um erro comum é estudar a escala em várias oitavas de uma vez, cobrindo todas as cordas numa região do braço. São muitas notas, várias digitações diferentes e nenhuma referência clara.',
    before: 'Tudo de uma vez',
    after: 'Uma oitava por vez',
  },

  step1: {
    title: 'Aprenda uma oitava, e só uma',
    body: 'Comece na tônica da corda mais grave e suba até a próxima tônica. Pare ali. Esse pedaço é a sua célula: poucas notas e uma digitação fixa, um dedo por casa.',
    tips: [
      'Diga os dedos em voz alta enquanto toca. A sequência vira uma frase que você decora como um número de telefone.',
      'Toque subindo e descendo, devagar, até conseguir fazer de olhos fechados.',
      'Não acrescente nada antes disso. Uma célula bem decorada vale mais que a escala inteira pela metade.',
    ],
  },

  step2: {
    title: 'Ache a mesma tônica em outra corda',
    body: 'A tônica aparece em vários lugares do braço. Escolha outra, coloque nela o mesmo dedo e toque o mesmo desenho. Você não aprendeu nada novo e já está tocando em outra região.',
    hint: 'Um dos melhores pontos de partida é a tônica onde a célula anterior terminou.',
  },

  step3: {
    title: 'A pegadinha entre as cordas Sol e Si',
    body: 'As cordas vizinhas são afinadas a uma 4ª justa de distância (5 casas), menos o par Sol e Si, afinado a uma 3ª maior (4 casas). A corda Si fica meio tom "atrasada" em relação às outras. Por isso, quando o desenho passa da Sol para a Si, ele anda uma casa para frente, em direção ao corpo do instrumento, e continua assim na corda Mi aguda.',
    rule: 'Cruzou da corda Sol para a Si? Mesmos dedos, uma casa à frente (na Si e na Mi aguda).',
    noShift: 'Sem passar pela corda Si',
    withShift: 'Passando pela corda Si',
  },

  step4: {
    title: 'Ligue as células e ganhe duas oitavas',
    body: 'A nota final de uma célula é a tônica da próxima. Ao chegar nela, troque de posição: toque essa tônica com o dedo inicial do desenho e repita tudo. Duas células encadeadas cobrem duas oitavas com uma única digitação.',
    context:
      'Esse caminho atravessa o braço na diagonal. As "caixas" tradicionais da pentatônica organizam as mesmas notas numa região fixa, com duas notas por corda. São caminhos diferentes para as mesmas notas: as células ajudam a decorar e a atravessar o braço, e as caixas ajudam a tocar sem sair do lugar. Vale conhecer os dois.',
  },
} as const;
