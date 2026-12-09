import { Link } from 'react-router-dom';
import { lessonLink } from '@/app/routes';
import { LESSONS } from '@/content/lessons';
import { cx } from '@/lib/format';
import { Card, PageHeader } from '@/ui/Card';
import { Icon } from '@/ui/Icon';
import { ProgressBar } from './LessonParts';
import { lessonStatus, useLessonProgress } from './progress';
import s from './Lesson.module.css';

const STATE_LABEL = { new: 'Nova', started: 'Em andamento', done: 'Concluída' } as const;
const CTA = { new: 'Começar', started: 'Continuar', done: 'Revisar' } as const;

const HOW_TO_STUDY = [
  'Siga a ordem: cada aula usa o que a anterior ensinou.',
  'Sessões curtas e frequentes (15 a 20 minutos) costumam render mais que uma sessão longa por semana.',
  'Marque uma etapa do plano só quando cumprir o critério de "pronto".',
  'Faça o teste rápido sem olhar os diagramas da aula: é ele que mostra se o conteúdo ficou.',
];

/** Trilha de aulas, em ordem, com o progresso de cada uma. */
export default function LessonsPage() {
  const done = useLessonProgress((st) => st.done);
  const statuses = LESSONS.map((l) => lessonStatus(l, done[l.slug]));
  const finished = statuses.filter((st) => st.state === 'done').length;
  const nextIndex = statuses.findIndex((st) => st.state !== 'done');

  return (
    <div className={s.page}>
      <PageHeader
        eyebrow="Aulas"
        title="Dos primeiros acordes à improvisação"
        lead="Uma trilha em ordem: acordes, depois onde estão as notas, como elas se relacionam e, por fim, escalas. Cada aula tem objetivos, plano de estudo com critério de conclusão e um teste rápido."
      />

      <Card as="section" aria-labelledby="como-estudar" className={s.howTo}>
        <h2 id="como-estudar" className={s.goalsTitle}>
          <Icon name="info" size={18} /> Como estudar
        </h2>
        <ul className={s.goalList}>
          {HOW_TO_STUDY.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <p className={s.goalsHint}>
          {finished} de {LESSONS.length} aulas concluídas. O progresso fica salvo só neste aparelho.
        </p>
      </Card>

      <ol className={s.trail}>
        {LESSONS.map((lesson, i) => {
          const status = statuses[i];
          const isNext = i === nextIndex;
          return (
            <li key={lesson.slug}>
              <Link to={lessonLink(lesson.slug)} className={cx(s.trailCard, isNext && s.trailCardNext, status.state === 'done' && s.trailCardDone)}>
                <span className={s.trailNumber} aria-hidden="true">
                  {status.state === 'done' ? '✓' : i + 1}
                </span>
                <span className={s.trailBody}>
                  <span className={s.trailMeta}>
                    <span>Aula {i + 1}</span>
                    <span className={cx(s.trailState, s[`state_${status.state}`])}>{STATE_LABEL[status.state]}</span>
                    <span>{lesson.minutes} min de leitura</span>
                    {isNext && <span className={s.trailNextTag}>{status.state === 'new' ? 'Comece aqui' : 'Continue aqui'}</span>}
                  </span>
                  <strong className={s.trailTitle}>{lesson.title}</strong>
                  <span className={s.trailSummary}>{lesson.summary}</span>
                  <span className={s.trailGoalsLabel}>Você vai conseguir:</span>
                  <ul className={s.trailGoals}>
                    {lesson.goals.map((g) => (
                      <li key={g}>{g}</li>
                    ))}
                  </ul>
                  <ProgressBar done={status.done} total={status.total} label={`Progresso em ${lesson.title}`} />
                  <span className={s.trailCta}>
                    {CTA[status.state]} <Icon name="arrowRight" size={16} />
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
