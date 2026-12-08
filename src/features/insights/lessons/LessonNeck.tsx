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
  /** Anel de destaque (ex.: nota compartilhada entre dois blocos). */
  readonly marked?: boolean;
}

interface Props {
  /** Primeira e última casa exibidas. Com `first` = 0 aparece a coluna das cordas soltas antes da pestana. */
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
  /** Moldura sobre um trecho de casas (inclusive), com rótulo opcional acima. */
  box?: { readonly from: number; readonly to: number; readonly label?: string };
}

const GAP = 24;
const PAD_L = 30;
const PAD_R = 10;
const PAD_T = 16;
const BOX_T = 14;
const PAD_B = 26;

/** Trecho do braço com pontos numerados — base visual das aulas. */
export const LessonNeck = memo(function LessonNeck({ first, last, dots, label, band, variant = 'zoom', focus, box }: Props) {
  const leftHanded = usePrefs((st) => st.leftHanded);
  const zoom = variant === 'zoom';
  const fretW = zoom ? 54 : 46;
  const r = zoom ? 12 : 10;
  const n = STANDARD_TUNING.strings.length;
  const cols = last - first + 1;
  const width = PAD_L + fretW * cols + PAD_R;
  const top = PAD_T + (box?.label ? BOX_T : 0);
  // Pontos maiores no zoom: mais espaço para o número da casa não encostar.
  const height = top + GAP * (n - 1) + PAD_B + (zoom ? 6 : 0);
  // Com a coluna da casa 0, a madeira começa depois dela.
  const woodCols = first === 0 ? cols - 1 : cols;
  const woodStart = PAD_L + (cols - woodCols) * fretW;

  const mirror = (x: number) => (leftHanded ? width - x : x);
  const xOfFret = (fret: number) => mirror(PAD_L + (fret - first + 0.5) * fretW);
  const yOfString = (string: number) => top + (n - 1 - string) * GAP;
  const left = mirror(leftHanded ? PAD_L + fretW * cols : PAD_L);
  const woodLeft = leftHanded ? width - (woodStart + fretW * woodCols) : woodStart;
  const midY = top + (GAP * (n - 1)) / 2;
  const boxLeft = box ? Math.min(mirror(PAD_L + (box.from - first) * fretW), mirror(PAD_L + (box.to - first + 1) * fretW)) : 0;
  const boxW = box ? (box.to - box.from + 1) * fretW : 0;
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
      <rect x={woodLeft} y={top - 7} width={fretW * woodCols} height={GAP * (n - 1) + 14} rx={4} className={s.wood} />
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
              <circle cx={xOfFret(f)} cy={top + GAP * 1.5} r={4} className={s.inlay} />
              <circle cx={xOfFret(f)} cy={top + GAP * 3.5} r={4} className={s.inlay} />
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
          y1={top - 7}
          y2={top + GAP * (n - 1) + 7}
          className={(k === 0 && first === 1) || (k === 1 && first === 0) ? s.nut : k === 0 && first === 0 ? s.openEdge : s.fret}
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
      {box && (
        <g>
          <rect x={boxLeft + 2} y={top - 11} width={boxW - 4} height={GAP * (n - 1) + 22} rx={8} className={s.box} />
          {box.label && (
            <text x={boxLeft + boxW / 2} y={top - 16} className={s.boxLabel} textAnchor="middle">
              {box.label}
            </text>
          )}
        </g>
      )}
      {dots.map((d) => (
        <g key={`${d.string}-${d.fret}`} className={cx(s.dotGroup, d.faint && s.faint, d.active && s.playing)}>
          {d.marked && <circle cx={xOfFret(d.fret)} cy={yOfString(d.string)} r={r + 4} className={s.markRing} />}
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
    <div className={s.scrollWrap}>
      <div ref={scroller} className={s.scroller} tabIndex={0} role="region" aria-label={`${label} (role para os lados)`}>
        {svg}
      </div>
      <p className={s.swipeHint} aria-hidden="true">
        ← arraste para ver o braço inteiro →
      </p>
    </div>
  );
});
