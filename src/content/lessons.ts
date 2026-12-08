/**
 * Aulas guiadas: dicas mais longas, em passos, com diagramas interativos.
 * Cada aula tem uma página própria em `features/insights/lessons/`.
 */

export interface LessonSummary {
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  readonly minutes: number;
  readonly tags: readonly string[];
}

export const LESSONS: readonly LessonSummary[] = [
  {
    slug: 'pentatonica-por-oitavas',
    title: 'Decore a pentatônica uma oitava de cada vez',
    summary:
      'Aprenda um desenho pequeno de 6 notas, ache a mesma tônica em outras cordas e repita o desenho. Só um ajuste: entre as cordas Sol e Si, tudo anda uma casa.',
    minutes: 10,
    tags: ['escalas', 'pentatônica', 'memorização'],
  },
  {
    slug: 'mapa-da-nota-em-5-blocos',
    title: 'Ache qualquer nota no braço com 5 blocos',
    summary:
      'As posições de uma nota formam sempre os mesmos 5 blocos, na ordem C → A → G → E → D. Aprenda o desenho em Dó e ele vale para todas as outras notas.',
    minutes: 10,
    tags: ['mapa do braço', 'notas', 'CAGED'],
  },
  {
    slug: 'intervalos-na-mesma-casa',
    title: 'Leia os intervalos descendo pela mesma casa',
    summary:
      'Com a tônica na 6ª corda, a casa dela sempre dá tônica, 4ª, 7ª menor, 3ª menor, 5ª e oitava nas cordas de baixo. Meio tom antes, a sequência também é fixa. Duas sequências para achar qualquer acorde.',
    minutes: 8,
    tags: ['intervalos', 'acordes', 'percepção'],
  },
];
