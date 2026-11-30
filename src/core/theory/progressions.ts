import { buildHarmonicField, type ChordSize, type FieldDegree, type FieldMode } from './harmonicField';
import type { Note } from './notes';

export interface ProgressionStep {
  /** Grau (0 = I). */
  readonly degree: number;
  /** Campo de onde o acorde vem, quando diferente do campo atual (empréstimo). */
  readonly from?: FieldMode;
}

export interface ProgressionDef {
  readonly id: string;
  readonly name: string;
  /** Campos em que a progressão faz sentido. */
  readonly modes: readonly FieldMode[];
  readonly steps: readonly ProgressionStep[];
  readonly feel: string;
  readonly description: string;
}

export interface ResolvedStep extends FieldDegree {
  readonly borrowedFrom?: FieldMode;
}

export function resolveProgression(
  def: ProgressionDef,
  tonic: Note,
  mode: FieldMode,
  size: ChordSize,
): ResolvedStep[] {
  const own = buildHarmonicField(tonic, mode, size);
  return def.steps.map((step) => {
    const source = step.from ?? mode;
    const degree = buildHarmonicField(tonic, source, size)[step.degree];
    // Só é empréstimo se o acorde de fato difere do campo atual.
    if (source === mode || degree.chord.symbol === own[step.degree].chord.symbol) return own[step.degree];
    return { ...degree, borrowedFrom: source };
  });
}
