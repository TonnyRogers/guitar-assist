import { AUDIO_CONFIG } from '@/config/audio';
import type { AudioEngine } from './types';

let enginePromise: Promise<AudioEngine> | null = null;

/**
 * Carrega o motor de áudio sob demanda (code splitting): nenhum código de
 * áudio entra no bundle inicial.
 */
export function getAudioEngine(): Promise<AudioEngine> {
  enginePromise ??= (async () => {
    if (AUDIO_CONFIG.engine === 'samples') {
      try {
        const { SampleEngine } = await import('./sampleEngine');
        const engine = new SampleEngine(AUDIO_CONFIG.manifestUrl);
        await engine.init();
        return engine;
      } catch (err) {
        console.warn('[áudio] Samples indisponíveis, usando síntese.', err);
      }
    }
    const { SynthEngine } = await import('./synthEngine');
    const engine = new SynthEngine();
    await engine.init();
    return engine;
  })().catch((err: unknown) => {
    enginePromise = null;
    throw err;
  });
  return enginePromise;
}
