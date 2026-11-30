import { create } from 'zustand';
import { getAudioEngine } from '@/core/audio/loader';
import type { PlayOptions } from '@/core/audio/types';

interface PlaybackState {
  /** Identificador do que está tocando (acorde ou progressão). */
  playingId: string | null;
  /** Passo atual de uma progressão (-1 quando não aplicável). */
  step: number;
  error: string | null;
}

const usePlaybackStore = create<PlaybackState>(() => ({ playingId: null, step: -1, error: null }));

let token = 0;
let timers: number[] = [];

function clearTimers() {
  timers.forEach((t) => window.clearTimeout(t));
  timers = [];
}

async function engineOrError() {
  try {
    return await getAudioEngine();
  } catch {
    usePlaybackStore.setState({ playingId: null, step: -1, error: 'Áudio indisponível neste navegador.' });
    return null;
  }
}

export function stopPlayback(): void {
  token++;
  clearTimers();
  usePlaybackStore.setState({ playingId: null, step: -1 });
  void getAudioEngine()
    .then((e) => e.stopAll())
    .catch(() => undefined);
}

export async function playChord(id: string, midi: readonly number[], options?: PlayOptions): Promise<void> {
  if (midi.length === 0) return;
  token++;
  const mine = token;
  clearTimers();
  usePlaybackStore.setState({ playingId: id, step: -1, error: null });
  const engine = await engineOrError();
  if (!engine || mine !== token) return;
  engine.playNotes(midi, options);
  const strumTail = ((options?.strumMs ?? 28) * midi.length) / 1000;
  timers.push(
    window.setTimeout(() => {
      if (mine === token) usePlaybackStore.setState({ playingId: null });
    }, (1.3 + strumTail) * 1000),
  );
}

export async function playSequence(
  id: string,
  chords: readonly (readonly number[])[],
  { bpm = 72, beatsPerChord = 2 }: { bpm?: number; beatsPerChord?: number } = {},
): Promise<void> {
  token++;
  const mine = token;
  clearTimers();
  usePlaybackStore.setState({ playingId: id, step: 0, error: null });
  const engine = await engineOrError();
  if (!engine || mine !== token) return;
  const stepMs = (60_000 / bpm) * beatsPerChord;
  chords.forEach((midi, i) => {
    timers.push(
      window.setTimeout(() => {
        if (mine !== token) return;
        usePlaybackStore.setState({ step: i });
        engine.playNotes(midi, { strumMs: 30 });
      }, i * stepMs),
    );
  });
  timers.push(
    window.setTimeout(() => {
      if (mine === token) usePlaybackStore.setState({ playingId: null, step: -1 });
    }, chords.length * stepMs + 400),
  );
}

export function usePlayback() {
  const playingId = usePlaybackStore((s) => s.playingId);
  const step = usePlaybackStore((s) => s.step);
  const error = usePlaybackStore((s) => s.error);
  return { playingId, step, error, playChord, playSequence, stop: stopPlayback };
}
