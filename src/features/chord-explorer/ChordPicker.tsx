import { memo } from 'react';
import { CHORD_QUALITIES, parseNote, pitchClass, type Chord, type ChordFamily, type ChordQualityId, type FieldDegree } from '@/core/theory';
import { cx, formatChord, formatNote, formatSuffix } from '@/lib/format';
import s from './ChordExplorer.module.css';

const ROOTS = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'] as const;

const GROUPS: { family: ChordFamily[]; label: string }[] = [
  { family: ['triad', 'other'], label: 'Tríades e power chord' },
  { family: ['seventh'], label: 'Tétrades' },
  { family: ['extended'], label: 'Extensões' },
];

interface Props {
  chord: Chord;
  field: readonly FieldDegree[];
  fieldLabel: string;
  onChange: (root: string, quality: ChordQualityId) => void;
  onPickSymbol: (symbol: string) => void;
}

export const ChordPicker = memo(function ChordPicker({ chord, field, fieldLabel, onChange, onPickSymbol }: Props) {
  const rootPc = pitchClass(chord.root);

  return (
    <div className={s.picker}>
      <fieldset className={s.pickerGroup}>
        <legend className={s.pickerLegend}>Fundamental</legend>
        <div className={s.rootGrid}>
          {ROOTS.map((r) => {
            const note = parseNote(r);
            const active = note !== null && pitchClass(note) === rootPc;
            // Mantém a grafia vinda da URL/campo (ex.: Db em vez de C#).
            const shown = active ? chord.rootName : r;
            return (
              <button
                key={r}
                type="button"
                aria-pressed={active}
                className={cx(s.rootChip, active && s.chipActive)}
                onClick={() => onChange(shown, chord.quality.id)}
              >
                {formatNote(shown)}
              </button>
            );
          })}
        </div>
      </fieldset>

      {GROUPS.map((g) => (
        <fieldset key={g.label} className={s.pickerGroup}>
          <legend className={s.pickerLegend}>{g.label}</legend>
          <div className={s.qualityRow}>
            {CHORD_QUALITIES.filter((q) => g.family.includes(q.family)).map((q) => {
              const active = q.id === chord.quality.id;
              return (
                <button
                  key={q.id}
                  type="button"
                  aria-pressed={active}
                  title={q.name}
                  className={cx(s.qualityChip, active && s.chipActive)}
                  onClick={() => onChange(chord.rootName, q.id)}
                >
                  {q.suffix ? formatSuffix(q.suffix) : 'maior'}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}

      <fieldset className={s.pickerGroup}>
        <legend className={s.pickerLegend}>Do campo de {fieldLabel}</legend>
        <div className={s.qualityRow}>
          {field.map((d) => (
            <button
              key={d.index}
              type="button"
              aria-pressed={d.chord.symbol === chord.symbol}
              className={cx(s.qualityChip, s[`fn_${d.func}`], s.fieldChip, d.chord.symbol === chord.symbol && s.chipActive)}
              onClick={() => onPickSymbol(d.chord.symbol)}
            >
              {formatChord(d.chord)}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  );
});
