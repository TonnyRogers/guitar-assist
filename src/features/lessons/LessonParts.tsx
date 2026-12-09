import type { ReactNode } from 'react';
import { usePrefs } from '@/app/store';
import type { LessonSummary } from '@/content/lessons';
import { voicingMidi, type Voicing } from '@/core/fretboard';
import { chromaticTonics, parseTonicOrDefault, pitchClass, type Chord, type FieldMode } from '@/core/theory';
import { cx, formatChord, formatInterval, formatNote } from '@/lib/format';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { ChordDiagram } from '@/ui/ChordDiagram';
import { Icon } from '@/ui/Icon';
import { PlayButton } from '@/ui/PlayButton';
import { lessonStatus, useLessonProgress } from './progress';
import s from './Lesson.module.css';

/** Perguntas frequentes em acordeão nativo (<details>): acessível sem JavaScript extra. */
export function Faq({ title, items }: { title: string; items: readonly { readonly q: string; readonly a: string }[] }) {
  return (
    <section className={s.section} aria-labelledby="aula-faq">
      <h2 id="aula-faq" className={s.sectionTitle}>
        {title}
      </h2>
      <div className={s.faq}>
        {items.map((item) => (
          <details key={item.q} className={s.faqItem}>
            <summary>
              {item.q}
              <Icon name="chevronDown" size={18} className={s.faqChevron} />
            </summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

interface ChordCardProps {
  voicing: Voicing;
  chord: Chord;
  title: string;
  /** Linha curta abaixo do título (ex.: "Mini-pestana"). */
  subtitle?: string;
  children?: ReactNode;
  badge?: string;
  playId: string;
  highlight?: boolean;
}

/** Diagrama de acorde + botão de ouvir + texto explicativo. */
export function ChordCard({ voicing, chord, title, subtitle, children, badge, playId, highlight }: ChordCardProps) {
  const leftHanded = usePrefs((st) => st.leftHanded);
  const bassLabel = voicing.bass.label === '1' ? 'Fundamental no baixo' : `Baixo: ${formatInterval(voicing.bass.label)} do acorde`;
  return (
    <article className={cx(s.chordCard, highlight && s.chordCardHighlight)}>
      <header className={s.chordCardHead}>
        <span>
          <strong className={s.chordCardTitle}>{title}</strong>
          {subtitle && <span className={s.chordCardSub}>{subtitle}</span>}
        </span>
        {badge && <span className={s.chordBadge}>{badge}</span>}
      </header>
      <ChordDiagram voicing={voicing} labelMode="finger" leftHanded={leftHanded} title={`${formatChord(chord)}: ${title}`} className={s.chordCardDiagram} />
      <p className={s.chordCardMeta}>
        {voicing.frets.map((f) => (f === null ? 'x' : f)).join('-')} · {bassLabel}
      </p>
      {children && <div className={s.chordCardText}>{children}</div>}
      <PlayButton id={playId} midi={voicingMidi(voicing)} label={`Ouvir ${formatChord(chord)} (${title})`} size="sm" options={{ strumMs: 40 }} />
    </article>
  );
}

/** Barra de progresso com texto ("3 de 6 etapas"). */
export function ProgressBar({ done, total, label }: { done: number; total: number; label: string }) {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <div className={s.progress}>
      <div
        className={s.progressTrack}
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-valuetext={`${done} de ${total} etapas`}
      >
        <span className={s.progressFill} style={{ width: `${pct}%` }} />
      </div>
      <span className={s.progressText}>
        {done} de {total} etapas
      </span>
    </div>
  );
}

/** Objetivos da aula + progresso atual, logo abaixo do título. */
export function LessonGoals({ lesson }: { lesson: LessonSummary }) {
  const done = useLessonProgress((st) => st.done[lesson.slug]);
  const status = lessonStatus(lesson, done);
  return (
    <Card as="section" aria-labelledby="aula-objetivos" className={s.goals}>
      <h2 id="aula-objetivos" className={s.goalsTitle}>
        <Icon name="target" size={18} /> Ao final desta aula você vai conseguir
      </h2>
      <ul className={s.goalList}>
        {lesson.goals.map((g) => (
          <li key={g}>{g}</li>
        ))}
      </ul>
      <ProgressBar done={status.done} total={status.total} label={`Progresso na aula ${lesson.title}`} />
      <p className={s.goalsHint}>
        Estude os passos, marque o plano de estudo quando cumprir cada critério e faça o teste rápido no fim. O progresso
        fica salvo só neste aparelho.
      </p>
    </Card>
  );
}

/** Plano de estudo com checklist salvo, erros comuns e o próximo passo fora do app. */
export function LessonEnd({ lesson, quiz }: { lesson: LessonSummary; quiz: ReactNode }) {
  const done = useLessonProgress((st) => st.done[lesson.slug]) ?? [];
  const toggle = useLessonProgress((st) => st.toggle);
  const reset = useLessonProgress((st) => st.reset);
  const status = lessonStatus(lesson, done);

  return (
    <>
      <section className={s.section} aria-labelledby="aula-teste">
        <h2 id="aula-teste" className={s.sectionTitle}>
          Teste rápido
        </h2>
        <p className={s.body}>
          Perguntas novas a cada rodada, geradas a partir do mesmo mapa que desenha os diagramas. Acerte 5 seguidas para
          marcar o conteúdo como dominado.
        </p>
        {quiz}
      </section>

      <div className={s.wrapUp}>
        <Card as="section" aria-labelledby="aula-plano">
          <h2 id="aula-plano" className={s.sectionTitle}>
            Plano de estudo
          </h2>
          <p className={s.planIntro}>Marque uma etapa só quando cumprir o critério de "pronto". Pouco por dia rende mais que muito de uma vez.</p>
          <ol className={s.plan}>
            {lesson.plan.map((item, i) => {
              const checked = done.includes(item.id);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={cx(s.planItem, checked && s.planItemDone)}
                    aria-pressed={checked}
                    onClick={() => toggle(lesson.slug, item.id)}
                  >
                    <span className={s.planCheck} aria-hidden="true">
                      {checked ? '✓' : i + 1}
                    </span>
                    <span className={s.planText}>
                      <strong>{item.title}</strong>
                      <span>{item.text}</span>
                      <em>{item.done}</em>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div className={s.planFooter}>
            <ProgressBar done={status.done} total={status.total} label="Progresso na aula" />
            {status.done > 0 && (
              <Button size="sm" variant="ghost" onClick={() => reset(lesson.slug)}>
                Recomeçar
              </Button>
            )}
          </div>
        </Card>
        <div className={s.endSide}>
          <Card as="section" aria-labelledby="aula-erros">
            <h2 id="aula-erros" className={s.sectionTitle}>
              Erros comuns
            </h2>
            <ul className={s.mistakes}>
              {lesson.mistakes.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </Card>
          <Card as="section" aria-labelledby="aula-proximo" className={s.nextStep}>
            <h2 id="aula-proximo" className={s.sectionTitle}>
              Leve para a música
            </h2>
            <p>{lesson.nextStep}</p>
          </Card>
        </div>
      </div>
    </>
  );
}

/** Título numerado de um passo da aula. */
export function StepTitle({ n, id, title }: { n: number; id: string; title: string }) {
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

/** Botão tocar/parar de uma sequência de notas. */
export function PlayToggle({ playing, onClick, children }: { playing: boolean; onClick: () => void; children: string }) {
  return (
    <Button size="sm" icon={playing ? 'stop' : 'play'} aria-pressed={playing} onClick={onClick}>
      {playing ? 'Parar' : children}
    </Button>
  );
}

interface TonicPickerProps {
  /** Modo que define a grafia (Db maior, C# menor). */
  spelling: FieldMode;
  value: string;
  onChange: (tonic: string) => void;
  /** Mostra o "m" de menor depois da nota. */
  minor?: boolean;
  label?: string;
}

/** As 12 tônicas em botões (6 colunas no celular, 12 a partir de 720px). */
export function TonicPicker({ spelling, value, onChange, minor, label = 'Tônica' }: TonicPickerProps) {
  const current = pitchClass(parseTonicOrDefault(value));
  return (
    <div role="group" aria-label={label} className={s.tonics}>
      {chromaticTonics(spelling).map((t) => {
        const active = pitchClass(parseTonicOrDefault(t)) === current;
        return (
          <button key={t} type="button" aria-pressed={active} className={cx(s.tonic, active && s.tonicActive)} onClick={() => onChange(t)}>
            {formatNote(t)}
            {minor && <span className={s.tonicMinor}>m</span>}
          </button>
        );
      })}
    </div>
  );
}
