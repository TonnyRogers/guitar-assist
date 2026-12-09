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
    octave:
      'Cada corda soa mais aguda que a anterior. A 3ª menor desta casa, por exemplo, está uma oitava acima da 3ª menor "colada" na tônica: a altura muda, mas a função no acorde é a mesma.',
    tip: 'Toque a tônica junto com a 7ª menor. Esse som aparece nos acordes com 7ª menor (7, m7 e m7(b5)): quando você ouvir, vai reconhecer.',
  },

  step2: {
    title: 'Meio tom antes da tônica',
    body: 'Volte uma casa e faça o mesmo. Agora a 6ª corda é a 7ª maior, e a sequência traz a 3ª maior, a 6ª, a 9ª e a 11ª aumentada. A 9ª e a 11ª são a 2ª e a 4ª uma oitava acima: com essa distância, elas ganham nome de tensão do acorde.',
    tip: 'A 11ª aumentada (ou 4ª aumentada) é a nota característica do modo lídio. A última corda repete a 7ª maior, duas oitavas acima.',
  },

  step3: {
    title: 'Junte tudo e ache os acordes',
    body: 'Com as duas casas você já tem as notas dos acordes mais usados. Escolha um acorde e veja onde estão as notas dele em volta da tônica.',
  },

  otherString: {
    title: 'E com a tônica na 5ª corda?',
    body: 'A regra de somar uma 4ª continua valendo, mas a passagem Sol → Si chega mais cedo. Por isso a sequência muda a partir da corda Si. Troque a corda da tônica lá em cima e compare.',
  },
} as const;
