import { useCallback, useEffect, useState } from 'react';
import { usePrefs } from '@/app/store';
import { defaultVoicing, voicingMidi } from '@/core/fretboard';
import { keyLabel, noteName } from '@/core/theory';
import { playChord } from '@/hooks/usePlayback';
import { formatNote } from '@/lib/format';
import { Card, PageHeader, SectionHeader } from '@/ui/Card';
import { FunctionBadge } from '@/ui/FunctionBadge';
import { CircleOfFifths } from './CircleOfFifths';
import { DegreeDetail } from './DegreeDetail';
import { DegreeStrip } from './DegreeStrip';
import { FieldConstruction } from './FieldConstruction';
import { FunctionMap } from './FunctionMap';
import { KeyPanel } from './KeyPanel';
import { MasteryGuide } from './MasteryGuide';
import { ProgressionList } from './ProgressionList';
import { useCurrentKey } from '@/hooks/useCurrentKey';
import s from './HarmonicField.module.css';

export default function HarmonicFieldPage() {
  const { tonic, tonicName, mode, size, field } = useCurrentKey();
  const setKey = usePrefs((st) => st.setKey);
  const autoplay = usePrefs((st) => st.autoplay);
  const [selected, setSelected] = useState(0);

  // Ao trocar de tom/modo, volta para o I.
  useEffect(() => setSelected(0), [tonicName, mode]);

  const selectDegree = useCallback(
    (index: number) => {
      setSelected(index);
      if (!autoplay) return;
      const chord = field[index].chord;
      const v = defaultVoicing(chord);
      if (v) void playChord(`deg:${chord.symbol}`, voicingMidi(v));
    },
    [autoplay, field],
  );

  const title = formatNote(keyLabel(noteName(tonic), mode));

  return (
    <div className={s.page}>
      <PageHeader
        eyebrow="Teoria aplicada"
        title="Campo harmônico"
        lead="Os acordes que nascem de uma escala, organizados pela função que exercem: repouso, movimento e tensão."
      />

      <Card as="section" className={s.keySection} aria-label="Escolha do tom">
        <CircleOfFifths tonic={tonicName} mode={mode} onSelect={setKey} />
        <KeyPanel tonic={tonic} tonicName={tonicName} mode={mode} size={size} />
      </Card>

      <section aria-labelledby="degrees">
        <SectionHeader
          id="degrees"
          eyebrow={`Tom de ${title}`}
          title="Graus do campo"
          description={
            <>
              Toque num grau para ver como soa, como usar e onde tocar.{' '}
              <span className={s.legendInline}>
                <FunctionBadge func="tonic" />
                <FunctionBadge func="subdominant" />
                <FunctionBadge func="dominant" />
              </span>
            </>
          }
        />
        <DegreeStrip field={field} selected={selected} onSelect={selectDegree} />
        <DegreeDetail degree={field[selected]} />
      </section>

      <FieldConstruction tonic={tonic} mode={mode} size={size} degree={field[selected]} />
      <FunctionMap field={field} onSelect={selectDegree} />
      <ProgressionList tonic={tonic} mode={mode} size={size} />
      <MasteryGuide />
    </div>
  );
}
