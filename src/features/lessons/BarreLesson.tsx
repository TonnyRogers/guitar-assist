import { useMemo, useState } from 'react';
import { BARRE_SHAPE_ORDER, BARRE_SHAPES, BARRE_TEXT as T, F_BUILD_UP, shapeFrets, type BarreShapeId } from '@/content/barreLesson';
import { findVoicing, indexOnlyStrings, STANDARD_TUNING, stringNumber, voicingMidi, type Voicing } from '@/core/fretboard';
import { mod, noteNamePt, parseTonicOrDefault, pitchClass } from '@/core/theory';
import { usePlayback } from '@/hooks/usePlayback';
import { cx, formatChord, formatNote } from '@/lib/format';
import { Button } from '@/ui/Button';
import { Card, PageHeader } from '@/ui/Card';
import { Icon } from '@/ui/Icon';
import { SegmentedControl } from '@/ui/SegmentedControl';
import { chordNameFor, chordOf } from './chordNames';
import { ChordCard, Faq, LessonEnd, LessonGoals, PlayToggle, StepTitle, TonicPicker } from './LessonParts';
import { Quiz } from './Quiz';
import { barreQuestion } from './quizzes';
import type { LessonProps } from './types';
import s from './Lesson.module.css';

const ordinal = (string: number) => `${stringNumber(string)}ª`;

/** Acorde e digitação de uma forma de pestana na casa `fret`. */
function barreChord(id: BarreShapeId, fret: number) {
  const shape = BARRE_SHAPES[id];
  const name = chordNameFor(mod(STANDARD_TUNING.strings[shape.rootString] + fret, 12), shape.suffix);
  const chord = chordOf(name);
  const voicing = findVoicing(chord, shapeFrets(shape, fret));
  return { shape, name, chord, voicing };
}

type StringRole = { kind: 'index' } | { kind: 'finger'; finger: number } | { kind: 'muted' } | { kind: 'open' };

function stringRole(v: Voicing, string: number, indexOnly: readonly number[]): StringRole {
  const fret = v.frets[string];
  if (fret === null) return { kind: 'muted' };
  if (fret === 0) return { kind: 'open' };
  if (indexOnly.includes(string)) return { kind: 'index' };
  return { kind: 'finger', finger: v.fingers[string] ?? 1 };
}

export function BarreLesson({ lesson }: LessonProps) {
  const [shapeId, setShapeId] = useState<BarreShapeId>('E');
  const [fret, setFret] = useState(1);
  const [failing, setFailing] = useState<number | null>(null);
  const [key, setKey] = useState('G');

  const current = useMemo(() => barreChord(shapeId, fret), [shapeId, fret]);
  const v = current.voicing;
  const indexOnly = v ? indexOnlyStrings(v) : [];

  // I – IV – V com a mão quase parada: I na forma de E; IV na forma de A, mesma casa; V duas casas acima.
  const progression = useMemo(() => {
    const pc = pitchClass(parseTonicOrDefault(key));
    const f = mod(pc - STANDARD_TUNING.strings[0], 12) || 12;
    const I = barreChord('E', f);
    const IV = barreChord('A', f);
    let V = barreChord('A', f + 2);
    // No alto do braço a forma de A do V passaria da casa 15: usa a forma de E, 7 casas acima (uma oitava abaixo).
    if (!V.voicing) V = barreChord('E', mod(f + 7, 12) || 12);
    return [
      { degree: 'I', ...I },
      { degree: 'IV', ...IV },
      { degree: 'V', ...V },
    ];
  }, [key]);
  const progId = `lesson:barre:prog:${key}`;
  const { playingId, step, playSequence, stop } = usePlayback();
  const progPlaying = playingId === progId;
  const order = [0, 1, 2, 0];

  const changeShape = (id: BarreShapeId) => {
    setShapeId(id);
    setFailing(null);
  };

  const diagnosis = (string: number): string => {
    if (!v) return '';
    const role = stringRole(v, string, indexOnly);
    if (role.kind === 'index') return T.diagnosis.indexOnly;
    if (role.kind === 'finger') return T.diagnosis.otherFinger(role.finger);
    if (role.kind === 'muted') return T.diagnosis.muted;
    return T.diagnosis.open;
  };

  return (
    <div className={s.page}>
      <PageHeader eyebrow={T.eyebrow} title={T.title} lead={T.lead} />
      <LessonGoals lesson={lesson} />

      <section className={s.section} aria-labelledby="pestana-porque">
        <h2 id="pestana-porque" className={s.sectionTitle}>
          {T.why.title}
        </h2>
        <p className={s.body}>{T.why.body}</p>
      </section>

      {/* Passo 1: onde o indicador trabalha + diagnóstico */}
      <section className={s.section} aria-labelledby="pestana-passo-1">
        <StepTitle n={1} id="pestana-passo-1" title={T.step1.title} />
        <p className={s.body}>{T.step1.body}</p>
        <Card className={s.demo}>
          <SegmentedControl
            label="Forma"
            size="sm"
            value={shapeId}
            onChange={changeShape}
            options={BARRE_SHAPE_ORDER.map((id) => ({ value: id, label: BARRE_SHAPES[id].name }))}
          />
          <div className={s.fretStepper}>
            <Button size="sm" icon="chevronDown" iconOnly className={s.stepLeft} disabled={fret <= 1} onClick={() => setFret((f) => f - 1)}>
              Casa anterior
            </Button>
            <p className={s.fretValue} aria-live="polite">
              Pestana na <strong>casa {fret}</strong>: <strong>{formatChord(current.chord)}</strong>
              <span className={s.fretNote}>
                {' '}
                (fundamental na {ordinal(current.shape.rootString)} corda)
              </span>
            </p>
            <Button size="sm" icon="chevronDown" iconOnly className={s.stepRight} disabled={fret >= 12} onClick={() => setFret((f) => f + 1)}>
              Próxima casa
            </Button>
          </div>

          {v && (
            <div className={s.barreLayout}>
              <ChordCard voicing={v} chord={current.chord} title={formatChord(current.chord)} subtitle={current.shape.name} playId={`lesson:barre:${shapeId}:${fret}`}>
                <p>{current.shape.hint}</p>
              </ChordCard>

              <div className={s.stringRoles}>
                <p className={s.demoCaption}>
                  O indicador trabalha sozinho nas cordas <strong>{indexOnly.map(ordinal).join(', ')}</strong>. {T.diagnosis.body}
                </p>
                <ol className={s.roleList} aria-label="O que aperta cada corda">
                  {v.frets.map((_, string) => {
                    const role = stringRole(v, string, indexOnly);
                    const label =
                      role.kind === 'index'
                        ? 'Só o indicador: pressão firme aqui'
                        : role.kind === 'finger'
                          ? `Dedo ${role.finger}${v.barre && string >= v.barre.fromString && string <= v.barre.toString ? ' (o indicador por baixo não importa)' : ''}`
                          : role.kind === 'muted'
                            ? 'Não toca (abafada)'
                            : 'Solta';
                    return { string, role, label };
                  })
                    .reverse()
                    .map(({ string, role, label }) => (
                      <li key={string}>
                        <button
                          type="button"
                          className={cx(s.roleRow, role.kind === 'index' && s.roleRowIndex, failing === string && s.roleRowActive)}
                          aria-pressed={failing === string}
                          onClick={() => setFailing(failing === string ? null : string)}
                        >
                          <span className={s.roleString}>{ordinal(string)}</span>
                          <span className={s.roleLabel}>{label}</span>
                          <span className={s.roleAction}>{failing === string ? 'Fechar' : 'Não soa?'}</span>
                        </button>
                      </li>
                    ))}
                </ol>
                <div aria-live="polite">
                  {failing !== null && (
                    <p className={s.diagnosis}>
                      <strong>{ordinal(failing)} corda:</strong> {diagnosis(failing)} {T.diagnosis.neighbor}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </Card>
      </section>

      {/* Passo 2: técnica */}
      <section className={s.section} aria-labelledby="pestana-passo-2">
        <StepTitle n={2} id="pestana-passo-2" title={T.technique.title} />
        <ol className={s.technique}>
          {T.technique.items.map((item, i) => (
            <li key={item.title} className={s.techniqueItem}>
              <span className={s.techniqueNumber} aria-hidden="true">
                {i + 1}
              </span>
              <span>
                <strong>{item.title}.</strong> {item.text}
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* Passo 3: do mais fácil ao completo */}
      <section className={s.section} aria-labelledby="pestana-passo-3">
        <StepTitle n={3} id="pestana-passo-3" title={T.buildUp.title} />
        <p className={s.body}>{T.buildUp.body}</p>
        <div className={s.chordGrid}>
          {F_BUILD_UP.map((stage, i) => {
            const chord = chordOf('F');
            const voicing = findVoicing(chord, stage.frets);
            return (
              voicing && (
                <ChordCard key={stage.title} voicing={voicing} chord={chord} title={stage.title} playId={`lesson:barre:f:${i}`}>
                  <p>{stage.text}</p>
                </ChordCard>
              )
            );
          })}
        </div>
      </section>

      {/* Passo 4: I – IV – V em qualquer tom */}
      <section className={s.section} aria-labelledby="pestana-passo-4">
        <StepTitle n={4} id="pestana-passo-4" title={T.progression.title} />
        <p className={s.body}>{T.progression.body}</p>
        <Card className={s.demo}>
          <TonicPicker spelling="major" label="Tom" value={key} onChange={setKey} />
          <div className={s.demoHead}>
            <p className={s.demoCaption}>
              Tom de {noteNamePt(parseTonicOrDefault(key))} maior: {progression.map((p) => formatChord(p.chord)).join(' – ')}
            </p>
            <PlayToggle
              playing={progPlaying}
              onClick={() =>
                progPlaying ? stop() : void playSequence(progId, order.map((i) => voicingMidi(progression[i].voicing!)), { bpm: 80, beatsPerChord: 2 })
              }
            >
              Ouvir I – IV – V – I
            </PlayToggle>
          </div>
          <div className={s.chordGrid}>
            {progression.map((p, i) => (
              p.voicing && (
                <ChordCard
                  key={p.degree}
                  voicing={p.voicing}
                  chord={p.chord}
                  title={`${p.degree} · ${formatChord(p.chord)}`}
                  subtitle={`${p.shape.name}, casa ${p.voicing.barre?.fret ?? p.voicing.minFret}`}
                  playId={`lesson:barre:deg:${key}:${p.degree}`}
                  highlight={progPlaying && order[step] === i}
                />
              )
            ))}
          </div>
          <p className={s.hint}>
            <Icon name="info" size={16} />
            Tônica em {formatNote(key)}: a fundamental do I está na 6ª corda; a do IV, na 5ª corda na mesma casa.
          </p>
        </Card>
      </section>

      <Faq title={T.faq.title} items={T.faq.items} />

      <LessonEnd lesson={lesson} quiz={<Quiz slug={lesson.slug} generate={barreQuestion} />} />
    </div>
  );
}
