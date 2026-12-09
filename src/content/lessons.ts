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

/** Em ordem de estudo: acordes → onde estão as notas → como elas se relacionam → escalas. */
export const LESSONS: readonly LessonSummary[] = [
  {
    slug: 'acordes-dificeis-sem-pestana',
    title: 'Acordes difíceis sem sofrimento',
    summary:
      'F, Bm, B, Bb, F#m e C#m não cabem na mão? Toque versões com menos cordas, use o capotraste ou troque por um acorde vizinho, e continue tocando a música.',
    minutes: 9,
    tags: ['acordes', 'iniciante', 'capotraste'],
    goals: [
      'Tocar F, Bm, B, Bb, F#m e C#m sem pestana completa.',
      'Escolher a casa do capotraste para tocar uma música com formas abertas.',
      'Saber quando uma substituição (como F7M no lugar de F) combina com a música.',
    ],
    plan: [
      {
        id: 'reduzidas',
        title: 'Versões reduzidas',
        text: 'Aprenda a versão de três dedos de F e de Bm. Toque cada uma e confira se todas as cordas soam.',
        done: 'Pronto quando as duas soarem limpas, 5 vezes seguidas.',
      },
      {
        id: 'trocas',
        title: 'Trocas com acordes abertos',
        text: 'Alterne C ↔ F (três dedos) e G ↔ Bm (sem a 1ª corda), um acorde a cada 4 tempos, a 60 bpm.',
        done: 'Pronto quando trocar sem parar o metrônomo por 1 minuto.',
      },
      {
        id: 'capo',
        title: 'Capotraste na prática',
        text: 'Escolha uma música em Sib ou Mib maior, ache a casa do capo na aula e toque com as formas abertas.',
        done: 'Pronto quando tocar a música inteira com o capo, sem consultar a cifra original.',
      },
      {
        id: 'substituicoes',
        title: 'Ouvido nas substituições',
        text: 'Toque F e depois F7M, Bm e depois Bm7, sobre a mesma melodia (cantada ou gravada).',
        done: 'Pronto quando souber dizer, de ouvido, em qual trecho a substituição combina.',
      },
      {
        id: 'musica',
        title: 'Uma música do começo ao fim',
        text: 'Escolha uma música que você travava por causa de um acorde difícil e toque-a usando a melhor alternativa.',
        done: 'Pronto quando tocar a música inteira sem parar.',
      },
    ],
    mistakes: [
      'Achar que a versão reduzida é "errada". Se as notas do acorde estão lá, o acorde está certo.',
      'Deixar cordas abafadas soarem. Nas versões reduzidas, abafe as cordas marcadas com x (com a ponta de um dedo ou sem tocá-las).',
      'Usar o capo e esquecer de transpor: com o capo, você lê as formas, não os acordes que soam.',
    ],
    nextStep:
      'Quando pegar uma cifra nova, marque os acordes difíceis e decida antes de tocar: versão reduzida, capo ou substituição. Com o tempo, troque as alternativas pela pestana (próxima aula).',
  },
  {
    slug: 'dominando-a-pestana',
    title: 'Domine a pestana',
    summary:
      'Quatro formas móveis tocam qualquer acorde maior ou menor. Entenda onde o indicador realmente trabalha, ajuste a técnica e construa a pestana em etapas.',
    minutes: 12,
    tags: ['acordes', 'pestana', 'técnica'],
    goals: [
      'Tocar as formas de E e de A com pestana, maiores e menores, com todas as cordas soando.',
      'Diagnosticar por que uma corda não soa e corrigir a posição.',
      'Usar as formas móveis para tocar I, IV e V em qualquer tom.',
    ],
    plan: [
      {
        id: 'so-indicador',
        title: 'Só o indicador',
        text: 'Faça uma pestana só com o indicador na casa 5 e toque corda por corda, ajustando a posição até todas soarem.',
        done: 'Pronto quando as 6 cordas soarem limpas, 5 vezes seguidas.',
      },
      {
        id: 'aperta-solta',
        title: 'Aperta e solta',
        text: 'Monte a forma de E na casa 5. Aperte por 2 tempos e alivie por 2 tempos, sem tirar os dedos das cordas, a 60 bpm.',
        done: 'Pronto quando fizer 1 minuto sem dor e sem trastejar.',
      },
      {
        id: 'etapas-f',
        title: 'O F em etapas',
        text: 'Três dedos → mini-pestana → pestana completa. Só avance quando a etapa atual soar limpa.',
        done: 'Pronto quando o F completo soar limpo, 5 vezes seguidas.',
      },
      {
        id: 'troca-minuto',
        title: 'Trocas de um minuto',
        text: 'Conte quantas trocas limpas você faz em 1 minuto entre C e F, e entre Am e Bm. Anote o número.',
        done: 'Pronto quando bater o seu próprio recorde em 3 dias seguidos.',
      },
      {
        id: 'i-iv-v',
        title: 'I, IV e V com pestana',
        text: 'Escolha um tom na aula e toque I – IV – V – I com as formas de E e de A, 4 tempos cada, a 70 bpm.',
        done: 'Pronto quando trocar sem parar o metrônomo em 2 tons diferentes.',
      },
    ],
    mistakes: [
      'Apertar com o polegar como um torno. A pressão vem da posição e do peso do braço.',
      'Indicador chapado: as dobras dos dedos caem sobre as cordas. Role o dedo levemente para a lateral.',
      'Treinar até doer. Sessões curtas, com pausas; dor aguda ou formigamento são sinal para parar.',
    ],
    nextStep:
      'Em toda música nova, procure um acorde que você tocava em versão reduzida e experimente a versão com pestana. Com as formas de E e A, você toca qualquer cifra maior ou menor do braço.',
  },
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
