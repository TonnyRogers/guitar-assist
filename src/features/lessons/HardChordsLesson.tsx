import { useMemo, useState } from 'react';
import { CAPO_PROGRESSION, EASY_OPEN_SHAPES, HARD_CHORDS, HARD_CHORDS_TEXT as T } from '@/content/hardChordsLesson';
import { findVoicing } from '@/core/fretboard';
import { buildHarmonicField, capoOptions, noteNamePt, parseTonicOrDefault } from '@/core/theory';
import { cx, formatChord } from '@/lib/format';
import { Card, PageHeader } from '@/ui/Card';
import { Icon } from '@/ui/Icon';
import { SegmentedControl } from '@/ui/SegmentedControl';
import { chordOf } from './chordNames';
import { ChordCard, Faq, LessonEnd, LessonGoals, StepTitle, TonicPicker } from './LessonParts';
import { Quiz } from './Quiz';
import { hardChordsQuestion } from './quizzes';
import type { LessonProps } from './types';
import s from './Lesson.module.css';

const KIND_BADGE = { reduced: 'Versão reduzida', substitute: 'Muda a cor' } as const;
const EASY = new Set(EASY_OPEN_SHAPES);

export function HardChordsLesson({ lesson }: LessonProps) {
  const [symbol, setSymbol] = useState(HARD_CHORDS[0].symbol);
  const [key, setKey] = useState('Bb');

  const hc = HARD_CHORDS.find((c) => c.symbol === symbol) ?? HARD_CHORDS[0];
  const chord = chordOf(hc.symbol);
  const full = findVoicing(chord, hc.full);

  const capo = useMemo(() => {
    const field = buildHarmonicField(parseTonicOrDefault(key), 'major', 'triad');
    const chords = CAPO_PROGRESSION.degrees.map((i) => field[i].chord);
    return { chords, options: capoOptions(chords, EASY_OPEN_SHAPES).slice(0, 3) };
  }, [key]);

  return (
    <div className={s.page}>
      <PageHeader eyebrow={T.eyebrow} title={T.title} lead={T.lead} />
      <LessonGoals lesson={lesson} />

      <section className={s.section} aria-labelledby="dificeis-porque">
        <h2 id="dificeis-porque" className={s.sectionTitle}>
          {T.why.title}
        </h2>
        <p className={s.body}>{T.why.body}</p>
      </section>

      {/* Passo 1: versões reduzidas (e substituições) */}
      <section className={s.section} aria-labelledby="dificeis-passo-1">
        <StepTitle n={1} id="dificeis-passo-1" title={T.step1.title} />
        <p className={s.body}>{T.step1.body}</p>
        <Card className={s.demo}>
          <SegmentedControl
            label="Acorde"
            value={hc.symbol}
            onChange={setSymbol}
            options={HARD_CHORDS.map((c) => ({ value: c.symbol, label: formatChord(chordOf(c.symbol)) }))}
          />
          <p className={s.demoCaption} aria-live="polite">
            <strong>Por que {formatChord(chord)} é difícil:</strong> {hc.why}
          </p>
          <div className={s.chordGrid}>
            {full && (
              <ChordCard voicing={full} chord={chord} title={formatChord(chord)} subtitle="Forma completa" badge="Com pestana" playId={`lesson:hard:${hc.symbol}:full`}>
                <p>A referência. Vale aprender com a aula de pestana, sem pressa.</p>
              </ChordCard>
            )}
            {hc.alternatives.map((alt) => {
              const altChord = chordOf(alt.symbol);
              const voicing = findVoicing(altChord, alt.frets);
              return (
                voicing && (
                  <ChordCard
                    key={alt.frets.join('-') + alt.symbol}
                    voicing={voicing}
                    chord={altChord}
                    title={formatChord(altChord)}
                    subtitle={alt.name}
                    badge={KIND_BADGE[alt.kind]}
                    playId={`lesson:hard:${alt.symbol}:${alt.frets.join('')}`}
                  >
                    <p>{alt.tradeoff}</p>
                  </ChordCard>
                )
              );
            })}
          </div>
          <p className={s.hint}>
            <Icon name="info" size={16} />
            Ouça a forma completa e cada alternativa em seguida: compare o peso dos graves e a cor de cada uma.
          </p>
        </Card>
      </section>

      {/* Passo 2: capotraste */}
      <section className={s.section} aria-labelledby="dificeis-passo-2">
        <StepTitle n={2} id="dificeis-passo-2" title={T.step2.title} />
        <p className={s.body}>{T.step2.body}</p>
        <Card className={s.demo}>
          <TonicPicker spelling="major" label="Tom da música" value={key} onChange={setKey} />
          <p className={s.demoCaption}>
            {noteNamePt(parseTonicOrDefault(key))} maior, {CAPO_PROGRESSION.label}: <strong>{capo.chords.map(formatChord).join(' – ')}</strong>
          </p>
          <ol className={s.capoList} aria-label="Melhores casas para o capotraste">
            {capo.options.map((o, i) => (
              <li key={o.capo} className={cx(s.capoOption, i === 0 && s.capoBest)}>
                <span className={s.capoFret}>{o.capo === 0 ? 'Sem capo' : `Capo na casa ${o.capo}`}</span>
                <span className={s.capoShapes}>
                  {o.shapes.map((sh, j) => (
                    <span key={j} className={cx(s.capoShape, EASY.has(sh) && s.capoShapeEasy)}>
                      {formatChord(chordOf(sh))}
                    </span>
                  ))}
                </span>
                <span className={s.capoScore}>
                  {o.easy} de {o.shapes.length} formas fáceis{i === 0 ? ' · melhor opção' : ''}
                </span>
              </li>
            ))}
          </ol>
          <p className={s.hint}>
            <Icon name="info" size={16} />
            {T.step2.note} Formas em destaque estão entre as abertas fáceis: {EASY_OPEN_SHAPES.join(', ')}.
          </p>
        </Card>
      </section>

      {/* Passo 3: substituições */}
      <section className={s.section} aria-labelledby="dificeis-passo-3">
        <StepTitle n={3} id="dificeis-passo-3" title={T.step3.title} />
        <p className={s.body}>{T.step3.body}</p>
        <p className={s.body}>
          No passo 1, as cartas marcadas com <strong>Muda a cor</strong> são essas substituições.
        </p>
      </section>

      <Card as="section" aria-labelledby="dificeis-polegar">
        <h2 id="dificeis-polegar" className={s.sectionTitle}>
          {T.thumb.title}
        </h2>
        <p className={s.body}>{T.thumb.body}</p>
      </Card>

      <Faq title={T.faq.title} items={T.faq.items} />

      <LessonEnd lesson={lesson} quiz={<Quiz slug={lesson.slug} generate={hardChordsQuestion} />} />
    </div>
  );
}
