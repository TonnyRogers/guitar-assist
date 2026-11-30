import { createAudioContext, midiToFrequency, type AudioEngine, type PlayOptions } from './types';
import { VoiceBus } from './voiceBus';

interface Pluck {
  buffer: AudioBuffer;
  rate: number;
}

/**
 * Violão sintetizado por Karplus-Strong: um ruído curto (o "ataque" da
 * palheta/dedo) circula numa linha de atraso com filtro de média, que
 * simula a perda de energia da corda. Não depende de nenhum arquivo.
 */
export class SynthEngine implements AudioEngine {
  readonly kind = 'synth';
  private ctx: AudioContext | null = null;
  private bus: VoiceBus | null = null;
  private readonly cache = new Map<number, Pluck>();

  async init(): Promise<void> {
    if (!this.ctx) {
      this.ctx = createAudioContext();
      this.bus = new VoiceBus(this.ctx);
    }
    if (this.ctx.state === 'suspended') await this.ctx.resume();
  }

  playNotes(midi: readonly number[], options?: PlayOptions): void {
    if (!this.ctx || !this.bus) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const sorted = [...midi].sort((a, b) => a - b);
    this.bus.play(sorted.map((m) => this.pluck(m)), options);
  }

  stopAll(): void {
    this.bus?.fadeOut();
  }

  private pluck(midi: number): Pluck {
    const cached = this.cache.get(midi);
    if (cached) return cached;
    const ctx = this.ctx as AudioContext;

    const sr = ctx.sampleRate;
    const freq = midiToFrequency(midi);
    // O filtro de média acrescenta meio sample de atraso: a frequência
    // efetiva é sr / (N + 0.5). Corrigimos o resto via playbackRate.
    const N = Math.max(2, Math.floor(sr / freq - 0.5));
    const rate = freq / (sr / (N + 0.5));

    const seconds = midi < 52 ? 3.2 : 2.4;
    const length = Math.floor(sr * seconds);
    const buffer = ctx.createBuffer(1, length, sr);
    const d = buffer.getChannelData(0);

    // Excitação: ruído suavizado (ataque menos metálico).
    let lp = 0;
    for (let i = 0; i < N; i++) {
      lp += 0.5 * (Math.random() * 2 - 1 - lp);
      d[i] = lp;
    }
    // Notas graves sustentam mais.
    const decay = midi < 52 ? 0.9975 : 0.996;
    for (let i = N; i < length; i++) {
      d[i] = decay * 0.5 * (d[i - N] + (i - N - 1 >= 0 ? d[i - N - 1] : 0));
    }

    let peak = 0;
    for (let i = 0; i < length; i++) peak = Math.max(peak, Math.abs(d[i]));
    const norm = peak > 0 ? 0.9 / peak : 1;
    const fade = Math.floor(sr * 0.05);
    for (let i = 0; i < length; i++) {
      const tail = i > length - fade ? (length - i) / fade : 1;
      d[i] *= norm * tail;
    }

    const pluck = { buffer, rate };
    this.cache.set(midi, pluck);
    return pluck;
  }
}
