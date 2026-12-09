/**
 * Aula "Acordes difíceis sem sofrimento". Fontes e política editorial:
 * docs/fontes-das-aulas.md. Toda forma listada aqui é conferida em teste:
 * precisa existir no gerador (`findVoicing`) para a cifra indicada.
 */

export type AlternativeKind = 'reduced' | 'substitute';

export interface ChordAlternative {
  /** Cifra ASCII que esta forma toca (igual ao acorde, ou outra em substituições). */
  readonly symbol: string;
  readonly frets: readonly (number | null)[];
  readonly name: string;
  readonly kind: AlternativeKind;
  /** O que se ganha e o que se perde. */
  readonly tradeoff: string;
}

export interface HardChord {
  readonly symbol: string;
  /** Forma completa usual (com pestana). */
  readonly full: readonly (number | null)[];
  readonly why: string;
  readonly alternatives: readonly ChordAlternative[];
}

export const HARD_CHORDS: readonly HardChord[] = [
  {
    symbol: 'F',
    full: [1, 3, 3, 2, 1, 1],
    why: 'Nenhuma corda solta ajuda o F: a forma completa pede pestana na casa 1, onde a pressão costuma ser maior.',
    alternatives: [
      { symbol: 'F', frets: [null, null, 3, 2, 1, null], name: 'Três dedos', kind: 'reduced', tradeoff: 'Sem pestana e sem baixo grave. Ótimo para acompanhar junto com outros instrumentos.' },
      { symbol: 'F', frets: [null, null, 3, 2, 1, 1], name: 'Mini-pestana', kind: 'reduced', tradeoff: 'O indicador deita só sobre as cordas 2 e 1. Soa mais cheio e prepara a mão para a pestana completa.' },
      { symbol: 'F7M', frets: [null, null, 3, 2, 1, 0], name: 'F7M', kind: 'substitute', tradeoff: 'A 1ª corda fica solta e soa a 7ª maior (Mi). Mais suave e aberto; confira de ouvido se combina com a melodia.' },
    ],
  },
  {
    symbol: 'Bm',
    full: [null, 2, 4, 4, 3, 2],
    why: 'A forma completa é a de Lá menor com pestana na casa 2.',
    alternatives: [
      { symbol: 'Bm', frets: [null, 2, 4, 4, 3, null], name: 'Sem a 1ª corda', kind: 'reduced', tradeoff: 'Quatro dedos e nenhuma pestana. Mantém o Si no baixo.' },
      { symbol: 'Bm', frets: [null, null, null, 4, 3, 2], name: 'Tríade aguda', kind: 'reduced', tradeoff: 'Três dedos nas cordas agudas. Leve e brilhante, sem graves.' },
      { symbol: 'Bm7', frets: [null, 2, 0, 2, 0, 2], name: 'Bm7', kind: 'substitute', tradeoff: 'Três dedos e cordas soltas. Acrescenta a 7ª menor (Lá): soa mais aberto, comum em pop e MPB.' },
    ],
  },
  {
    symbol: 'B',
    full: [null, 2, 4, 4, 4, 2],
    why: 'Pede pestana na casa 2 e mais três notas na mesma casa, num espaço apertado.',
    alternatives: [
      { symbol: 'B', frets: [null, 2, 4, 4, 4, null], name: 'Sem a 1ª corda', kind: 'reduced', tradeoff: 'Sem pestana, mas com os quatro dedos lado a lado. Mantém o Si no baixo.' },
      { symbol: 'B', frets: [null, null, null, 4, 4, 2], name: 'Tríade aguda', kind: 'reduced', tradeoff: 'Três dedos nas cordas agudas, sem graves.' },
      { symbol: 'B7', frets: [null, 2, 1, 2, 0, 2], name: 'B7', kind: 'substitute', tradeoff: 'Forma aberta muito usada. A 7ª menor deixa o som de dominante: funciona bem quando o B leva a Mi (V grau de Mi maior).' },
    ],
  },
  {
    symbol: 'Bb',
    full: [null, 1, 3, 3, 3, 1],
    why: 'É a forma de Lá com pestana na casa 1, a mais dura do braço.',
    alternatives: [
      { symbol: 'Bb', frets: [null, 1, 3, 3, 3, null], name: 'Sem a 1ª corda', kind: 'reduced', tradeoff: 'Sem pestana: quatro dedos lado a lado. Mantém o Sib no baixo.' },
      { symbol: 'Bb', frets: [null, null, null, 3, 3, 1], name: 'Tríade aguda', kind: 'reduced', tradeoff: 'Três dedos nas cordas agudas, sem graves.' },
    ],
  },
  {
    symbol: 'F#m',
    full: [2, 4, 4, 2, 2, 2],
    why: 'É a forma de Mi menor com pestana na casa 2: o indicador segura quatro cordas sozinho.',
    alternatives: [
      { symbol: 'F#m', frets: [2, 4, 4, 2, null, null], name: 'Só as graves', kind: 'reduced', tradeoff: 'Quatro dedos, sem pestana. Encorpado, bom para ritmo.' },
      { symbol: 'F#m', frets: [null, null, null, 2, 2, 2], name: 'Três cordas, um dedo', kind: 'reduced', tradeoff: 'Uma mini-pestana nas cordas agudas. O baixo vira a 3ª (Lá): soa mais leve.' },
      { symbol: 'F#m7', frets: [2, 0, 2, 2, 2, 0], name: 'F#m7', kind: 'substitute', tradeoff: 'Cordas soltas e sem pestana. Acrescenta a 7ª menor (Mi).' },
    ],
  },
  {
    symbol: 'C#m',
    full: [null, 4, 6, 6, 5, 4],
    why: 'É a forma de Lá menor com pestana na casa 4.',
    alternatives: [
      { symbol: 'C#m', frets: [null, 4, 6, 6, 5, null], name: 'Sem a 1ª corda', kind: 'reduced', tradeoff: 'Quatro dedos, sem pestana. Mantém o Dó# no baixo.' },
      { symbol: 'C#m', frets: [null, null, null, 6, 5, 4], name: 'Tríade aguda', kind: 'reduced', tradeoff: 'Três dedos nas cordas agudas.' },
      { symbol: 'C#m7', frets: [null, 4, 2, 4, 0, 0], name: 'C#m7', kind: 'substitute', tradeoff: 'Usa duas cordas soltas. Acrescenta a 7ª menor (Si); muito comum em tom de Mi maior.' },
    ],
  },
];

/** Formas abertas confortáveis para o cálculo do capotraste (cifras ASCII). */
export const EASY_OPEN_SHAPES: readonly string[] = ['C', 'D', 'E', 'G', 'A', 'Am', 'Dm', 'Em'];

/** Progressão usada no exemplo do capotraste: I–V–vi–IV (índices de grau no campo maior). */
export const CAPO_PROGRESSION = { label: 'I – V – vi – IV', degrees: [0, 4, 5, 3] } as const;

export const HARD_CHORDS_TEXT = {
  eyebrow: 'Aula · Acordes',
  title: 'Acordes difíceis sem sofrimento',
  lead: 'Alguns acordes "abertos" simplesmente não cabem bem na mão no começo, e outros pedem pestana. Você não precisa travar a música por isso: há versões menores, o capotraste e substituições.',

  why: {
    title: 'Por que alguns acordes não cabem',
    body: 'Os acordes abertos fáceis (C, D, E, G, A e os menores Am, Dm, Em) aproveitam notas das cordas soltas. Quando as notas do acorde não coincidem com as cordas soltas, sobra trabalho para a mão: pestana, quatro dedos apertados ou aberturas grandes. Mãos diferentes sentem isso de formas diferentes.',
  },

  step1: {
    title: 'Toque menos cordas',
    body: 'Um acorde não precisa de seis cordas para ser ele mesmo: basta ter as notas dele. Versões com três ou quatro cordas soam corretas e são muito usadas, principalmente quando há baixo ou outro instrumento na música.',
  },

  step2: {
    title: 'Use o capotraste',
    body: 'O capotraste (capo) sobe o tom de todas as cordas soltas. Com ele, você toca formas fáceis e o som sai no tom da música. Escolha o tom e veja onde colocar o capo para tocar a progressão I – V – vi – IV, muito comum no pop.',
    note: 'Capos muito altos deixam o som mais fino. Entre várias opções boas, prefira a casa mais baixa.',
  },

  step3: {
    title: 'Troque por um acorde vizinho',
    body: 'Algumas formas abertas soam como o acorde original com uma nota a mais (em geral a 7ª). F7M no lugar de F, Bm7 no lugar de Bm, B7 no lugar de B. Mudam a cor, por isso escute se combinam com a melodia.',
  },

  thumb: {
    title: 'E o polegar por cima?',
    body: 'Alguns guitarristas, principalmente com mãos maiores, apertam a nota da 6ª corda com o polegar por cima do braço e fazem o resto do F com os outros dedos. Funciona para quem tem conforto; não force o punho para conseguir.',
  },

  faq: {
    title: 'Perguntas frequentes',
    items: [
      {
        q: 'Tocar a versão simplificada é "errado"?',
        a: 'Não. Se as notas do acorde estão lá, o acorde está certo. Em bandas é comum que o violão ou a guitarra toque só três ou quatro cordas, já que o baixo cobre os graves.',
      },
      {
        q: 'Quando a nota do baixo importa?',
        a: 'Quando você toca sozinho, a nota mais grave define muito do som. Prefira versões com a fundamental no baixo; as outras soam como inversões (ex.: F#m com Lá no baixo).',
      },
      {
        q: 'Capotraste é "trapaça"?',
        a: 'Não. É uma ferramenta comum entre músicos profissionais, para cantar num tom confortável ou aproveitar o som das cordas soltas.',
      },
      {
        q: 'Então posso esquecer a pestana?',
        a: 'Não precisa ser uma coisa ou outra. Use as alternativas para tocar músicas agora e estude a pestana em paralelo; com o tempo, você escolhe a versão pelo som, não pela dificuldade.',
      },
    ],
  },
} as const;
