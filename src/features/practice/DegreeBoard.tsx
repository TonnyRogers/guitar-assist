import { memo } from 'react';
import { FUNCTION_INFO, FUNCTION_ORDER } from '@/content/functions';
import { noteName, type FieldDegree } from '@/core/theory';
import { cx, formatChord, formatNote, formatRoman } from '@/lib/format';
import s from './Practice.module.css';

/** Legenda única de cores — no celular é o único lugar onde a função aparece em texto. */
export function FunctionLegend() {
  return (
    <ul className={s.legend} aria-label="Legenda de cores">
      {FUNCTION_ORDER.map((fn) => (
        <li key={fn} className={s[`fn_${fn}`]}>
          <span className={s.legendSwatch} aria-hidden="true" />
          {FUNCTION_INFO[fn].label}
        </li>
      ))}
    </ul>
  );
}

interface Props {
  field: readonly FieldDegree[];
  playingSymbol: string | null;
  selectedIndex: number | null;
  onPlay: (degree: FieldDegree) => void;
}

/** Os 7 graus como blocos coloridos pela função. Tocar num grau toca o acorde e mostra o diagrama. */
export const DegreeBoard = memo(function DegreeBoard({ field, playingSymbol, selectedIndex, onPlay }: Props) {
  return (
    <ol className={s.board} aria-label="Graus do tom">
      {field.map((d) => {
        const info = FUNCTION_INFO[d.func];
        const playing = playingSymbol === d.chord.symbol;
        const selected = selectedIndex === d.index;
        return (
          <li key={d.index}>
            <button
              type="button"
              className={cx(s.tile, s[`fn_${d.func}`], playing && s.tilePlaying, selected && s.tileSelected)}
              onClick={() => onPlay(d)}
              aria-current={selected ? 'true' : undefined}
              aria-label={`Grau ${formatRoman(d.roman)}: ${formatChord(d.chord)}, ${info.label}. Tocar e ver o diagrama.`}
            >
              <kbd className={s.key} aria-hidden="true">
                {d.index + 1}
              </kbd>
              <span className={s.roman} aria-hidden="true">
                <span className={s.romanShort}>{formatNote(d.roman.accidental) + d.roman.numeral}</span>
                <span className={s.romanFull}>{formatRoman(d.roman)}</span>
              </span>
              <span className={s.chord} aria-hidden="true">
                {formatChord(d.chord)}
              </span>
              <span className={s.notes} aria-hidden="true">
                {d.chord.tones.map((t) => formatNote(noteName(t.note))).join(' ')}
              </span>
              <span className={s.fn} aria-hidden="true">
                {info.label}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
});

/** Resumo agrupado por função (só em telas maiores). */
export const FunctionSummary = memo(function FunctionSummary({ field }: { field: readonly FieldDegree[] }) {
  return (
    <dl className={s.summary} aria-label="Resumo por função">
      {FUNCTION_ORDER.map((fn) => (
        <div key={fn} className={cx(s.summaryRow, s[`fn_${fn}`])}>
          <dt>
            <span className={s.legendSwatch} aria-hidden="true" />
            {FUNCTION_INFO[fn].label}
          </dt>
          <dd>
            {field
              .filter((d) => d.func === fn)
              .map((d) => (
                <span key={d.index} className={s.summaryChord}>
                  <small>{formatRoman(d.roman)}</small> {formatChord(d.chord)}
                </span>
              ))}
          </dd>
        </div>
      ))}
    </dl>
  );
});
