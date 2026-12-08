import { memo, useEffect, useRef } from 'react';
import { usePrefs } from '@/app/store';
import { FRET_INLAYS, STANDARD_TUNING } from '@/core/fretboard';
import { cx, formatNote } from '@/lib/format';
import s from './Lesson.module.css';

export interface NeckDot {
  readonly string: number;
  readonly fret: number;
  readonly text?: string;
  readonly root?: boolean;
  /** Nota fora do foco (ex.: outras células). */
  readonly faint?: boolean;
  /** Nota tocando agora. */
  readonly active?: boolean;
  /** Nota deslocada uma casa pela passagem Sol → Si. */
  readonly shifted?: boolean;
}

interface Props {
  /** Primeira e última casa exibidas (a pestana do capotraste aparece quando `first` = 1). */
  first: number;
  last: number;
  dots: readonly NeckDot[];
  label: string;
  /** Destaca a faixa entre duas cordas vizinhas (índices; 0 = 6ª corda). */
  band?: readonly [number, number];
  /** `zoom`: diagrama de uma célula, sem rolagem. `full`: braço inteiro, com rolagem no celular. */
  variant?: 'zoom' | 'full';
  /** Casas que devem ficar visíveis: o braço inteiro rola até elas no celular. */
  focus?: readonly [number, number];
}

const GAP = 24;
const PAD_L = 30;
const PAD_R = 10;
const PAD_T = 16;
const PAD_B = 26;

/** Trecho do braço com pontos numerados — base visual das aulas. */
export const LessonNeck = memo(function LessonNeck({ first, last, dots, label, band, variant = 'zoom', focus }: Props) {
  const leftHanded = usePrefs((st) => st.leftHanded);
  const zoom = variant === 'zoom';
  const fretW = zoom ? 54 : 46;
  const r = zoom ? 12 : 10;
  const n = STANDARD_TUNING.strings.length;
  const cols = last - first + 1;
  const width = PAD_L + fretW * cols + PAD_R;
  const height = PAD_T + GAP * (n - 1) + PAD_B;

  const mirror = (x: number) => (leftHanded ? width - x : x);
  const xOfFret = (fret: number) => mirror(PAD_L + (fret - first + 0.5) * fretW);
  const yOfString = (string: number) => PAD_T + (n - 1 - string) * GAP;
  const left = mirror(leftHanded ? PAD_L + fretW * cols : PAD_L);
  const midY = PAD_T + (GAP * (n - 1)) / 2;
  const frets = Array.from({ length: cols }, (_, k) => first + k);
  const numbered = zoom ? frets : frets.filter((f) => FRET_INLAYS.includes(f));

  const scroller = useRef<HTMLDivElement>(null);
  const focusFrom = focus?.[0];
  const focusTo = focus?.[1];
  useEffect(() => {
    const el = scroller.current;
    if (!el || focusFrom == null || focusTo == null || el.scrollWidth <= el.clientWidth) return;
    const center = (PAD_L + ((focusFrom + focusTo) / 2 - first + 0.5) * fretW) / width;
    const ratio = leftHanded ? 1 - center : center;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: ratio * el.scrollWidth - el.clientWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
  }, [focusFrom, focusTo, first, fretW, width, leftHanded]);

  const svg = (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={cx(s.neck, zoom ? s.neckZoom : s.neckFull)}
      role="img"
      aria-label={label}
    >
      <rect x={left} y={PAD_T - 7} width={fretW * cols} height={GAP * (n - 1) + 14} rx={4} className={s.wood} />
      {band && (
        <rect
          x={left}
          y={yOfString(Math.max(...band)) - 4}
          width={fretW * cols}
          height={GAP * Math.abs(band[1] - band[0]) + 8}
          className={s.band}
        />
      )}
      {frets
        .filter((f) => FRET_INLAYS.includes(f))
        .map((f) =>
          f % 12 === 0 ? (
            <g key={f}>
              <circle cx={xOfFret(f)} cy={PAD_T + GAP * 1.5} r={4} className={s.inlay} />
              <circle cx={xOfFret(f)} cy={PAD_T + GAP * 3.5} r={4} className={s.inlay} />
            </g>
          ) : (
            <circle key={f} cx={xOfFret(f)} cy={midY} r={4} className={s.inlay} />
          ),
        )}
      {Array.from({ length: cols + 1 }, (_, k) => (
        <line
          key={k}
          x1={mirror(PAD_L + k * fretW)}
          x2={mirror(PAD_L + k * fretW)}
          y1={PAD_T - 7}
          y2={PAD_T + GAP * (n - 1) + 7}
          className={k === 0 && first === 1 ? s.nut : s.fret}
        />
      ))}
      {STANDARD_TUNING.strings.map((_, i) => (
        <g key={i}>
          <line
            x1={left}
            x2={left + fretW * cols}
            y1={yOfString(i)}
            y2={yOfString(i)}
            className={s.string}
            strokeWidth={1.8 - (i / (n - 1)) * 0.9}
          />
          <text x={mirror(PAD_L / 2 - 2)} y={yOfString(i)} className={s.stringName} textAnchor="middle" dominantBaseline="central">
            {formatNote(STANDARD_TUNING.labels[i])}
          </text>
        </g>
      ))}
      {numbered.map((f) => (
        <text key={`n${f}`} x={xOfFret(f)} y={height - 8} className={s.fretNumber} textAnchor="middle">
          {f}
        </text>
      ))}
      {dots.map((d) => (
        <g key={`${d.string}-${d.fret}`} className={cx(s.dotGroup, d.faint && s.faint, d.active && s.playing)}>
          {d.shifted && <circle cx={xOfFret(d.fret)} cy={yOfString(d.string)} r={r + 4} className={s.shiftRing} />}
          <circle cx={xOfFret(d.fret)} cy={yOfString(d.string)} r={r} className={cx(s.dot, d.root && s.dotRoot)} />
          {d.text && (
            <text
              x={xOfFret(d.fret)}
              y={yOfString(d.string)}
              className={cx(s.dotText, d.root && s.dotTextRoot)}
              textAnchor="middle"
              dominantBaseline="central"
            >
              {d.text}
            </text>
          )}
        </g>
      ))}
    </svg>
  );

  if (zoom) return svg;
  return (
    <div ref={scroller} className={s.scroller} tabIndex={0} role="region" aria-label={`${label} (role para os lados)`}>
      {svg}
    </div>
  );
});
