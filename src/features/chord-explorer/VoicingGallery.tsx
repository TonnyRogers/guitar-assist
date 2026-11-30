import { memo } from 'react';
import type { LabelMode } from '@/app/store';
import type { Voicing } from '@/core/fretboard';
import type { Chord } from '@/core/theory';
import { cx } from '@/lib/format';
import { ChordDiagram } from '@/ui/ChordDiagram';
import { positionLabel, slashSymbol } from './voicingLabels';
import s from './ChordExplorer.module.css';

interface Props {
  chord: Chord;
  voicings: readonly Voicing[];
  selectedId: string;
  bestId: string;
  labelMode: LabelMode;
  leftHanded: boolean;
  onSelect: (id: string) => void;
}

export const VoicingGallery = memo(function VoicingGallery({
  chord,
  voicings,
  selectedId,
  bestId,
  labelMode,
  leftHanded,
  onSelect,
}: Props) {
  return (
    <ul className={s.gallery} aria-label="Variações ao longo do braço">
      {voicings.map((v) => {
        const active = v.id === selectedId;
        const symbol = slashSymbol(chord, v);
        return (
          <li key={v.id}>
            <button
              type="button"
              className={cx(s.galleryItem, active && s.galleryActive)}
              aria-pressed={active}
              onClick={() => onSelect(v.id)}
            >
              {v.id === bestId && <span className={s.bestBadge}>Mais tocável</span>}
              <ChordDiagram voicing={v} labelMode={labelMode} leftHanded={leftHanded} title={symbol} />
              <span className={s.galleryCaption}>
                <strong>{symbol}</strong>
                <span>{positionLabel(v)}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
});
