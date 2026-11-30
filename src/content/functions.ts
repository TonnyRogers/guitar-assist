import type { HarmonicFunction } from '@/core/theory';

export interface FunctionInfo {
  readonly id: HarmonicFunction;
  /** Rótulo didático. */
  readonly label: string;
  /** Nome técnico. */
  readonly theory: string;
  readonly short: string;
  readonly description: string;
}

export const FUNCTION_INFO: Record<HarmonicFunction, FunctionInfo> = {
  tonic: {
    id: 'tonic',
    label: 'Repouso',
    theory: 'Tônica',
    short: 'T',
    description: 'Estabilidade e chegada. É onde a música "pousa" e as frases se resolvem.',
  },
  subdominant: {
    id: 'subdominant',
    label: 'Movimento',
    theory: 'Subdominante',
    short: 'S',
    description: 'Afasta do repouso e prepara a tensão. Sensação de caminho, de abertura.',
  },
  dominant: {
    id: 'dominant',
    label: 'Tensão',
    theory: 'Dominante',
    short: 'D',
    description: 'Instabilidade que pede resolução. Cria expectativa e direção para a tônica.',
  },
};

export const FUNCTION_ORDER: readonly HarmonicFunction[] = ['tonic', 'subdominant', 'dominant'];
