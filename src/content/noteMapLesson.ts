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
    body: 'Cada bloco ocupa 3 ou 4 casas e tem 2 ou 3 posições da nota. Os cinco têm o desenho das tônicas de um acorde aberto que você provavelmente já conhece: C, A, G, E e D. Os dois "triângulos" (formas de G e de E) juntam a 6ª e a 1ª corda na mesma casa, duas oitavas de distância.',
    how: 'Para se orientar no braço, leia as casas marcadas (3, 5, 7, 9 e 12). Elas ajudam a lembrar onde cada bloco começa.',
  },

  step2: {
    title: 'Cada bloco passa a vez para o próximo',
    body: 'Blocos vizinhos se encostam: a posição na borda de um bloco (a casa mais alta dele) é também a borda do próximo. Entre os dois triângulos são duas posições ao mesmo tempo, na 6ª e na 1ª corda. A ordem nunca muda: C → A → G → E → D, e depois do D volta o C, 12 casas acima. Essa sequência dá nome ao método: sistema CAGED.',
    bridge: 'Pontos com anel: as posições que ligam dois blocos vizinhos.',
  },

  step3: {
    title: 'O mapa é o mesmo para todas as notas',
    body: 'Você não precisa decorar 5 blocos para Dó, mais 5 para Ré e mais 5 para Mi. É um mapa só: para trocar de nota, desloque o ponto de partida e o desenho inteiro vai junto.',
    follow: 'Acompanhe um bloco',
  },
} as const;
