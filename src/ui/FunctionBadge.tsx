import { FUNCTION_INFO } from '@/content/functions';
import type { HarmonicFunction } from '@/core/theory';
import { cx } from '@/lib/format';
import s from './FunctionBadge.module.css';

interface Props {
  func: HarmonicFunction;
  variant?: 'solid' | 'outline';
  showTheory?: boolean;
}

/** A função é comunicada por cor + texto (nunca só pela cor). */
export function FunctionBadge({ func, variant = 'solid', showTheory }: Props) {
  const info = FUNCTION_INFO[func];
  return (
    <span className={cx(s.badge, s[func], s[variant])}>
      <span className={s.dot} aria-hidden="true" />
      {info.label}
      {showTheory && <span className={s.theory}>· {info.theory}</span>}
    </span>
  );
}
