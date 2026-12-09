import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { QUIZ_ITEM_ID, type LessonSummary } from '@/content/lessons';

/**
 * Progresso nas aulas, salvo só no aparelho (localStorage), sem dados
 * pessoais. Chave separada das preferências: mudar o formato aqui não afeta
 * `guitar-assist:prefs`. Se mudar o formato, incremente `version` e adicione `migrate`.
 */
interface LessonProgressState {
  /** slug → ids concluídos (itens do plano e `quiz`). */
  done: Record<string, string[]>;
  /** slug → maior sequência de acertos no teste rápido. */
  bestStreak: Record<string, number>;
  toggle: (slug: string, id: string) => void;
  complete: (slug: string, id: string) => void;
  recordStreak: (slug: string, streak: number) => void;
  reset: (slug: string) => void;
}

export const useLessonProgress = create<LessonProgressState>()(
  persist(
    (set) => ({
      done: {},
      bestStreak: {},
      toggle: (slug, id) =>
        set((s) => {
          const current = s.done[slug] ?? [];
          const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
          return { done: { ...s.done, [slug]: next } };
        }),
      complete: (slug, id) =>
        set((s) => {
          const current = s.done[slug] ?? [];
          return current.includes(id) ? s : { done: { ...s.done, [slug]: [...current, id] } };
        }),
      recordStreak: (slug, streak) =>
        set((s) => (streak > (s.bestStreak[slug] ?? 0) ? { bestStreak: { ...s.bestStreak, [slug]: streak } } : s)),
      reset: (slug) =>
        set((s) => {
          const done = { ...s.done };
          const bestStreak = { ...s.bestStreak };
          delete done[slug];
          delete bestStreak[slug];
          return { done, bestStreak };
        }),
    }),
    { name: 'guitar-assist:lessons', version: 1 },
  ),
);

/** Etapas de uma aula: itens do plano + o teste rápido. */
export const lessonItemIds = (lesson: LessonSummary): string[] => [...lesson.plan.map((p) => p.id), QUIZ_ITEM_ID];

export interface LessonStatus {
  readonly done: number;
  readonly total: number;
  readonly state: 'new' | 'started' | 'done';
}

export function lessonStatus(lesson: LessonSummary, doneIds: readonly string[] | undefined): LessonStatus {
  const ids = lessonItemIds(lesson);
  const done = ids.filter((id) => doneIds?.includes(id)).length;
  return { done, total: ids.length, state: done === 0 ? 'new' : done === ids.length ? 'done' : 'started' };
}
