export const ROUTES = {
  harmonicField: '/campo-harmonico',
  practice: '/pratica',
  chords: '/acordes',
  lessons: '/aulas',
  /** Aula guiada; o slug vem de `LESSONS` em `content/lessons.ts`. */
  lesson: '/aulas/:slug',
  /** Endereço antigo das aulas (quando ficavam dentro de Insights): redireciona. */
  legacyLesson: '/insights/aulas/:slug',
  insights: '/insights',
} as const;

export const lessonLink = (slug: string): string => ROUTES.lesson.replace(':slug', encodeURIComponent(slug));

/** Link para o explorador já com um acorde selecionado. */
export const chordLink = (symbol: string): string => `${ROUTES.chords}?acorde=${encodeURIComponent(symbol)}`;
