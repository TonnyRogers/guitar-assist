import { useMemo } from 'react';
import { MODE_LABEL } from '@/content/degrees';
import {
  MEASURE_TEXT,
  MODE_CONSTRUCTION,
  SEVENTH_RULES,
  STACKING_TEXT,
  STEP_NAME,
  STEP_SYMBOL,
  TRIAD_RULES,
} from '@/content/fieldTheory';
import {
  buildHarmonicField,
  buildScale,
  FIELD_MODES,
  intervalNamePt,
  noteName,
  scaleSteps,
  semitonesToTonesPt,
  type ChordSize,
  type FieldDegree,
  type FieldMode,
  type Note,
} from '@/core/theory';
import { cx, formatChord, formatInterval, formatNote, formatRoman } from '@/lib/format';
import { Card, SectionHeader } from '@/ui/Card';
import s from './HarmonicField.module.css';

interface Props {
  tonic: Note;
  mode: FieldMode;
  size: ChordSize;
  degree: FieldDegree;
}

const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const STACK_LABELS = ['1', '3', '5', '7'];

/**
 * Explica, com o tom e o grau atuais, como o campo é derivado:
 * fórmula de tons/semitons → empilhamento de terças → medida dos intervalos.
 */
export function FieldConstruction({ tonic, mode, size, degree }: Props) {
  const scale = useMemo(() => buildScale(tonic, mode), [tonic, mode]);
  const steps = scaleSteps(mode);
  const ladder = [...scale, scale[0]];
  const stackSize = size === 'triad' ? 3 : 4;
  const rotated = Array.from({ length: 7 }, (_, k) => scale[(degree.index + k) % 7]);
  const { chord } = degree;
  const [, third, fifth, seventh] = chord.tones;

  const comparison = useMemo(
    () => FIELD_MODES.map((m) => ({ mode: m, field: buildHarmonicField(tonic, m, size), steps: scaleSteps(m) })),
    [tonic, size],
  );
  const natural = comparison.find((c) => c.mode === 'naturalMinor')?.field;
  const tonicName = formatNote(noteName(tonic));

  return (
    <section aria-labelledby="construction">
      <SectionHeader
        id="construction"
        eyebrow="Por dentro"
        title="Como o campo é construído"
        description="Todo campo harmônico sai de uma escala, em três passos: a fórmula de tons e semitons, o empilhamento de terças e a medida de cada intervalo."
      />

      <ol className={s.construction}>
        {/* 1. Escala */}
        <li>
          <Card as="article" className={s.constructStep}>
            <h3 className={s.constructTitle}>
              <span className={s.constructNumber}>1</span> A escala: tons e semitons
            </h3>
            <p className={s.constructText}>
              <strong>Semitom (S)</strong> = 1 casa no braço. <strong>Tom (T)</strong> = 2 casas. A escala{' '}
              {MODE_LABEL[mode].toLowerCase()} segue a fórmula{' '}
              <strong className={s.formula}>{steps.map((st) => STEP_SYMBOL[st]).join(' ')}</strong>, partindo de qualquer
              tônica.
            </p>
            <div className={s.ladder} role="img" aria-label={`Escala: ${ladder.map(noteName).join(', ')}; passos: ${steps.map((st) => STEP_NAME[st]).join(', ')}`}>
              {ladder.map((n, i) => (
                <span key={`n${i}`} className={s.ladderNote} style={{ gridColumn: `${2 * i + 1} / span 2` }} data-tonic={i === 0 || i === 7 || undefined}>
                  {formatNote(noteName(n))}
                  <small>{i === 7 ? '8' : NUMERALS[i]}</small>
                </span>
              ))}
              {steps.map((st, i) => (
                <span
                  key={`s${i}`}
                  className={cx(s.ladderStep, st === 1 && s.stepHalf, st === 3 && s.stepAug)}
                  style={{ gridColumn: `${2 * i + 2} / span 2` }}
                  title={STEP_NAME[st]}
                >
                  {STEP_SYMBOL[st]}
                </span>
              ))}
            </div>
            <p className={s.constructText}>{MODE_CONSTRUCTION[mode]}</p>
          </Card>
        </li>

        {/* 2. Terças */}
        <li>
          <Card as="article" className={s.constructStep}>
            <h3 className={s.constructTitle}>
              <span className={s.constructNumber}>2</span> Empilhe terças
            </h3>
            <p className={s.constructText}>{STACKING_TEXT}</p>
            <div className={s.stack} aria-label={`Partindo do grau ${formatRoman(degree.roman)}`}>
              {rotated.map((n, k) => {
                const picked = k % 2 === 0 && k / 2 < stackSize;
                return (
                  <span key={k} className={cx(s.stackNote, picked && s.stackPicked)}>
                    {formatNote(noteName(n))}
                    <small>{picked ? STACK_LABELS[k / 2] : '·'}</small>
                  </span>
                );
              })}
            </div>
            <p className={s.constructResult}>
              Grau {formatRoman(degree.roman)}: {chord.tones.map((t) => formatNote(noteName(t.note))).join(' – ')} ={' '}
              <strong>{formatChord(chord)}</strong>
            </p>
            <p className={s.constructHint}>Escolha outro grau acima para ver o empilhamento dele.</p>
          </Card>
        </li>

        {/* 3. Medida */}
        <li>
          <Card as="article" className={s.constructStep}>
            <h3 className={s.constructTitle}>
              <span className={s.constructNumber}>3</span> Meça os intervalos
            </h3>
            <p className={s.constructText}>{MEASURE_TEXT}</p>
            <table className={s.measure}>
              <caption className="visually-hidden">Intervalos de {formatChord(chord)}</caption>
              <tbody>
                {[third, fifth, seventh].filter(Boolean).map((t) => (
                  <tr key={t.label}>
                    <th scope="row">
                      {formatNote(chord.rootName)} → {formatNote(noteName(t.note))}
                    </th>
                    <td>
                      {t.interval.semitones} semitons <span className={s.muted}>({semitonesToTonesPt(t.interval.semitones)})</span>
                    </td>
                    <td className={s.measureName}>
                      {intervalNamePt(t.interval)} <span className={s.muted}>{formatInterval(t.label)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className={s.constructResult}>
              Resultado: <strong>{formatChord(chord)}</strong>, acorde {chord.quality.name}.
            </p>

            <div className={s.rules}>
              <table className={s.rulesTable}>
                <caption>Regra das tríades (semitons a partir da fundamental)</caption>
                <thead>
                  <tr>
                    <th scope="col">Tipo</th>
                    <th scope="col">3ª</th>
                    <th scope="col">5ª</th>
                  </tr>
                </thead>
                <tbody>
                  {TRIAD_RULES.map((r) => (
                    <tr key={r.name} data-active={(third?.interval.semitones === r.third && fifth?.interval.semitones === r.fifth) || undefined}>
                      <th scope="row">
                        {r.name} <span className={s.muted}>{tonicName}{r.example}</span>
                      </th>
                      <td>{r.third}</td>
                      <td>{r.fifth}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {size === 'seventh' && (
                <ul className={s.seventhRules} aria-label="Regra das sétimas">
                  {SEVENTH_RULES.map((r) => (
                    <li key={r.name} data-active={seventh?.interval.semitones === r.semitones || undefined}>
                      <strong>
                        {r.name} ({r.semitones})
                      </strong>
                      <span>{r.result.replace(/b5/g, '♭5')}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>
        </li>
      </ol>

      {/* Comparação */}
      <Card as="article" className={s.compare}>
        <h3 className={s.constructTitle}>Comparando os campos no tom de {tonicName}</h3>
        <p className={s.constructText}>
          Mesma tônica, fórmulas diferentes. Em destaque, os acordes das menores harmônica e melódica que mudam em
          relação à menor natural: na harmônica porque o 7º grau sobe meio tom (e ganha a sensível); na melódica porque
          sobem o 6º e o 7º.
        </p>
        <div className={s.compareScroll}>
          <table className={s.compareTable}>
            <thead>
              <tr>
                <th scope="col">Grau</th>
                {comparison.map((c) => (
                  <th key={c.mode} scope="col" data-current={c.mode === mode || undefined}>
                    {MODE_LABEL[c.mode]}
                    <span className={s.compareFormula}>{c.steps.map((st) => STEP_SYMBOL[st]).join(' ')}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {NUMERALS.map((num, i) => (
                <tr key={num} data-selected={i === degree.index || undefined}>
                  <th scope="row">{num}</th>
                  {comparison.map((c) => {
                    const d = c.field[i];
                    const changed =
                      (c.mode === 'harmonicMinor' || c.mode === 'melodicMinor') &&
                      natural?.[i].chord.symbol !== d.chord.symbol;
                    return (
                      <td key={c.mode} className={cx(s[`fn_${d.func}`], changed && s.changed)} data-current={c.mode === mode || undefined}>
                        <span className={s.compareChord}>{formatChord(d.chord)}</span>
                        <span className={s.compareRoman}>{formatRoman(d.roman)}</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </section>
  );
}
