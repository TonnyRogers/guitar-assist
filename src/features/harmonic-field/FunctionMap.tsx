import { FUNCTION_INFO, FUNCTION_ORDER } from '@/content/functions';
import type { FieldDegree } from '@/core/theory';
import { cx, formatChord, formatRoman } from '@/lib/format';
import { SectionHeader } from '@/ui/Card';
import s from './HarmonicField.module.css';

interface Props {
  field: readonly FieldDegree[];
  onSelect: (index: number) => void;
}

/** Os graus agrupados por função — inclui leituras secundárias (tracejado). */
export function FunctionMap({ field, onSelect }: Props) {
  return (
    <section aria-labelledby="fn-map">
      <SectionHeader
        id="fn-map"
        eyebrow="Funções"
        title="Repouso, movimento e tensão"
        description="Acordes da mesma função podem substituir uns aos outros. O caminho natural é Repouso → Movimento → Tensão → Repouso."
      />
      <div className={s.fnMap}>
        {FUNCTION_ORDER.map((fn) => {
          const info = FUNCTION_INFO[fn];
          const primary = field.filter((d) => d.func === fn);
          const secondary = field.filter((d) => d.secondaryFunc === fn);
          return (
            <div key={fn} className={cx(s.fnColumn, s[`fn_${fn}`])}>
              <div className={s.fnHead}>
                <span className={s.fnTitle}>{info.label}</span>
                <span className={s.fnTheory}>{info.theory}</span>
              </div>
              <p className={s.fnDescription}>{info.description}</p>
              <div className={s.fnChips}>
                {primary.map((d) => (
                  <button key={d.index} type="button" className={s.fnChip} onClick={() => onSelect(d.index)}>
                    <span className={s.fnChipRoman}>{formatRoman(d.roman)}</span>
                    {formatChord(d.chord)}
                  </button>
                ))}
                {secondary.map((d) => (
                  <button
                    key={`s${d.index}`}
                    type="button"
                    className={cx(s.fnChip, s.fnChipSecondary)}
                    onClick={() => onSelect(d.index)}
                    title="Leitura secundária (grau ambíguo)"
                  >
                    <span className={s.fnChipRoman}>{formatRoman(d.roman)}</span>
                    {formatChord(d.chord)}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
