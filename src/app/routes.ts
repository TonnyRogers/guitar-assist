export const ROUTES = {
  harmonicField: '/campo-harmonico',
  practice: '/pratica',
  chords: '/acordes',
  insights: '/insights',
  /** Aula guiada; o slug vem de `LESSONS` em `content/lessons.ts`. */
  lesson: '/insights/aulas/:slug',
} as const;

export const lessonLink = (slug: string): string => ROUTES.lesson.replace(':slug', encodeURIComponent(slug));

/** Link para o explorador já com um acorde selecionado. */
export const chordLink = (symbol: string): string => `${ROUTES.chords}?acorde=${encodeURIComponent(symbol)}`;
