import { useMemo, useState } from 'react';
import { CHORD_FILTERS, INTERVAL_COLUMNS_TEXT as T } from '@/content/intervalColumnsLesson';
import {
  intervalColumn,
  intervalMap,
  STANDARD_TUNING,
  stringGaps,
  stringNumber,
  type IntervalPosition,
} from '@/core/fretboard';
import { chromaticTonics, intervalNamePt, mod, noteName, parseInterval, parseTonicOrDefault, pitchClass, transpose } from '@/core/theory';
import { usePlayback } from '@/hooks/usePlayback';
import { cx, formatInterval, formatNote, formatSuffix } from '@/lib/format';
import { Button } from '@/ui/Button';
import { Card, PageHeader } from '@/ui/Card';
import { Icon } from '@/ui/Icon';
import { SegmentedControl } from '@/ui/SegmentedControl';
import { LessonNeck, type NeckDot } from './LessonNeck';
import { PlayToggle, StepTitle } from './LessonParts';
import { upAndDown, useNotePlayer } from './useNotePlayer';
import s from './Lesson.module.css';

type RootString = '0' | '1';
type LabelMode = 'interval' | 'note';

const ROOT_STRINGS: { value: RootString; label: string }[] = [
  { value: '0', label: '6ª corda (como no vídeo)' },
  { value: '1', label: '5ª corda' },
];

const LABEL_OPTIONS: { value: LabelMode; label: string }[] = [
  { value: 'interval', label: 'Intervalos' },
  { value: 'note', label: 'Notas' },
];

const G_STRING = 3;
const MIN_FRET = 1;
const MAX_FRET = 12;
const ordinal = (string: number) => `${stringNumber(string)}ª`;

export function IntervalColumnsLesson() {
  const [rootStringKey, setRootStringKey] = useState<RootString>('0');
  const [rootFret, setRootFret] = useState(7);
  const [labels, setLabels] = useState<LabelMode>('interval');
  const [filterId, setFilterId] = useState('all');

  const rootString = Number(rootStringKey);
  const rootPc = mod(STANDARD_TUNING.strings[rootString] + rootFret, 12);
  // Grafia usual da tônica para o nome das notas (opcional nesta aula).
  const tonicName = chromaticTonics('major').find((t) => pitchClass(parseTonicOrDefault(t)) === rootPc) ?? 'C';
  const tonic = parseTonicOrDefault(tonicName);

  const text = (p: IntervalPosition) =>
    labels === 'interval' ? formatInterval(p.label) : formatNote(noteName(transpose(tonic, parseInterval(p.label))));

  const gaps = stringGaps();
  const filter = CHORD_FILTERS.find((f) => f.id === filterId) ?? CHORD_FILTERS[0];

  // Região de 4 casas em volta da tônica: cobre os 12 intervalos.
  const regionFrom = Math.max(0, rootFret - 2);
  const regionTo = rootFret + 1;
  const region = useMemo(() => intervalMap(rootString, rootFret, regionFrom, regionTo), [rootString, rootFret, regionFrom, regionTo]);

  const regionDots: NeckDot[] = region.map((p) => {
    const on = filter.intervals.length === 0 || filter.intervals.includes(p.label);
    return { string: p.string, fret: p.fret, text: text(p), root: p.semitones === 0, faint: !on };
  });

  return (
    <div className={s.page}>
      <PageHeader eyebrow={T.eyebrow} title={T.title} lead={T.lead} />

      <div className={s.controls}>
        <SegmentedControl label="Corda da tônica" value={rootStringKey} onChange={setRootStringKey} options={ROOT_STRINGS} />
        <div className={s.fretStepper}>
          <Button size="sm" icon="chevronDown" iconOnly className={s.stepLeft} disabled={rootFret <= MIN_FRET} onClick={() => setRootFret((f) => f - 1)}>
            Casa anterior
          </Button>
          <p className={s.fretValue} aria-live="polite">
            Tônica na <strong>casa {rootFret}</strong> da {ordinal(rootString)} corda
            <span className={s.fretNote}>
              {' '}
              (é a nota {formatNote(tonicName)}, mas o nome não importa)
            </span>
          </p>
          <Button size="sm" icon="chevronDown" iconOnly className={s.stepRight} disabled={rootFret >= MAX_FRET} onClick={() => setRootFret((f) => f + 1)}>
            Próxima casa
          </Button>
        </div>
        <SegmentedControl label="Mostrar nos pontos" size="sm" value={labels} onChange={setLabels} options={LABEL_OPTIONS} />
      </div>

      {/* A regra */}
      <section className={s.section} aria-labelledby="int-regra">
        <h2 id="int-regra" className={s.sectionTitle}>
          {T.rule.title}
        </h2>
        <p className={s.body}>{T.rule.body}</p>
        <ol className={s.tuning} aria-label="Intervalo somado ao descer cada corda">
          {STANDARD_TUNING.labels.map((l, i) => (
            <li key={i} className={s.tuningItem}>
              <span className={cx(s.tuningNote, (i === G_STRING || i === G_STRING + 1) && s.tuningNoteHot)}>{formatNote(l)}</span>
              {i < gaps.length && (
                <span className={cx(s.tuningGap, gaps[i] === 4 && s.tuningGapHot)}>{gaps[i] === 4 ? T.rule.third : T.rule.fourth}</span>
              )}
            </li>
          ))}
        </ol>
      </section>

      <ColumnStep
        n={1}
        id="int-passo-1"
        title={T.step1.title}
        body={T.step1.body}
        tip={T.step1.tip}
        rootString={rootString}
        rootFret={rootFret}
        offset={0}
        text={text}
      />

      <ColumnStep
        n={2}
        id="int-passo-2"
        title={T.step2.title}
        body={T.step2.body}
        tip={T.step2.tip}
        rootString={rootString}
        rootFret={rootFret}
        offset={-1}
        text={text}
      />

      {/* Passo 3 */}
      <section className={s.section} aria-labelledby="int-passo-3">
        <StepTitle n={3} id="int-passo-3" title={T.step3.title} />
        <p className={s.body}>{T.step3.body}</p>
        <Card className={s.demo}>
          <SegmentedControl
            label="Acorde"
            size="sm"
            value={filter.id}
            onChange={setFilterId}
            options={CHORD_FILTERS.map((f) => ({
              value: f.id,
              label: f.id === 'all' ? f.label : formatNote(tonicName) + formatSuffix(f.id === 'major' ? '' : f.label),
              title: f.hint,
            }))}
          />
          <p className={s.demoCaption} aria-live="polite">
            {filter.hint}
            {filter.intervals.length > 0 && <> Intervalos: {filter.intervals.map(formatInterval).join(' · ')}.</>}
          </p>
          <div className={s.zoomWrap}>
            <LessonNeck
              first={regionFrom}
              last={regionTo}
              dots={regionDots}
              label={`Intervalos em volta da tônica, casas ${regionFrom} a ${regionTo}${filter.intervals.length ? `, destacando ${filter.intervals.join(', ')}` : ''}`}
            />
          </div>
        </Card>
      </section>

      {rootString === 0 && (
        <p className={s.hint}>
          <Icon name="info" size={16} />
          <span>
            <strong>{T.otherString.title}</strong> {T.otherString.body}
          </span>
        </p>
      )}

      <div className={s.wrapUp}>
        <Card as="section" aria-labelledby="int-plano">
          <h2 id="int-plano" className={s.sectionTitle}>
            {T.routine.title}
          </h2>
          <ol className={s.routine}>
            {T.routine.items.map((item) => (
              <li key={item.title}>
                <span className={s.routineDay}>{item.title}</span>
                <span>{item.text}</span>
              </li>
            ))}
          </ol>
        </Card>
        <Card as="section" aria-labelledby="int-erros">
          <h2 id="int-erros" className={s.sectionTitle}>
            {T.mistakes.title}
          </h2>
          <ul className={s.mistakes}>
            {T.mistakes.items.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

interface ColumnStepProps {
  n: number;
  id: string;
  title: string;
  body: string;
  tip: string;
  rootString: number;
  rootFret: number;
  offset: number;
  text: (p: IntervalPosition) => string;
}

/** Uma casa lida de cima para baixo: diagrama, corrente de intervalos e áudio. */
function ColumnStep({ n, id, title, body, tip, rootString, rootFret, offset, text }: ColumnStepProps) {
  const { playingId, playChord, stop } = usePlayback();
  const fret = rootFret + offset;
  const column = useMemo(() => intervalColumn(rootString, rootFret, offset), [rootString, rootFret, offset]);
  // Da corda da tônica para baixo (cordas mais agudas), como no vídeo.
  const chain = column.filter((p) => p.string >= rootString);
  const root = intervalColumn(rootString, rootFret, 0)[rootString];

  const order = useMemo(() => upAndDown(chain.length), [chain.length]);
  const player = useNotePlayer(`lesson:int:col:${rootString}:${rootFret}:${offset}`, chain, order, 100);

  // Sempre 4 casas, para os diagramas dos passos terem o mesmo tamanho.
  const first = Math.max(0, Math.min(fret, rootFret) - 1);
  const last = first + 3;
  const gaps = stringGaps();

  const dots: NeckDot[] = column.map((p) => ({
    string: p.string,
    fret: p.fret,
    text: text(p),
    root: p.semitones === 0,
    faint: p.string < rootString,
    active: chain[player.activeIndex] === p,
  }));
  // Referência: a tônica, quando ela não está nesta casa.
  if (offset !== 0) dots.push({ string: root.string, fret: root.fret, text: text(root), root: true, faint: true });

  const sequence = chain.map((p) => formatInterval(p.label)).join(' → ');

  return (
    <section className={s.section} aria-labelledby={id}>
      <StepTitle n={n} id={id} title={title} />
      <p className={s.body}>{body}</p>
      <Card className={s.demo}>
        <div className={s.demoHead}>
          <p className={s.sequence} aria-label={`Sequência: ${chain.map((p) => p.label).join(', ')}`}>
            {sequence}
          </p>
          <PlayToggle playing={player.playing} onClick={player.toggle}>
            Ouvir descendo a casa
          </PlayToggle>
        </div>
        <div className={s.columnLayout}>
          <div className={s.zoomWrap}>
            <LessonNeck
              first={first}
              last={last}
              dots={dots}
              box={{ from: fret, to: fret, label: `casa ${fret}` }}
              label={`Casa ${fret}, da ${ordinal(rootString)} corda para baixo: ${chain.map((p) => intervalNamePt(parseInterval(p.label))).join(', ')}`}
            />
          </div>
          <ol className={s.chainList}>
            {chain.map((p, i) => {
              const dyadId = `lesson:int:dyad:${rootString}:${rootFret}:${offset}:${p.string}`;
              const playing = playingId === dyadId;
              const isRoot = p.string === rootString && offset === 0;
              return (
                <li key={p.string} className={s.chainRow}>
                  {i > 0 && (
                    <span className={cx(s.chainStepLabel, gaps[p.string - 1] === 4 && s.chainStepHot)}>
                      + {gaps[p.string - 1] === 4 ? '3ª maior' : '4ª justa'}
                    </span>
                  )}
                  <button
                    type="button"
                    className={cx(s.intervalChip, p.semitones === 0 && s.intervalChipRoot, player.activeIndex === i && s.intervalChipActive)}
                    aria-pressed={playing}
                    onClick={() => (playing ? stop() : void playChord(dyadId, isRoot ? [p.midi] : [root.midi, p.midi], { strumMs: 60 }))}
                  >
                    <span className={s.intervalLabel}>{formatInterval(p.label)}</span>
                    <span className={s.intervalText}>
                      <strong>{intervalNamePt(parseInterval(p.label))}</strong>
                      <span>
                        {ordinal(p.string)} corda · {isRoot ? 'ouvir' : 'ouvir com a tônica'}
                      </span>
                    </span>
                    <Icon name={playing ? 'stop' : 'play'} size={16} />
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
        <p className={s.hint}>
          <Icon name="info" size={16} />
          {tip}
        </p>
      </Card>
    </section>
  );
}
