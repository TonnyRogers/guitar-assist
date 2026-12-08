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
];
