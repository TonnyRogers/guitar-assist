import { chromaticTonics, parseTonicOrDefault, pitchClass, type FieldMode } from '@/core/theory';
import { cx, formatNote } from '@/lib/format';
import { Button } from '@/ui/Button';
import s from './Lesson.module.css';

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
