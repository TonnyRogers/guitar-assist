import { memo } from 'react';
import type { Voicing } from '@/core/fretboard';
import { noteName } from '@/core/theory';
import type { LabelMode } from '@/app/store';
import { cx, formatInterval, formatNote } from '@/lib/format';
import s from './ChordDiagram.module.css';

interface Props {
  voicing: Voicing;
  labelMode?: LabelMode;
  leftHanded?: boolean;
  /** Mostra a linha de notas/intervalos sob as cordas. */
  showFooter?: boolean;
  title: string;
  className?: string;
}

const SX = 20;
const SY = 24;
const PAD_L = 24;
const PAD_R = 10;
const PAD_T = 26;
const ROWS = 4;
const R = 7.6;

function describe(v: Voicing, title: string): string {
  const n = v.frets.length;
  const parts = v.frets.map((f, i) => {
    const str = `${n - i}ª corda`;
    if (f === null) return `${str} abafada`;
    const tone = v.notes.find((x) => x.string === i)?.tone;
    const name = tone ? noteName(tone.note) : '';
    return f === 0 ? `${str} solta (${name})` : `${str} casa ${f} (${name})`;
  });
  return `Diagrama de ${title}: ${parts.join(', ')}.`;
}

export const ChordDiagram = memo(function ChordDiagram({
  voicing,
  labelMode = 'finger',
  leftHanded = false,
  showFooter = false,
  title,
  className,
}: Props) {
  const n = voicing.frets.length;
  const baseFret = voicing.maxFret <= ROWS ? 1 : voicing.minFret;
  const padB = showFooter ? 22 : 6;
  const width = PAD_L + SX * (n - 1) + PAD_R;
  const height = PAD_T + SY * ROWS + padB;

  const x = (string: number) => PAD_L + SX * (leftHanded ? n - 1 - string : string);
  const y = (fret: number) => PAD_T + (fret - baseFret + 0.5) * SY;

  const labelFor = (string: number): string => {
    const note = voicing.notes.find((v) => v.string === string);
    if (!note) return '';
    if (labelMode === 'interval') return formatInterval(note.tone.label);
    if (labelMode === 'note') return formatNote(noteName(note.tone.note));
    const finger = voicing.fingers[string];
    return finger ? String(finger) : '';
  };

  const barre = voicing.barre;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={cx(s.diagram, className)}
      role="img"
      aria-label={describe(voicing, title)}
    >
      {/* Casas */}
      {Array.from({ length: ROWS + 1 }, (_, j) => (
        <line
          key={`f${j}`}
          x1={PAD_L}
          x2={PAD_L + SX * (n - 1)}
          y1={PAD_T + j * SY}
          y2={PAD_T + j * SY}
          className={s.fret}
        />
      ))}
      {baseFret === 1 ? (
        <rect x={PAD_L - 1} y={PAD_T - 4} width={SX * (n - 1) + 2} height={5} rx={1.5} className={s.nut} />
      ) : (
        <text x={PAD_L - 9} y={PAD_T + SY * 0.5} className={s.baseFret} textAnchor="end" dominantBaseline="central">
          {baseFret}ª
        </text>
      )}

      {/* Cordas (mais grossas no grave) */}
      {voicing.frets.map((_, i) => (
        <line
          key={`s${i}`}
          x1={x(i)}
          x2={x(i)}
          y1={PAD_T}
          y2={PAD_T + SY * ROWS}
          className={s.string}
          strokeWidth={1.6 - (i / (n - 1)) * 0.8}
        />
      ))}

      {/* Cordas soltas / abafadas */}
      {voicing.frets.map((f, i) => {
        const cx0 = x(i);
        const cy0 = PAD_T - 13;
        if (f === null)
          return (
            <g key={`m${i}`} className={s.muted}>
              <line x1={cx0 - 4} y1={cy0 - 4} x2={cx0 + 4} y2={cy0 + 4} />
              <line x1={cx0 + 4} y1={cy0 - 4} x2={cx0 - 4} y2={cy0 + 4} />
            </g>
          );
        if (f === 0) {
          const isRoot = voicing.notes.find((v) => v.string === i)?.tone.label === '1';
          return <circle key={`o${i}`} cx={cx0} cy={cy0} r={4.6} className={cx(s.open, isRoot && s.openRoot)} />;
        }
        return null;
      })}

      {/* Pestana */}
      {barre && (
        <rect
          x={Math.min(x(barre.fromString), x(barre.toString)) - R}
          y={y(barre.fret) - R}
          width={Math.abs(x(barre.toString) - x(barre.fromString)) + 2 * R}
          height={2 * R}
          rx={R}
          className={s.barre}
        />
      )}

      {/* Notas pressionadas */}
      {voicing.notes
        .filter((note) => note.fret > 0)
        .map((note) => {
          const isRoot = note.tone.label === '1';
          const label = labelFor(note.string);
          return (
            <g key={`d${note.string}`} className={s.dotGroup}>
              <circle cx={x(note.string)} cy={y(note.fret)} r={R} className={cx(s.dot, isRoot && s.root)} />
              {label && (
                <text
                  x={x(note.string)}
                  y={y(note.fret)}
                  className={cx(s.dotLabel, isRoot && s.rootLabel, label.length > 2 && s.dotLabelSmall)}
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {label}
                </text>
              )}
            </g>
          );
        })}

      {/* Rodapé: nota ou intervalo de cada corda */}
      {showFooter &&
        voicing.frets.map((f, i) => {
          if (f === null) return null;
          const note = voicing.notes.find((v) => v.string === i);
          if (!note) return null;
          const text = labelMode === 'note' ? formatInterval(note.tone.label) : formatNote(noteName(note.tone.note));
          return (
            <text
              key={`b${i}`}
              x={x(i)}
              y={PAD_T + SY * ROWS + 14}
              className={s.footer}
              textAnchor="middle"
              dominantBaseline="central"
            >
              {text}
            </text>
          );
        })}
    </svg>
  );
});
