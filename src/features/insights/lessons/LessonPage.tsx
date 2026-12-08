import type { ComponentType } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ROUTES } from '@/app/routes';
import { Icon } from '@/ui/Icon';
import { IntervalColumnsLesson } from './IntervalColumnsLesson';
import { NoteMapLesson } from './NoteMapLesson';
import { PentatonicLesson } from './PentatonicLesson';
import s from './Lesson.module.css';

/** Componente de cada aula, pelo slug de `LESSONS` (content/lessons.ts). */
const LESSON_COMPONENTS: Record<string, ComponentType> = {
  'pentatonica-por-oitavas': PentatonicLesson,
  'mapa-da-nota-em-5-blocos': NoteMapLesson,
  'intervalos-na-mesma-casa': IntervalColumnsLesson,
};

export default function LessonPage() {
  const { slug = '' } = useParams();
  const Lesson = LESSON_COMPONENTS[slug];
  if (!Lesson) return <Navigate to={ROUTES.insights} replace />;
  return (
    <>
      <Link to={ROUTES.insights} className={s.back}>
        <Icon name="arrowRight" size={16} className={s.backIcon} />
        Insights
      </Link>
      <Lesson />
    </>
  );
}
