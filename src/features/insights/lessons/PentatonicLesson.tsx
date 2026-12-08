import { useMemo, useState } from 'react';
import { LESSON_SCALE_ORDER, LESSON_SCALES, LESSON_TEXT as T, type LessonScaleId } from '@/content/pentatonicLesson';
import { chainCells, octaveCells, STANDARD_TUNING, stringNumber, type CellNote, type OctaveCell } from '@/core/fretboard';
import {
  chromaticTonics,
  mod,
  noteName,
  normalizeTonic,
  parseInterval,
  parseTonicOrDefault,
  pitchClass,
  semitonesToTonesPt,
  transpose,
} from '@/core/theory';
import { usePlayback } from '@/hooks/usePlayback';
import { cx, formatInterval, formatNote } from '@/lib/format';
import { Button } from '@/ui/Button';
import { Card, PageHeader } from '@/ui/Card';
import { Icon } from '@/ui/Icon';
import { SegmentedControl } from '@/ui/SegmentedControl';
import { LessonNeck, type NeckDot } from './LessonNeck';
import s from './Lesson.module.css';

type LabelMode = 'finger' | 'degree' | 'note';

const LABEL_OPTIONS: { value: LabelMode; label: string }[] = [
  { value: 'finger', label: 'Dedos' },
  { value: 'degree', label: 'Graus' },
  { value: 'note', label: 'Notas' },
];

const FULL_LAST = 15;
const G_STRING = 3;
const B_STRING = 4;

const ordinal = (string: number) => `${stringNumber(string)}ª`;
const cellName = (c: OctaveCell) => `${ordinal(c.rootString)} corda, casa ${c.rootFret}`;

/** Sobe e desce a célula: índices das notas na ordem de reprodução. */
const upAndDown = (count: number) => [...Array.from({ length: count }, (_, i) => i), ...Array.from({ length: count - 1 }, (_, i) => count - 2 - i)];

/** Toca uma sequência de notas e informa qual está soando. */
function useNotePlayer(id: string, notes: readonly CellNote[], order: readonly number[]) {
  const { playingId, step, playSequence, stop } = usePlayback();
  const playing = playingId === id;
  const activeIndex = playing && step >= 0 ? order[step] : -1;
  const toggle = () =>
    playing ? stop() : void playSequence(id, order.map((i) => [notes[i].midi]), { bpm: 120, beatsPerChord: 1 });
  return { playing, activeIndex, toggle };
}

function PlayToggle({ playing, onClick, children }: { playing: boolean; onClick: () => void; children: string }) {
  return (
    <Button size="sm" icon={playing ? 'stop' : 'play'} aria-pressed={playing} onClick={onClick}>
      {playing ? 'Parar' : children}
    </Button>
  );
}

/** Sequência de dedos agrupada por corda: "6ª 1 4 · 5ª 1 3 · …" */
function FingerChips({ cell }: { cell: OctaveCell }) {
  const groups = useMemo(() => {
    const byString = new Map<number, CellNote[]>();
    cell.notes.forEach((n) => byString.set(n.string, [...(byString.get(n.string) ?? []), n]));
    return [...byString.entries()];
  }, [cell]);
  return (
    <ol className={s.fingerChips} aria-label="Dedos por corda">
      {groups.map(([string, notes]) => (
        <li key={string} className={cx(s.fingerGroup, notes.some((n) => n.shifted) && s.fingerGroupShift)}>
          <span className={s.fingerString}>{ordinal(string)} corda</span>
          <span className={s.fingerNums}>
            {notes.map((n, i) => (
              <span key={i}>{n.finger}</span>
            ))}
          </span>
        </li>
      ))}
    </ol>
  );
}

export function PentatonicLesson() {
  const [scaleId, setScaleId] = useState<LessonScaleId>('minorPentatonic');
  const [tonicName, setTonicName] = useState('A');
  const [labels, setLabels] = useState<LabelMode>('finger');
  const [cellId, setCellId] = useState<string | null>(null);

  const scale = LESSON_SCALES[scaleId];
  const tonic = parseTonicOrDefault(tonicName);
  const tonicPc = pitchClass(tonic);
  const minor = scale.spelling !== 'major';
  const keyName = `${formatNote(tonicName)}${minor ? 'm' : ''}`;

  const names = useMemo(() => scale.degrees.map((d) => noteName(transpose(tonic, parseInterval(d)))), [scale, tonic]);
  const cells = useMemo(() => octaveCells(scale.shape, tonicPc), [scale, tonicPc]);
  const chain = useMemo(() => chainCells(scale.shape, tonicPc), [scale, tonicPc]);

  const first = cells[0];
  const crossing = cells.find((c) => c.shift > 0) ?? null;
  const plain = cells.find((c) => c.shift === 0) ?? first;
  const chosen = cells.find((c) => c.id === cellId) ?? cells[1] ?? first;

  const text = (n: CellNote) =>
    labels === 'finger' ? String(n.finger) : labels === 'degree' ? formatInterval(scale.degrees[n.degree]) : formatNote(names[n.degree]);

  const cellDots = (cell: OctaveCell, activeIndex = -1, showShift = false): NeckDot[] =>
    cell.notes.map((n, i) => ({
      string: n.string,
      fret: n.fret,
      text: text(n),
      root: n.degree === 0,
      active: i === activeIndex,
      shifted: showShift && n.shifted,
    }));

  const zoomRange = (cell: OctaveCell) => ({ first: Math.max(1, cell.minFret - 1), last: Math.max(cell.maxFret + 1, cell.minFret + 4) });

  const changeScale = (id: LessonScaleId) => {
    setScaleId(id);
    setTonicName((t) => normalizeTonic(t, LESSON_SCALES[id].spelling));
    setCellId(null);
  };

  // Todas as notas da escala no braço: o "antes" do método.
  const scalePcs = useMemo(() => new Set(scale.shape.semitones.map((st) => mod(tonicPc + st, 12))), [scale, tonicPc]);
  const allDots = useMemo<NeckDot[]>(() => {
    const dots: NeckDot[] = [];
    STANDARD_TUNING.strings.forEach((open, string) => {
      for (let fret = 1; fret <= FULL_LAST; fret++) {
        const pc = mod(open + fret, 12);
        if (scalePcs.has(pc)) dots.push({ string, fret, root: pc === tonicPc });
      }
    });
    return dots;
  }, [scalePcs, tonicPc]);

  const firstOrder = useMemo(() => upAndDown(first?.notes.length ?? 0), [first]);
  const firstPlayer = useNotePlayer(`lesson:cell:${scaleId}:${tonicName}:${first?.id}`, first?.notes ?? [], firstOrder);

  const chosenOrder = useMemo(() => upAndDown(chosen?.notes.length ?? 0), [chosen]);
  const chosenPlayer = useNotePlayer(`lesson:cell:${scaleId}:${tonicName}:${chosen?.id}:b`, chosen?.notes ?? [], chosenOrder);

  // Encadeamento: a tônica compartilhada aparece uma vez só.
  const chainNotes = useMemo(() => (chain ? [...chain[0].notes, ...chain[1].notes.slice(1)] : []), [chain]);
  const chainOrder = useMemo(() => upAndDown(chainNotes.length), [chainNotes]);
  const chainPlayer = useNotePlayer(`lesson:chain:${scaleId}:${tonicName}`, chainNotes, chainOrder);

  if (!first) return null;

  const gaps = STANDARD_TUNING.strings.slice(1).map((m, i) => m - STANDARD_TUNING.strings[i]);

  return (
    <div className={s.page}>
      <PageHeader eyebrow={T.eyebrow} title={T.title} lead={T.lead} />

      {/* Controles: escala e tom valem para todos os diagramas da aula. */}
      <div className={s.controls}>
        <SegmentedControl
          label="Escala"
          value={scaleId}
          onChange={changeScale}
          options={LESSON_SCALE_ORDER.map((id) => ({ value: id, label: LESSON_SCALES[id].short, title: LESSON_SCALES[id].name }))}
        />
        <div role="group" aria-label="Tônica" className={s.tonics}>
          {chromaticTonics(scale.spelling).map((t) => {
            const active = pitchClass(parseTonicOrDefault(t)) === tonicPc;
            return (
              <button
                key={t}
                type="button"
                aria-pressed={active}
                className={cx(s.tonic, active && s.tonicActive)}
                onClick={() => {
                  setTonicName(t);
                  setCellId(null);
                }}
              >
                {formatNote(t)}
                {minor && <span className={s.tonicMinor}>m</span>}
              </button>
            );
          })}
        </div>
        <p className={s.scaleBlurb}>
          <strong>
            {scale.name} de {keyName}:
          </strong>{' '}
          {names.map((nm, i) => (
            <span key={nm} className={s.scaleNote}>
              {formatNote(nm)}
              <small>{formatInterval(scale.degrees[i])}</small>
            </span>
          ))}
          <span className={s.scaleBlurbText}>{scale.blurb}</span>
        </p>
      </div>

      {/* O problema */}
      <section className={s.section} aria-labelledby="aula-problema">
        <h2 id="aula-problema" className={s.sectionTitle}>
          {T.problem.title}
        </h2>
        <p className={s.body}>{T.problem.body}</p>
        <div className={s.compare}>
          <Card as="article" className={s.compareCard}>
            <h3 className={cx(s.compareTitle, s.compareBad)}>
              <Icon name="close" size={16} /> {T.problem.before}
            </h3>
            <LessonNeck
              variant="full"
              first={1}
              last={FULL_LAST}
              dots={allDots}
              label={`Todas as notas de ${scale.name} de ${keyName} até a casa ${FULL_LAST}: ${allDots.length} posições`}
            />
            <p className={s.compareStat}>
              <strong>{allDots.length}</strong> posições, várias digitações, nenhuma referência.
            </p>
          </Card>
          <Card as="article" className={s.compareCard}>
            <h3 className={cx(s.compareTitle, s.compareGood)}>
              <Icon name="target" size={16} /> {T.problem.after}
            </h3>
            <LessonNeck
              {...zoomRange(first)}
              dots={cellDots(first)}
              label={`Uma célula de ${scale.name} de ${keyName} na ${cellName(first)}`}
            />
            <p className={s.compareStat}>
              <strong>{first.notes.length}</strong> notas, {new Set(first.notes.map((n) => n.string)).size} cordas, uma digitação.
            </p>
          </Card>
        </div>
      </section>

      {/* Passo 1 */}
      <section className={s.section} aria-labelledby="aula-passo-1">
        <StepTitle n={1} id="aula-passo-1" title={T.step1.title} />
        <p className={s.body}>{T.step1.body}</p>
        <Card className={s.demo}>
          <div className={s.demoHead}>
            <p className={s.demoCaption}>
              Célula na <strong>{cellName(first)}</strong>, da tônica {formatNote(tonicName)} até a próxima {formatNote(tonicName)}.
            </p>
            <div className={s.demoActions}>
              <SegmentedControl label="Mostrar nos pontos" size="sm" value={labels} onChange={setLabels} options={LABEL_OPTIONS} />
              <PlayToggle playing={firstPlayer.playing} onClick={firstPlayer.toggle}>
                Ouvir subindo e descendo
              </PlayToggle>
            </div>
          </div>
          <div className={s.zoomWrap}>
            <LessonNeck
              {...zoomRange(first)}
              dots={cellDots(first, firstPlayer.activeIndex)}
              label={`Célula de ${scale.name} de ${keyName} na ${cellName(first)}, ${LABEL_OPTIONS.find((o) => o.value === labels)?.label.toLowerCase()} nos pontos`}
            />
          </div>
          <FingerChips cell={first} />
          <Legend />
        </Card>
        <ul className={s.tips}>
          {T.step1.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </section>

      {/* Passo 2 */}
      <section className={s.section} aria-labelledby="aula-passo-2">
        <StepTitle n={2} id="aula-passo-2" title={T.step2.title} />
        <p className={s.body}>{T.step2.body}</p>
        <Card className={s.demo}>
          <div className={s.demoHead}>
            <SegmentedControl
              label="Ponto de partida da célula"
              size="sm"
              value={chosen.id}
              onChange={setCellId}
              options={cells.map((c) => ({ value: c.id, label: `${ordinal(c.rootString)} · casa ${c.rootFret}`, title: cellName(c) }))}
            />
            <PlayToggle playing={chosenPlayer.playing} onClick={chosenPlayer.toggle}>
              Ouvir esta célula
            </PlayToggle>
          </div>
          <LessonNeck
            variant="full"
            first={1}
            last={FULL_LAST}
            focus={[chosen.minFret, chosen.maxFret]}
            band={chosen.shift > 0 ? [G_STRING, B_STRING] : undefined}
            dots={[
              ...allDots
                .filter((d) => d.root && !chosen.notes.some((n) => n.string === d.string && n.fret === d.fret))
                .map((d) => ({ ...d, text: formatNote(tonicName), faint: true })),
              ...cellDots(chosen, chosenPlayer.activeIndex, true),
            ]}
            label={`Tônicas de ${keyName} no braço e a célula a partir da ${cellName(chosen)}`}
          />
          <FingerChips cell={chosen} />
          <p className={s.hint}>
            <Icon name="info" size={16} />
            Os pontos apagados são as outras tônicas {formatNote(tonicName)}. {T.step2.hint}
          </p>
        </Card>
      </section>

      {/* Passo 3 */}
      <section className={s.section} aria-labelledby="aula-passo-3">
        <StepTitle n={3} id="aula-passo-3" title={T.step3.title} />
        <p className={s.body}>{T.step3.body}</p>

        <ol className={s.tuning} aria-label="Distância entre cordas vizinhas na afinação padrão">
          {STANDARD_TUNING.labels.map((l, i) => (
            <li key={i} className={s.tuningItem}>
              <span className={cx(s.tuningNote, (i === G_STRING || i === B_STRING) && s.tuningNoteHot)}>{formatNote(l)}</span>
              {i < gaps.length && (
                <span className={cx(s.tuningGap, i === G_STRING && s.tuningGapHot)} title={semitonesToTonesPt(gaps[i])}>
                  {gaps[i]} casas
                </span>
              )}
            </li>
          ))}
        </ol>

        {crossing && (
          <div className={s.compare}>
            <Card as="article" className={s.compareCard}>
              <h3 className={s.compareTitle}>{T.step3.noShift}</h3>
              <LessonNeck {...zoomRange(plain)} dots={cellDots(plain)} label={`Célula na ${cellName(plain)}, sem deslocamento`} />
              <FingerChips cell={plain} />
            </Card>
            <Card as="article" className={s.compareCard}>
              <h3 className={s.compareTitle}>{T.step3.withShift}</h3>
              <LessonNeck
                {...zoomRange(crossing)}
                band={[G_STRING, B_STRING]}
                dots={cellDots(crossing, -1, true)}
                label={`Célula na ${cellName(crossing)}: as notas nas cordas Si e Mi aguda andam uma casa para frente`}
              />
              <FingerChips cell={crossing} />
            </Card>
          </div>
        )}
        <p className={s.rule}>
          <Icon name="arrowRight" size={18} />
          {T.step3.rule}
        </p>
      </section>

      {/* Passo 4 */}
      {chain && (
        <section className={s.section} aria-labelledby="aula-passo-4">
          <StepTitle n={4} id="aula-passo-4" title={T.step4.title} />
          <p className={s.body}>{T.step4.body}</p>
          <Card className={s.demo}>
            <div className={s.demoHead}>
              <p className={s.demoCaption}>
                {cellName(chain[0])} → {cellName(chain[1])}: duas oitavas de {formatNote(tonicName)}.
              </p>
              <PlayToggle playing={chainPlayer.playing} onClick={chainPlayer.toggle}>
                Ouvir as duas oitavas
              </PlayToggle>
            </div>
            <LessonNeck
              variant="full"
              first={1}
              last={FULL_LAST}
              focus={[Math.min(chain[0].minFret, chain[1].minFret), Math.max(chain[0].maxFret, chain[1].maxFret)]}
              band={chain[1].shift > 0 ? [G_STRING, B_STRING] : undefined}
              dots={chainNotes.map((n, i) => ({
                string: n.string,
                fret: n.fret,
                text: text(n),
                root: n.degree === 0,
                active: i === chainPlayer.activeIndex,
                shifted: n.shifted && i >= chain[0].notes.length,
              }))}
              label={`Duas células encadeadas de ${scale.name} de ${keyName}, da ${cellName(chain[0])} até a ${cellName(chain[1])}`}
            />
            <p className={s.hint}>
              <Icon name="info" size={16} />
              Na tônica do meio a mão muda de posição: toque essa nota com o dedo {chain[1].notes[0].finger} (e não com
              o {chain[0].notes.at(-1)!.finger}) e repita o desenho a partir dela.
            </p>
          </Card>
        </section>
      )}

      {/* Plano e erros comuns */}
      <div className={s.wrapUp}>
        <Card as="section" aria-labelledby="aula-plano">
          <h2 id="aula-plano" className={s.sectionTitle}>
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
        <Card as="section" aria-labelledby="aula-erros">
          <h2 id="aula-erros" className={s.sectionTitle}>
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

function StepTitle({ n, id, title }: { n: number; id: string; title: string }) {
  return (
    <h2 id={id} className={s.stepTitle}>
      <span className={s.stepNumber} aria-hidden="true">
        {n}
      </span>
      <span>
        <span className="visually-hidden">Passo {n}: </span>
        {title}
      </span>
    </h2>
  );
}

function Legend() {
  return (
    <ul className={s.legend} aria-label="Legenda">
      <li>
        <span className={cx(s.legendDot, s.legendRoot)} aria-hidden="true" /> Tônica
      </li>
      <li>
        <span className={s.legendDot} aria-hidden="true" /> Nota da escala
      </li>
      <li>
        <span className={cx(s.legendDot, s.legendShift)} aria-hidden="true" /> Deslocada (corda Sol → Si)
      </li>
    </ul>
  );
}
