import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { usePrefs, type LabelMode } from '@/app/store';
import { STYLE_ORDER, STYLE_PRESETS } from '@/content/styles';
import { getVoicings, selectVoicings, voicingMidi } from '@/core/fretboard';
import {
  buildChord,
  chordNamePt,
  intervalNamePt,
  keyLabel,
  noteName,
  parseChordSymbol,
  parseNote,
  type ChordQualityId,
} from '@/core/theory';
import { useCurrentKey } from '@/hooks/useCurrentKey';
import { formatChord, formatInterval, formatNote } from '@/lib/format';
import { Button } from '@/ui/Button';
import { Card, PageHeader, SectionHeader } from '@/ui/Card';
import { ChordDiagram } from '@/ui/ChordDiagram';
import { FretboardMap } from '@/ui/FretboardMap';
import { PlayButton } from '@/ui/PlayButton';
import { SegmentedControl } from '@/ui/SegmentedControl';
import { ChordPicker } from './ChordPicker';
import { ChordTipsPanel } from './ChordTipsPanel';
import { VoicingGallery } from './VoicingGallery';
import { bassDescription, positionLabel, slashSymbol, TAG_LABEL } from './voicingLabels';
import s from './ChordExplorer.module.css';

const DEFAULT_CHORD = buildChord({ letter: 'C', accidental: 0 }, 'maj');

const LABEL_OPTIONS: { value: LabelMode; label: string }[] = [
  { value: 'finger', label: 'Dedos' },
  { value: 'interval', label: 'Intervalos' },
  { value: 'note', label: 'Notas' },
];

export default function ChordExplorerPage() {
  const [params, setParams] = useSearchParams();
  const symbol = params.get('acorde') ?? DEFAULT_CHORD.symbol;
  const chord = useMemo(() => parseChordSymbol(symbol) ?? DEFAULT_CHORD, [symbol]);

  const styleId = usePrefs((st) => st.style);
  const labelMode = usePrefs((st) => st.labelMode);
  const leftHanded = usePrefs((st) => st.leftHanded);
  const rootInBass = usePrefs((st) => st.rootInBass);
  const set = usePrefs((st) => st.set);
  const style = STYLE_PRESETS[styleId];

  const { field, tonicName, mode } = useCurrentKey();

  const all = useMemo(() => getVoicings(chord), [chord]);
  const voicings = useMemo(
    () => selectVoicings(all, (v) => style.filter(v) && (!rootInBass || v.tags.includes('rootBass')), 18),
    [all, style, rootInBass],
  );
  const best = useMemo(
    () => voicings.reduce<(typeof voicings)[number] | null>((b, v) => (!b || v.score < b.score ? v : b), null),
    [voicings],
  );

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = voicings.find((v) => v.id === selectedId) ?? best;
  const selectedIndex = selected ? voicings.indexOf(selected) : -1;

  const pickSymbol = useCallback(
    (next: string) => {
      setSelectedId(null);
      setParams({ acorde: next }, { replace: true });
    },
    [setParams],
  );

  const pick = useCallback(
    (root: string, quality: ChordQualityId) => {
      const note = parseNote(root);
      if (note) pickSymbol(buildChord(note, quality).symbol);
    },
    [pickSymbol],
  );

  const step = (delta: number) => {
    if (voicings.length === 0) return;
    const next = voicings[(selectedIndex + delta + voicings.length) % voicings.length];
    setSelectedId(next.id);
  };

  const title = formatChord(chord);
  const selectedSymbol = selected ? slashSymbol(chord, selected) : title;

  return (
    <div className={s.page}>
      <PageHeader
        eyebrow="Explorador"
        title="Acordes e variações"
        lead="Todas as formas tocáveis de um acorde ao longo do braço, com dedilhado, intervalos e dicas de aplicação por estilo."
      />

      <div className={s.layout}>
        <Card as="section" className={s.pickerCard} aria-label="Escolha do acorde">
          <ChordPicker
            chord={chord}
            field={field}
            fieldLabel={formatNote(keyLabel(tonicName, mode))}
            onChange={pick}
            onPickSymbol={pickSymbol}
          />
        </Card>

        <div className={s.main}>
          <Card as="section" className={s.stage} aria-label={`Acorde ${title}`}>
            <header className={s.stageHeader}>
              <div>
                <h2 className={s.chordTitle}>{title}</h2>
                <p className={s.chordName}>{chordNamePt(chord)}</p>
              </div>
              <ul className={s.formula} aria-label="Fórmula do acorde">
                {chord.tones.map((t) => (
                  <li key={t.label} title={intervalNamePt(t.interval) + (t.optional ? ' (opcional)' : '')} data-optional={t.optional || undefined}>
                    <span className={s.formulaNote}>{formatNote(noteName(t.note))}</span>
                    <span className={s.formulaInterval}>{formatInterval(t.label)}</span>
                  </li>
                ))}
              </ul>
            </header>

            <div className={s.controls}>
              <SegmentedControl
                label="Estilo"
                size="sm"
                value={styleId}
                onChange={(v) => {
                  setSelectedId(null);
                  set('style', v);
                }}
                options={STYLE_ORDER.map((id) => ({ value: id, label: STYLE_PRESETS[id].label }))}
              />
              <SegmentedControl label="Rótulos" size="sm" value={labelMode} onChange={(v) => set('labelMode', v)} options={LABEL_OPTIONS} />
              <label className={s.check}>
                <input type="checkbox" checked={rootInBass} onChange={(e) => set('rootInBass', e.target.checked)} />
                Só fundamental no baixo
              </label>
            </div>

            {selected ? (
              <div className={s.stageBody}>
                <div className={s.bigDiagram}>
                  <Button variant="ghost" icon="arrowRight" iconOnly className={s.prev} onClick={() => step(-1)}>
                    Variação anterior
                  </Button>
                  <ChordDiagram voicing={selected} labelMode={labelMode} leftHanded={leftHanded} title={selectedSymbol} showFooter />
                  <Button variant="ghost" icon="arrowRight" iconOnly onClick={() => step(1)}>
                    Próxima variação
                  </Button>
                </div>
                <div className={s.stageInfo}>
                  <p className={s.counter}>
                    Variação {selectedIndex + 1} de {voicings.length}
                  </p>
                  <h3 className={s.voicingTitle}>{selectedSymbol}</h3>
                  <p className={s.voicingMeta}>
                    {positionLabel(selected)} · {bassDescription(selected)}
                  </p>
                  <ul className={s.tags}>
                    {selected.tags
                      .filter((t) => t !== 'rootBass' && t !== 'inversion')
                      .map((t) => (
                        <li key={t}>{TAG_LABEL[t]}</li>
                      ))}
                  </ul>
                  <div className={s.playRow}>
                    <PlayButton
                      id={`v:${chord.symbol}:${selected.id}`}
                      midi={voicingMidi(selected)}
                      label={`Ouvir ${selectedSymbol}`}
                      options={{ strumMs: style.strumMs }}
                      variant="primary"
                    >
                      Ouvir
                    </PlayButton>
                    <PlayButton
                      id={`a:${chord.symbol}:${selected.id}`}
                      midi={voicingMidi(selected)}
                      label={`Arpejar ${selectedSymbol}`}
                      options={{ strumMs: 220 }}
                      icon="arpeggio"
                    >
                      Arpejar
                    </PlayButton>
                  </div>
                </div>
              </div>
            ) : (
              <p className={s.empty}>
                Nenhuma digitação para esse filtro. Desmarque "Só fundamental no baixo" ou escolha outro estilo.
              </p>
            )}
          </Card>

          {voicings.length > 0 && selected && best && (
            <section aria-labelledby="variations">
              <SectionHeader
                id="variations"
                eyebrow={`${voicings.length} variações`}
                title="Ao longo do braço"
                description="Ordenadas da primeira posição para o agudo. Toque para ver em destaque."
              />
              <VoicingGallery
                chord={chord}
                voicings={voicings}
                selectedId={selected.id}
                bestId={best.id}
                labelMode={labelMode}
                leftHanded={leftHanded}
                onSelect={setSelectedId}
              />
            </section>
          )}

          <section aria-labelledby="fretboard">
            <SectionHeader
              id="fretboard"
              eyebrow="Mapa do braço"
              title={`Todas as notas de ${title}`}
              description="Cada shape é um recorte deste mapa. Encontre as fundamentais (em destaque) e você acha o acorde em qualquer região."
            />
            <Card padded={false} className={s.mapCard}>
              <FretboardMap chord={chord} highlight={selected} leftHanded={leftHanded} />
            </Card>
          </section>

          <section aria-labelledby="tips">
            <SectionHeader id="tips" eyebrow="Aplicação" title="Como usar este acorde" />
            <ChordTipsPanel chord={chord} style={style} />
          </section>
        </div>
      </div>
    </div>
  );
}
