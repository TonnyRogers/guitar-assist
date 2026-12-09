/**
 * Aula "Domine a pestana". Fontes e política editorial: docs/fontes-das-aulas.md.
 *
 * As formas abaixo são moldes móveis (casas relativas à casa da pestana).
 * O dedilhado e as cordas que o indicador segura sozinho vêm do gerador
 * (`findVoicing`, `indexOnlyStrings`) e são conferidos em teste.
 */

export type BarreShapeId = 'E' | 'Em' | 'A' | 'Am';

export interface BarreShape {
  readonly id: BarreShapeId;
  readonly name: string;
  /** Corda da fundamental (0 = 6ª corda). */
  readonly rootString: 0 | 1;
  /** Sufixo da cifra ('' maior, 'm' menor). */
  readonly suffix: '' | 'm';
  /** Casas relativas à pestana (0 = casa da pestana; null = corda abafada). */
  readonly offsets: readonly (number | null)[];
  readonly hint: string;
}

export const BARRE_SHAPES: Record<BarreShapeId, BarreShape> = {
  E: {
    id: 'E',
    name: 'Forma de E (maior)',
    rootString: 0,
    suffix: '',
    offsets: [0, 2, 2, 1, 0, 0],
    hint: 'É o acorde de Mi aberto "empurrado" para cima, com o indicador fazendo o papel da pestana do instrumento.',
  },
  Em: {
    id: 'Em',
    name: 'Forma de E (menor)',
    rootString: 0,
    suffix: 'm',
    offsets: [0, 2, 2, 0, 0, 0],
    hint: 'Igual à forma maior, sem o dedo da 3ª corda: o indicador passa a segurar uma corda a mais.',
  },
  A: {
    id: 'A',
    name: 'Forma de A (maior)',
    rootString: 1,
    suffix: '',
    offsets: [null, 0, 2, 2, 2, 0],
    hint: 'O acorde de Lá aberto com pestana. A 6ª corda não soa: abafe com a ponta do indicador.',
  },
  Am: {
    id: 'Am',
    name: 'Forma de A (menor)',
    rootString: 1,
    suffix: 'm',
    offsets: [null, 0, 2, 2, 1, 0],
    hint: 'O acorde de Lá menor aberto com pestana. Também sem a 6ª corda.',
  },
};

export const BARRE_SHAPE_ORDER: readonly BarreShapeId[] = ['E', 'Em', 'A', 'Am'];

/** Molde → casas reais com a pestana na casa `fret`. */
export const shapeFrets = (shape: BarreShape, fret: number): (number | null)[] =>
  shape.offsets.map((o) => (o === null ? null : o + fret));

/** Do mais fácil ao completo: o mesmo F em três etapas (casas reais). */
export const F_BUILD_UP: readonly { readonly title: string; readonly frets: readonly (number | null)[]; readonly text: string }[] = [
  { title: '1. Três dedos', frets: [null, null, 3, 2, 1, null], text: 'Só as cordas 4, 3 e 2. Ainda sem pestana: acostume a mão ao desenho.' },
  { title: '2. Mini-pestana', frets: [null, null, 3, 2, 1, 1], text: 'O indicador deita sobre as cordas 2 e 1. É a pestana em miniatura.' },
  { title: '3. Pestana completa', frets: [1, 3, 3, 2, 1, 1], text: 'O indicador cobre as 6 cordas. Some o baixo grave e o acorde ganha corpo.' },
];

export const BARRE_TEXT = {
  eyebrow: 'Aula · Acordes',
  title: 'Domine a pestana',
  lead: 'A pestana é o que libera o braço inteiro: com quatro formas você toca qualquer acorde maior ou menor. Ela depende mais de posição e de ajuste fino do que de força.',

  why: {
    title: 'Por que a pestana trava',
    body: 'Um dedo só precisa segurar várias cordas, e as articulações do indicador têm dobras que deixam algumas cordas sem pressão. O polegar costuma apertar demais, a mão cansa e as cordas trastejam. A boa notícia: o indicador não precisa apertar todas as cordas por igual.',
  },

  step1: {
    title: 'Onde o indicador realmente trabalha',
    body: 'Numa pestana, as cordas que têm outro dedo na frente já estão resolvidas por esse dedo. O indicador só precisa soar firme nas cordas em que está sozinho. Escolha uma forma e mova a pestana pelo braço.',
  },

  technique: {
    title: 'Técnica em seis pontos',
    items: [
      { title: 'Indicador levemente de lado', text: 'Role o indicador um pouco para a lateral, em vez de deixá-lo chapado. A borda é mais firme e evita que as dobras caiam sobre as cordas.' },
      { title: 'Colado ao traste', text: 'Posicione a pestana logo atrás do traste. Quanto mais perto, menos pressão é necessária.' },
      { title: 'Polegar como apoio', text: 'O polegar fica atrás do braço, mais ou menos atrás do dedo médio. Ele é apoio e alavanca, não um torno: não esmague o braço.' },
      { title: 'Peso do braço', text: 'Puxe levemente o braço para trás, a partir do ombro. Parte da pressão vem do peso do braço, e a mão cansa menos.' },
      { title: 'Ajuste fino, não força', text: 'Se uma corda falhar, deslize o indicador alguns milímetros para cima ou para baixo, ou role um pouco mais, até tirar a dobra de cima dela.' },
      { title: 'Pressão mínima', text: 'Aperte só até soar limpo. Depois alivie: a pestana deve ser sustentável por uma música inteira.' },
    ],
  },

  buildUp: {
    title: 'Do mais fácil ao completo',
    body: 'Não comece pela pestana inteira. Construa o F em etapas e só avance quando a etapa atual soar limpa.',
  },

  progression: {
    title: 'Uma forma, qualquer tom',
    body: 'Com a fundamental na 6ª corda (forma de E), o acorde do IV grau fica na 5ª corda na mesma casa (forma de A), e o do V grau, duas casas acima. São os três acordes de muita música popular, com a mão quase parada.',
  },

  diagnosis: {
    title: 'Qual corda não soa?',
    body: 'Toque corda por corda. Quando uma falhar, toque nela abaixo e veja a causa mais provável.',
    indexOnly:
      'Só o indicador segura esta corda. Provavelmente uma dobra do dedo caiu sobre ela: role o indicador um pouco para a lateral ou deslize-o alguns milímetros até a corda soar.',
    otherFinger: (finger: number) =>
      `O dedo ${finger} é quem aperta esta corda. Use a ponta do dedo, bem arqueado, e confira se ele não está encostando na corda vizinha.`,
    muted: 'Esta corda não deve soar nesta forma. Abafe-a com a ponta do indicador ou do dedo que estiver mais perto.',
    open: 'Esta corda é tocada solta nesta forma: confira se nenhum dedo está encostando nela.',
    neighbor: 'Se nada disso resolver, confira a afinação e a regulagem do instrumento: cordas muito altas tornam a pestana bem mais difícil.',
  },

  faq: {
    title: 'Perguntas frequentes',
    items: [
      {
        q: 'Quanto tempo leva para a pestana soar limpa?',
        a: 'Varia muito de pessoa para pessoa e de instrumento para instrumento. O que mais pesa é a constância: poucos minutos por dia, com pausas, rendem mais do que uma sessão longa de vez em quando.',
      },
      {
        q: 'É normal doer?',
        a: 'Cansaço na mão e sensibilidade na ponta dos dedos no começo são comuns. Dor aguda, formigamento, dormência ou dor no punho ou no antebraço não são: pare, descanse e, se continuar, procure um profissional de saúde.',
      },
      {
        q: 'Preciso de mais força?',
        a: 'Em geral, não. A maioria das pestanas que falham melhora com posição (indicador de lado, perto do traste) e com o peso do braço, não com mais aperto do polegar.',
      },
      {
        q: 'Por que é mais difícil perto da cabeça do braço?',
        a: 'Nas primeiras casas, os trastes são mais espaçados e a corda costuma exigir mais força para encostar no traste, sobretudo se o instrumento estiver mal regulado. Por isso muitos professores sugerem treinar primeiro por volta da casa 5 e ir descendo aos poucos.',
      },
      {
        q: 'Violão de aço, de náilon e guitarra: muda?',
        a: 'Muda. Cordas de aço mais grossas exigem mais pressão; o náilon tem menos tensão, mas o braço costuma ser mais largo; a guitarra elétrica, com cordas finas, costuma ser a mais leve. Uma regulagem com um luthier (altura das cordas) faz muita diferença em qualquer um deles.',
      },
      {
        q: 'Posso usar versões mais fáceis enquanto aprendo?',
        a: 'Pode e deve. Toque as músicas com versões reduzidas (aula de acordes difíceis) e estude a pestana em paralelo, alguns minutos por dia.',
      },
    ],
  },
} as const;
