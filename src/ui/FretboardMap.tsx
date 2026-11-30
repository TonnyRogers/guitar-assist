import { memo, useMemo } from 'react';
import { chordToneMap, FRET_INLAYS, STANDARD_TUNING, type Voicing } from '@/core/fretboard';
import type { Chord } from '@/core/theory';
import { cx, formatChord, formatInterval } from '@/lib/format';
import s from './FretboardMap.module.css';

interface Props {
  chord: Chord;
  highlight?: Voicing | null;
  leftHanded?: boolean;
  maxFret?: number;
}

const FRET_W = 46;
const GAP = 22;
const PAD_L = 36;
const PAD_R = 10;
const PAD_T = 14;
const PAD_B = 26;
const R = 9;

/** Braço inteiro com todas as notas do acorde — mostra por que os shapes se repetem. */
export const FretboardMap = memo(function FretboardMap({ chord, highlight, leftHanded = false, maxFret = 15 }: Props) {
  const positions = useMemo(() => chordToneMap(chord, STANDARD_TUNING, maxFret), [chord, maxFret]);
  const n = STANDARD_TUNING.strings.length;
  const width = PAD_L + FRET_W * maxFret + PAD_R;
  const height = PAD_T + GAP * (n - 1) + PAD_B;

  const mirror = (x: number) => (leftHanded ? width - x : x);
  const xOfFret = (fret: number) => mirror(fret === 0 ? PAD_L - 17 : PAD_L + (fret - 0.5) * FRET_W);
  const yOfString = (string: number) => PAD_T + (n - 1 - string) * GAP;

  const inVoicing = (string: number, fret: number) => highlight?.frets[string] === fret;
  const midY = PAD_T + (GAP * (n - 1)) / 2;

  return (
    <div className={s.scroller} tabIndex={0} aria-label={`Mapa do braço com as notas de ${formatChord(chord)}`} role="region">
      <svg viewBox={`0 0 ${width} ${height}`} className={s.map} role="img" aria-label={`Notas de ${formatChord(chord)} em todo o braço até a casa ${maxFret}`}>
        <rect
          x={mirror(leftHanded ? PAD_L + FRET_W * maxFret : PAD_L)}
          y={PAD_T - 6}
          width={FRET_W * maxFret}
          height={GAP * (n - 1) + 12}
          rx={4}
          className={s.wood}
        />
        {FRET_INLAYS.filter((f) => f <= maxFret).map((f) =>
          f === 12 ? (
            <g key={f}>
              <circle cx={xOfFret(f)} cy={PAD_T + GAP * 1.5} r={4} className={s.inlay} />
              <circle cx={xOfFret(f)} cy={PAD_T + GAP * 3.5} r={4} className={s.inlay} />
            </g>
          ) : (
            <circle key={f} cx={xOfFret(f)} cy={midY} r={4} className={s.inlay} />
          ),
        )}
        {Array.from({ length: maxFret + 1 }, (_, k) => (
          <line
            key={k}
            x1={mirror(PAD_L + k * FRET_W)}
            x2={mirror(PAD_L + k * FRET_W)}
            y1={PAD_T - 6}
            y2={PAD_T + GAP * (n - 1) + 6}
            className={k === 0 ? s.nut : s.fret}
          />
        ))}
        {STANDARD_TUNING.strings.map((_, i) => (
          <line
            key={i}
            x1={mirror(PAD_L - 30)}
            x2={mirror(PAD_L + FRET_W * maxFret)}
            y1={yOfString(i)}
            y2={yOfString(i)}
            className={s.string}
            strokeWidth={1.7 - (i / (n - 1)) * 0.9}
          />
        ))}
        {FRET_INLAYS.filter((f) => f <= maxFret).map((f) => (
          <text key={`n${f}`} x={xOfFret(f)} y={height - 8} className={s.fretNumber} textAnchor="middle">
            {f}
          </text>
        ))}
        {positions.map((p) => {
          const active = inVoicing(p.string, p.fret);
          const isRoot = p.tone.label === '1';
          const dim = highlight != null && !active;
          return (
            <g key={`${p.string}-${p.fret}`} className={cx(s.note, dim && s.dim)}>
              <circle
                cx={xOfFret(p.fret)}
                cy={yOfString(p.string)}
                r={R}
                className={cx(s.dot, isRoot && s.root, active && s.active)}
              />
              <text
                x={xOfFret(p.fret)}
                y={yOfString(p.string)}
                className={cx(s.label, isRoot && s.rootLabel)}
                textAnchor="middle"
                dominantBaseline="central"
              >
                {formatInterval(p.tone.label)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
});
