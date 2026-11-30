export interface PlayOptions {
  /** Direção da palhetada: 'down' = grave → agudo. */
  readonly direction?: 'down' | 'up';
  /** Intervalo entre cordas em ms (≈20–40 = batida, ≥120 = arpejo). */
  readonly strumMs?: number;
  /** 0–1. */
  readonly velocity?: number;
  /** Duração em segundos; omitido = deixa soar naturalmente. */
  readonly duration?: number;
}

/**
 * Contrato de qualquer motor de áudio. A UI só conhece esta interface, então
 * trocar a síntese por samples reais (ou outro instrumento) não muda nenhum
 * componente.
 */
export interface AudioEngine {
  readonly kind: string;
  /** Prepara o contexto de áudio; deve ser chamado a partir de um gesto do usuário. */
  init(): Promise<void>;
  playNotes(midi: readonly number[], options?: PlayOptions): void;
  stopAll(): void;
}

export const midiToFrequency = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

export function createAudioContext(): AudioContext {
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) throw new Error('Web Audio API indisponível neste navegador.');
  return new Ctor({ latencyHint: 'interactive' });
}
