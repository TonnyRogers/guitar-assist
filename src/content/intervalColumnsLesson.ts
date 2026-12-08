/**
 * Aula "Leia os intervalos descendo pela mesma casa".
 *
 * Com a tônica na 6ª corda, cada casa tem uma sequência fixa de intervalos
 * nas cordas de baixo, porque passar para a corda vizinha mais aguda na mesma
 * casa soma sempre uma 4ª justa (e uma 3ª maior entre Sol e Si). Os números
 * vêm de `intervalColumn` (core/fretboard/intervalMap.ts); aqui fica só o texto.
 */

export interface ChordFilter {
  readonly id: string;
  /** Rótulo ASCII (cifra brasileira); formate com `formatSuffix` na tela. */
  readonly label: string;
  readonly intervals: readonly string[];
  readonly hint: string;
}

export const CHORD_FILTERS: readonly ChordFilter[] = [
  { id: 'all', label: 'Todos', intervals: [], hint: 'Os 12 intervalos em volta da tônica.' },
  { id: 'major', label: 'Maior', intervals: ['1', '3', '5'], hint: 'Tônica, 3ª maior e 5ª: o acorde maior.' },
  { id: 'minor', label: 'm', intervals: ['1', 'b3', '5'], hint: 'Tônica, 3ª menor e 5ª: o acorde menor.' },
  { id: 'dom7', label: '7', intervals: ['1', '3', '5', 'b7'], hint: 'Acorde maior com 7ª menor: a dominante.' },
  { id: 'm7', label: 'm7', intervals: ['1', 'b3', '5', 'b7'], hint: 'Acorde menor com 7ª menor.' },
  { id: 'maj7', label: '7M', intervals: ['1', '3', '5', '7'], hint: 'Acorde maior com 7ª maior.' },
  { id: 'lydian', label: '7M(#11)', intervals: ['1', '3', '7', '#11'], hint: 'A 4ª aumentada sobre o 7M: o som lídio.' },
];

export const INTERVAL_COLUMNS_TEXT = {
  eyebrow: 'Aula · Intervalos',
  title: 'Leia os intervalos descendo pela mesma casa',
  lead: 'Não importa o nome da nota: importa o intervalo. Com a tônica na 6ª corda, cada casa guarda uma sequência fixa de intervalos nas cordas de baixo. Decore duas sequências e você enxerga qualquer acorde em volta da tônica.',

  rule: {
    title: 'O que é "embaixo"',
    body: '"Embaixo" é a corda vizinha mais fina: a que fica embaixo quando você olha para o braço enquanto toca. Descer uma corda na mesma casa soma sempre uma 4ª justa. A exceção é a passagem da corda Sol para a Si, que soma uma 3ª maior.',
    fourth: '+ 4ª justa',
    third: '+ 3ª maior',
  },

  step1: {
    title: 'Na casa da tônica',
    body: 'Comece pela tônica e desça corda por corda, sem sair da casa. A sequência é sempre a mesma.',
    tip: 'Toque a tônica junto com a 7ª menor. Esse é o som que aparece nos acordes com sétima (7 e m7): quando você ouvir, vai reconhecer.',
  },

  step2: {
    title: 'Meio tom antes da tônica',
    body: 'Volte uma casa e faça o mesmo. Agora a 6ª corda é a 7ª maior, e a sequência traz a 3ª maior, a 6ª, a 9ª e a 11ª aumentada.',
    tip: 'A 11ª aumentada (ou 4ª aumentada) é o som do modo lídio. A última corda repete a 7ª maior, duas oitavas acima.',
  },

  step3: {
    title: 'Junte tudo e ache os acordes',
    body: 'Com as duas casas você já tem as notas dos acordes mais usados. Escolha um acorde e veja onde estão as notas dele em volta da tônica.',
  },

  otherString: {
    title: 'E com a tônica na 5ª corda?',
    body: 'A regra de somar uma 4ª continua valendo, mas a passagem Sol → Si chega mais cedo. Por isso a sequência muda a partir da corda Si. Troque a corda da tônica lá em cima e compare.',
  },

  routine: {
    title: 'Plano de estudo',
    items: [
      { title: 'Dia 1', text: 'Só a casa da tônica. Desça falando os intervalos: "tônica, quarta, sétima, terça menor, quinta, oitava".' },
      { title: 'Dia 2', text: 'Toque cada intervalo junto com a tônica e preste atenção no som de cada um.' },
      { title: 'Dia 3', text: 'Meio tom antes: "sétima maior, terça, sexta, nona, décima primeira aumentada, sétima maior".' },
      { title: 'Dia 4', text: 'Mude a tônica de casa e repita sem olhar o nome das notas. A sequência não muda.' },
      { title: 'Depois', text: 'Escolha um acorde (ex.: m7) e monte-o só com as notas das duas casas. Experimente inversões.' },
    ],
  },

  mistakes: {
    title: 'Erros comuns',
    items: [
      'Pensar no nome das notas antes dos intervalos. Primeiro a função (3ª, 7ª), depois o nome.',
      'Esquecer a exceção entre Sol e Si: é ali que a conta de "somar uma 4ª" muda.',
      'Achar que a sequência vale para qualquer corda. Ela vale com a tônica na 6ª corda; na 5ª corda muda depois da corda Sol.',
    ],
  },
} as const;
