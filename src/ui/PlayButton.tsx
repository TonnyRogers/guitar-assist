import type { PlayOptions } from '@/core/audio/types';
import { usePlayback } from '@/hooks/usePlayback';
import { Button } from './Button';

interface Props {
  id: string;
  midi: readonly number[];
  label: string;
  options?: PlayOptions;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md';
  iconOnly?: boolean;
  icon?: 'play' | 'arpeggio';
  children?: string;
}

/** Toca/para um acorde. O `label` descreve a ação para leitores de tela. */
export function PlayButton({ id, midi, label, options, variant = 'secondary', size = 'md', iconOnly, icon = 'play', children }: Props) {
  const { playingId, playChord, stop } = usePlayback();
  const playing = playingId === id;
  return (
    <Button
      variant={variant}
      size={size}
      icon={playing ? 'stop' : icon}
      iconOnly={iconOnly}
      aria-label={playing ? `Parar ${label}` : label}
      aria-pressed={playing}
      onClick={() => (playing ? stop() : void playChord(id, midi, options))}
    >
      {iconOnly ? label : (children ?? 'Ouvir')}
    </Button>
  );
}
