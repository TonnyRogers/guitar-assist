import type { PlayOptions } from './types';

interface ActiveVoice {
  readonly source: AudioBufferSourceNode;
  readonly gain: GainNode;
}

/**
 * Infraestrutura comum aos motores: cadeia de saída (corpo + compressor) e
 * controle das vozes ativas. Cada motor só precisa dizer qual buffer tocar
 * para uma nota e com qual playbackRate.
 */
export class VoiceBus {
  readonly input: GainNode;
  private readonly active = new Set<ActiveVoice>();

  constructor(private readonly ctx: AudioContext) {
    this.input = ctx.createGain();
    this.input.gain.value = 0.9;

    // Ressonância de corpo e suavização dos agudos.
    const body = ctx.createBiquadFilter();
    body.type = 'peaking';
    body.frequency.value = 200;
    body.Q.value = 1;
    body.gain.value = 3;

    const tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.value = 5200;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 3;

    this.input.connect(body).connect(tone).connect(comp).connect(ctx.destination);
  }

  play(
    voices: readonly { buffer: AudioBuffer; rate: number }[],
    { direction = 'down', strumMs = 28, velocity = 0.8, duration }: PlayOptions = {},
  ): void {
    // Um novo acorde abafa o anterior, como na guitarra.
    this.fadeOut(0.03);

    const ordered = direction === 'up' ? [...voices].reverse() : voices;
    const start = this.ctx.currentTime + 0.02;
    const level = (velocity * 1.2) / Math.sqrt(Math.max(1, voices.length));

    ordered.forEach(({ buffer, rate }, i) => {
      const t = start + (i * strumMs) / 1000;
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = rate;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(level, t);
      if (duration !== undefined) {
        gain.gain.setValueAtTime(level, t + duration);
        gain.gain.linearRampToValueAtTime(0, t + duration + 0.08);
        source.stop(t + duration + 0.1);
      }
      source.connect(gain).connect(this.input);
      const voice = { source, gain };
      this.active.add(voice);
      source.onended = () => {
        this.active.delete(voice);
        source.disconnect();
        gain.disconnect();
      };
      source.start(t);
    });
  }

  fadeOut(seconds = 0.06): void {
    const now = this.ctx.currentTime;
    for (const { source, gain } of this.active) {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0, now + seconds);
      try {
        source.stop(now + seconds + 0.01);
      } catch {
        // a voz ainda não havia começado; ignorar
      }
    }
    this.active.clear();
  }
}
