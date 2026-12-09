import { useState } from 'react';
import { QUIZ_ITEM_ID, QUIZ_STREAK_GOAL } from '@/content/lessons';
import { usePlayback } from '@/hooks/usePlayback';
import { cx } from '@/lib/format';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Icon } from '@/ui/Icon';
import { LessonNeck } from './LessonNeck';
import { useLessonProgress } from './progress';
import type { QuizQuestion } from './quizzes';
import s from './Lesson.module.css';

interface Props {
  slug: string;
  generate: () => QuizQuestion;
}

/**
 * Teste rápido: uma pergunta por vez, com correção explicada. Ao acertar
 * `QUIZ_STREAK_GOAL` seguidas, a etapa "teste" da aula fica concluída.
 */
export function Quiz({ slug, generate }: Props) {
  const [question, setQuestion] = useState<QuizQuestion>(() => generate());
  const [picked, setPicked] = useState<number | null>(null);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const mastered = useLessonProgress((st) => st.done[slug]?.includes(QUIZ_ITEM_ID) ?? false);
  const best = useLessonProgress((st) => st.bestStreak[slug] ?? 0);
  const complete = useLessonProgress((st) => st.complete);
  const recordStreak = useLessonProgress((st) => st.recordStreak);
  const { playingId, playChord, stop } = usePlayback();

  const audioId = `lesson:quiz:${slug}`;
  const answered = picked !== null;
  const correct = picked === question.answer;

  const answer = (i: number) => {
    if (answered) return;
    setPicked(i);
    const ok = i === question.answer;
    const next = ok ? streak + 1 : 0;
    setStreak(next);
    setScore((sc) => ({ right: sc.right + (ok ? 1 : 0), total: sc.total + 1 }));
    recordStreak(slug, next);
    if (next >= QUIZ_STREAK_GOAL) complete(slug, QUIZ_ITEM_ID);
  };

  const nextQuestion = () => {
    stop();
    setPicked(null);
    setQuestion(generate());
  };

  return (
    <Card className={s.quiz}>
      <div className={s.quizHead}>
        <div className={s.streak} aria-label={`Sequência de acertos: ${streak} de ${QUIZ_STREAK_GOAL}`}>
          {Array.from({ length: QUIZ_STREAK_GOAL }, (_, i) => (
            <span key={i} className={cx(s.streakDot, i < streak && s.streakDotOn)} aria-hidden="true" />
          ))}
        </div>
        <p className={s.quizScore}>
          {score.right} de {score.total} nesta rodada · melhor sequência: {best}
          {mastered && (
            <span className={s.mastered}>
              <Icon name="target" size={14} /> Dominado
            </span>
          )}
        </p>
      </div>

      <p className={s.quizPrompt}>{question.prompt}</p>

      {question.audio && (
        <Button
          size="sm"
          icon={playingId === audioId ? 'stop' : 'play'}
          aria-pressed={playingId === audioId}
          onClick={() => (playingId === audioId ? stop() : void playChord(audioId, question.audio!, { strumMs: 450 }))}
        >
          {playingId === audioId ? 'Parar' : 'Ouvir'}
        </Button>
      )}

      {question.neck && (
        <div className={s.zoomWrap}>
          <LessonNeck {...question.neck} focus={question.neck.box ? [question.neck.box.from, question.neck.box.to] : undefined} />
        </div>
      )}

      <div className={s.quizOptions} role="group" aria-label="Respostas">
        {question.options.map((opt, i) => (
          <button
            key={opt}
            type="button"
            className={cx(
              s.quizOption,
              answered && i === question.answer && s.quizOptionRight,
              answered && i === picked && !correct && s.quizOptionWrong,
            )}
            disabled={answered}
            onClick={() => answer(i)}
          >
            {opt}
          </button>
        ))}
      </div>

      <div aria-live="polite">
        {answered && (
          <div className={cx(s.quizFeedback, correct ? s.quizFeedbackRight : s.quizFeedbackWrong)}>
            <strong>{correct ? 'Certo!' : `Ainda não. A resposta é ${question.options[question.answer]}.`}</strong> {question.explain}
            {correct && streak === QUIZ_STREAK_GOAL && <> Cinco seguidas: conteúdo dominado!</>}
          </div>
        )}
      </div>

      {answered && (
        <Button variant="primary" icon="arrowRight" onClick={nextQuestion}>
          Próxima pergunta
        </Button>
      )}
    </Card>
  );
}
