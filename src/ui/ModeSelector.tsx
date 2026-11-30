import { MODE_LABEL } from '@/content/degrees';
import { FIELD_MODES, type FieldMode } from '@/core/theory';
import { SegmentedControl } from './SegmentedControl';
import s from './ModeSelector.module.css';

/** "Menor harmônica" → "harmônica" visível no celular, nome completo para leitores de tela. */
function modeLabel(mode: FieldMode) {
  const full = MODE_LABEL[mode];
  if (!full.startsWith('Menor ')) return full;
  return (
    <>
      <span className={s.prefix}>Menor </span>
      {full.slice('Menor '.length)}
    </>
  );
}

interface Props {
  value: FieldMode;
  onChange: (mode: FieldMode) => void;
  size?: 'sm' | 'md';
}

export function ModeSelector({ value, onChange, size = 'md' }: Props) {
  return (
    <SegmentedControl
      label="Modo"
      stretch
      size={size}
      value={value}
      onChange={onChange}
      options={FIELD_MODES.map((m) => ({ value: m, label: modeLabel(m), title: MODE_LABEL[m] }))}
    />
  );
}
