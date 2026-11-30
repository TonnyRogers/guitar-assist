import { memo } from 'react';
import { FUNCTION_INFO } from '@/content/functions';
import { noteName, type FieldDegree } from '@/core/theory';
import { cx, formatChord, formatNote, formatRoman } from '@/lib/format';
import s from './HarmonicField.module.css';

interface Props {
  field: readonly FieldDegree[];
  selected: number;
  onSelect: (index: number) => void;
}

/** Os 7 graus — rolagem horizontal no celular, grade no desktop. */
export const DegreeStrip = memo(function DegreeStrip({ field, selected, onSelect }: Props) {
  return (
    <ol className={s.degreeStrip} aria-label="Graus do campo harmônico">
      {field.map((d) => {
        const active = d.index === selected;
        return (
          <li key={d.index}>
            <button
              type="button"
              className={cx(s.degreeCard, s[`fn_${d.func}`], active && s.degreeActive)}
              aria-pressed={active}
              aria-label={`Grau ${formatRoman(d.roman)}: ${formatChord(d.chord)}, ${FUNCTION_INFO[d.func].label}`}
              onClick={() => onSelect(d.index)}
            >
              <span className={s.degreeRoman}>{formatRoman(d.roman)}</span>
              <span className={s.degreeChord}>{formatChord(d.chord)}</span>
              <span className={s.degreeNotes}>{d.chord.tones.map((t) => formatNote(noteName(t.note))).join(' ')}</span>
              <span className={s.degreeFn}>
                <span className={s.fnDot} aria-hidden="true" />
                {FUNCTION_INFO[d.func].label}
                {d.secondaryFunc && <span className={s.degreeAmbig}>*</span>}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
});
