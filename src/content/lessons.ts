/**
 * Aulas guiadas: conteúdo em passos, com diagramas interativos, plano de
 * estudo com progresso salvo e teste rápido. Cada aula tem uma página própria
 * em `features/lessons/`; o texto específico de cada uma fica em
 * `content/<aula>Lesson.ts`. Aqui fica o que é comum a todas: ordem da trilha,
 * objetivos, plano de estudo, erros comuns e o passo seguinte fora do app.
 *
 * Regra editorial: cada item do plano diz o que fazer e quando ele está
 * "pronto", para o aluno conseguir medir o próprio progresso.
 */

export interface PlanItem {
  /** Estável: é a chave do progresso salvo. Não renomeie. */
  readonly id: string;
  readonly title: string;
  readonly text: string;
  /** Critério objetivo de conclusão. */
  readonly done: string;
}

export interface LessonSummary {
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  readonly minutes: number;
  readonly tags: readonly string[];
  /** O que o aluno consegue fazer ao final. */
  readonly goals: readonly string[];
  readonly plan: readonly PlanItem[];
  readonly mistakes: readonly string[];
  /** Como continuar sem o app, aplicando em música de verdade. */
  readonly nextStep: string;
}

/** Acertos seguidos no teste rápido para considerar o conteúdo dominado. */
export const QUIZ_STREAK_GOAL = 5;

/** Id do item de progresso do teste rápido (somado aos itens do plano). */
export const QUIZ_ITEM_ID = 'quiz';

/** Em ordem de estudo: onde estão as notas → como elas se relacionam → escalas. */
export const LESSONS: readonly LessonSummary[] = [
  {
    slug: 'mapa-da-nota-em-5-blocos',
    title: 'Ache qualquer nota no braço com 5 blocos',
    summary:
      'As posições de uma nota formam sempre os mesmos 5 blocos, na ordem C → A → G → E → D. Aprenda o desenho em Dó e ele vale para todas as outras notas.',
    minutes: 10,
    tags: ['mapa do braço', 'notas', 'CAGED'],
    goals: [
      'Encontrar todas as posições de qualquer nota no braço.',
      'Reconhecer os 5 blocos e a ordem em que eles se repetem.',
      'Usar os blocos como ponto de partida para acordes e escalas em cinco regiões.',
    ],
    plan: [
      {
        id: 'blocos-do',
        title: 'Os 5 blocos de Dó',
        text: 'Toque as posições de Dó bloco a bloco, dizendo o nome do bloco em voz alta.',
        done: 'Pronto quando fizer os 5 blocos sem olhar a tela.',
      },
      {
        id: 'passeio',
        title: 'Passeio pelo braço',
        text: 'Suba e desça o braço tocando só as posições de Dó, uma nota por tempo, a 60 bpm.',
        done: 'Pronto quando fizer ida e volta sem parar o metrônomo.',
      },
      {
        id: 'outras-notas',
        title: 'Outras notas',
        text: 'Repita com Ré e Mi. Comece pelo bloco mais perto da cabeça do braço e siga a ordem C → A → G → E → D.',
        done: 'Pronto quando achar os 5 blocos de uma nota nova em menos de 1 minuto.',
      },
      {
        id: 'relogio',
        title: 'Contra o relógio',
        text: 'Sorteie uma nota e toque todas as posições dela no braço.',
        done: 'Pronto quando fizer em até 30 segundos, 5 notas seguidas.',
      },
      {
        id: 'acordes',
        title: 'Acordes nos blocos',
        text: 'Em cada bloco de Dó, monte o acorde de Dó maior com a forma que o bloco lembra. As formas de G e de D são difíceis inteiras: toque só 3 ou 4 cordas delas.',
        done: 'Pronto quando tocar Dó maior em 5 regiões do braço.',
      },
    ],
    mistakes: [
      'Decorar 5 blocos para cada nota. O desenho é um só; o que muda é onde ele começa.',
      'Pular a ordem dos blocos. Depois do D vem sempre o C, 12 casas acima do C anterior.',
      'Esquecer as cordas soltas: em notas como Mi e Ré, um dos blocos começa na casa 0.',
    ],
    nextStep:
      'Na próxima música que você aprender, ache a tônica de cada acorde em dois blocos diferentes antes de tocar. Logo você vai escolher onde tocar, em vez de depender da cifra.',
  },
  {
    slug: 'intervalos-na-mesma-casa',
    title: 'Leia os intervalos descendo pela mesma casa',
    summary:
      'Com a tônica na 6ª corda, a casa dela sempre dá tônica, 4ª, 7ª menor, 3ª menor, 5ª e oitava nas cordas de baixo. Meio tom antes, a sequência também é fixa. Duas sequências para achar qualquer acorde.',
    minutes: 8,
    tags: ['intervalos', 'acordes', 'percepção'],
    goals: [
      'Dizer o intervalo de qualquer nota das duas casas em volta da tônica.',
      'Reconhecer de ouvido a 3ª, a 5ª e a 7ª tocadas junto com a tônica.',
      'Montar acordes maiores, menores e com sétima a partir dos intervalos, sem decorar desenhos.',
    ],
    plan: [
      {
        id: 'casa-tonica',
        title: 'Casa da tônica',
        text: 'Desça falando: tônica, quarta, sétima menor, terça menor, quinta, oitava.',
        done: 'Pronto quando falar a sequência tocando, sem olhar a tela.',
      },
      {
        id: 'ouvido',
        title: 'Treino de ouvido',
        text: 'Toque cada intervalo junto com a tônica e cante a nota de cima. Comece pela 5ª, pela 3ª e pela 7ª menor.',
        done: 'Pronto quando acertar de ouvido, no teste rápido, perguntas sobre esses três intervalos.',
      },
      {
        id: 'meio-tom',
        title: 'Meio tom antes',
        text: 'Desça falando: sétima maior, terça maior, sexta, nona, décima primeira aumentada, sétima maior.',
        done: 'Pronto quando falar a sequência tocando, sem olhar a tela.',
      },
      {
        id: 'outras-casas',
        title: 'Outras casas',
        text: 'Mude a tônica de casa e repita as duas sequências sem pensar no nome das notas.',
        done: 'Pronto quando fizer em 3 casas diferentes sem errar.',
      },
      {
        id: 'acordes',
        title: 'Acordes pelos intervalos',
        text: 'Com a tônica em qualquer casa, monte um acorde 7, um m7 e um 7M usando só notas das duas casas.',
        done: 'Pronto quando montar os três e dizer o intervalo de cada nota.',
      },
    ],
    mistakes: [
      'Pensar no nome das notas antes dos intervalos. Primeiro a função (3ª, 7ª), depois o nome.',
      'Esquecer a exceção entre Sol e Si: é ali que a conta de "somar uma 4ª" muda.',
      'Usar a mesma sequência com a tônica em outra corda. Ela vale com a tônica na 6ª corda; na 5ª corda muda a partir da corda Si.',
    ],
    nextStep:
      'Ao tocar um solo ou uma melodia, pare numa nota longa e diga qual intervalo ela forma com o acorde que está soando. Esse hábito é a base para improvisar sabendo o que você está tocando.',
  },
  {
    slug: 'pentatonica-por-oitavas',
    title: 'Decore a pentatônica uma oitava de cada vez',
    summary:
      'Aprenda um desenho pequeno de 6 notas, ache a mesma tônica em outras cordas e repita o desenho. Só um ajuste: entre as cordas Sol e Si, tudo anda uma casa.',
    minutes: 10,
    tags: ['escalas', 'pentatônica', 'memorização'],
    goals: [
      'Tocar a célula de uma oitava da pentatônica de memória, com os dedos certos.',
      'Repetir o mesmo desenho a partir da tônica nas cordas 6, 5, 4 e 3, com o ajuste da corda Si.',
      'Ligar duas células e cobrir duas oitavas com uma digitação só.',
    ],
    plan: [
      {
        id: 'celula',
        title: 'Uma célula',
        text: 'Só a célula da corda mais grave. Suba e desça falando os dedos, uma nota por tempo, a 60 bpm.',
        done: 'Pronto quando fizer 10 vezes seguidas sem erro e de olhos fechados.',
      },
      {
        id: 'duas-regioes',
        title: 'Duas regiões',
        text: 'A mesma célula a partir da tônica em outra corda. Alterne entre as duas regiões sem parar o metrônomo.',
        done: 'Pronto quando trocar de região sem perder o tempo.',
      },
      {
        id: 'corda-si',
        title: 'Cruzando para a corda Si',
        text: 'Toque devagar as células que passam da corda Sol para a Si e sinta a mão avançar uma casa.',
        done: 'Pronto quando acertar a casa de chegada na corda Si sem olhar.',
      },
      {
        id: 'duas-oitavas',
        title: 'Duas oitavas',
        text: 'Encadeie duas células, trocando de posição na tônica do meio. Quando estiver limpo, suba 4 bpm por dia.',
        done: 'Pronto quando tocar as duas oitavas a 80 bpm, subindo e descendo.',
      },
      {
        id: 'frases',
        title: 'Primeiras frases',
        text: 'Improvise frases curtas dentro de uma célula só, terminando sempre na tônica.',
        done: 'Pronto quando criar 3 frases diferentes que terminem na tônica.',
      },
    ],
    mistakes: [
      'Trocar de dedo na tônica a cada região. O dedo da tônica é a âncora: mantenha sempre o mesmo.',
      'Esquecer o deslocamento na corda Si. Se uma nota soar estranha logo depois da corda Sol, confira se a mão avançou uma casa.',
      'Pular para a escala inteira cedo demais. Só junte células quando cada uma sair sem pensar.',
    ],
    nextStep:
      'Coloque uma base de blues em Lá e improvise usando uma célula só. Depois troque de célula. Quando a mão souber o caminho, seu ouvido passa a escolher as notas.',
  },
];

export const lessonBySlug = (slug: string): LessonSummary | undefined => LESSONS.find((l) => l.slug === slug);
