export interface MasteryStep {
  readonly title: string;
  readonly body: string;
}

/** Guia conciso para dominar e aplicar o campo harmônico. */
export const MASTERY_GUIDE: readonly MasteryStep[] = [
  {
    title: 'Ouça antes de decorar',
    body: 'Toque I–IV–V–I e nomeie em voz alta: repouso, movimento, tensão, repouso. A teoria só fixa quando o ouvido reconhece.',
  },
  {
    title: 'Pense em graus, não em cifras',
    body: 'Aprenda progressões como números (IIm–V–I). Assim você toca a mesma música em qualquer tom e entende o que está tocando.',
  },
  {
    title: 'Siga o ciclo T → S → D → T',
    body: 'A maioria das progressões percorre esse caminho. Troque acordes da mesma função (I↔VIm, IV↔IIm) para reharmonizar sem perder o sentido.',
  },
  {
    title: 'Um tom, várias regiões',
    body: 'Escolha um tom por semana e toque o campo inteiro em pelo menos três regiões do braço. Use o explorador de acordes para achar as digitações.',
  },
  {
    title: 'Conduza as vozes',
    body: 'Na troca de acordes, mantenha as notas em comum e mova as outras o mínimo possível. É assim que a harmonia soa "costurada".',
  },
  {
    title: 'Analise músicas reais',
    body: 'Pegue três músicas que você já toca e escreva os graus de cada acorde. Você vai encontrar os mesmos padrões em estilos muito diferentes.',
  },
];
