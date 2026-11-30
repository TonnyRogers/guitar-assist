import { useId, type KeyboardEvent } from 'react';
import {
  circleIndex,
  isMinorMode,
  keySignature,
  MAJOR_CIRCLE,
  MINOR_CIRCLE,
  parseTonicOrDefault,
  type FieldMode,
} from '@/core/theory';
import { cx, formatNote } from '@/lib/format';
import s from './CircleOfFifths.module.css';

interface Props {
  tonic: string;
  mode: FieldMode;
  onSelect: (tonic: string, mode: FieldMode) => void;
}

const SIZE = 300;
const C = SIZE / 2;
const R_OUT = 146;
const R_MID = 102;
const R_IN = 60;
const GAP_DEG = 1;

function polar(r: number, deg: number): [number, number] {
  const rad = (deg * Math.PI) / 180;
  return [C + r * Math.sin(rad), C - r * Math.cos(rad)];
}

function arc(r1: number, r2: number, a0: number, a1: number): string {
  const [x1, y1] = polar(r2, a0);
  const [x2, y2] = polar(r2, a1);
  const [x3, y3] = polar(r1, a1);
  const [x4, y4] = polar(r1, a0);
  return `M${x1} ${y1}A${r2} ${r2} 0 0 1 ${x2} ${y2}L${x3} ${y3}A${r1} ${r1} 0 0 0 ${x4} ${y4}Z`;
}

/**
 * Círculo das quintas interativo. Anel externo = tons maiores, interno =
 * relativos menores. Vizinhos destacados = tons mais próximos (uma
 * alteração de diferença na armadura).
 */
export function CircleOfFifths({ tonic, mode, onSelect }: Props) {
  const uid = useId();
  const minor = isMinorMode(mode);
  const selected = circleIndex(tonic, mode);
  const signature = keySignature(parseTonicOrDefault(tonic), mode);
  const sigText =
    signature.type === 'none' ? 'sem acidentes' : `${signature.count}${signature.type === 'sharps' ? '♯' : '♭'} na armadura`;

  const segId = (ring: 'maj' | 'min', i: number) => `${uid}-${ring}-${i}`;

  const select = (ring: 'maj' | 'min', i: number) => {
    if (ring === 'maj') onSelect(MAJOR_CIRCLE[i], 'major');
    else onSelect(MINOR_CIRCLE[i], minor ? mode : 'naturalMinor');
    requestAnimationFrame(() => document.getElementById(segId(ring, i))?.focus());
  };

  const onKeyDown = (e: KeyboardEvent, ring: 'maj' | 'min', i: number) => {
    let next: ['maj' | 'min', number] | null = null;
    if (e.key === 'ArrowRight') next = [ring, (i + 1) % 12];
    else if (e.key === 'ArrowLeft') next = [ring, (i + 11) % 12];
    else if (e.key === 'ArrowUp') next = ['maj', i];
    else if (e.key === 'ArrowDown') next = ['min', i];
    else if (e.key === 'Enter' || e.key === ' ') next = [ring, i];
    if (!next) return;
    e.preventDefault();
    select(...next);
  };

  const renderRing = (ring: 'maj' | 'min') => {
    const names: readonly string[] = ring === 'maj' ? MAJOR_CIRCLE : MINOR_CIRCLE;
    const isActiveRing = (ring === 'min') === minor;
    const [r1, r2] = ring === 'maj' ? [R_MID, R_OUT] : [R_IN, R_MID - 4];
    return names.map((name, i) => {
      const active = isActiveRing && i === selected;
      const near = isActiveRing && (i === (selected + 1) % 12 || i === (selected + 11) % 12);
      // Se o tom atual é a grafia alternativa (ex.: Gb), mostra essa grafia.
      const shown = active ? tonic : name;
      const label = formatNote(shown) + (ring === 'min' ? 'm' : '');
      const [tx, ty] = polar((r1 + r2) / 2, i * 30);
      return (
        <g
          key={`${ring}${i}`}
          id={segId(ring, i)}
          role="radio"
          aria-checked={active}
          aria-label={`${label}${ring === 'maj' ? ' maior' : ' menor'}`}
          tabIndex={active || (selected < 0 && ring === 'maj' && i === 0) ? 0 : -1}
          className={cx(s.segment, s[ring], active && s.active, near && s.near)}
          onClick={() => select(ring, i)}
          onKeyDown={(e) => onKeyDown(e, ring, i)}
        >
          <path d={arc(r1, r2, i * 30 - 15 + GAP_DEG, i * 30 + 15 - GAP_DEG)} className={s.shape} />
          <text x={tx} y={ty} textAnchor="middle" dominantBaseline="central" className={s.label}>
            {label}
          </text>
        </g>
      );
    });
  };

  return (
    <div className={s.wrap}>
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className={s.circle} role="radiogroup" aria-label="Círculo das quintas: escolha o tom">
        {renderRing('maj')}
        {renderRing('min')}
        <circle cx={C} cy={C} r={R_IN - 6} className={s.center} />
        <text x={C} y={C - 6} textAnchor="middle" dominantBaseline="central" className={s.centerKey}>
          {formatNote(tonic)}
          {minor ? 'm' : ''}
        </text>
        <text x={C} y={C + 17} textAnchor="middle" dominantBaseline="central" className={s.centerSig}>
          {sigText}
        </text>
      </svg>
      <p className={s.hint}>
        Vizinhos no círculo são tons próximos: diferem por <strong>uma</strong> alteração na armadura.
      </p>
    </div>
  );
}
