import { useCallback, useEffect, useState } from 'react';
import { usePrefs } from '@/app/store';
import { defaultVoicing, voicingMidi } from '@/core/fretboard';
import { chromaticTonics, parseTonicOrDefault, pitchClass, type FieldDegree } from '@/core/theory';
import { useCurrentKey } from '@/hooks/useCurrentKey';
import { playChord, usePlayback } from '@/hooks/usePlayback';
import { DegreeBoard, FunctionLegend, FunctionSummary } from './DegreeBoard';
import { DegreeChordPanel } from './DegreeChordPanel';
import { KeyBar } from './KeyBar';
import s from './Practice.module.css';

const PLAY_PREFIX = 'pr:';

function isTypingTarget(el: EventTarget | null): boolean {
  return el instanceof HTMLElement && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));
}

/**
 * Ferramenta de prática: escolha o tom e veja na hora os 7 graus coloridos
 * pela função. No celular, tudo cabe numa tela (sem rolagem).
 * Compartilha o tom com o campo harmônico.
 */
export default function PracticePage() {
  const { tonic, tonicName, mode, size, field } = useCurrentKey();
  const setKey = usePrefs((st) => st.setKey);
  const set = usePrefs((st) => st.set);
  const leftHanded = usePrefs((st) => st.leftHanded);
  const { playingId } = usePlayback();
  // Grau (0–6) cujo diagrama está aberto; null = fechado. Ao trocar de tom, o mesmo grau continua aberto.
  const [selected, setSelected] = useState<number | null>(null);
  const closePanel = useCallback(() => setSelected(null), []);

  const play = useCallback((d: FieldDegree) => {
    setSelected(d.index);
    const v = defaultVoicing(d.chord);
    if (v) void playChord(PLAY_PREFIX + d.chord.symbol, voicingMidi(v));
  }, []);

  const randomKey = useCallback(() => {
    const current = pitchClass(tonic);
    const options = chromaticTonics(mode).filter((t) => pitchClass(parseTonicOrDefault(t)) !== current);
    setKey(options[Math.floor(Math.random() * options.length)]);
  }, [mode, tonic, setKey]);

  // Atalhos: 1–7 tocam os graus, R sorteia um tom, Esc fecha o diagrama.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || isTypingTarget(e.target)) return;
      if (e.key === 'Escape') {
        setSelected(null);
        return;
      }
      const n = Number(e.key);
      if (n >= 1 && n <= 7) {
        e.preventDefault();
        play(field[n - 1]);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        randomKey();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [field, play, randomKey]);

  const playingSymbol = playingId?.startsWith(PLAY_PREFIX) ? playingId.slice(PLAY_PREFIX.length) : null;
  const selectedDegree = selected === null ? undefined : field[selected];

  return (
    <div className={s.page}>
      <h1 className="visually-hidden">Prática: graus e funções do tom</h1>

      <KeyBar
        tonic={tonic}
        tonicName={tonicName}
        mode={mode}
        size={size}
        onTonic={(t) => setKey(t)}
        onMode={(m) => setKey(tonicName, m)}
        onSize={(v) => set('size', v)}
        onRandom={randomKey}
      />

      <FunctionLegend />
      <div className={s.stage}>
        <DegreeBoard field={field} playingSymbol={playingSymbol} selectedIndex={selected} onPlay={play} />
        {selectedDegree && <DegreeChordPanel degree={selectedDegree} leftHanded={leftHanded} onClose={closePanel} />}
      </div>

      <div className={s.extras}>
        <FunctionSummary field={field} />
        <p className={s.shortcuts}>
          Toque num grau para ouvir e ver como tocar.
          <span className={s.keyboardHint}>
            {' '}
            No teclado: <kbd>1</kbd>–<kbd>7</kbd> tocam os graus, <kbd>R</kbd> sorteia um tom.
          </span>
        </p>
      </div>
    </div>
  );
}
