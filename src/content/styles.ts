import type { Voicing } from '@/core/fretboard';

export type StyleId = 'all' | 'fingerstyle' | 'rock' | 'jazz';

export interface StylePreset {
  readonly id: StyleId;
  readonly label: string;
  readonly description: string;
  /** Quais digitações combinam com o estilo. */
  readonly filter: (v: Voicing) => boolean;
  readonly tips: readonly string[];
  /** Parâmetros de reprodução que imitam a mão direita do estilo. */
  readonly strumMs: number;
}

export const STYLE_PRESETS: Record<StyleId, StylePreset> = {
  all: {
    id: 'all',
    label: 'Todas',
    description: 'Todas as digitações tocáveis, da primeira posição até a 15ª casa.',
    filter: () => true,
    strumMs: 28,
    tips: [
      'Aprenda pelo menos uma digitação em cada região do braço: aberta, meio do braço e agudo.',
      'Repare onde está a fundamental em cada shape. Ela é a sua âncora para mover o acorde.',
    ],
  },
  fingerstyle: {
    id: 'fingerstyle',
    label: 'Fingerstyle',
    description: 'Baixo na 6ª ou 5ª corda e notas separadas para o polegar e os dedos.',
    filter: (v) => v.notes.length >= 4 && v.notes[0].string <= 1,
    strumMs: 140,
    tips: [
      'Polegar (p) nas cordas graves, indicador (i), médio (m) e anelar (a) nas agudas: uma corda por dedo.',
      'Travis picking: o polegar alterna entre a fundamental e outra nota do acorde em cordas diferentes, enquanto os dedos tocam a melodia nos contratempos.',
      'Deixe as notas soarem juntas. Mantenha o shape pressionado até a troca de acorde.',
      'Controle a dinâmica: o baixo um pouco mais forte que as notas agudas dá clareza ao arranjo.',
    ],
  },
  rock: {
    id: 'rock',
    label: 'Rock',
    description: 'Pestanas cheias, power chords e tríades nas cordas agudas.',
    filter: (v) => v.tags.includes('barre') || v.tags.includes('top') || v.notes.length <= 3,
    strumMs: 14,
    tips: [
      'Palm mute: apoie a lateral da mão direita perto do rastilho para um som percussivo e "fechado".',
      'Com distorção, menos é mais: power chords e tríades soam mais definidos que acordes cheios.',
      'Tríades nas três cordas agudas são ótimas para uma segunda guitarra: não brigam com o baixo.',
      'Abafe as cordas que não tocam com a ponta dos dedos da mão esquerda e com o polegar.',
    ],
  },
  jazz: {
    id: 'jazz',
    label: 'Jazz / Bossa',
    description: 'Voicings de 3–4 notas sem cordas soltas, fáceis de mover pelo braço.',
    filter: (v) => !v.tags.includes('open') && v.notes.length >= 3 && v.notes.length <= 4,
    strumMs: 22,
    tips: [
      'Shell voicings (fundamental, 3ª e 7ª) carregam toda a informação harmônica com só três notas.',
      'Guide tones: a 3ª e a 7ª de cada acorde, encadeadas pelo menor movimento, desenham a harmonia.',
      'Na bossa nova, o polegar marca o baixo em pulsação constante e os dedos tocam o acorde sincopado.',
      'Toque curto e leve: deixe espaço para o baixo e a melodia.',
    ],
  },
};

export const STYLE_ORDER: readonly StyleId[] = ['all', 'fingerstyle', 'rock', 'jazz'];
