import { memo } from 'react';
import { MODE_LABEL } from '@/content/degrees';
import {
  chromaticTonics,
  keyLabel,
  keySignature,
  noteNamePt,
  parseTonicOrDefault,
  pitchClass,
  type ChordSize,
  type FieldMode,
  type Note,
} from '@/core/theory';
import { cx, formatNote } from '@/lib/format';
import { Button } from '@/ui/Button';
import { ModeSelector } from '@/ui/ModeSelector';
import { SegmentedControl } from '@/ui/SegmentedControl';
import s from './Practice.module.css';

interface Props {
  tonic: Note;
  tonicName: string;
  mode: FieldMode;
  size: ChordSize;
  onTonic: (tonic: string) => void;
  onMode: (mode: FieldMode) => void;
  onSize: (size: ChordSize) => void;
  onRandom: () => void;
}

/**
 * Controles compactos: tônicas, modo e uma linha com o tom atual,
 * tríades/tétrades e sorteio.
 */
export const KeyBar = memo(function KeyBar({ tonic, tonicName, mode, size, onTonic, onMode, onSize, onRandom }: Props) {
  const currentPc = pitchClass(tonic);
  const minor = mode !== 'major';
  const signature = keySignature(tonic, mode);
  const sig = signature.type === 'none' ? 'sem acidentes' : `${signature.count}${signature.type === 'sharps' ? '♯' : '♭'}`;

  return (
    <div className={s.keyBar}>
      <div role="group" aria-label="Tônica" className={s.tonics}>
        {chromaticTonics(mode).map((t) => {
          const active = pitchClass(parseTonicOrDefault(t)) === currentPc;
          // Mantém a grafia escolhida (ex.: Gb) quando é o tom atual.
          const shown = active ? tonicName : t;
          return (
            <button
              key={t}
              type="button"
              aria-pressed={active}
              className={cx(s.tonic, active && s.tonicActive)}
              onClick={() => onTonic(shown)}
            >
              {formatNote(shown)}
              {minor && <span className={s.tonicMinor}>m</span>}
            </button>
          );
        })}
      </div>

      <ModeSelector value={mode} onChange={onMode} size="sm" />

      <div className={s.keyRow}>
        <p className={s.keyTitle} aria-live="polite">
          <span className={s.keyName}>{formatNote(keyLabel(tonicName, mode))}</span>
          <span className={s.keyMeta} title={`${noteNamePt(tonic)} ${MODE_LABEL[mode].toLowerCase()}`}>
            <span className={s.keyMetaLong}>
              {noteNamePt(tonic)} {MODE_LABEL[mode].toLowerCase()} ·{' '}
            </span>
            {sig}
          </span>
        </p>
        <div className={s.keyActions}>
          <SegmentedControl
            label="Tamanho dos acordes"
            size="sm"
            value={size}
            onChange={onSize}
            options={[
              { value: 'triad', label: 'Tríades' },
              { value: 'seventh', label: 'Tétrades' },
            ]}
          />
          <Button icon="shuffle" size="sm" iconOnly onClick={onRandom} title="Sortear um tom (atalho: R)">
            Sortear tom
          </Button>
        </div>
      </div>
    </div>
  );
});
