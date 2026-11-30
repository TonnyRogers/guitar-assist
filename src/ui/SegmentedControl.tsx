import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '@/lib/format';
import s from './SegmentedControl.module.css';

export interface SegmentOption<T extends string> {
  value: T;
  /** Texto ou nó (ex.: com partes ocultas visualmente em telas pequenas). */
  label: ReactNode;
  title?: string;
}

interface Props<T extends string> {
  label: string;
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: 'sm' | 'md';
  stretch?: boolean;
}

/** Grupo de rádio acessível (setas do teclado navegam entre opções). */
export function SegmentedControl<T extends string>({ label, options, value, onChange, size = 'md', stretch }: Props<T>) {
  const id = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: KeyboardEvent, index: number) => {
    const delta = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (index + delta + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  };

  return (
    <div className={s.wrap}>
      <span id={id} className="visually-hidden">
        {label}
      </span>
      <div role="radiogroup" aria-labelledby={id} className={cx(s.group, s[size], stretch && s.stretch)}>
        {options.map((opt, i) => {
          const active = opt.value === value;
          return (
            <button
              key={opt.value}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              title={opt.title}
              className={cx(s.option, active && s.active)}
              onClick={() => onChange(opt.value)}
              onKeyDown={(e) => onKeyDown(e, i)}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
