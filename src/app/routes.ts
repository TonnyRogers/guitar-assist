export const ROUTES = {
  harmonicField: '/campo-harmonico',
  practice: '/pratica',
  chords: '/acordes',
  insights: '/insights',
} as const;

/** Link para o explorador já com um acorde selecionado. */
export const chordLink = (symbol: string): string => `${ROUTES.chords}?acorde=${encodeURIComponent(symbol)}`;
