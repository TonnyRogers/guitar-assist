import type { ComponentType } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { lessonLink, ROUTES } from '@/app/routes';
import { LESSONS } from '@/content/lessons';
import { cx } from '@/lib/format';
import { Icon } from '@/ui/Icon';
import { BarreLesson } from './BarreLesson';
import { HardChordsLesson } from './HardChordsLesson';
import { IntervalColumnsLesson } from './IntervalColumnsLesson';
import { NoteMapLesson } from './NoteMapLesson';
import { PentatonicLesson } from './PentatonicLesson';
import type { LessonProps } from './types';
import s from './Lesson.module.css';

/** Componente de cada aula, pelo slug de `LESSONS` (content/lessons.ts). */
const LESSON_COMPONENTS: Record<string, ComponentType<LessonProps>> = {
  'acordes-dificeis-sem-pestana': HardChordsLesson,
  'dominando-a-pestana': BarreLesson,
  'mapa-da-nota-em-5-blocos': NoteMapLesson,
  'intervalos-na-mesma-casa': IntervalColumnsLesson,
  'pentatonica-por-oitavas': PentatonicLesson,
};

export default function LessonPage() {
  const { slug = '' } = useParams();
  const index = LESSONS.findIndex((l) => l.slug === slug);
  const lesson = LESSONS[index];
  const Lesson = LESSON_COMPONENTS[slug];
  if (!lesson || !Lesson) return <Navigate to={ROUTES.lessons} replace />;

  const prev = LESSONS[index - 1];
  const next = LESSONS[index + 1];

  return (
    <>
      <nav className={s.lessonTop} aria-label="Trilha de aulas">
        <Link to={ROUTES.lessons} className={s.back}>
          <Icon name="arrowRight" size={16} className={s.backIcon} />
          Aulas
        </Link>
        <span className={s.lessonCount}>
          Aula {index + 1} de {LESSONS.length}
        </span>
      </nav>

      <Lesson key={lesson.slug} lesson={lesson} />

      <nav className={s.lessonNav} aria-label="Outras aulas">
        {prev ? (
          <Link to={lessonLink(prev.slug)} className={s.lessonNavLink}>
            <span>← Aula anterior</span>
            <strong>{prev.title}</strong>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link to={lessonLink(next.slug)} className={cx(s.lessonNavLink, s.lessonNavNext)}>
            <span>Próxima aula →</span>
            <strong>{next.title}</strong>
          </Link>
        )}
      </nav>
    </>
  );
}
