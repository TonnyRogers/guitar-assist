import { usePlayback } from '@/hooks/usePlayback';

/** Sobe e desce: índices das notas na ordem de reprodução (0 1 2 … 2 1 0). */
export const upAndDown = (count: number): number[] => [
  ...Array.from({ length: count }, (_, i) => i),
  ...Array.from({ length: Math.max(0, count - 1) }, (_, i) => count - 2 - i),
];

/**
 * Toca notas isoladas, uma por tempo, e informa qual está soando
 * (`activeIndex` = índice em `notes`, -1 quando parado).
 */
export function useNotePlayer(id: string, notes: readonly { readonly midi: number }[], order: readonly number[], bpm = 120) {
  const { playingId, step, playSequence, stop } = usePlayback();
  const playing = playingId === id;
  const activeIndex = playing && step >= 0 ? (order[step] ?? -1) : -1;
  const toggle = () => (playing ? stop() : void playSequence(id, order.map((i) => [notes[i].midi]), { bpm, beatsPerChord: 1 }));
  return { playing, activeIndex, toggle };
}
