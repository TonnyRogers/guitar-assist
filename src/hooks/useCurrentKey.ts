import { useMemo } from 'react';
import { usePrefs } from '@/app/store';
import { buildHarmonicField, parseTonicOrDefault } from '@/core/theory';

/** Tom atual (das preferências) + campo harmônico calculado. */
export function useCurrentKey() {
  const tonicName = usePrefs((s) => s.tonic);
  const mode = usePrefs((s) => s.mode);
  const size = usePrefs((s) => s.size);
  const tonic = useMemo(() => parseTonicOrDefault(tonicName), [tonicName]);
  const field = useMemo(() => buildHarmonicField(tonic, mode, size), [tonic, mode, size]);
  return { tonicName, tonic, mode, size, field };
}
