import type { LessonSummary } from '@/content/lessons';

/** Props comuns de toda aula: o resumo vindo de `LESSONS` (objetivos, plano, erros). */
export interface LessonProps {
  readonly lesson: LessonSummary;
}
