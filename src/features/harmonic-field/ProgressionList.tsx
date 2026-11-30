import { useMemo } from 'react';
import { MODE_LABEL } from '@/content/degrees';
import { PROGRESSIONS } from '@/content/progressions';
import { defaultVoicing, voicingMidi } from '@/core/fretboard';
import { resolveProgression, type ChordSize, type FieldMode, type Note } from '@/core/theory';
import { usePlayback } from '@/hooks/usePlayback';
import { cx, formatChord, formatRoman } from '@/lib/format';
import { Button } from '@/ui/Button';
import { Card, SectionHeader } from '@/ui/Card';
import s from './HarmonicField.module.css';

interface Props {
  tonic: Note;
  mode: FieldMode;
  size: ChordSize;
}

export function ProgressionList({ tonic, mode, size }: Props) {
  const { playingId, step, playSequence, playChord, stop } = usePlayback();

  const items = useMemo(
    () =>
      PROGRESSIONS.filter((p) => p.modes.includes(mode)).map((def) => {
        const steps = resolveProgression(def, tonic, mode, size);
        const midi = steps.map((st) => {
          const v = defaultVoicing(st.chord);
          return v ? voicingMidi(v) : [];
        });
        return { def, steps, midi };
      }),
    [tonic, mode, size],
  );

  return (
    <section aria-labelledby="progressions">
      <SectionHeader
        id="progressions"
        eyebrow="Na prática"
        title="Progressões essenciais"
        description="Ouça cada uma e acompanhe a função de cada acorde. Depois toque no seu instrumento, no mesmo tom."
      />
      <div className={s.progressions}>
        {items.map(({ def, steps, midi }) => {
          const id = `prog:${def.id}`;
          const playing = playingId === id;
          return (
            <Card as="article" key={def.id} className={s.progression}>
              <div className={s.progHead}>
                <div>
                  <h3 className={s.progName}>{def.name}</h3>
                  <p className={s.progFeel}>{def.feel}</p>
                </div>
                <Button
                  variant={playing ? 'primary' : 'secondary'}
                  icon={playing ? 'stop' : 'play'}
                  iconOnly
                  aria-pressed={playing}
                  onClick={() => (playing ? stop() : void playSequence(id, midi))}
                >
                  {playing ? `Parar ${def.name}` : `Ouvir ${def.name}`}
                </Button>
              </div>
              <ol className={s.progSteps}>
                {steps.map((st, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      className={cx(s.progChip, s[`fn_${st.func}`], playing && step === i && s.progChipActive)}
                      onClick={() => void playChord(`${id}:${i}`, midi[i])}
                      title={st.borrowedFrom ? `Emprestado da ${MODE_LABEL[st.borrowedFrom].toLowerCase()}` : undefined}
                    >
                      <span className={s.progChipRoman}>
                        {formatRoman(st.roman)}
                        {st.borrowedFrom && <sup aria-label="acorde emprestado">†</sup>}
                      </span>
                      <span className={s.progChipChord}>{formatChord(st.chord)}</span>
                    </button>
                  </li>
                ))}
              </ol>
              <p className={s.progDescription}>{def.description}</p>
            </Card>
          );
        })}
      </div>
      {items.some((i) => i.steps.some((st) => st.borrowedFrom)) && (
        <p className={s.footnote}>† Acorde emprestado de outro campo (ex.: o V7 da menor harmônica).</p>
      )}
    </section>
  );
}
