import { createAudioContext, type AudioEngine, type PlayOptions } from './types';
import { VoiceBus } from './voiceBus';

/**
 * Formato do manifesto de samples (ver docs/audio-samples.md):
 *
 * {
 *   "baseUrl": "/audio/guitar/",
 *   "samples": { "40": "E2.mp3", "45": "A2.mp3", ... }   // nota MIDI → arquivo
 * }
 *
 * Não é preciso gravar todas as notas: cada nota usa o sample mais próximo,
 * reafinado por playbackRate. Uma amostra a cada 3–4 semitons soa natural.
 */
export interface SampleManifest {
  readonly baseUrl: string;
  readonly samples: Record<string, string>;
}

export class SampleEngine implements AudioEngine {
  readonly kind = 'samples';
  private ctx: AudioContext | null = null;
  private bus: VoiceBus | null = null;
  private samples: { midi: number; buffer: AudioBuffer }[] = [];

  constructor(private readonly manifestUrl: string) {}

  async init(): Promise<void> {
    if (!this.ctx) {
      const ctx = createAudioContext();
      const res = await fetch(this.manifestUrl);
      if (!res.ok) throw new Error(`Manifesto de áudio não encontrado (${res.status})`);
      const manifest = (await res.json()) as SampleManifest;
      const entries = Object.entries(manifest.samples);
      if (entries.length === 0) throw new Error('Manifesto de áudio vazio');
      this.samples = await Promise.all(
        entries.map(async ([midi, file]) => {
          const data = await fetch(manifest.baseUrl + file).then((r) => {
            if (!r.ok) throw new Error(`Sample ausente: ${file}`);
            return r.arrayBuffer();
          });
          return { midi: Number(midi), buffer: await ctx.decodeAudioData(data) };
        }),
      );
      this.samples.sort((a, b) => a.midi - b.midi);
      this.ctx = ctx;
      this.bus = new VoiceBus(ctx);
    }
    if (this.ctx.state === 'suspended') await this.ctx.resume();
  }

  playNotes(midi: readonly number[], options?: PlayOptions): void {
    if (!this.ctx || !this.bus) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const voices = [...midi]
      .sort((a, b) => a - b)
      .map((m) => {
        const nearest = this.samples.reduce((best, s) => (Math.abs(s.midi - m) < Math.abs(best.midi - m) ? s : best));
        return { buffer: nearest.buffer, rate: 2 ** ((m - nearest.midi) / 12) };
      });
    this.bus.play(voices, options);
  }

  stopAll(): void {
    this.bus?.fadeOut();
  }
}
