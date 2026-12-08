/**
 * Aula "Ache qualquer nota no braço com 5 blocos".
 *
 * As posições de uma mesma nota se agrupam sempre nos mesmos 5 blocos, na
 * ordem C → A → G → E → D (sistema CAGED). O desenho não depende da nota:
 * para outra nota, todo o mapa só desliza pelo braço.
 */

import type { BlockShape } from '@/core/fretboard';

export interface BlockInfo {
  readonly name: string;
  /** Nome curto para botões. */
  readonly short: string;
  /** A que acorde aberto o bloco lembra. */
  readonly looksLike: string;
  /** Onde estão as notas, em relação umas às outras. */
  readonly where: string;
}

export const BLOCK_INFO: Record<BlockShape, BlockInfo> = {
  C: {
    name: 'Forma de C',
    short: 'Forma de C',
    looksLike: 'Lembra o acorde de Dó aberto',
    where: 'Nota na 5ª corda e na 2ª, duas casas atrás.',
  },
  A: {
    name: 'Forma de A',
    short: 'Forma de A',
    looksLike: 'Lembra o acorde de Lá aberto',
    where: 'Nota na 5ª corda e na 3ª, duas casas à frente.',
  },
  G: {
    name: 'Primeiro triângulo',
    short: '1º triângulo',
    looksLike: 'Lembra o acorde de Sol aberto',
    where: 'Nota na 3ª corda e, três casas à frente, na 6ª e na 1ª (mesma casa).',
  },
  E: {
    name: 'Segundo triângulo',
    short: '2º triângulo',
    looksLike: 'Lembra o acorde de Mi aberto',
    where: 'Nota na 6ª e na 1ª corda (mesma casa) e na 4ª, duas casas à frente.',
  },
  D: {
    name: 'Forma de D',
    short: 'Forma de D',
    looksLike: 'Lembra o acorde de Ré aberto',
    where: 'Nota na 4ª corda e na 2ª, três casas à frente.',
  },
};

export const NOTE_MAP_TEXT = {
  eyebrow: 'Aula · Mapa do braço',
  title: 'Ache qualquer nota no braço com 5 blocos',
  lead: 'Saber onde está cada nota é o que liberta você da cifra e da tablatura. As posições de uma nota formam sempre os mesmos 5 blocos: aprenda o desenho uma vez e use para todas as notas.',

  problem: {
    title: 'Parece aleatório, mas tem padrão',
    body: 'A mesma nota aparece em vários lugares do braço. Soltos assim, os pontos são difíceis de lembrar. Agrupados em blocos vizinhos, viram um desenho que se repete.',
  },

  step1: {
    title: 'Agrupe a nota em 5 blocos',
    body: 'Cada bloco ocupa umas 3 ou 4 casas e tem 2 ou 3 posições da nota. Quatro deles lembram acordes que você já conhece. Os dois "triângulos" juntam a 6ª e a 1ª corda na mesma casa.',
  },

  step2: {
    title: 'Cada bloco passa a vez para o próximo',
    body: 'Blocos vizinhos compartilham uma posição: a última nota de um é a primeira do seguinte. A ordem nunca muda: C → A → G → E → D, e depois do D volta o C, 12 casas acima. Por isso o método é conhecido como sistema CAGED.',
    bridge: 'Pontos com anel: a nota que liga dois blocos.',
  },

  step3: {
    title: 'O mapa é o mesmo para todas as notas',
    body: 'Você não precisa decorar 5 blocos para Dó, mais 5 para Ré e mais 5 para Mi. É um mapa só: para trocar de nota, desloque o ponto de partida e o desenho inteiro vai junto.',
    follow: 'Acompanhe um bloco',
  },

  routine: {
    title: 'Plano de estudo',
    items: [
      { title: 'Dia 1', text: 'Um bloco por vez: toque as notas do bloco dizendo o nome dele em voz alta ("primeiro triângulo").' },
      { title: 'Dia 2', text: 'Passeie pelo braço tocando só as notas de cada bloco, subindo e descendo, sem parar.' },
      { title: 'Dia 3', text: 'Troque de nota. Ache o bloco mais perto da pestana e siga a ordem C → A → G → E → D.' },
      { title: 'Dia 4', text: 'Sorteie uma nota e encontre todas as posições dela em até 30 segundos.' },
      { title: 'Depois', text: 'Em cada bloco, monte o acorde maior que ele lembra. É o primeiro passo para tocar sem cifra.' },
    ],
  },

  mistakes: {
    title: 'Erros comuns',
    items: [
      'Decorar 5 blocos para cada nota. O desenho é um só; o que muda é onde ele começa.',
      'Pular a ordem dos blocos. Depois do D vem sempre o C, 12 casas acima do C anterior.',
      'Esquecer as cordas soltas: em notas como Mi e Ré, um dos blocos começa na casa 0.',
    ],
  },
} as const;
